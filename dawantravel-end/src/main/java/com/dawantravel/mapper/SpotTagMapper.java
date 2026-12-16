package com.dawantravel.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.dawantravel.entity.SpotTag;
import org.apache.ibatis.annotations.Delete;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface SpotTagMapper extends BaseMapper<SpotTag> {

    @Select("SELECT tag_id FROM spot_tag WHERE spot_id = #{spotId}")
    List<Long> findTagIdsBySpotId(@Param("spotId") Long spotId);

    @Select("SELECT spot_id FROM spot_tag WHERE tag_id = #{tagId}")
    List<Long> findSpotIdsByTagId(@Param("tagId") Long tagId);

    @Delete("DELETE FROM spot_tag WHERE spot_id = #{spotId}")
    int deleteBySpotId(@Param("spotId") Long spotId);
}
