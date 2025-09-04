package kr.bigdata.web.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import kr.bigdata.web.entity.TestUser;
import kr.bigdata.web.mapper.TestUserMapper;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class TestController {
	
	@Autowired
	private TestUserMapper mapper;

	@PostMapping("/test")
    public String receiveMessage(@RequestBody Map<String, String> data) {
        System.out.println("React로부터 받은 메시지: " + data.get("message"));
        return "Spring에서 잘 받았어요!";
    }
	
	@GetMapping("/all")
	public List<TestUser> getAllUsers(){
		return mapper.getAll();
	}
	
	@PostMapping("/login")
	public String login(@RequestBody TestUser user) {
	    System.out.println("입력된 ID: " + user.getId());
	    System.out.println("입력된 PW: " + user.getPw());

	    TestUser foundUser = mapper.findByIdAndPw(user);
	    if (foundUser != null) {
	        return "로그인 성공!";
	    } else {
	        return "아이디 또는 비밀번호가 올바르지 않습니다.";
	    }
	}
    
    
    
}
