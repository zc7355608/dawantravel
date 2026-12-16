package com.dawantravel.vo;

import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
public class SpotVO {
    private Long id;
    private String name;
    private Long cityId;
    private String cityName;
    private String address;
    private String description;
    private String coverImage;
    private List<String> images;
    private String category;
    private String openingHours;
    private BigDecimal ticketPrice;
    private String suggestedDuration;
    private String transportation;
    private BigDecimal avgRating;
    private Integer ratingCount;
    private Integer favoriteCount;
    private Integer viewCount;
    private Integer status;
    private List<TagVO> tags;
    /** 当前用户是否已收藏（仅登录后访问时填充） */
    private Boolean favorited;
}
