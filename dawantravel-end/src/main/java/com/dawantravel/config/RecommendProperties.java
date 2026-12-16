package com.dawantravel.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Data
@Configuration
@ConfigurationProperties(prefix = "recommend")
public class RecommendProperties {
    private double userCfWeight = 0.6;
    private double itemCfWeight = 0.4;
    private double similarityThreshold = 0.2;
    private int userCfK = 10;
    private int personalListSize = 10;
    private int similarListSize = 6;
    private int guessListSize = 6;
    private int hotListSize = 20;
    private int diversityMaxPerCity = 3;
    private int diversityMaxPerCategory = 3;
    private int coldStartRatingThreshold = 3;
}
