package com.angularlab.server.workspace;

import com.angularlab.server.auth.AppUserPrincipal;
import com.angularlab.server.workspace.WorkspaceDtos.WorkspaceDto;
import com.angularlab.server.workspace.WorkspaceDtos.WorkspaceRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** The user is always the logged-in one from the session, as in the progress API. */
@RestController
@RequestMapping("/api/workspace")
public class WorkspaceController {

    private final WorkspaceService workspace;

    public WorkspaceController(WorkspaceService workspace) {
        this.workspace = workspace;
    }

    @GetMapping
    public WorkspaceDto get(@AuthenticationPrincipal AppUserPrincipal user) {
        return workspace.load(user.id());
    }

    /** 200 with the saved project, or 409 with the project as it now stands when another device saved first. */
    @PutMapping
    public ResponseEntity<WorkspaceDto> put(@AuthenticationPrincipal AppUserPrincipal user,
                                            @Valid @RequestBody WorkspaceRequest body) {
        WorkspaceService.Saved saved = workspace.save(user.id(), body);
        return ResponseEntity.status(saved.applied() ? HttpStatus.OK : HttpStatus.CONFLICT).body(saved.workspace());
    }
}
