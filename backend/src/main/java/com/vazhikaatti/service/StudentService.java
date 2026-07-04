package com.vazhikaatti.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.opencsv.CSVWriter;
import com.vazhikaatti.dto.ContactRequest;
import com.vazhikaatti.dto.SchemeDTO;
import com.vazhikaatti.dto.StudentDTO;
import com.vazhikaatti.exception.ResourceNotFoundException;
import com.vazhikaatti.model.Intervention;
import com.vazhikaatti.model.Student;
import com.vazhikaatti.repository.InterventionRepository;
import com.vazhikaatti.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.OutputStreamWriter;
import java.io.PrintWriter;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;

@Service
@RequiredArgsConstructor
public class StudentService {

    private final StudentRepository studentRepository;
    private final InterventionRepository interventionRepository;
    private final WhatsAppMessageService whatsAppMessageService;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public Page<Student> searchStudents(Long schoolId, String riskLevel, String className,
                                         String search, int page, int size, String sortField, String sortDir) {
        Sort sort = Sort.by(sortField != null ? sortField : "riskScore");
        sort = "asc".equalsIgnoreCase(sortDir) ? sort.ascending() : sort.descending();
        Pageable pageable = PageRequest.of(page, size, sort);

        String normalizedRisk = (riskLevel == null || riskLevel.isBlank() || riskLevel.equalsIgnoreCase("all"))
                ? null : riskLevel;
        String normalizedClass = (className == null || className.isBlank() || className.equalsIgnoreCase("all"))
                ? null : className;
        String normalizedSearch = (search == null || search.isBlank()) ? null : search;

        return studentRepository.search(schoolId, normalizedRisk, normalizedClass, normalizedSearch, pageable);
    }

    public Student getStudentEntity(Long id, Long schoolId) {
        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found with id: " + id));
        if (!student.getSchool().getId().equals(schoolId)) {
            throw new ResourceNotFoundException("Student not found with id: " + id);
        }
        return student;
    }

    public StudentDTO toFullDTO(Student s) {
        StudentDTO dto = new StudentDTO();
        dto.setId(s.getId());
        dto.setStudentName(s.getStudentName());
        dto.setStudentNameTamil(s.getStudentNameTamil());
        dto.setRollNumber(s.getRollNumber());
        dto.setClassName(s.getClassName());
        dto.setSection(s.getSection());
        dto.setGender(s.getGender() != null ? s.getGender().name() : null);
        dto.setDateOfBirth(s.getDateOfBirth());
        dto.setAge(s.getAge());
        dto.setCommunity(s.getCommunity() != null ? s.getCommunity().name() : null);
        dto.setFirstGenerationLearner(s.getFirstGenerationLearner());
        dto.setParentOccupation(s.getParentOccupation());
        dto.setDistanceFromSchool(s.getDistanceFromSchool());
        dto.setNumberOfSiblings(s.getNumberOfSiblings());
        dto.setAttendancePercent(s.getAttendancePercent());
        dto.setPreviousAttendancePercent(s.getPreviousAttendancePercent());
        dto.setTerm1Marks(s.getTerm1Marks());
        dto.setTerm2Marks(s.getTerm2Marks());
        dto.setCurrentMarks(s.getCurrentMarks());
        dto.setMarksDropPercent(s.getMarksDropPercent());
        dto.setFeeStatus(s.getFeeStatus() != null ? s.getFeeStatus().name() : null);
        dto.setMonthsFeeDue(s.getMonthsFeeDue());
        dto.setScholarshipStatus(s.getScholarshipStatus());
        dto.setMidDayMealCollecting(s.getMidDayMealCollecting());
        dto.setRiskScore(s.getRiskScore());
        dto.setRiskLevel(s.getRiskLevel());
        dto.setRiskFactors(readList(s.getRiskFactors()));
        dto.setQualifiedSchemes(readSchemes(s.getQualifiedSchemes()));
        dto.setInterventionStatus(s.getInterventionStatus());
        dto.setParentContacted(s.getParentContacted());
        dto.setParentContactDate(s.getParentContactDate());
        dto.setLastUpdated(s.getLastUpdated());
        return dto;
    }

    private List<String> readList(String json) {
        if (json == null || json.isBlank()) return Collections.emptyList();
        try {
            return objectMapper.readValue(json, new TypeReference<List<String>>() {});
        } catch (Exception e) {
            return Collections.emptyList();
        }
    }

    private List<SchemeDTO> readSchemes(String json) {
        if (json == null || json.isBlank()) return Collections.emptyList();
        try {
            return objectMapper.readValue(json, new TypeReference<List<SchemeDTO>>() {});
        } catch (Exception e) {
            return Collections.emptyList();
        }
    }

    public String generateWhatsAppMessage(Student student) {
        return whatsAppMessageService.generateWhatsAppMessage(student, student.getSchool());
    }

    public void contactParent(Long studentId, Long schoolId, ContactRequest request) {
        Student student = getStudentEntity(studentId, schoolId);
        student.setParentContacted(true);
        student.setParentContactDate(LocalDateTime.now());
        student.setInterventionStatus("In Progress");
        studentRepository.save(student);

        Intervention intervention = new Intervention();
        intervention.setStudent(student);
        intervention.setSchool(student.getSchool());
        intervention.setType("WhatsApp");
        intervention.setDescription(request.getNotes());
        intervention.setWhatsappMessage(request.getWhatsappMessage());
        intervention.setWhatsappMessageSent(true);
        intervention.setStatus("Completed");
        interventionRepository.save(intervention);
    }

    public byte[] exportStudentsCsv(Long schoolId) {
        List<Student> students = studentRepository.findBySchoolId(schoolId);
        try (ByteArrayOutputStream baos = new ByteArrayOutputStream();
             OutputStreamWriter osw = new OutputStreamWriter(baos, StandardCharsets.UTF_8);
             CSVWriter writer = new CSVWriter(osw)) {

            writer.writeNext(new String[]{
                    "RollNo", "StudentName", "StudentNameTamil", "Class", "Section", "Gender",
                    "AttendancePercent", "CurrentMarks", "RiskScore", "RiskLevel",
                    "InterventionStatus", "ParentContacted"
            });

            for (Student s : students) {
                writer.writeNext(new String[]{
                        nullSafe(s.getRollNumber()),
                        nullSafe(s.getStudentName()),
                        nullSafe(s.getStudentNameTamil()),
                        nullSafe(s.getClassName()),
                        nullSafe(s.getSection()),
                        s.getGender() != null ? s.getGender().name() : "",
                        s.getAttendancePercent() != null ? s.getAttendancePercent().toString() : "",
                        s.getCurrentMarks() != null ? s.getCurrentMarks().toString() : "",
                        s.getRiskScore() != null ? s.getRiskScore().toString() : "",
                        nullSafe(s.getRiskLevel()),
                        nullSafe(s.getInterventionStatus()),
                        String.valueOf(Boolean.TRUE.equals(s.getParentContacted()))
                });
            }
            writer.flush();
            return baos.toByteArray();
        } catch (Exception e) {
            throw new RuntimeException("Failed to export CSV: " + e.getMessage(), e);
        }
    }

    private String nullSafe(String val) {
        return val != null ? val : "";
    }
}
