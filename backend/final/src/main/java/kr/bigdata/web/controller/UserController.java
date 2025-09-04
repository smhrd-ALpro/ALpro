package kr.bigdata.web.controller;

import kr.bigdata.web.entity.Company;
import kr.bigdata.web.entity.Dept;
import kr.bigdata.web.entity.User;
import kr.bigdata.web.jwt.JwtProvider;
import kr.bigdata.web.service.BusiApiService;
import kr.bigdata.web.service.CompanyService;
import kr.bigdata.web.service.DeptService;
import kr.bigdata.web.service.EmailService;
import kr.bigdata.web.service.UserService;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.*;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;


@RestController
@RequestMapping("/controller/api/user")
@CrossOrigin
public class UserController {

    @Autowired
    private BusiApiService busiApiService;
    @Autowired
    private EmailService emailService;
    @Autowired
    private UserService userService;
    @Autowired private
    JwtProvider jwtProvider;
    @Autowired
    private DeptService deptService;
    @Autowired
    private CompanyService companyService;

    // ========================== [회원 가입/로그인] ==========================

    /**
     * 회원가입 신청 (관리자 승인 필요)
     * POST 'http://localhost:8087/web/controller/api/user/register'
     */
    @PostMapping("/register")
    public ResponseEntity<String> registerUser(@RequestBody User user) {
        String type = user.getUser_type();
        if ("corporate".equals(type)) {
            // 사업자 회원 (회사회원 전용 로직, 필요시 구현)
            user.setDept_idx(null);
        } else if ("department".equals(type)) {
            if (user.getDept_reg_num() == null || user.getDept_reg_num().isBlank())
                return ResponseEntity.badRequest().body("부서등록번호 필수");
            Dept dept = deptService.getDeptByRegNum(user.getDept_reg_num());
            if (dept == null)
                return ResponseEntity.badRequest().body("등록번호가 유효하지 않음");
            user.setDept_idx(dept.getDept_idx());
            user.setBusi_num(dept.getBusi_num());
        } else {
            // 개인회원
            user.setBusi_num(null);
            user.setDept_idx(null);
        }
        userService.registerUser(user);
        return ResponseEntity.ok("가입신청 완료(관리자 승인 대기)");
    }
//    누군가가 지나간 흔적입니다.
    
