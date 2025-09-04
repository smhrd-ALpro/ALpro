package kr.bigdata.web.entity;

import lombok.Data;

@Data
public class Record {
    private Long id;
    private String title;
    private String composition;
    private String date;
    private Double temperature;
    private String duration;
    private Double hardness;
    private Integer aiScore;
    private String casting;
    private String solution;
    private String aging1;
    private String aging3;

    private MechanicalProperties mechanicalProperties;
    private DetailData detailData;
}
