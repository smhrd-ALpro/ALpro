package kr.bigdata.web.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.*;
import java.util.*;

@Service
public class BusiApiService {

    @Value("${odcloud.api.key}")
    private String apiKey;

    /**
     * 사업자번호 실시간 진위확인 (국세청 ODcloud API)
     * @param busiNum 사업자번호(10자리)
     * @return 정상사업자(true) / 비정상(false)
     */
    public boolean isValidBusiNum(String busiNum) {
        // 1. API 엔드포인트
        String url = "https://api.odcloud.kr/api/nts-businessman/v1/status?serviceKey=" + apiKey;

        // 2. 요청 Body 준비 (JSON: { "b_no": ["사업자번호"] })
        Map<String, Object> body = new HashMap<>();
        body.put("b_no", Collections.singletonList(busiNum));

        // 3. HTTP 헤더 설정
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        // 4. 요청 Entity 구성
        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);

        // 5. RestTemplate로 API 호출
        RestTemplate restTemplate = new RestTemplate();

        try {
            ResponseEntity<Map> response = restTemplate.exchange(url, HttpMethod.POST, entity, Map.class);

            // 6. 응답 JSON 전문 로그 (디버깅용)
            System.out.println("[사업자번호 검증] 응답 JSON: " + response.getBody());

            Map<String, Object> respBody = response.getBody();

            // 7. data 필드 추출
            List<Map<String, Object>> data = (List<Map<String, Object>>) respBody.get("data");
            if (data != null && !data.isEmpty()) {
                // 8. 상태코드(b_stt_cd) 추출
                String state = (String) data.get(0).get("b_stt_cd"); // "01" == 정상
                String stateNm = (String) data.get(0).get("b_stt");  // 상태명 (예: "계속사업자")
                System.out.println("[사업자번호 검증] 상태코드: " + state + ", 상태명: " + stateNm);

                return "01".equals(state); // 정상사업자코드("01")만 true
            } else {
                // data가 비었을 때
                System.out.println("[사업자번호 검증] 응답 data 필드 없음 or 빈 배열");
            }
        } catch (Exception e) {
            // 예외 로그 전체 출력
            System.out.println("[사업자번호 검증] API 호출 중 예외 발생");
            e.printStackTrace();
        }
        // 실패 시 false 반환
        return false;
    }
}
