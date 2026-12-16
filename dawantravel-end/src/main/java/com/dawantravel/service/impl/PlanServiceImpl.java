package com.dawantravel.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.dawantravel.dto.GeneratePlanRequest;
import com.dawantravel.entity.City;
import com.dawantravel.entity.ScenicSpot;
import com.dawantravel.entity.TravelPlan;
import com.dawantravel.exception.BusinessException;
import com.dawantravel.mapper.CityMapper;
import com.dawantravel.mapper.ScenicSpotMapper;
import com.dawantravel.mapper.TravelPlanMapper;
import com.dawantravel.service.PlanService;
import com.dawantravel.vo.DayPlan;
import com.dawantravel.vo.PlanVO;
import com.dawantravel.vo.SpotVO;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PlanServiceImpl implements PlanService {

    private final TravelPlanMapper planMapper;
    private final CityMapper cityMapper;
    private final ScenicSpotMapper spotMapper;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Override
    public PlanVO generate(Long userId, GeneratePlanRequest req) {
        City city = cityMapper.selectById(req.getCityId());
        if (city == null) throw new BusinessException(400, "城市不存在");

        // 拉取该城市的所有上架景点
        List<ScenicSpot> spots = spotMapper.selectList(new LambdaQueryWrapper<ScenicSpot>()
                .eq(ScenicSpot::getCityId, req.getCityId())
                .eq(ScenicSpot::getStatus, 1)
                .orderByDesc("avg_rating")
                .orderByDesc("favorite_count"));
        if (spots.isEmpty()) {
            throw new BusinessException(400, "该城市暂无景点数据");
        }

        // 按偏好过滤
        List<ScenicSpot> filtered = filterByPreference(spots, req.getPreference());
        if (filtered.isEmpty()) filtered = spots;

        // 分配每日：每天 3 个景点（上午/午餐/下午），类别尽量不重复
        List<DayPlan> dayPlans = new ArrayList<>();
        int perDay = 3;
        int idx = 0;
        for (int d = 1; d <= req.getDays(); d++) {
            DayPlan dp = new DayPlan();
            dp.setDay(d);
            dp.setTheme(req.getPreference() + "主题");
            List<SpotVO> daySpots = new ArrayList<>();
            Set<String> cats = new HashSet<>();
            int guard = 0;
            while (daySpots.size() < perDay && idx < filtered.size() && guard < 50) {
                ScenicSpot s = filtered.get(idx++);
                if (cats.contains(s.getCategory())) {
                    // 类别重复, 但候选用完也允许
                    if (daySpots.size() < 2) {
                        daySpots.add(SpotServiceImpl.toVO(s));
                    } else {
                        idx--; // 跳过这一个, 留给下一天
                    }
                } else {
                    daySpots.add(SpotServiceImpl.toVO(s));
                    cats.add(s.getCategory());
                }
                guard++;
            }
            if (daySpots.isEmpty() && !spots.isEmpty()) {
                // 候选用尽, 兜底从全量再取
                daySpots.add(SpotServiceImpl.toVO(spots.get((d - 1) % spots.size())));
            }
            dp.setSpots(daySpots);
            dayPlans.add(dp);
            if (idx >= filtered.size()) idx = 0; // 循环
        }

        PlanVO vo = new PlanVO();
        vo.setUserId(userId);
        vo.setCityId(city.getId());
        vo.setCityName(city.getName());
        vo.setTitle(city.getName() + req.getDays() + "日游（" + req.getPreference() + "）");
        vo.setDays(req.getDays());
        vo.setDayPlans(dayPlans);

        // 持久化
        TravelPlan plan = new TravelPlan();
        plan.setUserId(userId);
        plan.setCityId(city.getId());
        plan.setTitle(vo.getTitle());
        plan.setDays(req.getDays());
        try {
            plan.setPlanData(objectMapper.writeValueAsString(dayPlans));
        } catch (Exception e) {
            plan.setPlanData("[]");
        }
        planMapper.insert(plan);
        vo.setId(plan.getId());
        return vo;
    }

    @Override
    public List<PlanVO> listMine(Long userId) {
        List<TravelPlan> plans = planMapper.selectList(new LambdaQueryWrapper<TravelPlan>()
                .eq(TravelPlan::getUserId, userId)
                .orderByDesc(TravelPlan::getCreateTime));
        return plans.stream().map(this::toVO).collect(Collectors.toList());
    }

    @Override
    public PlanVO detail(Long id, Long userId) {
        TravelPlan p = planMapper.selectById(id);
        if (p == null) throw new BusinessException(404, "行程不存在");
        if (!p.getUserId().equals(userId)) throw new BusinessException(403, "无权查看");
        return toVO(p);
    }

    @Override
    public void delete(Long id, Long userId) {
        TravelPlan p = planMapper.selectById(id);
        if (p == null) throw new BusinessException(404, "行程不存在");
        if (!p.getUserId().equals(userId)) throw new BusinessException(403, "无权删除");
        planMapper.deleteById(id);
    }

    // ---------- helpers ----------

    private List<ScenicSpot> filterByPreference(List<ScenicSpot> all, String pref) {
        if (!StringUtils.hasText(pref) || "综合".equals(pref)) return all;
        String cat = switch (pref) {
            case "自然" -> "自然风光";
            case "人文" -> "历史文化";
            case "美食" -> "美食探店";
            case "亲子" -> "主题乐园";
            default -> null;
        };
        if (cat == null) return all;
        List<ScenicSpot> filtered = all.stream()
                .filter(s -> cat.equals(s.getCategory()))
                .collect(Collectors.toList());
        return filtered.isEmpty() ? all : filtered;
    }

    private PlanVO toVO(TravelPlan p) {
        PlanVO v = new PlanVO();
        v.setId(p.getId());
        v.setUserId(p.getUserId());
        v.setCityId(p.getCityId());
        v.setTitle(p.getTitle());
        v.setDays(p.getDays());
        City c = cityMapper.selectById(p.getCityId());
        if (c != null) v.setCityName(c.getName());
        try {
            v.setDayPlans(objectMapper.readValue(p.getPlanData(), new TypeReference<List<DayPlan>>() {}));
        } catch (Exception e) {
            v.setDayPlans(Collections.emptyList());
        }
        return v;
    }
}
