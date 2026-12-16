package com.dawantravel.security;

import com.dawantravel.entity.User;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

public final class SecurityUtil {

    private SecurityUtil() {}

    public static User currentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || !(auth.getPrincipal() instanceof LoginUser lu)) {
            return null;
        }
        return lu.getUser();
    }

    public static Long currentUserId() {
        User u = currentUser();
        return u == null ? null : u.getId();
    }

    public static boolean isAdmin() {
        User u = currentUser();
        return u != null && u.getRole() != null && u.getRole() == 1;
    }
}
