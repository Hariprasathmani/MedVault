package com.medvault.backend.service;

import com.medvault.backend.models.MedicalRecord;
import com.medvault.backend.models.User;
import com.medvault.backend.repository.MedicalRecordRepository;
import com.medvault.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AdvancedSearchService {

    @Autowired
    private MedicalRecordRepository recordRepository;

    @Autowired
    private UserRepository userRepository;

    public List<MedicalRecord> searchRecords(User patient, String query, String category, 
                                           LocalDate startDate, LocalDate endDate, 
                                           String sortBy, String sortOrder) {
        
        List<MedicalRecord> records = recordRepository.findByPatientAndDeletedFalse(patient);

        // Text search across title, notes, and category
        if (query != null && !query.trim().isEmpty()) {
            String searchTerm = query.toLowerCase().trim();
            records = records.stream()
                    .filter(r -> 
                        (r.getTitle() != null && r.getTitle().toLowerCase().contains(searchTerm)) ||
                        (r.getNotes() != null && r.getNotes().toLowerCase().contains(searchTerm)) ||
                        (r.getCategory() != null && r.getCategory().toLowerCase().contains(searchTerm)) ||
                        (r.getHealthcareProfessional() != null && 
                         r.getHealthcareProfessional().getName().toLowerCase().contains(searchTerm))
                    )
                    .collect(Collectors.toList());
        }

        // Category filter
        if (category != null && !category.trim().isEmpty() && !"All".equals(category)) {
            records = records.stream()
                    .filter(r -> category.equals(r.getCategory()))
                    .collect(Collectors.toList());
        }

        // Date range filter
        if (startDate != null) {
            records = records.stream()
                    .filter(r -> r.getDocumentDate() == null || !r.getDocumentDate().isBefore(startDate))
                    .collect(Collectors.toList());
        }

        if (endDate != null) {
            records = records.stream()
                    .filter(r -> r.getDocumentDate() == null || !r.getDocumentDate().isAfter(endDate))
                    .collect(Collectors.toList());
        }

        // Sorting
        if (sortBy != null) {
            switch (sortBy.toLowerCase()) {
                case "title":
                    records = records.stream()
                            .sorted((a, b) -> "desc".equals(sortOrder) ? 
                                    b.getTitle().compareToIgnoreCase(a.getTitle()) :
                                    a.getTitle().compareToIgnoreCase(b.getTitle()))
                            .collect(Collectors.toList());
                    break;
                case "date":
                    records = records.stream()
                            .sorted((a, b) -> {
                                LocalDate dateA = a.getDocumentDate() != null ? a.getDocumentDate() : a.getUploadDate().toLocalDate();
                                LocalDate dateB = b.getDocumentDate() != null ? b.getDocumentDate() : b.getUploadDate().toLocalDate();
                                return "desc".equals(sortOrder) ? dateB.compareTo(dateA) : dateA.compareTo(dateB);
                            })
                            .collect(Collectors.toList());
                    break;
                case "category":
                    records = records.stream()
                            .sorted((a, b) -> "desc".equals(sortOrder) ? 
                                    b.getCategory().compareToIgnoreCase(a.getCategory()) :
                                    a.getCategory().compareToIgnoreCase(b.getCategory()))
                            .collect(Collectors.toList());
                    break;
                default:
                    // Default sort by upload date
                    records = records.stream()
                            .sorted((a, b) -> "desc".equals(sortOrder) ? 
                                    b.getUploadDate().compareTo(a.getUploadDate()) :
                                    a.getUploadDate().compareTo(b.getUploadDate()))
                            .collect(Collectors.toList());
            }
        }

        return records;
    }

    public List<User> searchDoctors(String query, String specialty, String location) {
        List<User> doctors = userRepository.findByRole("DOCTOR");

        if (query != null && !query.trim().isEmpty()) {
            String searchTerm = query.toLowerCase().trim();
            doctors = doctors.stream()
                    .filter(d -> d.getName().toLowerCase().contains(searchTerm) ||
                               (d.getDoctorProfile() != null && 
                                d.getDoctorProfile().getSpecialty().toLowerCase().contains(searchTerm)))
                    .collect(Collectors.toList());
        }

        if (specialty != null && !specialty.trim().isEmpty()) {
            doctors = doctors.stream()
                    .filter(d -> d.getDoctorProfile() != null && 
                               specialty.equals(d.getDoctorProfile().getSpecialty()))
                    .collect(Collectors.toList());
        }

        return doctors;
    }

    public List<String> getSearchSuggestions(User patient, String query) {
        if (query == null || query.trim().length() < 2) {
            return List.of();
        }

        List<MedicalRecord> records = recordRepository.findByPatientAndDeletedFalse(patient);
        String searchTerm = query.toLowerCase().trim();

        return records.stream()
                .flatMap(r -> List.of(
                    r.getTitle(),
                    r.getCategory(),
                    r.getNotes(),
                    r.getHealthcareProfessional() != null ? r.getHealthcareProfessional().getName() : ""
                ).stream())
                .filter(s -> s != null && s.toLowerCase().contains(searchTerm))
                .distinct()
                .limit(10)
                .collect(Collectors.toList());
    }
}