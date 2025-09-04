package kr.bigdata.web.entity;

import java.sql.Timestamp;

import lombok.Data;

@Data
public class Company {
	 private Long company_idx;   // 회사 PK (auto increment)
	    private String busi_name; // 회사명
	    private String busi_num;     // 사업자번호
	    private String user_id;      // 회사 관리자용 로그인 ID
	    private String user_pw;      // 회사 관리자용 비밀번호(BCrypt)
	    private String email;        // 회사 이메일
	    private String busi_tel;          // 회사 전화번호
	    private String status;       // 승인 상태(WAIT, ACTIVE 등)
	    private String busi_addr;
	    private Timestamp created_at;   // 생성일(등록일)
}
