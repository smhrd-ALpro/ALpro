package kr.bigdata.web.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import kr.bigdata.web.entity.User;
import kr.bigdata.web.service.UserService;
import lombok.RequiredArgsConstructor;

/**
 * 관리자 전용 – 사용자 관리
 * baseURL : /controller/api/admin/user
 */
@RestController
@RequestMapping("/controller/api/admin/user")
@CrossOrigin
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminUserController {

    private final UserService userService;

    /* ───────── 전체 목록 ───────── */
    // GET /controller/api/admin/user/list
    @GetMapping("/list")
    public ResponseEntity<List<User>> list() {      // ❶ <List<User>> 제너릭 명시
        return ResponseEntity.ok(userService.getAll());
    }
    
    /* ───────── 승인 ───────── */
    // PATCH /controller/api/admin/user/{uid}/approve
    @PatchMapping("/{uid}/approve")
    public void approve(@PathVariable("uid") String id) {
        userService.changeStatus(id, "ACTIVE");
    }

    /* ───────── 거부(비활성) ───────── */
    // PATCH /controller/api/admin/user/{uid}/reject
    @PatchMapping("/{uid}/reject")
    public void reject(@PathVariable("uid") String id) {
        userService.changeStatus(id, "REJECT");
    }
}
