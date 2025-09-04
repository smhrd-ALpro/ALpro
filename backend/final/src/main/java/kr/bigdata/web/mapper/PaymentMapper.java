package kr.bigdata.web.mapper;

import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface PaymentMapper {

	String check(String userId);

	int complete(String userId);
	
	
    
}

