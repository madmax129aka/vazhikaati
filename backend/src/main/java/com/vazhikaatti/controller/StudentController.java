package com.vazhikaatti.controller;

import com.vazhikaatti.dto.ContactRequest;
import com.vazhikaatti.dto.NearestPlaceDTO;
import com.vazhikaatti.dto.StudentDTO;
import com.vazhikaatti.model.Student;
import com.vazhikaatti.security.SchoolPrincipal;
import com.vazhikaatti.service.NominatimService;
import com.vazhikaatti.service.StudentService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/students")
@RequiredArgsConstructor
public class StudentController {

    private final StudentService studentService;
    private final NominatimService nominatimService;

    @GetMapping
    public ResponseEntity<Page<StudentDTO>> getStudents(
            @RequestParam(required = false) String riskLevel,
            @RequestParam(required = false, name = "class") String className,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "riskScore") String sort,
            @RequestParam(defaultValue = "desc") String direction,
            @AuthenticationPrincipal SchoolPrincipal principal) {

        Page<Student> students = studentService.searchStudents(
                principal.getId(), riskLevel, className, search, page, size, sort, direction);
        Page<StudentDTO> dtoPage = students.map(studentService::toFullDTO);
        return ResponseEntity.ok(dtoPage);
    }

    @GetMapping("/{id}")
    public ResponseEntity<StudentDTO> getStudent(@PathVariable Long id,
                                                  @AuthenticationPrincipal SchoolPrincipal principal) {
        Student student = studentService.getStudentEntity(id, principal.getId());
        return ResponseEntity.ok(studentService.toFullDTO(student));
    }

    @GetMapping("/{id}/whatsapp-message")
    public ResponseEntity<Map<String, String>> getWhatsAppMessage(@PathVariable Long id,
                                                                    @AuthenticationPrincipal SchoolPrincipal principal) {
        Student student = studentService.getStudentEntity(id, principal.getId());
        String message = studentService.generateWhatsAppMessage(student);
        return ResponseEntity.ok(Map.of("message", message));
    }

    @PutMapping("/{id}/contact")
    public ResponseEntity<Map<String, String>> contactParent(@PathVariable Long id,
                                                               @RequestBody ContactRequest request,
                                                               @AuthenticationPrincipal SchoolPrincipal principal) {
        studentService.contactParent(id, principal.getId(), request);
        return ResponseEntity.ok(Map.of("status", "success"));
    }

    @GetMapping("/export/csv")
    public ResponseEntity<byte[]> exportCsv(@AuthenticationPrincipal SchoolPrincipal principal) {
        byte[] csv = studentService.exportStudentsCsv(principal.getId());
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=students_export.csv")
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(csv);
    }

    @GetMapping("/{id}/nearest-phc")
    public ResponseEntity<List<NearestPlaceDTO>> nearestPhc(@PathVariable Long id,
                                                              @RequestParam String village,
                                                              @RequestParam String district) {
        return ResponseEntity.ok(nominatimService.findNearestPHC(village, district));
    }
}
