package kr.bigdata.web.controller;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import kr.bigdata.web.mapper.PaymentMapper;

@RestController
@RequestMapping("/payment")
public class PaymentController {
	
	@Autowired
    private PaymentMapper mapper;

    @GetMapping("/check")
    public int checkPayment(@RequestParam("userId") String userId) {
        System.out.println(userId);
    	String payment = mapper.check(userId);
    	
    	System.out.println(payment);
    	
    	if(payment.equals("결제완료")) {
    		return 1;
    	}
    	
    	return 0;
    }
    
    @PostMapping("/complete")
    public int saveSimplePayment(@RequestBody Map<String, String> payload) {
    	String userId = payload.get("userId");
    	String status = payload.get("status");
    	
    	if(!"결제완료".equals(status)) {
    		return 0;
    	}
    	return mapper.complete(userId);
    }
}
