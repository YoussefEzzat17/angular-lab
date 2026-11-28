package com.angularlab.server.workspace;

import com.angularlab.server.progress.ProgressDtos;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.List;

/** The JSON shapes of the workspace API. A project is sent whole: it is at most a few hundred kilobytes. */
public final class WorkspaceDtos {

    private WorkspaceDtos() {
    }

    public static final int MAX_FILES = 100;
    public static final int MAX_FILE_CHARS = 200_000;
    public static final int MAX_TOTAL_CHARS = 2_000_000;

    /** The same rule as the frontend's validPath: a plain relative path to a .ts, .css or .html file, no "..". */
    public static final String PATH = "^(?!.*(?:^|/)\\.{1,2}(?:/|$))(?!/)(?!.*//)[A-Za-z0-9_\\-./]{1,80}\\.(?:ts|css|html)$";

    public record FileDto(
            @NotNull @Pattern(regexp = PATH) String path,
            @NotNull @Size(max = MAX_FILE_CHARS) String content,
            @Size(max = MAX_FILE_CHARS) String base) {
    }

    public record WorkspaceRequest(
            @Min(0) @Max(Integer.MAX_VALUE) int baseRevision,
            @Pattern(regexp = PATH) String active,
            @NotNull @Size(max = MAX_FILES) List<@Valid @NotNull FileDto> files,
            @Size(max = 100) List<@Pattern(regexp = ProgressDtos.ID) String> built) {
    }

    public record WorkspaceDto(int revision, String active, List<FileDto> files, List<String> built) {
    }
}
