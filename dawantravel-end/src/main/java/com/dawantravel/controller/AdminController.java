package com.dawantravel.controller;

import com.dawantravel.common.Result;
import com.dawantravel.service.AdminService;
import com.dawantravel.vo.CommentVO;
import com.dawantravel.vo.DashboardVO;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/dashboard")
    public Result<DashboardVO> dashboard() {
        return Result.success(adminService.dashboard());
    }

    @GetMapping("/comments")
    public Result<List<CommentVO>> comments() {
        return Result.success(adminService.listAllComments());
    }

    @DeleteMapping("/comments/{id}")
    public Result<Void> deleteComment(@PathVariable Long id) {
        adminService.deleteComment(id);
        return Result.success();
    }
}
