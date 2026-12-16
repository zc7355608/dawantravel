package com.dawantravel.service;

import com.dawantravel.vo.SpotVO;

import java.util.List;

public interface RecommendService {

    /** 首页个性化推荐 6~10 条 */
    List<SpotVO> personalRecommend(Long userId, int size);

    /** 详情页：相似景点（基于 Item-CF / 标签 Jaccard） */
    List<SpotVO> similarSpots(Long spotId, int size);

    /** 详情页：猜你喜欢（基于当前用户 + 协同过滤） */
    List<SpotVO> guessYouLike(Long userId, Long currentSpotId, int size);

    /** 热门榜单 */
    List<SpotVO> hotRecommend(int size);

    /** 离线计算 + 写 Redis */
    void recomputeOffline();
}
