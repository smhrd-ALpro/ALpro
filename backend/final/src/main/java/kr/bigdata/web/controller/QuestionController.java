package kr.bigdata.web.controller;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import kr.bigdata.web.entity.Question;
import kr.bigdata.web.service.QuestionService;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/controller/api/question")
@CrossOrigin
@RequiredArgsConstructor
public class QuestionController {

    private final QuestionService questionService;

    /*─────────────────────── ① 목록 ───────────────────────*/
    @GetMapping("/list")
    public List<Question> list() {
        return questionService.getAll();      // SELECT * FROM tb_question ORDER BY question_idx DESC
    }

    /*─────────────────────── ② 상세 ───────────────────────*/
    @GetMapping("/{idx}")
    public Question detail(@PathVariable Integer idx) {
        return questionService.getByIdx(idx);  // SELECT … WHERE question_idx = #{idx}
    }

    /*─────────────────────── ③ 삭제 ───────────────────────*/
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{idx}")
    public Map<String, String> delete(@PathVariable Integer idx) {
        questionService.remove(idx);
        return Map.of("result", "deleted");
    }

    /*─────────────────────── ④ 등록 (파일 X) ───────────────*/
    @PostMapping("/create")
    public ResponseEntity<Question> create(@RequestBody Question q,
            Authentication auth) {
    	System.out.println("들어옴? >>"+ q);

	q.setAuthorId(auth.getName());   // ✅ 로그인 ID 주입
	q.setFileUrl("");                // (파일 미사용 시)
	return ResponseEntity.ok(questionService.create(q));
	}

    /*─────────────────────── ⑤ 수정 ───────────────────────*/
    @PutMapping("/{idx}")
    public ResponseEntity<Question> update(@PathVariable Integer idx,
                                           @RequestBody Question q) {
        q.setId(idx);
        q.setFileUrl("");
        return ResponseEntity.ok(questionService.update(q));
    }
}

