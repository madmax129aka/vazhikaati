package com.vazhikaatti.controller;

import com.vazhikaatti.dto.InterventionRequest;
import com.vazhikaatti.model.Intervention;
import com.vazhikaatti.security.SchoolPrincipal;
import com.vazhikaatti.service.InterventionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/interventions")
@RequiredArgsConstructor
public class InterventionController {

    private final InterventionService interventionService;

    @GetMapping
    public ResponseEntity<List<Intervention>> getAll(@RequestParam(required = false) String status,
                                                       @AuthenticationPrincipal SchoolPrincipal principal) {
        if (status != null && !status.isBlank() && !status.equalsIgnoreCase("all")) {
            return ResponseEntity.ok(interventionService.getByStatus(principal.getId(), status));
        }
        return ResponseEntity.ok(interventionService.getAll(principal.getId()));
    }

    @PostMapping
    public ResponseEntity<Intervention> create(@RequestBody InterventionRequest request,
                                                @AuthenticationPrincipal SchoolPrincipal principal) {
        return ResponseEntity.ok(interventionService.create(request, principal.getId()));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Intervention> update(@PathVariable Long id,
                                                @RequestBody InterventionRequest request,
                                                @AuthenticationPrincipal SchoolPrincipal principal) {
        return ResponseEntity.ok(interventionService.update(id, request, principal.getId()));
    }
}
