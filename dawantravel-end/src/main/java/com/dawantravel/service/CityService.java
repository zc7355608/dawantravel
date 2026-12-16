package com.dawantravel.service;

import com.dawantravel.dto.UpsertCityRequest;
import com.dawantravel.vo.CityVO;

import java.util.List;

public interface CityService {

    List<CityVO> listAll();

    CityVO detail(Long id);

    CityVO create(UpsertCityRequest req);

    CityVO update(Long id, UpsertCityRequest req);

    void delete(Long id);
}
