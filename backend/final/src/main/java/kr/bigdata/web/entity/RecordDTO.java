package kr.bigdata.web.entity;

import java.math.BigDecimal;
import java.sql.Timestamp;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class RecordDTO {

	// 출력 식별자 
    private Integer output_idx;

    // 입력 강도 식별자 
    private Integer strength_idx;

    // 최대인장강도 결과 
    private String ultimate_tensile_strength_result;

    // 항복강도 결과 
    private String yield_strength_result;

    // 경도 결과 
    private String hardness_result;

    // 연신율 결과 
    private String elongation_result;

    // 용체화 1차 온도 
    private BigDecimal first_temperature;

    // 용체화 1차 시간 
    private BigDecimal first_time;

    // 용체화 2차 온도 
    private BigDecimal second_temperature;

    // 용체화 2차 시간 
    private BigDecimal second_time;

    // 시효처리 온도 
    private BigDecimal aging_temperature;

    // 시효처리 시간 
    private BigDecimal aging_time;

    // 추가 학습 유무 
    private String additional_learning;

    // 알루미늄 
    private BigDecimal al;

    // 규소 
    private BigDecimal si;

    // 구리 
    private BigDecimal cu;

    // 철 
    private BigDecimal fe;

    // 마그네슘 
    private BigDecimal mg;

    // 망간 
    private BigDecimal mn;

    // 스칸듐 
    private BigDecimal sc;

    // 지르코늄 
    private BigDecimal zr;

    // 아연 
    private BigDecimal zn;

    // 티타늄 
    private BigDecimal ti;

    // 스트론튬 
    private BigDecimal sr;

    // 니켈 
    private BigDecimal ni;

    // 세륨 
    private BigDecimal ce;
    
    //error
    private BigDecimal error;
    
    //r2_score
    private BigDecimal r2_score;
    
    //mse
    private BigDecimal mse;
    
    //mae
    private BigDecimal mae;
    
    // 검색 시간 (생성일)
    private Timestamp search_time;
    
    // 생성일 (별칭)
    private Timestamp created_at;
	
	
}
