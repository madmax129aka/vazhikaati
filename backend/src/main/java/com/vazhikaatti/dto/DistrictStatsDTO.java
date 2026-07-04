package com.vazhikaatti.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DistrictStatsDTO {
    private boolean liveData;
    private String source;
    private List<DistrictStatItem> districts;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class DistrictStatItem {
        private String district;
        private double dropoutRate;
    }
}
