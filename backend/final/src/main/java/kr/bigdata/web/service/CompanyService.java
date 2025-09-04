package kr.bigdata.web.service;

import kr.bigdata.web.entity.Company;
import kr.bigdata.web.mapper.CompanyMapper;


import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class CompanyService {
    @Autowired
    private CompanyMapper companyMapper;
    @Autowired 
    private PasswordEncoder passwordEncoder;
    @Autowired
    private EmailService emailService;

    // ======================= [회원가입/검증] =======================

    /**
     * 사업자 회원가입 신청 (관리자 승인 전까지 'WAIT' 상태로 등록)
     */
    public void registerCompany(Company company) {
    	 company.setUser_pw(passwordEncoder.encode(company.getUser_pw()));
         company.setStatus("WAIT");
         companyMapper.insertCompany(company);
     }
    
    
    
    // ======================= [로그인/조회/수정] =======================

    /**
     * 사업자 로그인 (status = 'ACTIVE'만)
     */

    public Company login(String user_id, String user_pw) {
        Company company = companyMapper.findByUserIdForLogin(user_id);
        if (company != null && passwordEncoder.matches(user_pw, company.getUser_pw()) && "ACTIVE".equals(company.getStatus()))
            return company;
        return null;
    }
    
    // 아이디 찾기 
    public String findCompanyIdByNameAndEmail(String busiName, String email) {
        return companyMapper.findCompanyIdByNameAndEmail(busiName, email);
    }
    
    public boolean sendTempPasswordForCompany(String busiName, String email) {
        // 회사명 + 이메일 기반 user_id 조회
        String userId = companyMapper.findCompanyIdByNameAndEmail(busiName, email);
        if (userId == null) return false;

        // 유저 정보 조회
        Company company = companyMapper.findByIdAndEmail(userId, email);
        if (company == null) return false;

        // 임시비밀번호 생성 및 암호화
        String tempPw = makeRandomPassword();
        company.setUser_pw(passwordEncoder.encode(tempPw));
        companyMapper.updatePassword(company.getUser_id(), company.getUser_pw());

        // 이메일 발송
        emailService.sendEmail(
            email,
            "[시스템] 기업회원 임시 비밀번호 안내",
            "임시 비밀번호: " + tempPw + "\n로그인 후 반드시 비밀번호를 변경해주세요."
        );
        System.out.println("기업 임시 비밀번호 >> " + tempPw);
        return true;
    }
    
     	// 랜덤 임시 비밀번호 생성
	    private String makeRandomPassword() {
	        int len = 10;
	        String chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
	        StringBuilder pw = new StringBuilder();
	        for (int i = 0; i < len; i++)
	            pw.append(chars.charAt((int)(Math.random() * chars.length())));
	        return pw.toString();
	    }
    
	    // 마이페이지 비밀번호 변경
	    public boolean updateCompanyPassword(String userId, String currentPw, String newPw) {
	        Company company = companyMapper.findByUserIdForLogin(userId);
	        if (company == null || !passwordEncoder.matches(currentPw, company.getUser_pw())) {
	            return false;
	        }
	        String encPw = passwordEncoder.encode(newPw);
	        companyMapper.updatePassword(userId, encPw);
	        return true;
	    }

	    // 사업자번호로 회사 정보 조회
	    public Company findByBusiNum(String busiNum) {
	        return companyMapper.findByBusiNum(busiNum);
	    }
	    
	    // 로그인된 사용자로 조회
	    public Company findByUserId(String user_id) {
	        return companyMapper.findByUserId(user_id);
	    }

    
    
    
}
