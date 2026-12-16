package com.dawantravel.vo;

import lombok.Data;

import java.util.List;

@Data
public class PlanVO {
    private Long id;
    private Long userId;
    private Long cityId;
    private String cityName;
    private String title;
    private Integer days;
    private List<DayPlan> dayPlans;
}
