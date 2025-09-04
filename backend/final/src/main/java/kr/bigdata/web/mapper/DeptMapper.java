package kr.bigdata.web.mapper;

import kr.bigdata.web.entity.Dept;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface DeptMapper {
	// 부서 등록
	int insertDept(
	        @Param("dept_reg_num") String dept_reg_num,
	        @Param("busi_num") String busi_num,
	        @Param("dept_name") String dept_name
	    );
	
    int countDeptByRegNum(String dept_reg_num);
    
    // 등록번호로 부서 단일 조회 (등록번호 인증)
    Dept selectDeptByRegNum(String dept_reg_num);
    
    int countDeptByBusiNumAndDeptName(@Param("busi_num") String busi_num, @Param("dept_name") String dept_name);

    // DeptMapper.java
    List<Dept> selectDeptByBusiNum(String busi_num);

    
    
    
    
    
}
