package kr.bigdata.web.entity;



import lombok.Data;
import java.util.Map;
import java.util.List;

@Data
public class DetailData {

    // 조성비 차트용 데이터
    private Map<String, Double> compositionChart; // 예: {"Al": 91.0, "Si": 4.5, "Cu": 2.5}

    // 투과율, 열처리 조건 등 시각화용
    private List<TransmissionEntry> transmissionData;
}

