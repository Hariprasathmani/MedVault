package com.medvault.backend.service;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.Arrays;
import java.util.List;

@Service
public class FileValidationService {

    private static final long MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
    private static final List<String> ALLOWED_CONTENT_TYPES = Arrays.asList(
            "application/pdf",
            "image/jpeg",
            "image/jpg", 
            "image/png",
            "application/dicom"
    );

    private static final List<String> ALLOWED_EXTENSIONS = Arrays.asList(
            ".pdf", ".jpeg", ".jpg", ".png", ".dcm", ".dicom"
    );

    public void validateFile(MultipartFile file) throws IllegalArgumentException {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("File cannot be empty");
        }

        // Check file size
        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException("File size exceeds maximum limit of 10MB");
        }

        // Check content type
        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_CONTENT_TYPES.contains(contentType.toLowerCase())) {
            throw new IllegalArgumentException("File type not allowed. Supported types: PDF, JPEG, PNG, DICOM");
        }

        // Check file extension
        String originalFilename = file.getOriginalFilename();
        if (originalFilename == null) {
            throw new IllegalArgumentException("File must have a valid name");
        }

        String extension = getFileExtension(originalFilename).toLowerCase();
        if (!ALLOWED_EXTENSIONS.contains(extension)) {
            throw new IllegalArgumentException("File extension not allowed. Supported extensions: .pdf, .jpeg, .jpg, .png, .dcm, .dicom");
        }

        // Basic file header validation
        validateFileHeader(file);
    }

    private String getFileExtension(String filename) {
        int lastDotIndex = filename.lastIndexOf('.');
        return lastDotIndex > 0 ? filename.substring(lastDotIndex) : "";
    }

    private void validateFileHeader(MultipartFile file) {
        try {
            byte[] header = new byte[8];
            file.getInputStream().read(header);
            
            // PDF header check
            if (file.getContentType().equals("application/pdf")) {
                String headerStr = new String(header, 0, 4);
                if (!headerStr.equals("%PDF")) {
                    throw new IllegalArgumentException("Invalid PDF file format");
                }
            }
            
            // JPEG header check
            if (file.getContentType().contains("jpeg") || file.getContentType().contains("jpg")) {
                if (header[0] != (byte) 0xFF || header[1] != (byte) 0xD8) {
                    throw new IllegalArgumentException("Invalid JPEG file format");
                }
            }
            
            // PNG header check
            if (file.getContentType().equals("image/png")) {
                byte[] pngHeader = {(byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A};
                for (int i = 0; i < 8; i++) {
                    if (header[i] != pngHeader[i]) {
                        throw new IllegalArgumentException("Invalid PNG file format");
                    }
                }
            }
            
        } catch (Exception e) {
            throw new IllegalArgumentException("Unable to validate file format: " + e.getMessage());
        }
    }
}