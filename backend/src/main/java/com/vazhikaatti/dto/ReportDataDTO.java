package com.vazhikaatti.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ReportDataDTO {
    private String schoolName;
    private String udiseCode;
    private String district;
    private LocalDateTime generatedAt;
    private long totalStudents;
    private long criticalCount;
    private long highCount;
    private long moderateCount;
    private long lowCount;
    private List<StudentDTO> criticalStudents;
    private Map<String, Long> schemeWiseCount;
    private DistrictStatsDTO districtStats;
    private List<String> recommendations;
}
