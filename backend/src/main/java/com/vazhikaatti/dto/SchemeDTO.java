package com.vazhikaatti.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SchemeDTO {
    private String id;
    private String name;
    private String nameTamil;
    private String benefit;
    private String eligibility;
    private String priority; // High / Medium / Low
    private String applyLink;
    private String description;
}
