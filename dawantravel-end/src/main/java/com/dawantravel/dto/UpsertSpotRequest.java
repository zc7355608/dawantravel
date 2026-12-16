package com.dawantravel.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
public class UpsertSpotRequest {

    @NotBlank
    private String name;

    @NotNull
    private Long cityId;

    private String address;

    private String description;

    private String coverImage;

    private List<String> images;

    private String category;

    private String openingHours;

    private BigDecimal ticketPrice;

    private String suggestedDuration;

    private String transportation;

    private List<Long> tagIds;

    private Integer status;
}
