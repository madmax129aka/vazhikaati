package com.vazhikaatti.dto;

import com.vazhikaatti.model.Student;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class StudentDTO {
    private Long id;
    private String studentName;
    private String studentNameTamil;
    private String rollNumber;
    private String className;
    private String section;
    private String gender;
    private LocalDate dateOfBirth;
    private Integer age;
    private String community;
    private Boolean firstGenerationLearner;
    private String parentOccupation;
    private Double distanceFromSchool;
    private Integer numberOfSiblings;
    private Double attendancePercent;
    private Double previousAttendancePercent;
    private Double term1Marks;
    private Double term2Marks;
    private Double currentMarks;
    private Double marksDropPercent;
    private String feeStatus;
    private Integer monthsFeeDue;
    private Boolean scholarshipStatus;
    private Boolean midDayMealCollecting;
    private Integer riskScore;
    private String riskLevel;
    private List<String> riskFactors;
    private List<SchemeDTO> qualifiedSchemes;
    private String interventionStatus;
    private Boolean parentContacted;
    private LocalDateTime parentContactDate;
    private LocalDateTime lastUpdated;

    public static StudentDTO summary(Student s) {
        StudentDTO dto = new StudentDTO();
        dto.setId(s.getId());
        dto.setStudentName(s.getStudentName());
        dto.setStudentNameTamil(s.getStudentNameTamil());
        dto.setRollNumber(s.getRollNumber());
        dto.setClassName(s.getClassName());
        dto.setSection(s.getSection());
        dto.setGender(s.getGender() != null ? s.getGender().name() : null);
        dto.setAttendancePercent(s.getAttendancePercent());
        dto.setCurrentMarks(s.getCurrentMarks());
        dto.setRiskScore(s.getRiskScore());
        dto.setRiskLevel(s.getRiskLevel());
        dto.setInterventionStatus(s.getInterventionStatus());
        dto.setParentContacted(s.getParentContacted());
        return dto;
    }
}
