package com.dawantravel.controller;

import com.dawantravel.common.Result;
import com.dawantravel.config.RecommendProperties;
import com.dawantravel.security.SecurityUtil;
import com.dawantravel.service.RecommendService;
import com.dawantravel.vo.SpotVO;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/recommend")
@RequiredArgsConstructor
public class RecommendController {

    private final RecommendService recommendService;
    private final RecommendProperties props;

    @GetMapping("/personal")
    public Result<List<SpotVO>> personal() {
        Long uid = SecurityUtil.currentUserId();
        if (uid == null) {
            return Result.success(recommendService.hotRecommend(props.getPersonalListSize()));
        }
        return Result.success(recommendService.personalRecommend(uid, props.getPersonalListSize()));
    }

    @GetMapping("/similar/{spotId}")
    public Result<List<SpotVO>> similar(@PathVariable Long spotId) {
        return Result.success(recommendService.similarSpots(spotId, props.getSimilarListSize()));
    }

    @GetMapping("/guess/{spotId}")
    public Result<List<SpotVO>> guess(@PathVariable(required = false) Long spotId) {
        Long uid = SecurityUtil.currentUserId();
        return Result.success(recommendService.guessYouLike(uid, spotId, props.getGuessListSize()));
    }

    @GetMapping("/hot")
    public Result<List<SpotVO>> hot() {
        return Result.success(recommendService.hotRecommend(props.getHotListSize()));
    }
}
