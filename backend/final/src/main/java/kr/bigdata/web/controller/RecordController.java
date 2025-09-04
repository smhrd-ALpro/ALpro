package kr.bigdata.web.controller;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import kr.bigdata.web.entity.RecordDTO;
import kr.bigdata.web.entity.User;
import kr.bigdata.web.entity.tbOutPut;
import kr.bigdata.web.mapper.RecordMapper;

@RestController
@RequestMapping("/record")
public class RecordController {

    private final CompanyController companyController;
	
	@Autowired 
	private RecordMapper mapper;

    RecordController(CompanyController companyController) {
        this.companyController = companyController;
    }
	
	@PostMapping("/user")
	public void checkUser(@RequestBody User dto) {
		
		System.out.println(dto);
		if(dto.getUser_id()!=null) {
			if(dto.getBusi_num()!=null) {
				
				mapper.selectBusiNum(dto.getBusi_num());
				
			}
			mapper.selectUserId(dto.getUser_id());
		}
	};

	@PostMapping("/record")
	public ResponseEntity<List<RecordDTO>> Record(@RequestBody Map<String, Object> payload) {
		String userId = (String) payload.get("user_id");
		System.out.println(userId);
		
		List<Integer> idxList = mapper.recordUser(userId);
		System.out.println("잘됨"+idxList.size());
		
		List<RecordDTO> outputs = mapper.recordOutput(idxList);
		System.out.println(outputs.get(0));
		
		return ResponseEntity.ok(outputs);
	} 
	
	@PostMapping("/bookmarkRecord")
	public ResponseEntity<List<RecordDTO>> bookmarkRecord(@RequestBody Map<String, Object> payload){
		String userId = (String) payload.get("user_id");
		
		List<Integer> idxList = mapper.selectBookmarkedRecords(userId);
		List<RecordDTO> bookmarked = mapper.recordOutput(idxList);
	    return ResponseEntity.ok(bookmarked);
	}
	

	@PostMapping("/bookmark")
	public ResponseEntity<String> toggleBookmark(@RequestBody Map<String, Object> payload) {
	    String userId = (String) payload.get("user_id");
	    Integer strengthIdx = (Integer) payload.get("strength_idx");

	    System.out.println("user_id = " + userId);
	    System.out.println("strength_idx = " + strengthIdx);

	    // 현재 북마크 상태 확인
	    Integer current = mapper.getBookmarkStatus(userId, strengthIdx);
	    System.out.println(current);
	    if (current == null) {
	        return ResponseEntity.badRequest().body("해당 데이터 없음");
	    }

	    if (current == 1) {
	        mapper.updateBookmark(userId, strengthIdx, 0);  // 해제
	        return ResponseEntity.ok("북마크 해제됨");
	    } else {
	        mapper.updateBookmark(userId, strengthIdx, 1);  // 설정
	        return ResponseEntity.ok("북마크 추가됨");
	    }
	}

	@PostMapping("/getBookmarkStatus")
	public ResponseEntity<Integer> getBookmarkStatus(@RequestBody Map<String, Object> payload) {
	    String userId = (String) payload.get("user_id");
	    Integer strengthIdx = (Integer) payload.get("strength_idx");

	    System.out.println("북마크 상태 확인 - user_id = " + userId);
	    System.out.println("북마크 상태 확인 - strength_idx = " + strengthIdx);

	    // 현재 북마크 상태 확인
	    Integer current = mapper.getBookmarkStatus(userId, strengthIdx);
	    System.out.println("북마크 상태: " + current);
	    
	    if (current == null) {
	        return ResponseEntity.ok(0); // 북마크되지 않은 상태로 반환
	    }

	    return ResponseEntity.ok(current);
	}

   
	
}
