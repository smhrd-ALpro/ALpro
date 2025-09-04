package kr.bigdata.web.mapper;

import kr.bigdata.web.entity.TestUser;
import java.util.List;

import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface TestUserMapper {
    List<TestUser> getAll();
    void insertUser(TestUser user);
	TestUser findByIdAndPw(TestUser user);
    
}
