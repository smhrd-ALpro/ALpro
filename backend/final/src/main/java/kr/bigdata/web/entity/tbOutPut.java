package kr.bigdata.web.entity;

import java.math.BigDecimal;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class tbOutPut {

	// 출력 식별자 
    private Integer outputIdx;

    // 입력 강도 식별자 
    private Integer strengthIdx;

    // 최대인장강도 결과 
    private String ultimateTensileStrengthResult;

    // 항복강도 결과 
    private String yieldStrengthResult;

    // 경도 결과 
    private String hardnessResult;

    // 연신율 결과 
    private String elongationResult;

    // 용체화 1차 온도 
    private BigDecimal firstTemperature;

    // 용체화 1차 시간 
    private BigDecimal firstTime;

    // 용체화 2차 온도 
    private BigDecimal secondTemperature;

    // 용체화 2차 시간 
    private BigDecimal secondTime;

    // 시효처리 온도 
    private BigDecimal agingTemperature;

    // 시효처리 시간 
    private BigDecimal agingTime;

    // 추가 학습 유무 
    private String additionalLearning;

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
	
	
}
