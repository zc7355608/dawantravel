package com.dawantravel.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class GeneratePlanRequest {

    @NotNull
    private Long cityId;

    @NotNull
    @Min(1)
    @Max(5)
    private Integer days;

    /** 自然/人文/美食/综合 */
    private String preference = "综合";
}
