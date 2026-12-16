package com.dawantravel.security;

import com.dawantravel.common.Result;
import com.dawantravel.common.ResultCode;
import com.dawantravel.config.JwtProperties;
import com.dawantravel.util.JwtUtil;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.jsonwebtoken.Claims;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Slf4j
@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtUtil jwtUtil;
    private final JwtProperties jwtProperties;
    private final RedisTemplate<String, Object> redisTemplate;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain chain) throws ServletException, IOException {
        String header = request.getHeader(jwtProperties.getHeader());
        if (!StringUtils.hasText(header) || !header.startsWith(jwtProperties.getPrefix())) {
            chain.doFilter(request, response);
            return;
        }

        String token = header.substring(jwtProperties.getPrefix().length()).trim();
        try {
            Claims claims = jwtUtil.parse(token);
            Long userId = claims.get("uid", Long.class);
            String username = claims.get("username", String.class);
            Integer role = claims.get("role", Integer.class);

            // 简单反查 DB 重新构造 LoginUser（保证最新状态）
            com.dawantravel.entity.User user = new com.dawantravel.entity.User();
            user.setId(userId);
            user.setUsername(username);
            user.setRole(role == null ? 0 : role);

            // 优先从 Redis 取更完整的信息（昵称/头像）
            Object cached = redisTemplate.opsForValue().get("user:simple:" + userId);
            if (cached instanceof java.util.Map<?, ?> map) {
                Object nick = map.get("nickname");
                Object avatar = map.get("avatar");
                if (nick != null) user.setNickname(nick.toString());
                if (avatar != null) user.setAvatar(avatar.toString());
            }

            LoginUser loginUser = new LoginUser(user);
            UsernamePasswordAuthenticationToken auth =
                    new UsernamePasswordAuthenticationToken(loginUser, null, loginUser.getAuthorities());
            auth.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
            SecurityContextHolder.getContext().setAuthentication(auth);
        } catch (Exception e) {
            log.debug("JWT parse failed: {}", e.getMessage());
            writeUnauthorized(response, "token 无效或已过期");
            return;
        }

        chain.doFilter(request, response);
    }

    private void writeUnauthorized(HttpServletResponse response, String msg) throws IOException {
        response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding("UTF-8");
        Result<Void> body = Result.error(ResultCode.UNAUTHORIZED, msg);
        response.getWriter().write(objectMapper.writeValueAsString(body));
    }
}
