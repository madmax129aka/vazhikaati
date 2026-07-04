package com.vazhikaatti.dto;

import lombok.Data;

@Data
public class ContactRequest {
    private String whatsappMessage;
    private String notes;
}
