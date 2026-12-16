package com.dawantravel.task;

import com.dawantravel.service.RecommendService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class RecommendTask {

    private final RecommendService recommendService;

    /** 每日凌晨 2 点离线计算推荐 (cron: sec min hour dom mon dow) */
    @Scheduled(cron = "0 0 2 * * ?")
    public void nightlyRecompute() {
        log.info("[Scheduled] 触发夜间推荐离线计算");
        try {
            recommendService.recomputeOffline();
        } catch (Exception e) {
            log.error("夜间推荐计算失败", e);
        }
    }

    /** 启动后 1 分钟先跑一次（仅当 Redis 中没有 hot 缓存时） */
    @Scheduled(initialDelay = 60_000, fixedDelay = Long.MAX_VALUE)
    public void warmUpOnStart() {
        log.info("[Scheduled] 启动后预热推荐缓存");
        try {
            recommendService.recomputeOffline();
        } catch (Exception e) {
            log.warn("启动预热失败, 忽略: {}", e.getMessage());
        }
    }
}
