package kr.bigdata.web.entity;

import lombok.Data;

@Data
public class Bookmark {
    private Long id;
    private Long userId;
    private Long recordId;
}

