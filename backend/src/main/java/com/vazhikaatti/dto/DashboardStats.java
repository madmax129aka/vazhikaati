package com.vazhikaatti.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DashboardStats {
    private long totalStudents;
    private long criticalCount;
    private long highCount;
    private long moderateCount;
    private long lowCount;
    private long interventionsDoneToday;
    private LocalDateTime lastUploadDate;
    private List<RiskDistributionItem> riskDistribution;
    private List<TopRiskFactorItem> topRiskFactors;
    private List<ClassWiseRiskItem> classWiseRisk;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RiskDistributionItem {
        private String level;
        private long count;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TopRiskFactorItem {
        private String factor;
        private long count;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ClassWiseRiskItem {
        private String className;
        private double avgRisk;
    }
}