    /**
     * 로그인
     * POST 'http://localhost:8087/web/controller/api/user/login'
     * 성공 시 JWT 토큰 + 사용자 정보 반환
     */
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> loginData) {
        String user_id = loginData.get("user_id");
        String user_pw = loginData.get("user_pw");
        String user_type = loginData.get("user_type"); // 'personal' 또는 'department'

        // 1. UserService 인증 시도 (User 테이블)
        User user = userService.login(user_id, user_pw);
        if (user == null)
            return ResponseEntity.status(401).body("아이디 또는 비밀번호가 일치하지 않습니다.");

        // 2. DB에 저장된 유형과 실제 로그인요청 유형 일치 체크
        if (!"admin".equals(user.getUser_type())) {
            if ("department".equals(user.getUser_type()) && !"department".equals(user_type))
                return ResponseEntity.status(403).body("부서 사용자로 로그인하세요.");
            if ("personal".equals(user.getUser_type()) && !"personal".equals(user_type))
                return ResponseEntity.status(403).body("개인 사용자로 로그인하세요.");
        }

        /* 3) JWT 발급  ─── 단 한 번! */
        String role = "admin".equals(user.getUser_type()) ? "ADMIN"
                                                          : user.getUser_type();   // personal / department
        String token = jwtProvider.createToken(user_id, role);

        /* 4) 응답 */
        Map<String,Object> result = new HashMap<>();
        result.put("token", token);
        result.put("user",  user);
        return ResponseEntity.ok(result);
    }


    // ========================== [중복/실시간 검증] ==========================

    /**
     * 아이디 중복확인
     * GET 'http://localhost:8087/web/controller/api/user/check-id?user_id=xxx'
     */
    @GetMapping("/check-id")
    public ResponseEntity<Boolean> checkId(@RequestParam String user_id) {
        return ResponseEntity.ok(userService.isUserIdDuplicate(user_id));
    }

    /**
     * 사업자번호 실시간 검증
     * POST 'http://localhost:8087/web/controller/api/user/check-busi'
     */
    @PostMapping("/check-busi")
    public ResponseEntity<?> checkBusi(@RequestBody Map<String, String> body) {
        String busiNum = body.get("busi_num");
        if (busiNum != null) busiNum = busiNum.replaceAll("-", "");
        boolean valid = busiApiService.isValidBusiNum(busiNum);
        if (valid) return ResponseEntity.ok(true);
        else return ResponseEntity.status(HttpStatus.BAD_REQUEST).body("국세청에 등록되지 않은 사업자번호");
    }

    /**
     * 이메일 중복확인
     * GET 'http://localhost:8087/web/controller/api/user/check-email?email=xxx'
     */
    @GetMapping("/check-email")
    public ResponseEntity<Boolean> checkEmail(@RequestParam String email) {
        return ResponseEntity.ok(userService.isUserEmailDuplicate(email));
    }

    // ========================== [이메일 인증/비밀번호 재설정] ==========================

    /**
     * 이메일 인증번호 발송
     * POST 'http://localhost:8087/web/controller/api/user/send-email-code'
     */
    @PostMapping("/send-email-code")
    public ResponseEntity<?> sendEmailCode(@RequestBody Map<String, String> req) {
        String email = req.get("email");
        if (emailService.sendEmailCode(email)) {
            return ResponseEntity.ok("인증번호 발송 완료");
        } else {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("메일 발송 실패");
        }
    }

    /**
     * 이메일 인증번호 확인
     * POST 'http://localhost:8087/web/controller/api/user/check-email-code'
     */
    @PostMapping("/check-email-code")
    public ResponseEntity<?> checkEmailCode(@RequestBody Map<String, String> req) {
        String email = req.get("email");
        String code = req.get("code");
        return ResponseEntity.ok(emailService.checkEmailCode(email, code));
    }

    // ========================== [계정 찾기/임시 비밀번호] ==========================

    /**
     * 아이디 찾기 (이름+이메일)
     * POST 'http://localhost:8087/web/controller/api/user/find-id'
     */
    @PostMapping("/find-id")
    public ResponseEntity<?> findId(@RequestBody Map<String, String> req) {
        String name = req.get("name");
        String email = req.get("email");
        String foundId = userService.findUserIdByNameAndEmail(name, email);
        if (foundId != null) {
            return ResponseEntity.ok(foundId); // 아이디 반환
        } else {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("일치하는 회원정보가 없습니다.");
        }
    }

    /**
     * 비밀번호 찾기 (임시비밀번호 발급/이메일)
     * POST 'http://localhost:8087/web/controller/api/user/find-pw'
     */
    @PostMapping("/find-pw")
    public ResponseEntity<?> findPw(@RequestBody Map<String, String> params) {
        String userId = params.get("user_id");
        String email = params.get("email");
        boolean sent = userService.sendUserTempPassword(userId, email);
        if (sent) {
            return ResponseEntity.ok("임시 비밀번호를 이메일로 전송했습니다.");
        } else {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("일치하는 계정이 없습니다.");
        }
    }
    
    
    /**
     * 비밀번호 변경
     * POST 'http://localhost:8087/web/controller/api/user/change-password'
     */
 // 2. 마이페이지 비밀번호 변경
    @PostMapping("/change-password")
    public ResponseEntity<String> changePassword(@RequestBody Map<String, String> request) {
        String userId = request.get("user_id");
        String currentPw = request.get("current_pw");
        String newPw = request.get("new_pw");

        boolean result = userService.updateUserPassword(userId, currentPw, newPw);
        return result
                ? ResponseEntity.ok("비밀번호가 성공적으로 변경되었습니다.")
                : ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("현재 비밀번호가 일치하지 않습니다.");
    }

    
    
    
// ========================= 직원 가입자 페이지 기능들 ==================== 
    /**
     * 직원 목록 조회
     * POST 'http://localhost:8087/web/controller/api/user/list'
     */
    @GetMapping("/list")
    public ResponseEntity<?> getUsers() {
        String loginId = SecurityContextHolder.getContext().getAuthentication().getName();  // ✅ JWT에서 파싱된 사용자 ID
        System.out.println("🔥 로그인한 아이디: " + loginId);
        Company company = companyService.findByUserId(loginId);
        if (company == null) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("기업 계정이 아닙니다.");
        }

        List<User> users = userService.findUsersByBusiNum(company.getBusi_num());
        return ResponseEntity.ok(users);
    }

    /**
     * 직원 정보 수정
     * POST 'http://localhost:8087/web/controller/api/user/update'
     */
    @PutMapping("/update")
    public ResponseEntity<String> updateUserInfo(@RequestBody Map<String, Object> payload) {
        String userId = (String) payload.get("user_id");
        String position = (String) payload.get("position");
        String workStatus = (String) payload.get("workStatus");
        String department = (String) payload.get("department");
        String busiNum = (String) payload.get("busi_num");


        User user = userService.findById(userId);
        if (user == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("유저를 찾을 수 없습니다.");
        }

        user.setPosition(position);
        user.setWorkStatus(workStatus);
        user.setDepartment(department);
        user.setBusi_num(busiNum);
        
        System.out.println("🧪 user.getDepartment() = " + user.getDepartment());
        System.out.println("🧪 user.getBusi_num() = " + user.getBusi_num());
        if (department != null && busiNum != null) {
            user.setDepartment(department);
            user.setBusi_num(busiNum);
        }
        userService.save(user);
        return ResponseEntity.ok("수정 완료");
        
    }
    
    /**
     * 직원 정보 수정
     * POST 'http://localhost:8087/web/controller/api/user/work-stauts'
     */
    @PutMapping("/work-status")
    public ResponseEntity<Void> updateWorkStatus(@RequestBody List<User> list) {
        userService.bulkUpdateWorkStatus(list);   // ➋번과 연결
        return ResponseEntity.ok().build();
    }

    
    
    
}
