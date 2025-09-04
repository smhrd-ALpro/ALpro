package kr.bigdata.web.entity;

import java.sql.Timestamp;

import lombok.Data;

@Data
public class User {
    private Timestamp updated_at;   // 수정일
    private String user_id;         // PK
    private String user_pw;         // 암호화 비번
    private String user_name;
    private String user_type;       // 'personal', 'corporate', 'department'
    private String email;
    private String busi_num;        // 사업자회원/부서회원 자동연동
    private Integer dept_idx;       // 부서회원 자동연동
    private String dept_reg_num;    // 부서회원 가입시 폼 입력값
    private String status;          // 'WAIT', 'ACTIVE', 'REJECT'
    private  String busi_name;
    private String joined_at;
    private String department;  // 부서 (필요시)
    private Timestamp created_at;   // 생성일
    private String position;
    private String workStatus;
}
