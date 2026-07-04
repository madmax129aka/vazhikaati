package com.vazhikaatti.service;

import com.vazhikaatti.dto.InterventionRequest;
import com.vazhikaatti.exception.ResourceNotFoundException;
import com.vazhikaatti.model.Intervention;
import com.vazhikaatti.model.Student;
import com.vazhikaatti.repository.InterventionRepository;
import com.vazhikaatti.repository.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class InterventionService {

    private final InterventionRepository interventionRepository;
    private final StudentRepository studentRepository;

    public List<Intervention> getAll(Long schoolId) {
        return interventionRepository.findBySchoolIdOrderByCreatedAtDesc(schoolId);
    }

    public List<Intervention> getByStatus(Long schoolId, String status) {
        return interventionRepository.findBySchoolIdAndStatusOrderByCreatedAtDesc(schoolId, status);
    }

    public Intervention create(InterventionRequest request, Long schoolId) {
        Student student = studentRepository.findById(request.getStudentId())
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));

        if (!student.getSchool().getId().equals(schoolId)) {
            throw new ResourceNotFoundException("Student not found");
        }

        Intervention intervention = new Intervention();
        intervention.setStudent(student);
        intervention.setSchool(student.getSchool());
        intervention.setType(request.getType());
        intervention.setDescription(request.getDescription());
        intervention.setWhatsappMessage(request.getWhatsappMessage());
        intervention.setWhatsappMessageSent(request.getWhatsappMessage() != null && !request.getWhatsappMessage().isBlank());
        intervention.setStatus(request.getStatus() != null ? request.getStatus() : "Pending");

        student.setInterventionStatus("In Progress");
        studentRepository.save(student);

        return interventionRepository.save(intervention);
    }

    public Intervention update(Long id, InterventionRequest request, Long schoolId) {
        Intervention intervention = interventionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Intervention not found"));

        if (!intervention.getSchool().getId().equals(schoolId)) {
            throw new ResourceNotFoundException("Intervention not found");
        }

        if (request.getStatus() != null) intervention.setStatus(request.getStatus());
        if (request.getOutcome() != null) intervention.setOutcome(request.getOutcome());

        if ("Completed".equalsIgnoreCase(intervention.getStatus())) {
            Student student = intervention.getStudent();
            student.setInterventionStatus("Resolved");
            studentRepository.save(student);
        }

        return interventionRepository.save(intervention);
    }
}
