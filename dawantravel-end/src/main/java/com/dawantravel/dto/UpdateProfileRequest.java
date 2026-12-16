package com.dawantravel.dto;

import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UpdateProfileRequest {

    @Size(max = 50)
    private String nickname;

    @Size(max = 500)
    private String avatar;

    /** 如果要改密码, 同时传 oldPassword + newPassword */
    private String oldPassword;

    @Size(min = 6, max = 50)
    private String newPassword;
}
