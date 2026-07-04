package com.vazhikaatti.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.vazhikaatti.dto.RiskResult;
import com.vazhikaatti.dto.SchemeDTO;
import com.vazhikaatti.dto.UploadResultDTO;
import com.vazhikaatti.model.School;
import com.vazhikaatti.model.Student;
import com.vazhikaatti.model.Upload;
import com.vazhikaatti.repository.SchoolRepository;
import com.vazhikaatti.repository.StudentRepository;
import com.vazhikaatti.repository.UploadRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class UploadService {

    private final CsvParserService csvParserService;
    private final RiskEngine riskEngine;
    private final SchemesMatcher schemesMatcher;
    private final StudentRepository studentRepository;
    private final UploadRepository uploadRepository;
    private final SchoolRepository schoolRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Transactional
    public UploadResultDTO processUpload(MultipartFile file, School school) {
        long start = System.currentTimeMillis();

        List<Student> students = csvParserService.parseEmisCSV(file, school);

        int critical = 0, high = 0, moderate = 0, low = 0;

        for (Student s : students) {
            RiskResult risk = riskEngine.calculateRisk(s);
            s.setRiskScore(risk.getScore());
            s.setRiskLevel(risk.getLevel());
            s.setRiskFactors(toJson(risk.getFactors()));

            List<SchemeDTO> schemes = schemesMatcher.matchSchemes(s);
            s.setQualifiedSchemes(toJson(schemes));

            switch (risk.getLevel()) {
                case "Critical" -> critical++;
                case "High" -> high++;
                case "Moderate" -> moderate++;
                default -> low++;
            }
        }

        Upload upload = new Upload();
        upload.setSchool(school);
        upload.setFileName(file.getOriginalFilename());
        upload.setUploadDate(LocalDateTime.now());
        upload.setTotalStudents(students.size());
        upload.setCriticalCount(critical);
        upload.setHighCount(high);
        upload.setModerateCount(moderate);
        upload.setLowCount(low);
        upload.setProcessedSuccessfully(true);
        upload = uploadRepository.save(upload);

        for (Student s : students) {
            s.setUpload(upload);
        }
        studentRepository.saveAll(students);

        school.setTotalStudents((int) studentRepository.countBySchoolId(school.getId()));
        school.setLastUploadDate(LocalDateTime.now());
        schoolRepository.save(school);

        long elapsed = System.currentTimeMillis() - start;

        return new UploadResultDTO(upload.getId(), students.size(), critical, high, moderate, low, elapsed);
    }

    public List<Upload> getHistory(Long schoolId) {
        return uploadRepository.findBySchoolIdOrderByCreatedAtDesc(schoolId);
    }

    private String toJson(Object obj) {
        try {
            return objectMapper.writeValueAsString(obj);
        } catch (Exception e) {
            return "[]";
        }
    }
}
