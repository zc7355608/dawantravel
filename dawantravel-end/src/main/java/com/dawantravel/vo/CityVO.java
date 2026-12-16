package com.dawantravel.vo;

import lombok.Data;

import java.util.List;

@Data
public class CityVO {
    private Long id;
    private String name;
    private String description;
    private String coverImage;
    private Integer sortOrder;
    /** 该城市 Top10 景点（仅城市详情时填充） */
    private List<SpotVO> hotSpots;
}
