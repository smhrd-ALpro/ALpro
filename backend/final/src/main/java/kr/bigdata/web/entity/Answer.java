package kr.bigdata.web.entity;

import java.sql.Timestamp;
import lombok.Data;

/** tb_answer 매핑 엔티티 – DB 컬럼 순서 준수 */
@Data
public class Answer {

    private Integer answer_idx;      // PK
    private Integer question_idx;    // FK → tb_question
    private String  answer_content;
    private String  answer_file;     // 첨부 URL
    private Timestamp created_at;    // 작성일
    private String  admin_id;        // 작성자(관리자) ID
    
    
    
    
    public Integer getId()         { return answer_idx; }
    public String  getContent()    { return answer_content; }
    public String  getFileUrl()    { return answer_file; }
    public String  getAuthorId()   { return admin_id;    }
}
