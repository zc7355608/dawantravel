package com.dawantravel.vo;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class CommentVO {
    private Long id;
    private Long userId;
    private String username;
    private String nickname;
    private String avatar;
    private Long spotId;
    private String spotName;
    private Integer rating;
    private String review;
    private LocalDateTime createTime;
}
