package com.vazhikaatti.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class NearestPlaceDTO {
    private String name;
    private String address;
    private String lat;
    private String lon;
    private String mapsLink;
}
