package com.vazhikaatti.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.vazhikaatti.dto.DistrictStatsDTO;
import com.vazhikaatti.dto.ReportDataDTO;
import com.vazhikaatti.dto.SchemeDTO;
import com.vazhikaatti.dto.StudentDTO;
import com.vazhikaatti.model.School;
import com.vazhikaatti.model.Student;
import com.vazhikaatti.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReportService {

    private final StudentRepository studentRepository;
    private final DataGovService dataGovService;
    private final StudentService studentService;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public ReportDataDTO buildReport(School school) {
        List<Student> students = studentRepository.findBySchoolId(school.getId());

        long total = students.size();
        long critical = students.stream().filter(s -> "Critical".equals(s.getRiskLevel())).count();
        long high = students.stream().filter(s -> "High".equals(s.getRiskLevel())).count();
        long moderate = students.stream().filter(s -> "Moderate".equals(s.getRiskLevel())).count();
        long low = students.stream().filter(s -> "Low".equals(s.getRiskLevel())).count();

        List<StudentDTO> criticalStudents = students.stream()
                .filter(s -> "Critical".equals(s.getRiskLevel()))
                .sorted(Comparator.comparing(Student::getRiskScore).reversed())
                .map(studentService::toFullDTO)
                .collect(Collectors.toList());

        Map<String, Long> schemeWiseCount = new HashMap<>();
        for (Student s : students) {
            List<SchemeDTO> schemes = readSchemes(s.getQualifiedSchemes());
            for (SchemeDTO scheme : schemes) {
                schemeWiseCount.merge(scheme.getName(), 1L, Long::sum);
            }
        }

        DistrictStatsDTO districtStats = dataGovService.getTamilNaduDistrictStats();

        List<String> recommendations = buildRecommendations(critical, high, moderate, total);

        return new ReportDataDTO(
                school.getSchoolName(),
                school.getUdiseCode(),
                school.getDistrict(),
                LocalDateTime.now(),
                total, critical, high, moderate, low,
                criticalStudents,
                schemeWiseCount,
                districtStats,
                recommendations
        );
    }

    private List<String> buildRecommendations(long critical, long high, long moderate, long total) {
        List<String> recs = new ArrayList<>();
        if (critical > 0) {
            recs.add("Immediately contact parents of all " + critical + " Critical-risk students and schedule home visits within 3 days.");
        }
        if (high > 0) {
            recs.add(high + " High-risk students should be reviewed weekly by class teachers with attendance follow-up.");
        }
        if (moderate > 0) {
            recs.add(moderate + " Moderate-risk students need continued monitoring; recommend monthly parent-teacher meetings.");
        }
        recs.add("Ensure all eligible students are enrolled in the matched government welfare schemes to reduce financial dropout risk.");
        if (total > 0 && (double) (critical + high) / total > 0.15) {
            recs.add("Overall risk levels are above 15% of total students — escalate to Block Education Officer for additional resources.");
        }
        return recs;
    }

    private List<SchemeDTO> readSchemes(String json) {
        if (json == null || json.isBlank()) return Collections.emptyList();
        try {
            return objectMapper.readValue(json, new TypeReference<List<SchemeDTO>>() {});
        } catch (Exception e) {
            return Collections.emptyList();
        }
    }
}
