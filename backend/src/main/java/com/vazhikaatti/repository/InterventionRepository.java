package com.vazhikaatti.repository;

import com.vazhikaatti.model.Intervention;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface InterventionRepository extends JpaRepository<Intervention, Long> {
    List<Intervention> findBySchoolIdOrderByCreatedAtDesc(Long schoolId);
    List<Intervention> findByStudentIdOrderByCreatedAtDesc(Long studentId);
    List<Intervention> findBySchoolIdAndStatusOrderByCreatedAtDesc(Long schoolId, String status);
}
