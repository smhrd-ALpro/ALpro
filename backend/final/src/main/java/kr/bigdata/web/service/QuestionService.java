package kr.bigdata.web.service;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import kr.bigdata.web.entity.Question;
import kr.bigdata.web.mapper.QuestionMapper;

@Service
public class QuestionService {

    @Autowired
    private QuestionMapper questionMapper;
    @Autowired
    private  AnswerService  answerService;

    public List<Question> getAll() {
        return questionMapper.selectQuestionList();
    }

    public Question getByIdx(Integer idx) {
        Question q = questionMapper.selectQuestionByIdx(idx);
        q.setReplies(answerService.list(idx));   // ✅ Null 방지
        return q;
    }

    @Transactional
    public Question create(Question q) {
    	if (q.getStatus() == null) q.setStatus("답변대기");
        questionMapper.insertQuestion(q);
        return q;
    }

    @Transactional
    public Question update(Question q) {
        questionMapper.updateQuestion(q);
        return questionMapper.selectQuestionByIdx(q.getId());
    }

    @Transactional
    public void remove(Integer idx) {
        questionMapper.deleteQuestion(idx);
    }
}
