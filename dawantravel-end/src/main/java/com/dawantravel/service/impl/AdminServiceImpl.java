package com.dawantravel.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.dawantravel.entity.*;
import com.dawantravel.mapper.*;
import com.dawantravel.service.AdminService;
import com.dawantravel.vo.CommentVO;
import com.dawantravel.vo.DashboardVO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminServiceImpl implements AdminService {

    private final ScenicSpotMapper spotMapper;
    private final CityMapper cityMapper;
    private final UserMapper userMapper;
    private final UserRatingMapper ratingMapper;
    private final UserFavoriteMapper favoriteMapper;

    @Override
    public DashboardVO dashboard() {
        DashboardVO vo = new DashboardVO();
        vo.setSpotCount(spotMapper.selectCount(null));
        vo.setCityCount(cityMapper.selectCount(null));
        vo.setUserCount(userMapper.selectCount(null));
        vo.setCommentCount(ratingMapper.selectCount(new LambdaQueryWrapper<UserRating>().isNotNull(UserRating::getReview).ne(UserRating::getReview, "")));
        vo.setFavoriteCount(favoriteMapper.selectCount(null));
        vo.setRatingCount(ratingMapper.selectCount(null));

        Long views = spotMapper.selectList(null).stream()
                .mapToLong(s -> s.getViewCount() == null ? 0 : s.getViewCount())
                .sum();
        vo.setViewCount(views);

        // 7日访问趋势 (基于 rating 的 create_time 模拟)
        Map<String, Long> trend = new LinkedHashMap<>();
        for (int i = 6; i >= 0; i--) {
            String day = LocalDate.now().minusDays(i).format(DateTimeFormatter.ofPattern("MM-dd"));
            trend.put(day, 0L);
        }
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("yyyy-MM-dd");
        ratingMapper.selectList(null).forEach(r -> {
            if (r.getCreateTime() == null) return;
            String key = r.getCreateTime().toLocalDate().format(DateTimeFormatter.ofPattern("MM-dd"));
            trend.merge(key, 1L, Long::sum);
        });
        List<Map<String, Object>> trendList = trend.entrySet().stream()
                .map(e -> {
                    Map<String, Object> m = new LinkedHashMap<>();
                    m.put("date", e.getKey());
                    m.put("count", e.getValue());
                    return m;
                }).collect(Collectors.toList());
        vo.setVisitTrend7d(trendList);

        // Top 10 热门景点
        List<Map<String, Object>> top = spotMapper.selectList(new com.baomidou.mybatisplus.core.conditions.query.QueryWrapper<ScenicSpot>()
                .eq("status", 1)
                .orderByDesc("favorite_count")
                .orderByDesc("avg_rating")
                .last("LIMIT 10"))
            .stream()
            .map(s -> {
                Map<String, Object> m = new LinkedHashMap<>();
                m.put("id", s.getId());
                m.put("name", s.getName());
                m.put("avgRating", s.getAvgRating());
                m.put("favoriteCount", s.getFavoriteCount());
                m.put("viewCount", s.getViewCount());
                m.put("coverImage", s.getCoverImage());
                return m;
            }).collect(Collectors.toList());
        vo.setTopSpots(top);
        return vo;
    }

    @Override
    public List<CommentVO> listAllComments() {
        List<UserRating> ratings = ratingMapper.selectList(new LambdaQueryWrapper<UserRating>()
                .isNotNull(UserRating::getReview)
                .ne(UserRating::getReview, "")
                .orderByDesc(UserRating::getCreateTime));
        if (ratings.isEmpty()) return Collections.emptyList();
        Set<Long> uids = ratings.stream().map(UserRating::getUserId).collect(Collectors.toSet());
        Set<Long> sids = ratings.stream().map(UserRating::getSpotId).collect(Collectors.toSet());
        Map<Long, User> users = userMapper.selectBatchIds(uids).stream().collect(Collectors.toMap(User::getId, u -> u));
        Map<Long, ScenicSpot> spots = spotMapper.selectBatchIds(sids).stream().collect(Collectors.toMap(ScenicSpot::getId, s -> s));
        return ratings.stream().map(r -> {
            CommentVO v = new CommentVO();
            v.setId(r.getId());
            v.setUserId(r.getUserId());
            v.setSpotId(r.getSpotId());
            v.setRating(r.getRating());
            v.setReview(r.getReview());
            v.setCreateTime(r.getCreateTime());
            User u = users.get(r.getUserId());
            if (u != null) {
                v.setUsername(u.getUsername());
                v.setNickname(u.getNickname());
                v.setAvatar(u.getAvatar());
            }
            ScenicSpot s = spots.get(r.getSpotId());
            if (s != null) v.setSpotName(s.getName());
            return v;
        }).collect(Collectors.toList());
    }

    @Override
    public void deleteComment(Long id) {
        UserRating r = ratingMapper.selectById(id);
        if (r == null) return;
        ratingMapper.deleteById(id);
        // 重新计算景点平均分
        recomputeSpotRating(r.getSpotId());
    }

    private void recomputeSpotRating(Long spotId) {
        List<UserRating> all = ratingMapper.findBySpotId(spotId);
        double avg = all.isEmpty() ? 0 : all.stream().mapToInt(UserRating::getRating).average().orElse(0);
        spotMapper.update(null, new com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper<ScenicSpot>()
                .eq(ScenicSpot::getId, spotId)
                .set(ScenicSpot::getAvgRating, (double) Math.round(avg * 10) / 10.0)
                .set(ScenicSpot::getRatingCount, all.size()));
    }
}
