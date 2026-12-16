package com.dawantravel.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.dawantravel.entity.ScenicSpot;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Update;

@Mapper
public interface ScenicSpotMapper extends BaseMapper<ScenicSpot> {

    @Update("UPDATE scenic_spot SET view_count = view_count + 1 WHERE id = #{id}")
    int incrementViewCount(@Param("id") Long id);

    @Update("UPDATE scenic_spot SET favorite_count = favorite_count + #{delta} WHERE id = #{id}")
    int updateFavoriteCount(@Param("id") Long id, @Param("delta") int delta);
}
