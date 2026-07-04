package com.vazhikaatti.security;

import com.vazhikaatti.model.School;
import com.vazhikaatti.repository.SchoolRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class UserDetailsServiceImpl implements UserDetailsService {

    private final SchoolRepository schoolRepository;

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        School school = schoolRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("School not found with email: " + email));
        return new SchoolPrincipal(school);
    }
}
