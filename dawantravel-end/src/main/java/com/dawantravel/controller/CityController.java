package com.dawantravel.controller;

import com.dawantravel.common.Result;
import com.dawantravel.dto.UpsertCityRequest;
import com.dawantravel.service.CityService;
import com.dawantravel.vo.CityVO;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/cities")
@RequiredArgsConstructor
public class CityController {

    private final CityService cityService;

    @GetMapping
    public Result<List<CityVO>> list() {
        return Result.success(cityService.listAll());
    }

    @GetMapping("/{id}")
    public Result<CityVO> detail(@PathVariable Long id) {
        return Result.success(cityService.detail(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public Result<CityVO> create(@Valid @RequestBody UpsertCityRequest req) {
        return Result.success(cityService.create(req));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Result<CityVO> update(@PathVariable Long id, @Valid @RequestBody UpsertCityRequest req) {
        return Result.success(cityService.update(id, req));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Result<Void> delete(@PathVariable Long id) {
        cityService.delete(id);
        return Result.success();
    }
}
