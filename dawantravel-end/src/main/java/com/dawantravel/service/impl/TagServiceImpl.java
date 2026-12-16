package com.dawantravel.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.dawantravel.entity.Tag;
import com.dawantravel.mapper.TagMapper;
import com.dawantravel.service.TagService;
import com.dawantravel.vo.TagVO;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TagServiceImpl implements TagService {

    private final TagMapper tagMapper;
    private final RedisTemplate<String, Object> redisTemplate;

    private static final String CACHE_KEY = "tag:all";

    @Override
    @SuppressWarnings("unchecked")
    public List<TagVO> listAll() {
        Object cached = redisTemplate.opsForValue().get(CACHE_KEY);
        if (cached instanceof List<?> list) {
            return (List<TagVO>) list;
        }
        List<Tag> tags = tagMapper.selectList(new LambdaQueryWrapper<Tag>().orderByAsc(Tag::getId));
        List<TagVO> result = tags.stream().map(t -> {
            TagVO v = new TagVO();
            v.setId(t.getId());
            v.setName(t.getName());
            return v;
        }).collect(Collectors.toList());
        redisTemplate.opsForValue().set(CACHE_KEY, result, Duration.ofHours(6));
        return result;
    }
}
