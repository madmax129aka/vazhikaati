package com.vazhikaatti.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "student")
@Data
@NoArgsConstructor
@AllArgsConstructor
@EntityListeners(AuditingEntityListener.class)
public class Student {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "school_id")
    private School school;

    @Column(name = "student_name")
    private String studentName;

    @Column(name = "student_name_tamil", columnDefinition = "VARCHAR(255) CHARACTER SET utf8mb4")
    private String studentNameTamil;

    @Column(name = "roll_number")
    private String rollNumber;

    @Column(name = "class_name")
    private String className;

    private String section;

    @Enumerated(EnumType.STRING)
    private Gender gender;

    @Column(name = "date_of_birth")
    private LocalDate dateOfBirth;

    private Integer age;

    @Enumerated(EnumType.STRING)
    private Community community;

    @Column(name = "first_generation_learner")
    private Boolean firstGenerationLearner;

    @Column(name = "parent_occupation")
    private String parentOccupation;

    @Column(name = "distance_from_school")
    private Double distanceFromSchool;

    @Column(name = "number_of_siblings")
    private Integer numberOfSiblings;

    @Column(name = "attendance_percent")
    private Double attendancePercent;

    @Column(name = "previous_attendance_percent")
    private Double previousAttendancePercent;

    @Column(name = "term1_marks")
    private Double term1Marks;

    @Column(name = "term2_marks")
    private Double term2Marks;

    @Column(name = "current_marks")
    private Double currentMarks;

    @Column(name = "marks_drop_percent")
    private Double marksDropPercent;

    @Enumerated(EnumType.STRING)
    @Column(name = "fee_status")
    private FeeStatus feeStatus;

    @Column(name = "months_fee_due")
    private Integer monthsFeeDue = 0;

    @Column(name = "scholarship_status")
    private Boolean scholarshipStatus;

    @Column(name = "mid_day_meal_collecting")
    private Boolean midDayMealCollecting;

    @Column(name = "risk_score")
    private Integer riskScore = 0;

    @Column(name = "risk_level")
    private String riskLevel = "Low";

    @Column(name = "risk_factors", columnDefinition = "TEXT")
    private String riskFactors;

    @Column(name = "qualified_schemes", columnDefinition = "TEXT")
    private String qualifiedSchemes;

    @Column(name = "intervention_status")
    private String interventionStatus = "None";

    @Column(name = "parent_contacted")
    private Boolean parentContacted = false;

    @Column(name = "parent_contact_date")
    private LocalDateTime parentContactDate;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "upload_id")
    private Upload upload;

    @Column(name = "last_updated")
    private LocalDateTime lastUpdated;

    @CreatedDate
    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @LastModifiedDate
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public enum Gender { Male, Female, Other }
    public enum Community { SC, ST, OBC, MBC, General }
    public enum FeeStatus { Paid, Partial, Unpaid, Exempt }
}
