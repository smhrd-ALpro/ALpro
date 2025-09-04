/*
 * package kr.bigdata.web.controller;
 * 
 * import java.util.List;
 * 
 * import org.springframework.web.bind.annotation.DeleteMapping; import
 * org.springframework.web.bind.annotation.GetMapping; import
 * org.springframework.web.bind.annotation.PostMapping; import
 * org.springframework.web.bind.annotation.RequestBody; import
 * org.springframework.web.bind.annotation.RequestMapping; import
 * org.springframework.web.bind.annotation.RequestParam; import
 * org.springframework.web.bind.annotation.RestController;
 * 
 * import kr.bigdata.web.entity.Bookmark; import
 * kr.bigdata.web.service.RecordService; import lombok.RequiredArgsConstructor;
 * 
 * @RestController
 * 
 * @RequestMapping("/web/api")
 * 
 * @RequiredArgsConstructor public class RecordApiController {
 * 
 * private final RecordService recordService;
 * 
 * // 전체 실험 기록 조회
 * 
 * @GetMapping("/records") public List<Record> getRecords(@RequestParam Long
 * userId) { return recordService.getRecordsByUserId(userId); }
 * 
 * // 북마크 조회
 * 
 * @GetMapping("/bookmarks") public List<Bookmark> getBookmarks(@RequestParam
 * Long userId) { return recordService.getBookmarksByUserId(userId); }
 * 
 * // 북마크 추가
 * 
 * @PostMapping("/bookmarks") public void addBookmark(@RequestBody Bookmark
 * bookmark) { recordService.addBookmark(bookmark); }
 * 
 * // 북마크 삭제
 * 
 * @DeleteMapping("/bookmarks") public void removeBookmark(@RequestParam Long
 * userId, @RequestParam Long recordId) { recordService.removeBookmark(userId,
 * recordId); } }
 */
