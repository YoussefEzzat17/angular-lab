package com.angularlab.server.exam;

import com.angularlab.server.auth.AppUserPrincipal;
import com.angularlab.server.exam.ExamDtos.AttemptView;
import com.angularlab.server.exam.ExamDtos.ResultView;
import com.angularlab.server.exam.ExamDtos.SaveAnswerRequest;
import com.angularlab.server.exam.ExamDtos.StatusView;
import com.angularlab.server.exam.ExamDtos.StartRequest;
import jakarta.validation.Valid;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** The learner is always the signed-in one from the session; no URL carries a user id. */
@RestController
@RequestMapping("/api/exam")
public class ExamController {

    private final ExamService exam;

    public ExamController(ExamService exam) {
        this.exam = exam;
    }

    @GetMapping("/status")
    public StatusView status(@AuthenticationPrincipal AppUserPrincipal user) {
        return exam.status(user.id());
    }

    @PostMapping("/attempts")
    @ResponseStatus(HttpStatus.CREATED)
    public AttemptView start(@AuthenticationPrincipal AppUserPrincipal user, @Valid @RequestBody StartRequest body) {
        return exam.start(user.id(), body.confirmedName());
    }

    @GetMapping("/attempts/{id}")
    public AttemptView attempt(@AuthenticationPrincipal AppUserPrincipal user, @PathVariable UUID id) {
        return exam.view(user.id(), id);
    }

    @PutMapping("/attempts/{id}/answers/{position}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void saveAnswer(@AuthenticationPrincipal AppUserPrincipal user, @PathVariable UUID id,
                           @PathVariable int position, @Valid @RequestBody SaveAnswerRequest body) {
        exam.saveAnswer(user.id(), id, position, body.choices());
    }

    @PostMapping("/attempts/{id}/submit")
    public ResultView submit(@AuthenticationPrincipal AppUserPrincipal user, @PathVariable UUID id) {
        return exam.submit(user.id(), id);
    }

    @GetMapping("/attempts/{id}/result")
    public ResultView result(@AuthenticationPrincipal AppUserPrincipal user, @PathVariable UUID id) {
        return exam.result(user.id(), id);
    }
}
