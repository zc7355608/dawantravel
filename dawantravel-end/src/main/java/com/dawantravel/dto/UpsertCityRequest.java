package com.dawantravel.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class UpsertCityRequest {

    @NotBlank
    private String name;

    private String description;

    private String coverImage;

    private Integer sortOrder;
}
