package com.dawantravel.dto;

import lombok.Data;

@Data
public class SpotQueryRequest {

    private Long cityId;

    private String category;

    /** 4.5 / 4.0 / 3.5 / null */
    private Double minRating;

    private String keyword;

    /** rating / favorite / view / priceAsc / priceDesc */
    private String sort = "rating";

    private Long current = 1L;

    private Long size = 12L;
}
