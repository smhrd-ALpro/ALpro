package kr.bigdata.web.service;

import kr.bigdata.web.entity.Record;
import kr.bigdata.web.mapper.RecordMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class RecordService {

    @Autowired
    private RecordMapper recordMapper;

    public List<Record> getRecordsByUserId(Long userId) {
        return recordMapper.findByUserId(userId);
    }
}
