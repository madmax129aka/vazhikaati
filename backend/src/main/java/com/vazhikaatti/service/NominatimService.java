package com.vazhikaatti.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.vazhikaatti.dto.NearestPlaceDTO;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

/**
 * Free OpenStreetMap Nominatim geocoding — no API key needed.
 * Used to find the nearest PHC / government school from a village name.
 */
@Service
public class NominatimService {

    private final WebClient webClient;

    @Value("${app.nominatim.url}")
    private String nominatimUrl;

    public NominatimService(WebClient.Builder builder) {
        this.webClient = builder.build();
    }

    public List<NearestPlaceDTO> findNearestPHC(String village, String district) {
        List<NearestPlaceDTO> results = new ArrayList<>();
        try {
            String query = "Primary Health Centre " + village + " " + district + " Tamil Nadu";
            String encoded = URLEncoder.encode(query, StandardCharsets.UTF_8);
            String url = nominatimUrl + "?q=" + encoded + "&format=json&limit=3&countrycodes=in";

            String response = webClient.get()
                    .uri(url)
                    .header("User-Agent", "VazhiKaatti/1.0")
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            ObjectMapper mapper = new ObjectMapper();
            JsonNode root = mapper.readTree(response);
            for (JsonNode node : root) {
                String name = node.has("display_name") ? node.get("display_name").asText() : "Unknown";
                String lat = node.has("lat") ? node.get("lat").asText() : null;
                String lon = node.has("lon") ? node.get("lon").asText() : null;
                String mapsLink = (lat != null && lon != null)
                        ? "https://www.google.com/maps?q=" + lat + "," + lon
                        : null;
                results.add(new NearestPlaceDTO(name, name, lat, lon, mapsLink));
            }
        } catch (Exception e) {
            // Return empty list on any failure — no paid fallback used
        }
        return results;
    }

    public List<NearestPlaceDTO> findNearestSchool(String village, String district) {
        List<NearestPlaceDTO> results = new ArrayList<>();
        try {
            String query = "Government School " + village + " " + district + " Tamil Nadu";
            String encoded = URLEncoder.encode(query, StandardCharsets.UTF_8);
            String url = nominatimUrl + "?q=" + encoded + "&format=json&limit=3&countrycodes=in";

            String response = webClient.get()
                    .uri(url)
                    .header("User-Agent", "VazhiKaatti/1.0")
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            ObjectMapper mapper = new ObjectMapper();
            JsonNode root = mapper.readTree(response);
            for (JsonNode node : root) {
                String name = node.has("display_name") ? node.get("display_name").asText() : "Unknown";
                String lat = node.has("lat") ? node.get("lat").asText() : null;
                String lon = node.has("lon") ? node.get("lon").asText() : null;
                String mapsLink = (lat != null && lon != null)
                        ? "https://www.google.com/maps?q=" + lat + "," + lon
                        : null;
                results.add(new NearestPlaceDTO(name, name, lat, lon, mapsLink));
            }
        } catch (Exception e) {
            // Ignore, return whatever collected
        }
        return results;
    }
}
