package com.vazhikaatti.controller;

import com.vazhikaatti.dto.UploadResultDTO;
import com.vazhikaatti.model.Upload;
import com.vazhikaatti.security.SchoolPrincipal;
import com.vazhikaatti.service.UploadService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/upload")
@RequiredArgsConstructor
public class UploadController {

    private final UploadService uploadService;

    @PostMapping("/csv")
    public ResponseEntity<UploadResultDTO> uploadCsv(@RequestParam("file") MultipartFile file,
                                                       @AuthenticationPrincipal SchoolPrincipal principal) {
        UploadResultDTO result = uploadService.processUpload(file, principal.getSchool());
        return ResponseEntity.ok(result);
    }

    @GetMapping("/history")
    public ResponseEntity<List<Upload>> history(@AuthenticationPrincipal SchoolPrincipal principal) {
        return ResponseEntity.ok(uploadService.getHistory(principal.getId()));
    }
}
