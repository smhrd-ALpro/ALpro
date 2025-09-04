package kr.bigdata.web.mapper;

import org.apache.ibatis.annotations.Mapper;

import kr.bigdata.web.entity.tbAlStrength;
import kr.bigdata.web.entity.tbOutPut;

@Mapper
public interface FastapiMapper {

	int strength(tbAlStrength dto);

	void predict(tbOutPut result);
	

}
