package kr.bigdata.web.mapper;

import java.util.List;

import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import kr.bigdata.web.entity.Record;
import kr.bigdata.web.entity.RecordDTO;
import kr.bigdata.web.entity.tbOutPut;

@Mapper
public interface RecordMapper {

	void selectBusiNum(String busi_num);

	void selectUserId(String user_id);
	
	List<Integer> recordUser(String userId);

	List<RecordDTO> recordOutput(List<Integer> idxList);

	Integer getBookmarkStatus(String userId, Integer strengthIdx);

	void updateBookmark(@Param("userId") String userId,
            @Param("strengthIdx") Integer strengthIdx,
            @Param("num") int num);

	List<Integer> selectBookmarkedRecords(String userId);

	List<Record> findByUserId(Long userId);

}
