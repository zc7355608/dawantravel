package com.dawantravel.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.core.conditions.update.LambdaUpdateWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.dawantravel.common.PageResult;
import com.dawantravel.dto.RatingRequest;
import com.dawantravel.dto.SpotQueryRequest;
import com.dawantravel.dto.UpsertSpotRequest;
import com.dawantravel.entity.City;
import com.dawantravel.entity.ScenicSpot;
import com.dawantravel.entity.SpotTag;
import com.dawantravel.entity.Tag;
import com.dawantravel.entity.User;
import com.dawantravel.entity.UserFavorite;
import com.dawantravel.entity.UserRating;
import com.dawantravel.exception.BusinessException;
import com.dawantravel.mapper.CityMapper;
import com.dawantravel.mapper.ScenicSpotMapper;
import com.dawantravel.mapper.SpotTagMapper;
import com.dawantravel.mapper.TagMapper;
import com.dawantravel.mapper.UserFavoriteMapper;
import com.dawantravel.mapper.UserMapper;
import com.dawantravel.mapper.UserRatingMapper;
import com.dawantravel.service.SpotService;
import com.dawantravel.vo.RatingVO;
import com.dawantravel.vo.SpotVO;
import com.dawantravel.vo.TagVO;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.BeanUtils;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SpotServiceImpl implements SpotService {

    private final ScenicSpotMapper spotMapper;
    private final CityMapper cityMapper;
    private final TagMapper tagMapper;
    private final SpotTagMapper spotTagMapper;
    private final UserRatingMapper ratingMapper;
    private final UserFavoriteMapper favoriteMapper;
    private final UserMapper userMapper;
    private final RedisTemplate<String, Object> redisTemplate;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Override
    public PageResult<SpotVO> page(SpotQueryRequest query, Long currentUserId) {
        Page<ScenicSpot> page = new Page<>(query.getCurrent(), query.getSize());
        QueryWrapper<ScenicSpot> qw = new QueryWrapper<>();
        qw.eq("status", 1);
        if (query.getCityId() != null) qw.eq("city_id", query.getCityId());
        if (StringUtils.hasText(query.getCategory())) qw.eq("category", query.getCategory());
        if (query.getMinRating() != null) qw.ge("avg_rating", query.getMinRating());
        if (StringUtils.hasText(query.getKeyword())) {
            qw.and(w -> w.like("name", query.getKeyword())
                    .or().like("address", query.getKeyword())
                    .or().like("description", query.getKeyword()));
        }
        switch (StringUtils.hasText(query.getSort()) ? query.getSort() : "rating") {
            case "favorite"  -> qw.orderByDesc("favorite_count").orderByDesc("avg_rating");
            case "view"      -> qw.orderByDesc("view_count").orderByDesc("avg_rating");
            case "priceAsc"  -> qw.orderByAsc("ticket_price");
            case "priceDesc" -> qw.orderByDesc("ticket_price");
            case "newest"    -> qw.orderByDesc("create_time");
            default          -> qw.orderByDesc("avg_rating").orderByDesc("rating_count");
        }
        Page<ScenicSpot> result = spotMapper.selectPage(page, qw);
        List<SpotVO> records = result.getRecords().stream()
                .map(s -> toEnrichedVO(s, currentUserId))
                .collect(Collectors.toList());
        return new PageResult<>(result.getTotal(), result.getCurrent(), result.getSize(), records);
    }

    @Override
    public List<SpotVO> hotTopN(int n) {
        QueryWrapper<ScenicSpot> qw = new QueryWrapper<>();
        qw.eq("status", 1)
          .orderByDesc("avg_rating")
          .orderByDesc("favorite_count")
          .last("LIMIT " + n);
        List<ScenicSpot> list = spotMapper.selectList(qw);
        return list.stream().map(s -> toEnrichedVO(s, null)).collect(Collectors.toList());
    }

    @Override
    public List<SpotVO> listFavorites(Long userId) {
        List<Long> ids = favoriteMapper.findSpotIdsByUserId(userId);
        if (ids.isEmpty()) return Collections.emptyList();
        List<ScenicSpot> spots = spotMapper.selectBatchIds(ids);
        return spots.stream().map(s -> toEnrichedVO(s, userId)).collect(Collectors.toList());
    }

    @Override
    public SpotVO detail(Long id, Long currentUserId) {
        ScenicSpot spot = spotMapper.selectById(id);
        if (spot == null || spot.getStatus() == 0) {
            throw new BusinessException(404, "景点不存在或已下架");
        }
        try {
            spotMapper.incrementViewCount(id);
            redisTemplate.opsForValue().increment("spot:view:" + id);
        } catch (Exception ignored) {}
        return toEnrichedVO(spot, currentUserId);
    }

    @Override
    @Transactional
    public SpotVO create(UpsertSpotRequest req) {
        City city = cityMapper.selectById(req.getCityId());
        if (city == null) throw new BusinessException(400, "城市不存在");
        ScenicSpot spot = new ScenicSpot();
        BeanUtils.copyProperties(req, spot);
        spot.setImages(toJsonArray(req.getImages()));
        if (spot.getStatus() == null) spot.setStatus(1);
        if (spot.getAvgRating() == null) spot.setAvgRating(BigDecimal.ZERO);
        spotMapper.insert(spot);
        replaceSpotTags(spot.getId(), req.getTagIds());
        return toEnrichedVO(spot, null);
    }

    @Override
    @Transactional
    public SpotVO update(Long id, UpsertSpotRequest req) {
        ScenicSpot spot = spotMapper.selectById(id);
        if (spot == null) throw new BusinessException(404, "景点不存在");
        BeanUtils.copyProperties(req, spot);
        spot.setImages(toJsonArray(req.getImages()));
        spotMapper.updateById(spot);
        replaceSpotTags(id, req.getTagIds());
        return toEnrichedVO(spot, null);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        spotMapper.deleteById(id);
        spotTagMapper.deleteBySpotId(id);
        ratingMapper.delete(new LambdaQueryWrapper<UserRating>().eq(UserRating::getSpotId, id));
        favoriteMapper.delete(new LambdaQueryWrapper<UserFavorite>().eq(UserFavorite::getSpotId, id));
    }

    @Override
    @Transactional
    public boolean toggleFavorite(Long userId, Long spotId) {
        ScenicSpot spot = spotMapper.selectById(spotId);
        if (spot == null) throw new BusinessException(404, "景点不存在");

        UserFavorite exist = favoriteMapper.selectOne(new LambdaQueryWrapper<UserFavorite>()
                .eq(UserFavorite::getUserId, userId)
                .eq(UserFavorite::getSpotId, spotId));
        if (exist != null) {
            favoriteMapper.deleteById(exist.getId());
            spotMapper.updateFavoriteCount(spotId, -1);
            return false;
        }
        UserFavorite fav = new UserFavorite();
        fav.setUserId(userId);
        fav.setSpotId(spotId);
        favoriteMapper.insert(fav);
        spotMapper.updateFavoriteCount(spotId, 1);
        return true;
    }

    @Override
    @Transactional
    public RatingVO rateSpot(Long userId, Long spotId, RatingRequest req) {
        ScenicSpot spot = spotMapper.selectById(spotId);
        if (spot == null) throw new BusinessException(404, "景点不存在");

        UserRating entity = ratingMapper.selectOne(new LambdaQueryWrapper<UserRating>()
                .eq(UserRating::getUserId, userId)
                .eq(UserRating::getSpotId, spotId));
        if (entity == null) {
            entity = new UserRating();
            entity.setUserId(userId);
            entity.setSpotId(spotId);
            entity.setRating(req.getRating());
            entity.setReview(req.getReview());
            ratingMapper.insert(entity);
        } else {
            entity.setRating(req.getRating());
            entity.setReview(req.getReview());
            ratingMapper.updateById(entity);
        }
        recomputeSpotRating(spotId);
        return toRatingVO(entity);
    }

    @Override
    public List<RatingVO> listRatings(Long spotId) {
        List<UserRating> list = ratingMapper.findBySpotId(spotId);
        if (list.isEmpty()) return Collections.emptyList();
        Set<Long> uids = list.stream().map(UserRating::getUserId).collect(Collectors.toSet());
        Map<Long, User> users = userMapper.selectBatchIds(uids).stream()
                .collect(Collectors.toMap(User::getId, u -> u));
        return list.stream().map(r -> {
            RatingVO v = toRatingVO(r);
            User u = users.get(r.getUserId());
            if (u != null) {
                v.setUsername(u.getUsername());
                v.setNickname(u.getNickname());
                v.setAvatar(u.getAvatar());
            }
            return v;
        }).collect(Collectors.toList());
    }

    // ---------- helpers ----------

    private void recomputeSpotRating(Long spotId) {
        List<UserRating> all = ratingMapper.findBySpotId(spotId);
        if (all.isEmpty()) {
            spotMapper.update(null, new LambdaUpdateWrapper<ScenicSpot>()
                    .eq(ScenicSpot::getId, spotId)
                    .set(ScenicSpot::getAvgRating, BigDecimal.ZERO)
                    .set(ScenicSpot::getRatingCount, 0));
            return;
        }
        double avg = all.stream().mapToInt(UserRating::getRating).average().orElse(0);
        spotMapper.update(null, new LambdaUpdateWrapper<ScenicSpot>()
                .eq(ScenicSpot::getId, spotId)
                .set(ScenicSpot::getAvgRating, BigDecimal.valueOf(avg).setScale(1, RoundingMode.HALF_UP))
                .set(ScenicSpot::getRatingCount, all.size()));
    }

    private void replaceSpotTags(Long spotId, List<Long> tagIds) {
        spotTagMapper.deleteBySpotId(spotId);
        if (tagIds == null || tagIds.isEmpty()) return;
        for (Long tagId : tagIds) {
            SpotTag st = new SpotTag();
            st.setSpotId(spotId);
            st.setTagId(tagId);
            spotTagMapper.insert(st);
        }
    }

    private SpotVO toEnrichedVO(ScenicSpot s, Long currentUserId) {
        SpotVO v = toVO(s);
        if (s.getCityId() != null) {
            City c = cityMapper.selectById(s.getCityId());
            if (c != null) v.setCityName(c.getName());
        }
        List<Long> tagIds = spotTagMapper.findTagIdsBySpotId(s.getId());
        if (tagIds != null && !tagIds.isEmpty()) {
            List<Tag> tags = tagMapper.selectBatchIds(tagIds);
            v.setTags(tags.stream().map(t -> {
                TagVO tv = new TagVO();
                tv.setId(t.getId());
                tv.setName(t.getName());
                return tv;
            }).collect(Collectors.toList()));
        }
        if (currentUserId != null) {
            Long count = favoriteMapper.selectCount(new LambdaQueryWrapper<UserFavorite>()
                    .eq(UserFavorite::getUserId, currentUserId)
                    .eq(UserFavorite::getSpotId, s.getId()));
            v.setFavorited(count != null && count > 0);
        }
        return v;
    }

    public static SpotVO toVO(ScenicSpot s) {
        if (s == null) return null;
        SpotVO v = new SpotVO();
        BeanUtils.copyProperties(s, v);
        v.setImages(parseImages(s.getImages()));
        return v;
    }

    public static RatingVO toRatingVO(UserRating r) {
        if (r == null) return null;
        RatingVO v = new RatingVO();
        BeanUtils.copyProperties(r, v);
        return v;
    }

    private String toJsonArray(List<String> list) {
        if (list == null || list.isEmpty()) return "[]";
        try {
            return objectMapper.writeValueAsString(list);
        } catch (Exception e) {
            return "[]";
        }
    }

    private static List<String> parseImages(String json) {
        if (!StringUtils.hasText(json)) return Collections.emptyList();
        try {
            return new ObjectMapper().readValue(json, new TypeReference<List<String>>() {});
        } catch (Exception e) {
            return Collections.emptyList();
        }
    }
}
