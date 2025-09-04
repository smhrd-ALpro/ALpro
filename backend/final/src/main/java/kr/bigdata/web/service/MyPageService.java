package kr.bigdata.web.service;

import kr.bigdata.web.entity.Experiment;
import kr.bigdata.web.entity.UserInfo;
import kr.bigdata.web.mapper.MyPageMapper;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class MyPageService {
	
	private static final Logger logger = LoggerFactory.getLogger(MyPageService.class);
	
	
    @Autowired
    private MyPageMapper myPageMapper;

    // [GET] /api/mypage/user?userId={userId}
    public UserInfo getUserInfo(String userId) {
    	logger.info(userId);
        return myPageMapper.selectUserInfo(userId);
    }
    
    
    // [GET] /api/mypage/company?busiNum={busiNum}
    public UserInfo getCompanyInfo(String busiNum) {
        logger.info("Fetching company info for busiNum: {}", busiNum);
        return myPageMapper.selectCompanyInfo(busiNum);
    
    
    }
    
    
    // ✅ [GET] /api/mypage/experiments/user
    public List<Experiment> getUserExperiments(String userId) {
        logger.info("Fetching experiment list for userId: {}", userId);
        List<Experiment> experiments = myPageMapper.selectExperimentsByUserId(userId);
        logger.info("Found {} experiments for user {}", experiments.size(), userId);
        experiments.forEach(exp -> {
            logger.info("Experiment data: id={}, alloy={}, mechanicalProperties=[tensile={}, yield={}, hardness={}, elongation={}]",
                exp.getId(),
                exp.getAlloy(),
                exp.getUltimate_tensile_strength(),
                exp.getYield_strength(),
                exp.getHardness(),
                exp.getElongation()
            );
        });
        return experiments;
    }

    // ✅ [GET] /api/mypage/experiments/company
    public List<Experiment> getCompanyExperiments(String busiNum) {
        logger.info("Fetching experiment list for company busiNum: {}", busiNum);
        List<Experiment> experiments = myPageMapper.selectExperimentsByCompany(busiNum);
        logger.info("Found {} experiments for company {}", experiments.size(), busiNum);
        experiments.forEach(exp -> {
            logger.info("Experiment data: id={}, alloy={}, mechanicalProperties=[tensile={}, yield={}, hardness={}, elongation={}]",
                exp.getId(),
                exp.getAlloy(),
                exp.getUltimate_tensile_strength(),
                exp.getYield_strength(),
                exp.getHardness(),
                exp.getElongation()
            );
        });
        return experiments;
    }
}