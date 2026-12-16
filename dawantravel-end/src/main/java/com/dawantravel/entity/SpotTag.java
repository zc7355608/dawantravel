package com.dawantravel.entity;

import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

@Data
@TableName("spot_tag")
public class SpotTag {

    private Long spotId;
    private Long tagId;
}
