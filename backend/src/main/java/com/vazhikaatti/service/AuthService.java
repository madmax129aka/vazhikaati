package com.vazhikaatti.service;

import com.vazhikaatti.dto.LoginRequest;
import com.vazhikaatti.dto.LoginResponse;
import com.vazhikaatti.dto.RegisterRequest;
import com.vazhikaatti.exception.BadRequestException;
import com.vazhikaatti.model.School;
import com.vazhikaatti.repository.SchoolRepository;
import com.vazhikaatti.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final SchoolRepository schoolRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider jwtTokenProvider;

    public LoginResponse register(RegisterRequest request) {
        if (schoolRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("A school is already registered with this email");
        }
        if (schoolRepository.existsByUdiseCode(request.getUdiseCode())) {
            throw new BadRequestException("A school is already registered with this UDISE code");
        }

        School school = new School();
        school.setSchoolName(request.getSchoolName());
        school.setUdiseCode(request.getUdiseCode());
        school.setDistrict(request.getDistrict());
        school.setBlock(request.getBlock());
        school.setVillage(request.getVillage());
        school.setHeadmasterName(request.getHeadmasterName());
        school.setEmail(request.getEmail());
        school.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        school.setPhone(request.getPhone());
        school.setTotalStudents(0);
        school.setRole(School.Role.HEADMASTER);

        school = schoolRepository.save(school);

        String token = jwtTokenProvider.generateTokenFromEmail(school.getEmail());
        return new LoginResponse(token, school);
    }

    public LoginResponse login(LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        String token = jwtTokenProvider.generateToken(authentication);
        School school = schoolRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new BadRequestException("School not found"));

        return new LoginResponse(token, school);
    }

    public School getCurrentSchool(String email) {
        return schoolRepository.findByEmail(email)
                .orElseThrow(() -> new BadRequestException("School not found"));
    }
}
