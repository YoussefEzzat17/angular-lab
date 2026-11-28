package com.angularlab.server.workspace;

import com.angularlab.server.workspace.WorkspaceDtos.FileDto;
import com.angularlab.server.workspace.WorkspaceDtos.WorkspaceDto;
import com.angularlab.server.workspace.WorkspaceDtos.WorkspaceRequest;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

/**
 * The learner's project, saved whole. A save names the revision it was made from; if another device saved since, nothing
 * is written and the caller gets the current project back to merge, so one device never silently overwrites another.
 * Finished tasks are different: they only ever grow, so they are merged even when the project is not.
 */
@Service
public class WorkspaceService {

    /** What a save did: the project as it now stands, and whether the caller's files were written. */
    public record Saved(WorkspaceDto workspace, boolean applied) {
    }

    private final JdbcClient jdbc;

    public WorkspaceService(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    @Transactional(readOnly = true)
    public WorkspaceDto load(UUID userId) {
        var row = jdbc.sql("SELECT revision, active_path, built_tasks FROM workspaces WHERE user_id = :u")
                .param("u", userId)
                .query((rs, n) -> new Object[] {rs.getInt(1), rs.getString(2), rs.getString(3)})
                .optional();
        if (row.isEmpty()) {
            return new WorkspaceDto(0, null, List.of(), List.of());
        }
        List<FileDto> files = jdbc.sql("SELECT path, content, base_content FROM learner_files WHERE user_id = :u ORDER BY path")
                .param("u", userId)
                .query((rs, n) -> new FileDto(rs.getString(1), rs.getString(2), rs.getString(3)))
                .list();
        return new WorkspaceDto((Integer) row.get()[0], (String) row.get()[1], files, split((String) row.get()[2]));
    }

    @Transactional
    public Saved save(UUID userId, WorkspaceRequest request) {
        validate(request);
        jdbc.sql("INSERT INTO workspaces (user_id) VALUES (:u) ON CONFLICT DO NOTHING").param("u", userId).update();
        // The row lock makes two saves from two devices take turns instead of both passing the revision check.
        var row = jdbc.sql("SELECT revision, built_tasks FROM workspaces WHERE user_id = :u FOR UPDATE")
                .param("u", userId)
                .query((rs, n) -> new Object[] {rs.getInt(1), rs.getString(2)})
                .single();
        int revision = (Integer) row[0];

        Set<String> built = new LinkedHashSet<>(split((String) row[1]));
        if (request.built() != null) {
            built.addAll(request.built());
        }
        String builtJoined = String.join(",", built);

        if (revision != request.baseRevision()) {
            jdbc.sql("UPDATE workspaces SET built_tasks = :b WHERE user_id = :u").param("b", builtJoined).param("u", userId).update();
            return new Saved(load(userId), false);
        }

        jdbc.sql("DELETE FROM learner_files WHERE user_id = :u").param("u", userId).update();
        for (FileDto file : request.files()) {
            jdbc.sql("INSERT INTO learner_files (user_id, path, content, base_content) VALUES (:u, :p, :c, :b)")
                    .param("u", userId).param("p", file.path()).param("c", file.content()).param("b", file.base())
                    .update();
        }
        jdbc.sql("UPDATE workspaces SET revision = revision + 1, active_path = :a, built_tasks = :b, updated_at = now() WHERE user_id = :u")
                .param("a", request.active()).param("b", builtJoined).param("u", userId).update();
        return new Saved(load(userId), true);
    }

    /** Rules a field annotation cannot express: duplicate paths, the total size, and characters Postgres cannot store. */
    private static void validate(WorkspaceRequest request) {
        Set<String> paths = new LinkedHashSet<>();
        long total = 0;
        for (FileDto file : request.files()) {
            if (!paths.add(file.path())) {
                throw bad("The same file is listed twice: " + file.path());
            }
            if (file.content().indexOf('\0') >= 0 || (file.base() != null && file.base().indexOf('\0') >= 0)) {
                throw bad("A file contains a character that cannot be saved.");
            }
            total += file.content().length();
        }
        if (total > WorkspaceDtos.MAX_TOTAL_CHARS) {
            throw bad("The project is too large to save.");
        }
    }

    private static ResponseStatusException bad(String message) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }

    private static List<String> split(String joined) {
        return joined == null || joined.isEmpty() ? new ArrayList<>() : new ArrayList<>(List.of(joined.split(",")));
    }
}
