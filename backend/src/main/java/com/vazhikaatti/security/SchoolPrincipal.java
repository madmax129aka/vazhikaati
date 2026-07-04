package com.vazhikaatti.security;

import com.vazhikaatti.model.School;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;

public class SchoolPrincipal implements UserDetails {

    private final School school;

    public SchoolPrincipal(School school) {
        this.school = school;
    }

    public School getSchool() {
        return school;
    }

    public Long getId() {
        return school.getId();
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(new SimpleGrantedAuthority("ROLE_" + school.getRole().name()));
    }

    @Override
    public String getPassword() {
        return school.getPasswordHash();
    }

    @Override
    public String getUsername() {
        return school.getEmail();
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return true;
    }
}
