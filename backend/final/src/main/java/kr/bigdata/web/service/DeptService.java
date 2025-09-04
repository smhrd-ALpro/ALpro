package kr.bigdata.web.service;

import kr.bigdata.web.entity.Dept;
import kr.bigdata.web.mapper.DeptMapper;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;


@Service
public class DeptService {
	private static final Logger logger = LoggerFactory.getLogger(DeptService.class);
	
	
    @Autowired
    private DeptMapper deptMapper;
    
    
    
    
    /**
     * 부서 등록번호 발급 (사업자 관리화면에서 사용)
     */
    public String registerDept(String busi_num, String dept_name) {
    	// (1) 회사 안에서 부서명 중복 체크
        int exists = deptMapper.countDeptByBusiNumAndDeptName(busi_num, dept_name);
        if (exists > 0) throw new RuntimeException("동일 회사에 이미 존재하는 부서명입니다.");

        // (2) 등록번호 랜덤 발급(중복 방지)
        String dept_reg_num;
        do {
            dept_reg_num = generateRandomCode(8);
        } while (deptMapper.countDeptByRegNum(dept_reg_num) > 0);

        deptMapper.insertDept(dept_reg_num, busi_num, dept_name);
        logger.info("등록번호 >> ", dept_reg_num);
        return dept_reg_num;
    }

    /**
     * 등록번호로 부서(및 회사) 정보 조회
     */
    public Dept getDeptByRegNum(String dept_reg_num) {
        return deptMapper.selectDeptByRegNum(dept_reg_num);
    }
    
    

    private String generateRandomCode(int len) {
        String chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < len; i++)
            sb.append(chars.charAt((int) (Math.random() * chars.length())));
        return sb.toString();
    }
    
    public List<Dept> getDeptsByBusiNum(String busi_num) {
        return deptMapper.selectDeptByBusiNum(busi_num);
    }
    
    
    
}