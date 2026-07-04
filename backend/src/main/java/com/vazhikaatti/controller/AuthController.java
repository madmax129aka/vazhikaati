package com.vazhikaatti.controller;

import com.vazhikaatti.dto.LoginRequest;
import com.vazhikaatti.dto.LoginResponse;
import com.vazhikaatti.dto.RegisterRequest;
import com.vazhikaatti.model.School;
import com.vazhikaatti.security.SchoolPrincipal;
import com.vazhikaatti.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<LoginResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.ok(authService.register(request));
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @GetMapping("/me")
    public ResponseEntity<School> me(@AuthenticationPrincipal SchoolPrincipal principal) {
        return ResponseEntity.ok(principal.getSchool());
    }
}
