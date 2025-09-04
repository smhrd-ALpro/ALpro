package kr.bigdata.web.controller;

import kr.bigdata.web.entity.Dept;
import kr.bigdata.web.service.DeptService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;


//SLF4J Logger 임포트
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;


// 부서 관리 관련 API (등록번호 발급 등)
@RestController
@RequestMapping("/controller/api/department")
@CrossOrigin
public class DeptController {
	
	private static final Logger logger = LoggerFactory.getLogger(DeptController.class);
	
    @Autowired
    private DeptService deptService;

    // (관리자/기업) 부서 등록 (등록번호 자동 발급)
    // POST 'http://localhost:8087/web/controller/api/department/register'
    @PostMapping("/register")
    public ResponseEntity<String> registerDept(@RequestParam String busi_num, @RequestParam String dept_name) {
        String regNum = deptService.registerDept(busi_num, dept_name);
        return ResponseEntity.ok(regNum);
    }

    /**
     * 부서 등록번호로 부서 단건 조회(=등록번호 인증, 회원가입용)
     * GET 'http://localhost:8087/web/controller/api/department/info?dept_reg_num=xxx'
     */
    @GetMapping("/info")
    public ResponseEntity<?> deptInfo(@RequestParam String dept_reg_num) {
    	        logger.info("부서 등록번호 인증 요청: {}", dept_reg_num);
    	        Dept dept = deptService.getDeptByRegNum(dept_reg_num);
    	        if (dept == null) {
    	            logger.warn("유효하지 않은 부서 등록번호: {}", dept_reg_num);
    	            return ResponseEntity.ok(null);
    	            
    	        }
    	        // 회사명/연락처/부서명/부서코드/사업자번호 모두 전달!
    	        return ResponseEntity.ok(Map.of(
    	            "dept_idx", dept.getDept_idx(),
    	            "dept_name", dept.getDept_name(),
    	            "dept_reg_num", dept.getDept_reg_num(),
    	            "busi_num", dept.getBusi_num(),
    	            "busi_name", dept.getBusi_name()
    	        ));
    	    }
    
    /**
     * 부서 등록번호로 부서 단건 조회(=등록번호 인증, 회원가입용)
     * GET 'http://localhost:8087/web/controller/api/department/list'
     */
    @GetMapping("/list")
    public ResponseEntity<List<Dept>> getDeptList(@RequestParam String busi_num) {
        List<Dept> depts = deptService.getDeptsByBusiNum(busi_num);
        return ResponseEntity.ok(depts);
    }
    

    
    
}
