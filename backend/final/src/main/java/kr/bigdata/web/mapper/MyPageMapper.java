package kr.bigdata.web.mapper;

import kr.bigdata.web.entity.Experiment;
import kr.bigdata.web.entity.UserInfo;

import java.util.List;

import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

@Mapper
public interface MyPageMapper {
    // [GET] /api/mypage/user?userId={userId}
	  // 개인회원 정보 조회
    UserInfo selectUserInfo(@Param("userId") String userId);

    // 기업회원 정보 조회
    UserInfo selectCompanyInfo(@Param("busiNum") String busiNum);

    // ✅ 개인/부서 회원 실험 데이터 조회
    List<Experiment> selectExperimentsByUserId(@Param("userId") String userId);

    // ✅ 기업회원 실험 데이터 조회
    List<Experiment> selectExperimentsByCompany(@Param("busiNum") String busiNum);
	
}
