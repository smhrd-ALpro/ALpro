package kr.bigdata.web.service;

import kr.bigdata.web.entity.User;
import kr.bigdata.web.mapper.UserMapper;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {

    @Autowired
    private UserMapper userMapper;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private BusiApiService busiApiService;
    
    @Autowired
    private EmailService emailService;

    // ======================= [회원가입/검증] =======================

    /**
     * 회원가입 신청 (개인/사업자/부서)
     */
    public void registerUser(User user) {
        user.setUser_pw(passwordEncoder.encode(user.getUser_pw()));
        user.setStatus("WAIT");
        userMapper.insertUser(user);
    }



    // ======================= [로그인/조회/수정] =======================

    /**
     * 로그인
     */
    public User login(String user_id, String user_pw) {
        User user = userMapper.findByUserIdForLogin(user_id);
        if (user == null)          return null;   // 아이디 없음

        // 1) 비밀번호 검증
        if (!passwordEncoder.matches(user_pw, user.getUser_pw()))
            return null;

        // 2) 계정 상태(승인) 확인
        if (!"ACTIVE".equals(user.getStatus()))
            return null;

        // 3) 퇴사자 차단 ───────────────────────────────
        boolean employee = !"personal".equals(user.getUser_type());    // 개인회원은 false
        boolean quit     = "INACTIVE".equals(user.getWorkStatus());   // 퇴사 상태
        if (employee && quit)
            return null;   // 퇴사한 직원 → 로그인 거부
        // ────────────────────────────────────────────

        return user;       // 모든 조건 통과 → 로그인 성공
    }


    // ======================= [중복/검증/인증 로직] =======================

    /**
     * 이메일 중복확인
     */
    public boolean isUserEmailDuplicate(String email) {
        return userMapper.checkUserEmail(email) > 0;
    }

    /**
     * 아이디 중복확인
     */
    public boolean isUserIdDuplicate(String userId) {
        return userMapper.checkUserId(userId) > 0;
    }

    /**
     * 사업자번호 실시간 유효성 검증(외부 API)
     */
    public boolean isBusiNumValidExternally(String busi_num) {
        return busiApiService.isValidBusiNum(busi_num);
    }

    // ======================= [계정/이메일 인증/비밀번호 찾기] =======================
    
    
    /**
     * 이름+이메일로 아이디 찾기
     */
    public String findUserIdByNameAndEmail(String name, String email) {
        return userMapper.findUserIdByNameAndEmail(name, email);
    }
    
    /**
     * 비밀번호 찾기 시 임시 비밀번호 발급 후 이메일 전송
     */
    public boolean sendUserTempPassword(String userId, String email) {
        User user = userMapper.findByIdAndEmail(userId, email);
        if (user == null) return false;

        String tempPw = makeRandomPassword();
        String encPw = passwordEncoder.encode(tempPw);

        userMapper.updatePassword(user.getUser_id(), encPw);

        emailService.sendEmail(
            email,
            "[시스템] 임시 비밀번호 안내",
            "임시 비밀번호: " + tempPw + "\n로그인 후 반드시 비밀번호를 변경해주세요."
        );

        System.out.println("임시비밀번호: " + tempPw);
        return true;
    }
    /**
     * 랜덤 임시 비밀번호 생성
     */
    private String makeRandomPassword() {
        int len = 10;
        String chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
        StringBuilder pw = new StringBuilder();
        for (int i = 0; i < len; i++)
            pw.append(chars.charAt((int)(Math.random() * chars.length())));
        return pw.toString();
    }
    
    /**
     * 사용자 본인이 직접 비밀번호 변경 (마이페이지 등)
     */
    public boolean updateUserPassword(String userId, String currentPw, String newPw) {
        User user = userMapper.findById(userId);
        if (user == null || !passwordEncoder.matches(currentPw, user.getUser_pw())) {
            return false;
        }

        String encPw = passwordEncoder.encode(newPw);
        userMapper.updatePassword(userId, encPw);
        return true;
    }
    
    

    
    // =============== 직원 가입자 관리 ==========================
    /**
     * 직원 조회
     */
    public List<User> findUsersByBusiNum(String busiNum) {
        return userMapper.findUsersByBusiNum(busiNum);
    }
    
    @Transactional
    public void bulkUpdateWorkStatus(List<User> list){
        if (!list.isEmpty())
            userMapper.bulkUpdateWorkStatus(list);
    }

    
    
    /**
     * 직원 정보 수정
     */
    public void updateUser(User user) {
        userMapper.updateUser(user);
    }
    
    // 사용자 단건 조회(관리자 페이지용)
    public User findById(String userId) {
        return userMapper.findById(userId);
    }
    
    
    
    // 사용자 저장 (수정용)
    public void save(User user) {
        userMapper.updateUser(user);
    }
    
    // ───────────────── 관리자가 보는 전체 사용자 ─────────────────
    public List<User> getAll() {
        return userMapper.selectAll();              // mapper.xml 에 selectAll 추가
    }

    // ───────────────── 상태(활성/비활성) 변경 ─────────────────
    public void changeStatus(String userId, String status) {
        userMapper.updateStatus(userId, status);    // mapper.xml 에 updateStatus 추가
    }

    
}
