package com.vazhikaatti.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

@Entity
@Table(name = "school")
@Data
@NoArgsConstructor
@AllArgsConstructor
@EntityListeners(AuditingEntityListener.class)
public class School {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "school_name", nullable = false)
    private String schoolName;

    @Column(name = "udise_code", unique = true, nullable = false)
    private String udiseCode;

    private String district;
    private String block;
    private String village;

    @Column(name = "headmaster_name")
    private String headmasterName;

    @Column(unique = true, nullable = false)
    private String email;

    @JsonIgnore
    @Column(name = "password_hash")
    private String passwordHash;

    private String phone;

    @Column(name = "total_students")
    private Integer totalStudents = 0;

    @Column(name = "last_upload_date")
    private LocalDateTime lastUploadDate;

    @Enumerated(EnumType.STRING)
    private Role role = Role.HEADMASTER;

    @CreatedDate
    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @LastModifiedDate
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public enum Role { HEADMASTER, ADMIN }
}
