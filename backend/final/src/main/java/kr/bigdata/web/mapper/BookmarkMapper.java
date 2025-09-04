package kr.bigdata.web.mapper;

import kr.bigdata.web.entity.Bookmark;
import org.apache.ibatis.annotations.*;

import java.util.List;

@Mapper
public interface BookmarkMapper {
    List<Bookmark> findByUserId(@Param("userId") Long userId);

    void insertBookmark(Bookmark bookmark);

    void deleteBookmark(@Param("userId") Long userId, @Param("recordId") Long recordId);
}

