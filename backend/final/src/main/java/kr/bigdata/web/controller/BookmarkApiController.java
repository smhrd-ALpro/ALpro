/*
 * package kr.bigdata.web.controller;
 * 
 * import kr.bigdata.web.entity.Bookmark; import
 * kr.bigdata.web.service.BookmarkService; import
 * org.springframework.beans.factory.annotation.Autowired; import
 * org.springframework.web.bind.annotation.*;
 * 
 * import java.util.List;
 * 
 * @RestController
 * 
 * @RequestMapping("/web/api") public class BookmarkApiController {
 * 
 * @Autowired private BookmarkService bookmarkService;
 * 
 * // 북마크 목록 조회
 * 
 * @GetMapping("/bookmarks") public List<Bookmark> getBookmarks(@RequestParam
 * Long userId) { return bookmarkService.getBookmarksByUserId(userId); }
 * 
 * // 북마크 추가
 * 
 * @PostMapping("/bookmarks") public void addBookmark(@RequestBody Bookmark
 * bookmark) { bookmarkService.addBookmark(bookmark); }
 * 
 * // 북마크 삭제
 * 
 * @DeleteMapping("/bookmarks") public void removeBookmark(@RequestParam Long
 * userId, @RequestParam Long recordId) { bookmarkService.removeBookmark(userId,
 * recordId); } }
 * 
 */