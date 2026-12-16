package com.dawantravel.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.conditions.query.QueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.dawantravel.dto.UpsertCityRequest;
import com.dawantravel.entity.City;
import com.dawantravel.entity.ScenicSpot;
import com.dawantravel.exception.BusinessException;
import com.dawantravel.mapper.CityMapper;
import com.dawantravel.mapper.ScenicSpotMapper;
import com.dawantravel.service.CityService;
import com.dawantravel.vo.CityVO;
import com.dawantravel.vo.SpotVO;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.BeanUtils;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CityServiceImpl implements CityService {

    private final CityMapper cityMapper;
    private final ScenicSpotMapper spotMapper;
    private final RedisTemplate<String, Object> redisTemplate;

    private static final String CACHE_ALL = "city:all";

    @Override
    @SuppressWarnings("unchecked")
    public List<CityVO> listAll() {
        Object cached = redisTemplate.opsForValue().get(CACHE_ALL);
        if (cached instanceof List<?> list) {
            return (List<CityVO>) list;
        }
        List<City> cities = cityMapper.selectList(new LambdaQueryWrapper<City>()
                .orderByAsc(City::getSortOrder)
                .orderByAsc(City::getId));
        List<CityVO> result = cities.stream().map(this::toVO).collect(Collectors.toList());
        redisTemplate.opsForValue().set(CACHE_ALL, result, Duration.ofHours(6));
        return result;
    }

    @Override
    public CityVO detail(Long id) {
        City city = cityMapper.selectById(id);
        if (city == null) {
            throw new BusinessException(404, "城市不存在");
        }
        CityVO vo = toVO(city);
        // Top 10 景点
        Page<ScenicSpot> page = new Page<>(1, 10);
        QueryWrapper<ScenicSpot> qw = new QueryWrapper<>();
        qw.eq("city_id", id).eq("status", 1)
          .orderByDesc("avg_rating").orderByDesc("favorite_count");
        Page<ScenicSpot> result = spotMapper.selectPage(page, qw);
        vo.setHotSpots(result.getRecords().stream()
                .map(SpotServiceImpl::toVO)
                .collect(Collectors.toList()));
        return vo;
    }

    @Override
    public CityVO create(UpsertCityRequest req) {
        Long count = cityMapper.selectCount(new LambdaQueryWrapper<City>().eq(City::getName, req.getName()));
        if (count > 0) {
            throw new BusinessException(409, "城市名已存在");
        }
        City city = new City();
        BeanUtils.copyProperties(req, city);
        if (city.getSortOrder() == null) city.setSortOrder(0);
        cityMapper.insert(city);
        redisTemplate.delete(CACHE_ALL);
        return toVO(city);
    }

    @Override
    public CityVO update(Long id, UpsertCityRequest req) {
        City city = cityMapper.selectById(id);
        if (city == null) throw new BusinessException(404, "城市不存在");
        BeanUtils.copyProperties(req, city);
        cityMapper.updateById(city);
        redisTemplate.delete(CACHE_ALL);
        return toVO(city);
    }

    @Override
    public void delete(Long id) {
        Long count = spotMapper.selectCount(new LambdaQueryWrapper<ScenicSpot>().eq(ScenicSpot::getCityId, id));
        if (count > 0) {
            throw new BusinessException(400, "该城市下还有景点，无法删除");
        }
        cityMapper.deleteById(id);
        redisTemplate.delete(CACHE_ALL);
    }

    public static CityVO toVO(City c) {
        if (c == null) return null;
        CityVO v = new CityVO();
        BeanUtils.copyProperties(c, v);
        return v;
    }
}
