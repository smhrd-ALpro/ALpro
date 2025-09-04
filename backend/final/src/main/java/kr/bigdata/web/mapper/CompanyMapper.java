package kr.bigdata.web.mapper;

import kr.bigdata.web.entity.Company;

import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;


@Mapper
public interface CompanyMapper {
    // [회원가입] 사업자 회원 등록
    void insertCompany(Company company);
    
    // [로그인] 로그인용 사업자 조회
    Company findByUserIdForLogin(String user_id);

    // [중복체크] 사업자번호 중복확인
    int checkBusiNum(String busi_num);

    // [중복체크] 회사 아이디 중복확인
    int checkCompanyId(String user_id);

    // 아이디 찾기
    String findCompanyIdByNameAndEmail(@Param("busiName") String busiName, @Param("email") String email);
    
	// 비밀번호 찾기
    Company findByIdAndEmail(@Param("userId") String userId, @Param("email") String email);

    // 비밀번호 변경
    void updatePassword(@Param("user_id") String user_id, @Param("user_pw") String user_pw);
    
    // 직원 가입자 관리 기업 조회
    Company findByBusiNum(String busiNum);
    
    // 직원 가입자 로그인 조회
    Company findByUserId(String user_id);

    
}
