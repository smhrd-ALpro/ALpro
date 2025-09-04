package kr.bigdata.web.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import kr.bigdata.web.entity.Answer;
import kr.bigdata.web.service.AnswerService;
import lombok.RequiredArgsConstructor;

/**
 * 관리자 전용 - 답변 관리 컨트롤러
 * baseURL : /controller/api/admin/question/{qidx}/answer
 */
@RestController
@RequestMapping("/controller/api/admin/question/{qidx}/answer")
@CrossOrigin
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")                 // 클래스 전체 ADMIN 전용
public class AnswerController {

    private final AnswerService answerService;

    /* ───────────────── 목록 조회 ───────────────── */
    // /controller/api/admin/question/{qidx}/answer
    @GetMapping
    public ResponseEntity<List<Answer>> list(@PathVariable Integer qidx) {
        return ResponseEntity.ok(answerService.list(qidx));
    }

    /* ───────────────── 답변 등록 ───────────────── */
    // /controller/api/admin/question/{qidx}/answer
    @PostMapping
    public ResponseEntity<Answer> create(@PathVariable Integer qidx,
                                         @RequestBody  Answer a,
                                         Authentication auth) {          // ★ 로그인 관리자

        a.setQuestion_idx(qidx);
        a.setAnswer_file("");                    // (파일 미사용 버전)
        a.setAdmin_id(auth.getName());           // ★ 관리자 ID (= JWT subject)

        return ResponseEntity.ok(answerService.create(a));
    }

    /* ───────────────── 답변 수정 ───────────────── */
    // /controller/api/admin/question/{qidx}/answer/{aidx}
    @PutMapping("/{aidx}")
    public ResponseEntity<Answer> update(@PathVariable Integer qidx,
                                         @PathVariable Integer aidx,
                                         @RequestBody  Answer a) {

        a.setAnswer_idx(aidx);
        a.setQuestion_idx(qidx);
        a.setAnswer_file("");

        return ResponseEntity.ok(answerService.update(a));
    }

    /* ───────────────── 답변 삭제 ───────────────── */
    // /controller/api/admin/question/{qidx}/answer/{aidx}
    @DeleteMapping("/{aidx}")
    public ResponseEntity<Map<String,String>> delete(@PathVariable Integer aidx) {
        answerService.remove(aidx);
        return ResponseEntity.ok(Map.of("result", "deleted"));
    }
}
