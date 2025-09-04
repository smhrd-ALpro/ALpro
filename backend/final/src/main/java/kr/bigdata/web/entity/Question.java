package kr.bigdata.web.entity;

import java.sql.Timestamp;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonProperty;

import lombok.Data;

@Data
public class Question {
	
	private Integer id;            // question_idx
	@JsonProperty("authorId") 
    private String  authorId;      // user_id
    private String  title;         // question_title
    private String  content;       // question_content
    private String  fileUrl;       // question_file
    private Timestamp createdAt;   // created_at
    
    /* ↓ 옵션: 답변 목록을 묶어 올 때 */
    private List<Answer> replies;
    private String status;           // '답변대기'·'처리중'·'답변완료' 등
    
    
}
