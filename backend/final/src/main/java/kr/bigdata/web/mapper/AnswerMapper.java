package kr.bigdata.web.mapper;

import java.util.List;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import kr.bigdata.web.entity.Answer;

@Mapper
public interface AnswerMapper {

    /** 특정 질문의 답변 목록 (최신순) */
	  List<Answer> selectAnswerList(@Param("questionIdx") Integer questionIdx);

    /** 답변 등록 */
    void insertAnswer(Answer answer);

    /** 답변 수정 */
    void updateAnswer(Answer answer);

    /** 답변 삭제 */
    void deleteAnswer(Integer answer_idx);
}
