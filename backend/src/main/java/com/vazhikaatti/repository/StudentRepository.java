package com.vazhikaatti.repository;

import com.vazhikaatti.model.Student;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface StudentRepository extends JpaRepository<Student, Long> {

    List<Student> findBySchoolId(Long schoolId);

    long countBySchoolId(Long schoolId);

    long countBySchoolIdAndRiskLevel(Long schoolId, String riskLevel);

    @Query("SELECT s FROM Student s WHERE s.school.id = :schoolId " +
            "AND (:riskLevel IS NULL OR s.riskLevel = :riskLevel) " +
            "AND (:className IS NULL OR s.className = :className) " +
            "AND (:search IS NULL OR LOWER(s.studentName) LIKE LOWER(CONCAT('%', :search, '%')) " +
            "     OR LOWER(s.rollNumber) LIKE LOWER(CONCAT('%', :search, '%')) " +
            "     OR LOWER(s.studentNameTamil) LIKE LOWER(CONCAT('%', :search, '%')))")
    Page<Student> search(@Param("schoolId") Long schoolId,
                          @Param("riskLevel") String riskLevel,
                          @Param("className") String className,
                          @Param("search") String search,
                          Pageable pageable);

    List<Student> findBySchoolIdAndRiskLevelOrderByRiskScoreDesc(Long schoolId, String riskLevel);

    @Query("SELECT s FROM Student s WHERE s.school.id = :schoolId AND s.riskLevel = 'Critical' " +
            "ORDER BY s.riskScore DESC")
    List<Student> findTopCriticalBySchool(@Param("schoolId") Long schoolId);

    long countBySchoolIdAndInterventionStatusAndParentContactDateAfter(
            Long schoolId, String interventionStatus, LocalDateTime after);

    long countBySchoolIdAndParentContactedTrueAndParentContactDateAfter(
            Long schoolId, LocalDateTime after);
}
