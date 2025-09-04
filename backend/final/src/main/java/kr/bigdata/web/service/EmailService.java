package kr.bigdata.web.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;
    // 인증번호 저장용 맵 *실제 환경에선 Redis 사용 권장*
    private Map<String, String> emailCodeMap = new HashMap<>(); 


    // 1) 인증번호 메일 발송
    public boolean sendEmailCode(String email) {
        String code = makeRandomCode();

        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(email);
        message.setSubject("[시스템] 이메일 인증번호 안내");
        message.setText("인증번호: " + code + "\n유효시간: 5분 이내 입력해주세요.");
        mailSender.send(message);

        emailCodeMap.put(email, code); // 임시 저장(테스트용)\
        System.out.println("코드 >> " + code);
        return true;
    }

    // 2) 인증번호 검증
    public boolean checkEmailCode(String email, String code) {
        return code.equals(emailCodeMap.get(email));
    }
    
    // 3) 범용 메일(임시비번, 안내 등)
    public void sendEmail(String to, String subject, String text) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(to);
        message.setSubject(subject);
        message.setText(text);
        mailSender.send(message);
    }
    
    // 4) 랜덤 인증번호 생성
    private String makeRandomCode() {
        return String.valueOf((int)(Math.random() * 900000) + 100000); // 6자리
    }
}
