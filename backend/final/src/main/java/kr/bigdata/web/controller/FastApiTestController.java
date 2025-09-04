package kr.bigdata.web.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import kr.bigdata.web.entity.tbAlStrength;
import kr.bigdata.web.entity.tbOutPut;
import kr.bigdata.web.mapper.FastapiMapper;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/fastapi")
public class FastApiTestController {

    @Autowired
    private RestTemplate restTemplate;
    
    @PostMapping("/send")
    public ResponseEntity<String> sendToFastApi(@RequestBody Map<String, String> requestBody) {
        System.out.println("🔥 FastAPI 연동 컨트롤러 도착!");
        String fastapiUrl = "http://localhost:8000/predict";

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<Map<String, String>> entity = new HttpEntity<>(requestBody, headers);

        try {
            ResponseEntity<Map> response = restTemplate.postForEntity(fastapiUrl, entity, Map.class);
            System.out.println("🔥 FastAPI 응답 전체: " + response.getBody());

            Map<String, String> body = response.getBody();
            String result = body.get("response"); // 🔑 여기서 "response" 키로 받는지 확인!

            return ResponseEntity.ok(result);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("FastAPI 호출 실패");
        }
    }
    
    @Autowired
    private FastapiMapper mapper;
    
    // 실험실 분석 시작
    // http://localhost:8087/web/fastapi/strength
    @PostMapping("/strength")
    public tbOutPut strength(@RequestBody tbAlStrength dto) {
    	
    	tbOutPut result = new tbOutPut();
        System.out.println(dto);
        
        // user_id 검증 - 반드시 있어야 함
        if (dto.getUserId() == null || dto.getUserId().trim().isEmpty()) {
            System.out.println("❌ user_id가 없습니다!");
            return result;
        }
        
        System.out.println("✅ user_id: " + dto.getUserId());
        if (dto.getBusiNum() != null && !dto.getBusiNum().trim().isEmpty()) {
            System.out.println("✅ busi_num: " + dto.getBusiNum());
        } else {
            System.out.println("ℹ️ busi_num: 없음 (개인회원)");
        }
        
        // 1. DB 저장
        int strengthResult = mapper.strength(dto);
        
        if(strengthResult == 1) {
        	System.out.println("PK: " + dto.getStrengthIdx());
        	
        	// 2. FastAPI로 데이터 전달
        	String fastapiUrl = "http://localhost:8000/predict";
        	RestTemplate restTemplate = new RestTemplate();
        	
        	// 보낼 데이터
        	Map<String, Object> req = new HashMap<>();
        	req.put("strength_idx", dto.getStrengthIdx());
        	req.put("uts", dto.getUltimateTensileStrength());
        	req.put("ys", dto.getYieldStrength());
        	req.put("el", dto.getElongation());
        	req.put("hv", dto.getHardness());
        	
        	HttpHeaders headers = new HttpHeaders();
        	headers.setContentType(MediaType.APPLICATION_JSON);
        	
        	HttpEntity<Map<String, Object>> entity = new HttpEntity<>(req, headers);
        	
        	try {
        		// FastAPI에서 보내는 결과 
        		ResponseEntity<tbOutPut> response =
                        restTemplate.postForEntity(fastapiUrl, entity, tbOutPut.class);
        		
        		System.out.println("FastAPI 응답: " + response.getBody());
        		
        		result = response.getBody();
        		// 3. FastAPI 결과값 DB 저장 
        		
        		mapper.predict(result);
        		
        		return result;
        		
        	} catch (Exception e) {
        		e.printStackTrace();
        		return result;
        	}
        	
        }else {
        	return result;
        }
        
    }
    
}
