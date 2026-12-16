package com.dawantravel.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("travel_plan")
public class TravelPlan {

    @TableId(type = IdType.AUTO)
    private Long id;

    private Long userId;

    private Long cityId;

    private String title;

    private Integer days;

    /** JSON 字符串 */
    private String planData;

    private LocalDateTime createTime;

    private LocalDateTime updateTime;
}
