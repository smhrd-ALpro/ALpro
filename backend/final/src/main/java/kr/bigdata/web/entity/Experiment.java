package kr.bigdata.web.entity;

import lombok.Data;
import java.sql.Timestamp;

@Data
public class Experiment {
    private String id;                  // 실험 ID (예: EXP-2024-001)
    private String user_id;            // 실험 수행한 사용자 ID (FK)
    private String user_type;          // personal, corporate, department

    private String alloy;              // 합금 종류
    private int temperature;           // 온도 (℃)
    private int duration;              // 처리 시간 (시간 단위)
    private double efficiency;         // 실험 결과 효율성 (%)

    private String status;             // 진행 상태: 'COMPLETED', 'PENDING' 등
    private String busi_num;           // 기업회원 연동용
    private Integer dept_idx;          // 부서회원 연동용

    private Timestamp created_at;      // 실험 생성일
    private Timestamp updated_at;      // 실험 수정일
    private String date;               // YYYY-MM-DD 포맷 (프론트 전용 표기용)

    private String detailDataJson;     // JSON으로 저장된 실험 상세 결과 (그래프, 압력, 재료 등)

    // 기계적 성질
    private Float ultimate_tensile_strength;  // 최대 인장 강도
    private Float yield_strength;            // 항복 강도
    private Float hardness;                  // 경도
    private Float elongation;                // 연신율
}
