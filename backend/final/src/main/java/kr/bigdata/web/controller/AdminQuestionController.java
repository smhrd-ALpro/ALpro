package kr.bigdata.web.controller;

import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import kr.bigdata.web.entity.Question;
import kr.bigdata.web.service.QuestionService;
import lombok.RequiredArgsConstructor;

/**
 * 관리자 전용 – 문의 목록·상세
 * baseURL : /controller/api/admin/question
 */
@RestController
@RequestMapping("/controller/api/admin/question")
@CrossOrigin
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminQuestionController {

    private final QuestionService questionService;

    /* ───────── 전체 목록 ───────── */
    // GET /controller/api/admin/question/list
    @GetMapping("/list")
    public ResponseEntity<List<Question>> list() {
        return ResponseEntity.ok(questionService.getAll());
    }

    /* ───────── 단건 + 답변목록 포함 ───────── */
    // GET /controller/api/admin/question/{qidx}
    @GetMapping("/{qidx}")
    public ResponseEntity<Question> detail(@PathVariable Integer qidx) {
        return ResponseEntity.ok(questionService.getByIdx(qidx));
        // ※ 필요하다면 Service 쪽에서 answerService.list(qidx) 를 묶어 DTO 로 내려주셔도 됩니다.
    }
}
