package com.dawantravel.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class LoginRequest {

    /** 用户名或邮箱 */
    @NotBlank
    private String account;

    @NotBlank
    private String password;
}
