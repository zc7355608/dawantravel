package com.dawantravel.service;

import com.dawantravel.dto.LoginRequest;
import com.dawantravel.dto.RegisterRequest;
import com.dawantravel.dto.UpdateProfileRequest;
import com.dawantravel.entity.User;
import com.dawantravel.vo.LoginVO;
import com.dawantravel.vo.UserVO;

public interface UserService {

    UserVO register(RegisterRequest request);

    LoginVO login(LoginRequest request);

    UserVO currentUser(Long userId);

    UserVO updateProfile(Long userId, UpdateProfileRequest request);
}
