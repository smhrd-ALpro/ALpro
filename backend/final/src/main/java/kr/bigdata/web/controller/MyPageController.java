package kr.bigdata.web.controller;

import kr.bigdata.web.entity.Experiment;
import kr.bigdata.web.entity.UserInfo;
import kr.bigdata.web.service.MyPageService;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

// 마이페이지 관련 API 컨트롤러
@RestController
@RequestMapping("/api/mypage")
@CrossOrigin(origins = "http://localhost:3000")
public class MyPageController {
    @Autowired
    private MyPageService myPageService;

    /**	개인회원 전용
     * [GET] 'http://localhost:8087/web/api/mypage/user'
     * 마이페이지 - 사용자 정보 조회 엔드포인트
     */
    @GetMapping("/user")
    public UserInfo getUserInfo(@RequestParam String userId) {
    	return myPageService.getUserInfo(userId);
    }
    
    // 기업회원 전용
    @GetMapping("/company")
    public UserInfo getCompanyInfo(@RequestParam("busiNum") String busiNum) {
        return myPageService.getCompanyInfo(busiNum);
    }
    
    /** ✅ 개인회원/부서회원 실험 목록 조회 */
    @GetMapping("/experiments/user")
    public List<Experiment> getUserExperiments(@RequestParam String userId) {
        return myPageService.getUserExperiments(userId);
    }

    /** ✅ 기업회원 실험 목록 조회 */
    @GetMapping("/experiments/company")
    public List<Experiment> getCompanyExperiments(@RequestParam String busiNum) {
        return myPageService.getCompanyExperiments(busiNum);
    }
        
}
