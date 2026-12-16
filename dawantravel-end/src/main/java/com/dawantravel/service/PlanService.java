package com.dawantravel.service;

import com.dawantravel.dto.GeneratePlanRequest;
import com.dawantravel.vo.PlanVO;

import java.util.List;

public interface PlanService {
    PlanVO generate(Long userId, GeneratePlanRequest req);
    List<PlanVO> listMine(Long userId);
    PlanVO detail(Long id, Long userId);
    void delete(Long id, Long userId);
}
