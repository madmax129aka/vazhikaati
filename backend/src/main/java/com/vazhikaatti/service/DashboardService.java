package com.vazhikaatti.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.vazhikaatti.dto.DashboardStats;
import com.vazhikaatti.model.School;
import com.vazhikaatti.model.Student;
import com.vazhikaatti.repository.SchoolRepository;
import com.vazhikaatti.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final StudentRepository studentRepository;
    private final SchoolRepository schoolRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public DashboardStats getStats(Long schoolId) {
        List<Student> students = studentRepository.findBySchoolId(schoolId);
        School school = schoolRepository.findById(schoolId).orElse(null);

        long total = students.size();
        long critical = students.stream().filter(s -> "Critical".equals(s.getRiskLevel())).count();
        long high = students.stream().filter(s -> "High".equals(s.getRiskLevel())).count();
        long moderate = students.stream().filter(s -> "Moderate".equals(s.getRiskLevel())).count();
        long low = students.stream().filter(s -> "Low".equals(s.getRiskLevel())).count();

        LocalDateTime startOfToday = LocalDate.now().atStartOfDay();
        long interventionsToday = students.stream()
                .filter(s -> s.getParentContactDate() != null && s.getParentContactDate().isAfter(startOfToday))
                .count();

        List<DashboardStats.RiskDistributionItem> distribution = List.of(
                new DashboardStats.RiskDistributionItem("Critical", critical),
                new DashboardStats.RiskDistributionItem("High", high),
                new DashboardStats.RiskDistributionItem("Moderate", moderate),
                new DashboardStats.RiskDistributionItem("Low", low)
        );

        Map<String, Long> factorCounts = new HashMap<>();
        for (Student s : students) {
            List<String> factors = readFactors(s.getRiskFactors());
            for (String f : factors) {
                factorCounts.merge(f, 1L, Long::sum);
            }
        }
        List<DashboardStats.TopRiskFactorItem> topFactors = factorCounts.entrySet().stream()
                .sorted((a, b) -> Long.compare(b.getValue(), a.getValue()))
                .limit(8)
                .map(e -> new DashboardStats.TopRiskFactorItem(e.getKey(), e.getValue()))
                .collect(Collectors.toList());

        Map<String, List<Integer>> classScores = new TreeMap<>();
        for (Student s : students) {
            if (s.getClassName() != null && s.getRiskScore() != null) {
                classScores.computeIfAbsent(s.getClassName(), k -> new ArrayList<>()).add(s.getRiskScore());
            }
        }
        List<DashboardStats.ClassWiseRiskItem> classWise = classScores.entrySet().stream()
                .map(e -> new DashboardStats.ClassWiseRiskItem(
                        e.getKey(),
                        e.getValue().stream().mapToInt(Integer::intValue).average().orElse(0)))
                .sorted(Comparator.comparing(DashboardStats.ClassWiseRiskItem::getClassName))
                .collect(Collectors.toList());

        return new DashboardStats(
                total, critical, high, moderate, low,
                interventionsToday,
                school != null ? school.getLastUploadDate() : null,
                distribution, topFactors, classWise
        );
    }

    private List<String> readFactors(String json) {
        if (json == null || json.isBlank()) return Collections.emptyList();
        try {
            return objectMapper.readValue(json, new TypeReference<List<String>>() {});
        } catch (Exception e) {
            return Collections.emptyList();
        }
    }
}
