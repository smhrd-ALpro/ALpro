package kr.bigdata.web.entity;



import lombok.Data;

@Data
public class TransmissionEntry {
    private String temp;    // 온도 단계명 또는 구분자
    private Double solution; // 용체화처리 비율
    private Double aging1;   // 시효경화 1
    private Double aging2;   // 시효경화 2
}

