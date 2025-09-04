package kr.bigdata.web.mapper;

import kr.bigdata.web.entity.Question;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface QuestionMapper {

    /** 전체 목록 (최신순) */
    List<Question> selectQuestionList();

    /** 단건 조회 */
    Question selectQuestionByIdx(Integer questionIdx);

    /** 등록 */
    int insertQuestion(Question q);

    /** 수정 */
    int updateQuestion(Question q);

    /** 삭제 */
    int deleteQuestion(Integer questionIdx);
    
    int updateStatus(@Param("questionIdx") Integer questionIdx,
            @Param("status")      String  status);
}
