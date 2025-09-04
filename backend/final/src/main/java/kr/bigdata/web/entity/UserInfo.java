package kr.bigdata.web.entity;

import lombok.Data;

@Data
public class UserInfo {
	private String userId;
    private String userName;
    private String email;
    private String userType;
    private String createdAt;

    // 회사정보
    private String busiName;
    private String busiNum;
    private String busiTel;
    private String busiAddr;

    // 부서정보
    private String deptName;
    private String deptRegNum;
	
}
