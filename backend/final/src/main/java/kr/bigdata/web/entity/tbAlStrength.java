package kr.bigdata.web.entity;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class tbAlStrength {

    // 강도 식별자 
    private Integer strengthIdx;

    // 사업자 번호 
    private String busiNum;

    // 최대 인장 강도 
    private Float ultimateTensileStrength;

    // 항복 강도 
    private Float yieldStrength;

    // 경도 
    private Float hardness;

    // 연신률 
    private Float elongation;
    
    // 사용자 아이디
    private String userId;
	
}
