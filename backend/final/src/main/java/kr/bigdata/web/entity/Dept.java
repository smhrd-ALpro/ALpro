package kr.bigdata.web.entity;

import lombok.Data;

@Data
public class Dept {
	    private int dept_idx;           // 관리용 순번(PK, AUTO_INCREMENT)
	    private String dept_reg_num;     // 실제 부서 등록번호(부서 가입시 입력/검증, 고유값)
	    private String busi_num;        // 사업자번호(FK, 회사)
	    private String dept_name;       // 부서명
	    
	    // 부서정보 + 프리뷰용
	    private String busi_name;
	    private String busi_tel;
}
