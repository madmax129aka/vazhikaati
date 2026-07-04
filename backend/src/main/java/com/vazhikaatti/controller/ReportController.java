package com.vazhikaatti.controller;

import com.vazhikaatti.dto.DistrictStatsDTO;
import com.vazhikaatti.dto.ReportDataDTO;
import com.vazhikaatti.security.SchoolPrincipal;
import com.vazhikaatti.service.DataGovService;
import com.vazhikaatti.service.ReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Report data is returned as JSON. The frontend uses jsPDF + html2canvas
 * to render this data into a downloadable PDF client-side (no server-side
 * PDF rendering dependency needed, keeping the backend lightweight).
 */
@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
public class ReportController {

    private final ReportService reportService;
    private final DataGovService dataGovService;

    @GetMapping("/pdf")
    public ResponseEntity<ReportDataDTO> reportData(@AuthenticationPrincipal SchoolPrincipal principal) {
        return ResponseEntity.ok(reportService.buildReport(principal.getSchool()));
    }

    @GetMapping("/district-stats")
    public ResponseEntity<DistrictStatsDTO> districtStats() {
        return ResponseEntity.ok(dataGovService.getTamilNaduDistrictStats());
    }
}
