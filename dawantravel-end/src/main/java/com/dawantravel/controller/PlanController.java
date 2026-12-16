package com.dawantravel.controller;

import com.dawantravel.common.Result;
import com.dawantravel.dto.GeneratePlanRequest;
import com.dawantravel.security.SecurityUtil;
import com.dawantravel.service.PlanService;
import com.dawantravel.vo.PlanVO;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/plans")
@RequiredArgsConstructor
public class PlanController {

    private final PlanService planService;

    @PostMapping("/generate")
    public Result<PlanVO> generate(@Valid @RequestBody GeneratePlanRequest req) {
        Long uid = SecurityUtil.currentUserId();
        if (uid == null) return Result.error(401, "请先登录");
        return Result.success(planService.generate(uid, req));
    }

    @GetMapping
    public Result<List<PlanVO>> list() {
        Long uid = SecurityUtil.currentUserId();
        if (uid == null) return Result.error(401, "请先登录");
        return Result.success(planService.listMine(uid));
    }

    @GetMapping("/{id}")
    public Result<PlanVO> detail(@PathVariable Long id) {
        Long uid = SecurityUtil.currentUserId();
        if (uid == null) return Result.error(401, "请先登录");
        return Result.success(planService.detail(id, uid));
    }

    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        Long uid = SecurityUtil.currentUserId();
        if (uid == null) return Result.error(401, "请先登录");
        planService.delete(id, uid);
        return Result.success();
    }
}
