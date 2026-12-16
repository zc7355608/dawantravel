package com.dawantravel.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.dawantravel.entity.UserFavorite;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface UserFavoriteMapper extends BaseMapper<UserFavorite> {

    @Select("SELECT spot_id FROM user_favorite WHERE user_id = #{userId}")
    List<Long> findSpotIdsByUserId(@Param("userId") Long userId);
}
