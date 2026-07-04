package com.vazhikaatti.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.vazhikaatti.dto.RiskResult;
import com.vazhikaatti.dto.SchemeDTO;
import com.vazhikaatti.model.School;
import com.vazhikaatti.model.Student;
import com.vazhikaatti.model.Upload;
import com.vazhikaatti.repository.SchoolRepository;
import com.vazhikaatti.repository.StudentRepository;
import com.vazhikaatti.repository.UploadRepository;
import com.vazhikaatti.service.CsvParserService;
import com.vazhikaatti.service.RiskEngine;
import com.vazhikaatti.service.SchemesMatcher;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.io.InputStream;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Seeds the database with a demo headmaster account, an admin account,
 * and pre-loads the sample EMIS CSV of 30 students so the demo dashboard
 * is populated on first run. Only runs when the school table is empty.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final SchoolRepository schoolRepository;
    private final StudentRepository studentRepository;
    private final UploadRepository uploadRepository;
    private final PasswordEncoder passwordEncoder;
    private final CsvParserService csvParserService;
    private final RiskEngine riskEngine;
    private final SchemesMatcher schemesMatcher;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Override
    public void run(String... args) {
        if (schoolRepository.count() > 0) {
            log.info("Schools already exist — skipping seed data.");
            return;
        }

        School demoSchool = new School();
        demoSchool.setSchoolName("Panchayat Union Middle School Villupuram");
        demoSchool.setUdiseCode("33180100101");
        demoSchool.setDistrict("Villupuram");
        demoSchool.setBlock("Villupuram");
        demoSchool.setVillage("Villupuram");
        demoSchool.setHeadmasterName("தலைமை ஆசிரியர் செல்வராஜ்");
        demoSchool.setEmail("demo@vazhikaatti.com");
        demoSchool.setPasswordHash(passwordEncoder.encode("Demo@123"));
        demoSchool.setPhone("9876543210");
        demoSchool.setTotalStudents(0);
        demoSchool.setRole(School.Role.HEADMASTER);
        demoSchool = schoolRepository.save(demoSchool);

        School adminSchool = new School();
        adminSchool.setSchoolName("VazhiKaatti Administration");
        adminSchool.setUdiseCode("ADMIN-0001");
        adminSchool.setDistrict("Chennai");
        adminSchool.setBlock("Chennai");
        adminSchool.setVillage("Chennai");
        adminSchool.setHeadmasterName("System Administrator");
        adminSchool.setEmail("admin@vazhikaatti.com");
        adminSchool.setPasswordHash(passwordEncoder.encode("Admin@123"));
        adminSchool.setPhone("9876500000");
        adminSchool.setTotalStudents(0);
        adminSchool.setRole(School.Role.ADMIN);
        schoolRepository.save(adminSchool);

        try {
            loadSampleStudents(demoSchool);
        } catch (Exception e) {
            log.error("Failed to load sample EMIS data: {}", e.getMessage(), e);
        }

        log.info("Seed data created: demo@vazhikaatti.com / Demo@123, admin@vazhikaatti.com / Admin@123");
    }

    private void loadSampleStudents(School school) throws Exception {
        ClassPathResource resource = new ClassPathResource("sample_emis_data.csv");
        try (InputStream is = resource.getInputStream()) {
            List<Student> students = csvParserService.parseEmisCSV(is, school);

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
            upload.setFileName("sample_emis_data.csv");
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

            school.setTotalStudents(students.size());
            school.setLastUploadDate(LocalDateTime.now());
            schoolRepository.save(school);

            log.info("Loaded {} demo students (Critical={}, High={}, Moderate={}, Low={})",
                    students.size(), critical, high, moderate, low);
        }
    }

    private String toJson(Object obj) {
        try {
            return objectMapper.writeValueAsString(obj);
        } catch (Exception e) {
            return "[]";
        }
    }
}
