package com.dawantravel.vo;

import lombok.Data;

import java.util.List;
import java.util.Map;

@Data
public class DashboardVO {
    private long spotCount;
    private long cityCount;
    private long userCount;
    private long commentCount;
    private long favoriteCount;
    private long ratingCount;
    private long viewCount;
    private List<Map<String, Object>> visitTrend7d;
    private List<Map<String, Object>> topSpots;
}
