package kr.bigdata.web.service;

import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import kr.bigdata.web.entity.Answer;
import kr.bigdata.web.mapper.AnswerMapper;
import kr.bigdata.web.mapper.QuestionMapper;

@Service
public class AnswerService {

    @Autowired
    private AnswerMapper answerMapper;
    @Autowired
    private QuestionMapper questionMapper;  

    public List<Answer> list(Integer questionIdx) {
        return answerMapper.selectAnswerList(questionIdx);
    }

    @Transactional
    public Answer create(Answer a) {
        answerMapper.insertAnswer(a);
        // 답변이 달리면 문의 상태 = '답변완료'
        questionMapper.updateStatus(a.getQuestion_idx(), "답변완료");
        return a;
    }

    @Transactional
    public Answer update(Answer a) {
        answerMapper.updateAnswer(a);
        return a;
    }

    @Transactional
    public void remove(Integer answerIdx) {
        answerMapper.deleteAnswer(answerIdx);
    }
}
