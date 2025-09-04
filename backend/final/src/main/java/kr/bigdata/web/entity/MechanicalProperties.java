package kr.bigdata.web.entity;



import lombok.Data;

@Data
public class MechanicalProperties {
    private Double tensileStrength; // 인장강도
    private Double yieldStrength;   // 항복강도
    private Double hardness;        // 경도
    private Double elongation;      // 연신율
}

