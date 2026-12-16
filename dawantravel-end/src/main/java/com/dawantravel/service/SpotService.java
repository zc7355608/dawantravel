package com.dawantravel.service;

import com.dawantravel.common.PageResult;
import com.dawantravel.dto.RatingRequest;
import com.dawantravel.dto.SpotQueryRequest;
import com.dawantravel.dto.UpsertSpotRequest;
import com.dawantravel.vo.RatingVO;
import com.dawantravel.vo.SpotVO;

import java.util.List;

public interface SpotService {

    PageResult<SpotVO> page(SpotQueryRequest query, Long currentUserId);

    List<SpotVO> hotTopN(int n);

    List<SpotVO> listFavorites(Long userId);

    SpotVO detail(Long id, Long currentUserId);

    SpotVO create(UpsertSpotRequest req);

    SpotVO update(Long id, UpsertSpotRequest req);

    void delete(Long id);

    /** 切换收藏，返回新状态 (true=已收藏) */
    boolean toggleFavorite(Long userId, Long spotId);

    RatingVO rateSpot(Long userId, Long spotId, RatingRequest req);

    List<RatingVO> listRatings(Long spotId);
}
