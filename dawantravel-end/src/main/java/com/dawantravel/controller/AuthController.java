package com.dawantravel.controller;

import com.dawantravel.common.Result;
import com.dawantravel.dto.LoginRequest;
import com.dawantravel.dto.RegisterRequest;
import com.dawantravel.dto.UpdateProfileRequest;
import com.dawantravel.security.SecurityUtil;
import com.dawantravel.service.UserService;
import com.dawantravel.vo.LoginVO;
import com.dawantravel.vo.UserVO;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserService userService;

    @PostMapping("/register")
    public Result<UserVO> register(@Valid @RequestBody RegisterRequest req) {
        return Result.success(userService.register(req));
    }

    @PostMapping("/login")
    public Result<LoginVO> login(@Valid @RequestBody LoginRequest req) {
        return Result.success(userService.login(req));
    }

    @GetMapping("/me")
    public Result<UserVO> me() {
        Long uid = SecurityUtil.currentUserId();
        if (uid == null) {
            return Result.error(401, "未登录");
        }
        return Result.success(userService.currentUser(uid));
    }

    @PutMapping("/profile")
    public Result<UserVO> updateProfile(@Valid @RequestBody UpdateProfileRequest req) {
        Long uid = SecurityUtil.currentUserId();
        if (uid == null) {
            return Result.error(401, "未登录");
        }
        return Result.success(userService.updateProfile(uid, req));
    }
}
