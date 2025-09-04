package kr.bigdata.web.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;

import jakarta.servlet.http.HttpServletRequest;
import kr.bigdata.web.entity.Company;
import kr.bigdata.web.jwt.JwtProvider;
import kr.bigdata.web.service.CompanyService;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/controller/api/company")
@CrossOrigin
public class CompanyController {
    @Autowired
    private CompanyService companyService;
    @Autowired 
    private JwtProvider jwtProvider;
    
    /**
     * 회사(사업자) 회원가입
     * POST http://localhost:8087/web/controller/api/company/register
     */
    @PostMapping("/register")
    public ResponseEntity<String> registerCompany(@RequestBody Company company) {
        companyService.registerCompany(company);
        return ResponseEntity.ok("가입신청 완료(승인 대기)");
    }

    /**
     * 회사(사업자) 로그인
     * POST http://localhost:8087/web/controller/api/company/login
     * { "user_id": "aaa", "user_pw": "비번" }
     * -> { "token": "...", "company": {...} }
     */
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> data) {
    	String user_id = data.get("user_id");
        String user_pw = data.get("user_pw");
        Company company = companyService.login(user_id, user_pw);
        if (company == null)
            return ResponseEntity.status(401).body("아이디 또는 비밀번호가 일치하지 않습니다.");
        String token = jwtProvider.createToken(user_id);
        
        Map<String, Object> result = new HashMap<>();
        result.put("token", token);
        result.put("company", company);
        return ResponseEntity.ok(result);
    }
    
    /**
     * 회사(사업자) 아이디 찾기
     * POST http://localhost:8087/web/controller/api/company/find-id
     */
    @PostMapping("/find-id")
    public ResponseEntity<?> findCompanyId(@RequestBody Map<String, String> req) {
        String busiName = req.get("busi_name");
        String email = req.get("email");

        String foundId = companyService.findCompanyIdByNameAndEmail(busiName, email);
        if (foundId != null) {
            return ResponseEntity.ok(foundId);
        } else {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("일치하는 회사 회원정보가 없습니다.");
        }
    }
    
    /**
     * 회사(사업자) 비밀번호 찾기
     * POST http://localhost:8087/web/controller/api/company/find-pw
     */
    @PostMapping("/find-pw")
    public ResponseEntity<?> findCompanyPw(@RequestBody Map<String, String> params) {
        String busiName = params.get("busiName");
        String email = params.get("email");

        boolean sent = companyService.sendTempPasswordForCompany(busiName, email);
        if (sent) {
            return ResponseEntity.ok("임시 비밀번호를 이메일로 전송했습니다.");
        } else {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("일치하는 회사 계정이 없습니다.");
        }
    }

    
    
    /**
     * 기업회원 마이페이지 비밀번호 변경
     * POST 'http://localhost:8087/web/controller/api/company/change-password'
     */
    @PostMapping("/change-password")
    public ResponseEntity<String> changeCompanyPassword(@RequestBody Map<String, String> request) {
        String userId = request.get("user_id");
        String currentPw = request.get("current_pw");
        String newPw = request.get("new_pw");

        boolean result = companyService.updateCompanyPassword(userId, currentPw, newPw);
        return result
            ? ResponseEntity.ok("비밀번호가 성공적으로 변경되었습니다.")
            : ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("현재 비밀번호가 일치하지 않습니다.");
    }
    
    /**
     * 회사(사업자) 비밀번호 찾기
     * POST http://localhost:8087/web/controller/api/company/info
     */
    @GetMapping("/info")   
    public ResponseEntity<?> getCompanyInfo(HttpServletRequest request) {

        // 1. 현재 로그인된 사용자의 세션 정보에서 'user'라는 이름의 속성을 가져옴 (JSON 문자열 형태)
        String userJson = (String) request.getSession().getAttribute("user");

        // 2. 로그인하지 않았을 경우, 401 상태코드(Unauthorized)로 응답
        if (userJson == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("로그인이 필요합니다.");
        }

        try {
            // 3. JSON 문자열을 Java 객체로 바꾸기 위해 Jackson의 ObjectMapper 사용
            ObjectMapper mapper = new ObjectMapper();

            // 4. JSON → Map<String, Object> 으로 변환
            Map<String, Object> userMap = mapper.readValue(userJson, new TypeReference<>() {});

            // 5. 세션에서 얻은 사용자 정보에서 사업자번호(busi_num)를 꺼냄
            String busiNum = (String) userMap.get("busi_num");

            // 6. 사업자번호로 DB에서 회사 정보를 조회
            Company company = companyService.findByBusiNum(busiNum);

            // 7. 회사 정보를 JSON 형태로 클라이언트에 반환 (200 OK)
            return ResponseEntity.ok(company);

        } catch (Exception e) {
            // 8. 예외 발생 시 서버 오류(500) 응답
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("회사 정보 조회 중 오류 발생");
        }
    }


    
    
    
    
}
    
