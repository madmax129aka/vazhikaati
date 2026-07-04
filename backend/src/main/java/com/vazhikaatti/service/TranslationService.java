package com.vazhikaatti.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

/**
 * Uses the free, unofficial Google Translate endpoint (client=gtx).
 * No API key required. Falls back to original text on any failure.
 */
@Service
public class TranslationService {

    private final WebClient webClient;

    @Value("${app.translate.url}")
    private String translateUrl;

    public TranslationService(WebClient.Builder builder) {
        this.webClient = builder.build();
    }

    public String translateToTamil(String text) {
        if (text == null || text.isBlank()) return text;
        try {
            String encoded = URLEncoder.encode(text, StandardCharsets.UTF_8);

            String url = translateUrl + "?client=gtx&sl=en&tl=ta&dt=t&q=" + encoded;

            String response = webClient.get()
                    .uri(url)
                    .retrieve()
                    .bodyToMono(String.class)
                    .block();

            ObjectMapper mapper = new ObjectMapper();
            JsonNode root = mapper.readTree(response);
            StringBuilder result = new StringBuilder();
            JsonNode translations = root.get(0);
            for (JsonNode t : translations) {
                if (t.get(0) != null && !t.get(0).asText().equals("null")) {
                    result.append(t.get(0).asText());
                }
            }
            String translated = result.toString();
            return translated.isBlank() ? text : translated;

        } catch (Exception e) {
            return text; // Return original if translation fails
        }
    }
}
