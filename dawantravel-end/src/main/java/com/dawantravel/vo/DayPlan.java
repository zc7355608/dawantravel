package com.dawantravel.vo;

import lombok.Data;

import java.util.List;

@Data
public class DayPlan {
    private Integer day;
    private String theme;
    private List<SpotVO> spots;
}
