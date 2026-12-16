package com.dawantravel.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.dawantravel.config.RecommendProperties;
import com.dawantravel.entity.ScenicSpot;
import com.dawantravel.entity.UserFavorite;
import com.dawantravel.entity.UserRating;
import com.dawantravel.exception.BusinessException;
import com.dawantravel.mapper.ScenicSpotMapper;
import com.dawantravel.mapper.SpotTagMapper;
import com.dawantravel.mapper.UserFavoriteMapper;
import com.dawantravel.mapper.UserRatingMapper;
import com.dawantravel.service.RecommendService;
import com.dawantravel.util.SimilarityUtil;
import com.dawantravel.vo.SpotVO;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.util.CollectionUtils;

import java.time.Duration;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class RecommendServiceImpl implements RecommendService {

    private final UserRatingMapper ratingMapper;
    private final UserFavoriteMapper favoriteMapper;
    private final ScenicSpotMapper spotMapper;
    private final SpotTagMapper spotTagMapper;
    private final RecommendProperties props;
    private final RedisTemplate<String, Object> redisTemplate;

    // Redis Key
    private static final String KEY_PERSONAL = "rec:personal:";
    private static final String KEY_HOT = "rec:hot";
    private static final String KEY_SIMILAR = "rec:similar:";
    private static final Duration TTL_PERSONAL = Duration.ofHours(24);
    private static final Duration TTL_HOT = Duration.ofHours(1);
    private static final Duration TTL_SIMILAR = Duration.ofHours(24);

    // ============== 在线接口 ==============

    @Override
    @SuppressWarnings("unchecked")
    public List<SpotVO> personalRecommend(Long userId, int size) {
        String key = KEY_PERSONAL + userId;
        Object cached = redisTemplate.opsForValue().get(key);
        if (cached instanceof List<?> list && !list.isEmpty()) {
            List<Long> ids = list.stream().map(o -> ((Number) o).longValue()).collect(Collectors.toList());
            return loadSpotsByIds(ids, userId, size);
        }
        // 缓存未命中，实时计算
        return computePersonal(userId, size, true);
    }

    @Override
    @SuppressWarnings("unchecked")
    public List<SpotVO> similarSpots(Long spotId, int size) {
        String key = KEY_SIMILAR + spotId;
        Object cached = redisTemplate.opsForValue().get(key);
        if (cached instanceof List<?> list && !list.isEmpty()) {
            List<Long> ids = list.stream().map(o -> ((Number) o).longValue()).collect(Collectors.toList());
            return loadSpotsByIds(ids, null, size);
        }
        return computeSimilar(spotId, size, true);
    }

    @Override
    public List<SpotVO> guessYouLike(Long userId, Long currentSpotId, int size) {
        if (userId == null) return hotRecommend(size);
        // 拿用户最近评分/收藏的几个景点，汇总 Item-CF 候选
        List<UserRating> ratings = ratingMapper.findByUserId(userId);
        List<Long> favIds = favoriteMapper.findSpotIdsByUserId(userId);
        Set<Long> history = new HashSet<>();
        ratings.forEach(r -> history.add(r.getSpotId()));
        history.addAll(favIds);
        if (currentSpotId != null) history.add(currentSpotId);

        if (history.isEmpty()) {
            return hotRecommend(size);
        }

        // 聚合历史景点的相似景点
        Map<Long, Double> score = new HashMap<>();
        for (Long hid : history) {
            List<SpotVO> sims = similarSpots(hid, 6);
            double weight = 1.0;
            for (SpotVO s : sims) {
                if (history.contains(s.getId())) continue;
                score.merge(s.getId(), weight, Double::sum);
                weight *= 0.9;
            }
        }
        List<Long> topIds = score.entrySet().stream()
                .sorted(Map.Entry.<Long, Double>comparingByValue().reversed())
                .map(Map.Entry::getKey)
                .limit(size)
                .collect(Collectors.toList());

        if (topIds.isEmpty()) return hotRecommend(size);
        return loadSpotsByIds(topIds, userId, size);
    }

    @Override
    @SuppressWarnings("unchecked")
    public List<SpotVO> hotRecommend(int size) {
        Object cached = redisTemplate.opsForValue().get(KEY_HOT);
        if (cached instanceof List<?> list && !list.isEmpty()) {
            List<Long> ids = list.stream().map(o -> ((Number) o).longValue()).collect(Collectors.toList());
            return loadSpotsByIds(ids, null, size);
        }
        List<SpotVO> hot = spotMapper.selectList(new QueryWrapper<ScenicSpot>()
                .eq("status", 1)
                .orderByDesc("avg_rating")
                .orderByDesc("favorite_count")
                .last("LIMIT " + size))
            .stream().map(SpotServiceImpl::toVO).collect(Collectors.toList());
        cacheIds(KEY_HOT, hot.stream().map(SpotVO::getId).collect(Collectors.toList()), TTL_HOT);
        return applyDiversity(hot, size);
    }

    // ============== 离线计算 ==============

    @Override
    public void recomputeOffline() {
        log.info("开始离线推荐计算...");
        long start = System.currentTimeMillis();

        // 1. 热门榜
        List<ScenicSpot> hotSpots = spotMapper.selectList(new QueryWrapper<ScenicSpot>()
                .eq("status", 1)
                .orderByDesc("avg_rating")
                .orderByDesc("favorite_count")
                .last("LIMIT " + props.getHotListSize()));
        cacheIds(KEY_HOT, hotSpots.stream().map(ScenicSpot::getId).collect(Collectors.toList()), TTL_HOT);

        // 2. 全部景点 - 标签矩阵
        Map<Long, Set<Long>> spotTagMap = buildSpotTagMap();

        // 3. 相似景点
        for (ScenicSpot s : hotSpots) {
            computeSimilar(s.getId(), props.getSimilarListSize(), false);
        }

        // 4. 用户个性化推荐
        Set<Long> userIds = collectActiveUserIds();
        for (Long uid : userIds) {
            try {
                computePersonal(uid, props.getPersonalListSize(), false);
            } catch (Exception e) {
                log.warn("用户 {} 推荐失败: {}", uid, e.getMessage());
            }
        }
        long cost = System.currentTimeMillis() - start;
        log.info("离线推荐计算完成, 处理用户={}, 耗时={}ms", userIds.size(), cost);
    }

    // ============== 核心算法 ==============

    /** 计算单个用户的个性化推荐 */
    private List<SpotVO> computePersonal(Long userId, int size, boolean useCache) {
        if (!useCache) {
            // 离线模式直接走业务逻辑
        }
        // 拿用户所有评分/收藏
        List<UserRating> ratings = ratingMapper.findByUserId(userId);
        List<Long> favIds = favoriteMapper.findSpotIdsByUserId(userId);

        // 冷启动: 评分<3 走热门+同城市兜底
        if (ratings.size() < props.getColdStartRatingThreshold() && favIds.isEmpty()) {
            return coldStart(userId, size);
        }

        // ----- 构造用户-景点 隐式+显式 评分 map -----
        Map<Long, Double> userItems = new HashMap<>();
        for (UserRating r : ratings) userItems.put(r.getSpotId(), r.getRating().doubleValue());
        for (Long fid : favIds) userItems.putIfAbsent(fid, 4.0); // 隐式

        // ----- User-CF -----
        Map<Long, Double> userCfScore = userCF(userId, userItems);

        // ----- Item-CF -----
        Map<Long, Double> itemCfScore = itemCF(userItems);

        // ----- 6:4 混合 -----
        Map<Long, Double> merged = new HashMap<>();
        for (Map.Entry<Long, Double> e : userCfScore.entrySet()) {
            merged.merge(e.getKey(), e.getValue() * props.getUserCfWeight(), Double::sum);
        }
        for (Map.Entry<Long, Double> e : itemCfScore.entrySet()) {
            merged.merge(e.getKey(), e.getValue() * props.getItemCfWeight(), Double::sum);
        }

        // 排除已评/已收藏
        merged.keySet().removeAll(userItems.keySet());

        List<Long> topIds = merged.entrySet().stream()
                .sorted(Map.Entry.<Long, Double>comparingByValue().reversed())
                .map(Map.Entry::getKey)
                .limit(size * 2) // 多取些以满足多样性
                .collect(Collectors.toList());

        if (topIds.isEmpty()) return coldStart(userId, size);

        List<SpotVO> candidates = loadSpotsByIds(topIds, userId, size * 2);
        List<SpotVO> diverse = applyDiversity(candidates, size);
        cacheIds(KEY_PERSONAL + userId,
                diverse.stream().map(SpotVO::getId).collect(Collectors.toList()),
                TTL_PERSONAL);
        return diverse;
    }

    /** User-CF: 找 topK 相似用户, 聚合他们对未接触景点的评分 */
    private Map<Long, Double> userCF(Long selfId, Map<Long, Double> selfItems) {
        Map<Long, Double> score = new HashMap<>();
        if (selfItems.isEmpty()) return score;

        // 拉取所有评分用户
        List<UserRating> all = ratingMapper.selectList(null);
        if (all.isEmpty()) return score;
        Map<Long, Map<Long, Double>> allUserItems = new HashMap<>();
        for (UserRating r : all) {
            allUserItems.computeIfAbsent(r.getUserId(), k -> new HashMap<>())
                    .put(r.getSpotId(), r.getRating().doubleValue());
        }
        // 计算每个其他用户的相似度
        List<Map.Entry<Long, Double>> sims = new ArrayList<>();
        for (Map.Entry<Long, Map<Long, Double>> e : allUserItems.entrySet()) {
            if (e.getKey().equals(selfId)) continue;
            double sim = SimilarityUtil.pearson(selfItems, e.getValue());
            if (sim > props.getSimilarityThreshold()) {
                sims.add(Map.entry(e.getKey(), sim));
            }
        }
        sims.sort((a, b) -> Double.compare(b.getValue(), a.getValue()));
        // Top K
        for (int i = 0; i < Math.min(sims.size(), props.getUserCfK()); i++) {
            Long otherId = sims.get(i).getKey();
            double sim = sims.get(i).getValue();
            Map<Long, Double> otherItems = allUserItems.get(otherId);
            for (Map.Entry<Long, Double> item : otherItems.entrySet()) {
                if (selfItems.containsKey(item.getKey())) continue;
                score.merge(item.getKey(), sim * item.getValue(), Double::sum);
            }
        }
        return score;
    }

    /** Item-CF: 基于标签 Jaccard 相似度 + 用户对该 item 的偏好 */
    private Map<Long, Double> itemCF(Map<Long, Double> selfItems) {
        Map<Long, Double> score = new HashMap<>();
        if (selfItems.isEmpty()) return score;

        Map<Long, Set<Long>> spotTagMap = buildSpotTagMap();
        // 用户对每个 item 的偏好
        for (Map.Entry<Long, Double> me : selfItems.entrySet()) {
            Set<Long> myTags = spotTagMap.getOrDefault(me.getKey(), Collections.emptySet());
            if (myTags.isEmpty()) continue;
            // 遍历所有景点
            List<ScenicSpot> all = spotMapper.selectList(new LambdaQueryWrapper<ScenicSpot>().eq(ScenicSpot::getStatus, 1));
            for (ScenicSpot s : all) {
                if (selfItems.containsKey(s.getId())) continue;
                Set<Long> otherTags = spotTagMap.getOrDefault(s.getId(), Collections.emptySet());
                if (otherTags.isEmpty()) continue;
                double sim = SimilarityUtil.jaccard(myTags, otherTags);
                if (sim <= props.getSimilarityThreshold()) continue;
                score.merge(s.getId(), me.getValue() * sim, Double::sum);
            }
        }
        return score;
    }

    /** 计算指定景点的相似景点 */
    private List<SpotVO> computeSimilar(Long spotId, int size, boolean cache) {
        ScenicSpot self = spotMapper.selectById(spotId);
        if (self == null) return Collections.emptyList();
        Set<Long> myTags = new HashSet<>(spotTagMapper.findTagIdsBySpotId(spotId));

        List<ScenicSpot> all = spotMapper.selectList(new LambdaQueryWrapper<ScenicSpot>()
                .eq(ScenicSpot::getStatus, 1)
                .ne(ScenicSpot::getId, spotId));

        Map<Long, Double> score = new HashMap<>();
        for (ScenicSpot s : all) {
            List<Long> tags = spotTagMapper.findTagIdsBySpotId(s.getId());
            if (tags.isEmpty()) continue;
            double sim = SimilarityUtil.jaccard(myTags, new HashSet<>(tags));
            if (sim > props.getSimilarityThreshold()) {
                // 综合: 标签相似度 * 0.6 + 评分权重 * 0.4
                double ratingBoost = s.getAvgRating() == null ? 0 : s.getAvgRating().doubleValue() / 5.0;
                score.put(s.getId(), sim * 0.6 + ratingBoost * 0.4);
            }
        }
        List<Long> topIds = score.entrySet().stream()
                .sorted(Map.Entry.<Long, Double>comparingByValue().reversed())
                .limit(size)
                .map(Map.Entry::getKey)
                .collect(Collectors.toList());

        if (cache) {
            cacheIds(KEY_SIMILAR + spotId, topIds, TTL_SIMILAR);
        }
        return loadSpotsByIds(topIds, null, size);
    }

    /** 冷启动兜底: 同城市 + 热门 */
    private List<SpotVO> coldStart(Long userId, int size) {
        // 尝试根据用户最近收藏的景点推断城市
        List<Long> favIds = favoriteMapper.findSpotIdsByUserId(userId);
        Long cityId = null;
        if (!favIds.isEmpty()) {
            ScenicSpot ref = spotMapper.selectById(favIds.get(0));
            if (ref != null) cityId = ref.getCityId();
        }
        QueryWrapper<ScenicSpot> qw = new QueryWrapper<>();
        qw.eq("status", 1);
        if (cityId != null) qw.eq("city_id", cityId);
        qw.orderByDesc("avg_rating").orderByDesc("favorite_count")
          .last("LIMIT " + size);
        List<SpotVO> sameCity = spotMapper.selectList(qw).stream()
                .map(SpotServiceImpl::toVO).collect(Collectors.toList());
        if (sameCity.size() < size) {
            // 不足时补热门
            int need = size - sameCity.size();
            List<SpotVO> hot = spotMapper.selectList(new QueryWrapper<ScenicSpot>()
                    .eq("status", 1)
                    .notIn(!sameCity.isEmpty(), "id",
                            sameCity.stream().map(SpotVO::getId).collect(Collectors.toList()))
                    .orderByDesc("avg_rating").orderByDesc("favorite_count")
                    .last("LIMIT " + need))
                .stream().map(SpotServiceImpl::toVO).collect(Collectors.toList());
            sameCity.addAll(hot);
        }
        return applyDiversity(sameCity, size);
    }

    /** 多样性约束: 同一城市/分类不超过 N 个 */
    private List<SpotVO> applyDiversity(List<SpotVO> list, int size) {
        if (list.isEmpty()) return list;
        List<SpotVO> result = new ArrayList<>();
        Map<Long, Integer> cityCount = new HashMap<>();
        Map<String, Integer> catCount = new HashMap<>();
        for (SpotVO v : list) {
            if (result.size() >= size) break;
            int cc = cityCount.getOrDefault(v.getCityId(), 0);
            int ccc = catCount.getOrDefault(v.getCategory(), 0);
            if (cc >= props.getDiversityMaxPerCity()) continue;
            if (ccc >= props.getDiversityMaxPerCategory()) continue;
            result.add(v);
            cityCount.merge(v.getCityId(), 1, Integer::sum);
            catCount.merge(v.getCategory(), 1, Integer::sum);
        }
        return result;
    }

    private List<SpotVO> loadSpotsByIds(List<Long> ids, Long currentUserId, int size) {
        if (CollectionUtils.isEmpty(ids)) return Collections.emptyList();
        // 按 ids 顺序取
        List<ScenicSpot> spots = spotMapper.selectBatchIds(ids);
        Map<Long, ScenicSpot> map = spots.stream().collect(Collectors.toMap(ScenicSpot::getId, s -> s));
        return ids.stream()
                .map(map::get)
                .filter(Objects::nonNull)
                .map(s -> SpotServiceImpl.toVO(s))
                .limit(size)
                .collect(Collectors.toList());
    }

    private Map<Long, Set<Long>> buildSpotTagMap() {
        Map<Long, Set<Long>> map = new HashMap<>();
        spotTagMapper.selectList(null).forEach(st -> {
            map.computeIfAbsent(st.getSpotId(), k -> new HashSet<>()).add(st.getTagId());
        });
        return map;
    }

    private Set<Long> collectActiveUserIds() {
        Set<Long> ids = new HashSet<>();
        ratingMapper.selectList(null).forEach(r -> ids.add(r.getUserId()));
        favoriteMapper.selectList(null).forEach(f -> ids.add(f.getUserId()));
        return ids;
    }

    private void cacheIds(String key, List<Long> ids, Duration ttl) {
        if (ids == null) ids = Collections.emptyList();
        redisTemplate.opsForValue().set(key, ids, ttl);
    }
}
