package com.vazhikaatti.dto;

import lombok.Data;

@Data
public class InterventionRequest {
    private Long studentId;
    private String type;
    private String description;
    private String whatsappMessage;
    private String status;
    private String outcome;
}
