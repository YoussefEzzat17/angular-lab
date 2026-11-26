package com.angularlab.server.progress;

import com.angularlab.server.auth.AppUserPrincipal;
import com.angularlab.server.progress.ProgressDtos.MergeRequest;
import com.angularlab.server.progress.ProgressDtos.Snapshot;
import com.angularlab.server.progress.ProgressDtos.TopicProgressDto;
import jakarta.validation.Valid;
import java.time.Instant;
import java.util.regex.Pattern;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

/** The user is always the logged-in one from the session, so there is no user id in any URL to tamper with. */
@RestController
@RequestMapping("/api/progress")
public class ProgressController {

    private static final Pattern ID = Pattern.compile(ProgressDtos.ID);

    private final ProgressService progress;

    public ProgressController(ProgressService progress) {
        this.progress = progress;
    }

    @GetMapping
    public Snapshot get(@AuthenticationPrincipal AppUserPrincipal user) {
        return progress.snapshot(user.id());
    }

    @PostMapping("/merge")
    public Snapshot merge(@AuthenticationPrincipal AppUserPrincipal user, @Valid @RequestBody MergeRequest body) {
        return progress.merge(user.id(), body);
    }

    @PatchMapping("/topics/{topicId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void patchTopic(@AuthenticationPrincipal AppUserPrincipal user, @PathVariable String topicId,
                           @Valid @RequestBody TopicProgressDto body) {
        progress.applyTopic(user.id(), id(topicId), body);
    }

    @PutMapping("/topics/{topicId}/sections/{sectionId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void completeSection(@AuthenticationPrincipal AppUserPrincipal user, @PathVariable String topicId,
                                @PathVariable String sectionId) {
        progress.completeSection(user.id(), id(topicId), id(sectionId));
    }

    @DeleteMapping("/topics/{topicId}/completion")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void clearCompletion(@AuthenticationPrincipal AppUserPrincipal user, @PathVariable String topicId) {
        progress.clearCompletion(user.id(), id(topicId));
    }

    @PutMapping("/bookmarks/{topicId}/{sectionId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void addBookmark(@AuthenticationPrincipal AppUserPrincipal user, @PathVariable String topicId,
                            @PathVariable String sectionId) {
        progress.addBookmark(user.id(), id(topicId), id(sectionId), Instant.now());
    }

    @DeleteMapping("/bookmarks/{topicId}/{sectionId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removeBookmark(@AuthenticationPrincipal AppUserPrincipal user, @PathVariable String topicId,
                               @PathVariable String sectionId) {
        progress.removeBookmark(user.id(), id(topicId), id(sectionId));
    }

    @DeleteMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void reset(@AuthenticationPrincipal AppUserPrincipal user) {
        progress.reset(user.id());
    }

    private static String id(String value) {
        if (!ID.matcher(value).matches()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid id.");
        }
        return value;
    }
}
