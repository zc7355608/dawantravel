package com.dawantravel.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.dawantravel.dto.LoginRequest;
import com.dawantravel.dto.RegisterRequest;
import com.dawantravel.dto.UpdateProfileRequest;
import com.dawantravel.entity.User;
import com.dawantravel.exception.BusinessException;
import com.dawantravel.mapper.UserMapper;
import com.dawantravel.service.UserService;
import com.dawantravel.util.JwtUtil;
import com.dawantravel.vo.LoginVO;
import com.dawantravel.vo.UserVO;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.time.Duration;
import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final RedisTemplate<String, Object> redisTemplate;

    @Override
    public UserVO register(RegisterRequest req) {
        // 唯一性校验
        Long usernameCount = userMapper.selectCount(new LambdaQueryWrapper<User>().eq(User::getUsername, req.getUsername()));
        if (usernameCount > 0) {
            throw new BusinessException(409, "用户名已被占用");
        }
        Long emailCount = userMapper.selectCount(new LambdaQueryWrapper<User>().eq(User::getEmail, req.getEmail()));
        if (emailCount > 0) {
            throw new BusinessException(409, "邮箱已被注册");
        }

        User user = new User();
        user.setUsername(req.getUsername());
        user.setEmail(req.getEmail());
        user.setPassword(passwordEncoder.encode(req.getPassword()));
        user.setNickname(StringUtils.hasText(req.getNickname()) ? req.getNickname() : req.getUsername());
        user.setRole(0);
        user.setAvatar("https://api.dicebear.com/7.x/avataaars/svg?seed=" + req.getUsername());
        userMapper.insert(user);
        return toVO(user);
    }

    @Override
    public LoginVO login(LoginRequest req) {
        User user = userMapper.selectOne(new LambdaQueryWrapper<User>()
                .eq(User::getUsername, req.getAccount())
                .or().eq(User::getEmail, req.getAccount())
                .last("LIMIT 1"));
        if (user == null) {
            throw new BusinessException(401, "用户不存在");
        }
        if (!passwordEncoder.matches(req.getPassword(), user.getPassword())) {
            throw new BusinessException(401, "密码错误");
        }
        String token = jwtUtil.generate(user.getId(), user.getUsername(), user.getRole());
        cacheUserSimple(user);
        return new LoginVO(token, toVO(user));
    }

    @Override
    public UserVO currentUser(Long userId) {
        User user = userMapper.selectById(userId);
        if (user == null) {
            throw new BusinessException(404, "用户不存在");
        }
        return toVO(user);
    }

    @Override
    public UserVO updateProfile(Long userId, UpdateProfileRequest req) {
        User user = userMapper.selectById(userId);
        if (user == null) {
            throw new BusinessException(404, "用户不存在");
        }
        if (StringUtils.hasText(req.getNickname())) {
            user.setNickname(req.getNickname());
        }
        if (StringUtils.hasText(req.getAvatar())) {
            user.setAvatar(req.getAvatar());
        }
        if (StringUtils.hasText(req.getNewPassword())) {
            if (!StringUtils.hasText(req.getOldPassword())
                    || !passwordEncoder.matches(req.getOldPassword(), user.getPassword())) {
                throw new BusinessException(400, "原密码错误");
            }
            user.setPassword(passwordEncoder.encode(req.getNewPassword()));
        }
        userMapper.updateById(user);
        cacheUserSimple(user);
        return toVO(user);
    }

    private void cacheUserSimple(User user) {
        Map<String, Object> map = new HashMap<>();
        map.put("nickname", user.getNickname());
        map.put("avatar", user.getAvatar());
        map.put("role", user.getRole());
        redisTemplate.opsForValue().set("user:simple:" + user.getId(), map, Duration.ofHours(24));
    }

    public static UserVO toVO(User u) {
        if (u == null) return null;
        UserVO v = new UserVO();
        v.setId(u.getId());
        v.setUsername(u.getUsername());
        v.setEmail(u.getEmail());
        v.setNickname(u.getNickname());
        v.setAvatar(u.getAvatar());
        v.setRole(u.getRole());
        v.setCreateTime(u.getCreateTime());
        return v;
    }
}
