                                package kr.bigdata.web.mapper;


import java.util.List;

import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import kr.bigdata.web.entity.User;

@Mapper
public interface UserMapper {

	// 가입 신청(insert)
	void insertUser(User user);
	
    // 아이디 중복 체크
	int checkUserId(String user_id);

	// 이메일 중복 체크
    int checkUserEmail(@Param("email") String email);

    // 로그인
    User findByUserIdForLogin(String user_id);

    // 마이페이지 비밀번호 변경
    User findById(@Param("user_id") String user_id);
    
    // 비밀번호 찾기
    User findByIdAndEmail(@Param("userId") String userId, @Param("email") String email);

    // 비밀번호 변경
    void updatePassword(@Param("user_id") String user_id, @Param("user_pw") String user_pw);

    // 아이디 찾기
    String findUserIdByNameAndEmail(@Param("name") String name, @Param("email") String email);
    
    // 직원 조회
    List<User> findUsersByBusiNum(String busiNum);
    
    // 직원 정보 수정
    void updateUser(User user);
    
    // 직원 재직상태 일괄 수정
    void bulkUpdateWorkStatus(@Param("list") List<User> list);
    
    List<User> selectAll();
    
    int updateStatus(@Param("userId") String userId,
                     @Param("status") String status);
    
    
}
