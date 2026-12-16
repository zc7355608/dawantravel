package com.dawantravel.controller;

import com.dawantravel.common.PageResult;
import com.dawantravel.common.Result;
import com.dawantravel.dto.RatingRequest;
import com.dawantravel.dto.SpotQueryRequest;
import com.dawantravel.dto.UpsertSpotRequest;
import com.dawantravel.security.SecurityUtil;
import com.dawantravel.service.SpotService;
import com.dawantravel.vo.RatingVO;
import com.dawantravel.vo.SpotVO;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/spots")
@RequiredArgsConstructor
public class SpotController {

    private final SpotService spotService;

    @GetMapping
    public Result<PageResult<SpotVO>> page(SpotQueryRequest query) {
        Long uid = SecurityUtil.currentUserId();
        return Result.success(spotService.page(query, uid));
    }

    @GetMapping("/hot")
    public Result<List<SpotVO>> hot(@RequestParam(defaultValue = "20") Integer n) {
        return Result.success(spotService.hotTopN(n));
    }

    @GetMapping("/favorites")
    public Result<List<SpotVO>> favorites() {
        Long uid = SecurityUtil.currentUserId();
        if (uid == null) return Result.error(401, "请先登录");
        return Result.success(spotService.listFavorites(uid));
    }

    @GetMapping("/{id}")
    public Result<SpotVO> detail(@PathVariable Long id) {
        Long uid = SecurityUtil.currentUserId();
        return Result.success(spotService.detail(id, uid));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public Result<SpotVO> create(@Valid @RequestBody UpsertSpotRequest req) {
        return Result.success(spotService.create(req));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Result<SpotVO> update(@PathVariable Long id, @Valid @RequestBody UpsertSpotRequest req) {
        return Result.success(spotService.update(id, req));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Result<Void> delete(@PathVariable Long id) {
        spotService.delete(id);
        return Result.success();
    }

    @PostMapping("/{id}/favorite")
    public Result<Map<String, Object>> toggleFavorite(@PathVariable Long id) {
        Long uid = SecurityUtil.currentUserId();
        if (uid == null) return Result.error(401, "请先登录");
        boolean favorited = spotService.toggleFavorite(uid, id);
        return Result.success(Map.of("favorited", favorited));
    }

    @PostMapping("/{id}/rating")
    public Result<RatingVO> rate(@PathVariable Long id, @Valid @RequestBody RatingRequest req) {
        Long uid = SecurityUtil.currentUserId();
        if (uid == null) return Result.error(401, "请先登录");
        return Result.success(spotService.rateSpot(uid, id, req));
    }

    @GetMapping("/{id}/ratings")
    public Result<List<RatingVO>> listRatings(@PathVariable Long id) {
        return Result.success(spotService.listRatings(id));
    }
}
