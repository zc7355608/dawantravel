package com.dawantravel.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.dawantravel.entity.UserRating;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface UserRatingMapper extends BaseMapper<UserRating> {

    @Select("SELECT * FROM user_rating WHERE spot_id = #{spotId} ORDER BY create_time DESC")
    List<UserRating> findBySpotId(@Param("spotId") Long spotId);

    @Select("SELECT * FROM user_rating WHERE user_id = #{userId} ORDER BY create_time DESC")
    List<UserRating> findByUserId(@Param("userId") Long userId);
}
