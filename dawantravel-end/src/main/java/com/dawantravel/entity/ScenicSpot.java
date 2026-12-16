package com.dawantravel.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@TableName("scenic_spot")
public class ScenicSpot {

    @TableId(type = IdType.AUTO)
    private Long id;

    private String name;

    private Long cityId;

    private String address;

    private String description;

    private String coverImage;

    /** JSON 数组字符串 */
    private String images;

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

    private LocalDateTime createTime;

    private LocalDateTime updateTime;
}
