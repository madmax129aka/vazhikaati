package com.vazhikaatti.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UploadResultDTO {
    private Long uploadId;
    private int totalStudents;
    private int criticalCount;
    private int highCount;
    private int moderateCount;
    private int lowCount;
    private long processingTimeMs;
}
