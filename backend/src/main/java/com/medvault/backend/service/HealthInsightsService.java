package com.medvault.backend.service;

import com.medvault.backend.models.MedicalRecord;
import com.medvault.backend.models.User;
import com.medvault.backend.repository.MedicalRecordRepository;
import com.medvault.backend.repository.AppointmentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.Period;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class HealthInsightsService {

    @Autowired
    private MedicalRecordRepository recordRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    public Map<String, Object> generateHealthInsights(User patient) {
        Map<String, Object> insights = new HashMap<>();
        
        List<MedicalRecord> records = recordRepository.findByPatientAndDeletedFalse(patient);
        
        // Health Score (0-100)
        int healthScore = calculateHealthScore(patient, records);
        insights.put("healthScore", healthScore);
        insights.put("healthScoreLevel", getHealthScoreLevel(healthScore));
        
        // Risk Assessment
        List<String> riskFactors = identifyRiskFactors(records);
        insights.put("riskFactors", riskFactors);
        insights.put("riskLevel", calculateRiskLevel(riskFactors));
        
        // Recommendations
        List<String> recommendations = generateRecommendations(patient, records, riskFactors);
        insights.put("recommendations", recommendations);
        
        // Health Trends
        Map<String, Object> trends = analyzeHealthTrends(records);
        insights.put("trends", trends);
        
        // Preventive Care Alerts
        List<String> preventiveCare = generatePreventiveCareAlerts(patient, records);
        insights.put("preventiveCareAlerts", preventiveCare);
        
        // Medication Insights
        Map<String, Object> medicationInsights = analyzeMedications(records);
        insights.put("medicationInsights", medicationInsights);
        
        return insights;
    }

    private int calculateHealthScore(User patient, List<MedicalRecord> records) {
        int baseScore = 85; // Start with good health assumption
        
        // Deduct points for concerning patterns
        long recentDiagnoses = records.stream()
                .filter(r -> "Diagnosis".equals(r.getCategory()) && 
                           r.getDocumentDate() != null && 
                           r.getDocumentDate().isAfter(LocalDate.now().minusMonths(6)))
                .count();
        
        baseScore -= (int)(recentDiagnoses * 5); // -5 points per recent diagnosis
        
        // Add points for regular checkups
        long recentCheckups = records.stream()
                .filter(r -> r.getTitle() != null && 
                           r.getTitle().toLowerCase().contains("checkup") &&
                           r.getDocumentDate() != null && 
                           r.getDocumentDate().isAfter(LocalDate.now().minusMonths(12)))
                .count();
        
        baseScore += (int)(recentCheckups * 3); // +3 points per recent checkup
        
        return Math.max(0, Math.min(100, baseScore));
    }

    private String getHealthScoreLevel(int score) {
        if (score >= 90) return "Excellent";
        if (score >= 75) return "Good";
        if (score >= 60) return "Fair";
        if (score >= 40) return "Poor";
        return "Critical";
    }

    private List<String> identifyRiskFactors(List<MedicalRecord> records) {
        List<String> riskFactors = new ArrayList<>();
        
        // Analyze record content for risk indicators
        for (MedicalRecord record : records) {
            String content = (record.getTitle() + " " + record.getNotes()).toLowerCase();
            
            if (content.contains("diabetes")) {
                riskFactors.add("Diabetes Risk");
            }
            if (content.contains("hypertension") || content.contains("high blood pressure")) {
                riskFactors.add("Cardiovascular Risk");
            }
            if (content.contains("cholesterol")) {
                riskFactors.add("High Cholesterol");
            }
            if (content.contains("smoking") || content.contains("tobacco")) {
                riskFactors.add("Smoking History");
            }
            if (content.contains("obesity") || content.contains("overweight")) {
                riskFactors.add("Weight Management");
            }
        }
        
        return riskFactors.stream().distinct().collect(Collectors.toList());
    }

    private String calculateRiskLevel(List<String> riskFactors) {
        if (riskFactors.size() >= 3) return "High";
        if (riskFactors.size() >= 1) return "Moderate";
        return "Low";
    }

    private List<String> generateRecommendations(User patient, List<MedicalRecord> records, List<String> riskFactors) {
        List<String> recommendations = new ArrayList<>();
        
        // Age-based recommendations
        if (patient.getPatientProfile() != null && patient.getPatientProfile().getAge() != null) {
            int age = patient.getPatientProfile().getAge();
            
            if (age >= 50) {
                recommendations.add("Schedule annual comprehensive health screening");
                recommendations.add("Consider colonoscopy screening");
            }
            if (age >= 40) {
                recommendations.add("Regular cardiovascular health monitoring");
                recommendations.add("Annual eye examination");
            }
        }
        
        // Risk-based recommendations
        if (riskFactors.contains("Cardiovascular Risk")) {
            recommendations.add("Monitor blood pressure regularly");
            recommendations.add("Consider cardiac stress test");
        }
        if (riskFactors.contains("Diabetes Risk")) {
            recommendations.add("Regular blood glucose monitoring");
            recommendations.add("Consult with endocrinologist");
        }
        
        // General wellness recommendations
        recommendations.add("Maintain regular exercise routine");
        recommendations.add("Follow balanced diet with adequate nutrition");
        recommendations.add("Ensure adequate sleep (7-9 hours nightly)");
        
        return recommendations.stream().distinct().limit(8).collect(Collectors.toList());
    }

    private Map<String, Object> analyzeHealthTrends(List<MedicalRecord> records) {
        Map<String, Object> trends = new HashMap<>();
        
        // Analyze record frequency over time
        Map<String, Long> monthlyRecords = records.stream()
                .filter(r -> r.getDocumentDate() != null && 
                           r.getDocumentDate().isAfter(LocalDate.now().minusMonths(12)))
                .collect(Collectors.groupingBy(
                    r -> r.getDocumentDate().getYear() + "-" + 
                         String.format("%02d", r.getDocumentDate().getMonthValue()),
                    Collectors.counting()
                ));
        
        trends.put("monthlyActivity", monthlyRecords);
        
        // Category trends
        Map<String, Long> categoryTrends = records.stream()
                .filter(r -> r.getDocumentDate() != null && 
                           r.getDocumentDate().isAfter(LocalDate.now().minusMonths(6)))
                .collect(Collectors.groupingBy(
                    MedicalRecord::getCategory,
                    Collectors.counting()
                ));
        
        trends.put("recentCategories", categoryTrends);
        
        return trends;
    }

    private List<String> generatePreventiveCareAlerts(User patient, List<MedicalRecord> records) {
        List<String> alerts = new ArrayList<>();
        
        // Check for overdue screenings based on age and gender
        if (patient.getPatientProfile() != null) {
            int age = patient.getPatientProfile().getAge() != null ? patient.getPatientProfile().getAge() : 0;
            String gender = patient.getPatientProfile().getGender();
            
            if (age >= 50) {
                boolean hasRecentColonoscopy = records.stream()
                        .anyMatch(r -> r.getTitle().toLowerCase().contains("colonoscopy") &&
                                     r.getDocumentDate() != null &&
                                     r.getDocumentDate().isAfter(LocalDate.now().minusYears(10)));
                
                if (!hasRecentColonoscopy) {
                    alerts.add("Colonoscopy screening recommended (age 50+)");
                }
            }
            
            if ("Female".equalsIgnoreCase(gender) && age >= 40) {
                boolean hasRecentMammogram = records.stream()
                        .anyMatch(r -> r.getTitle().toLowerCase().contains("mammogram") &&
                                     r.getDocumentDate() != null &&
                                     r.getDocumentDate().isAfter(LocalDate.now().minusYears(2)));
                
                if (!hasRecentMammogram) {
                    alerts.add("Mammogram screening recommended (annual for age 40+)");
                }
            }
        }
        
        // General preventive care
        boolean hasRecentPhysical = records.stream()
                .anyMatch(r -> (r.getTitle().toLowerCase().contains("physical") || 
                              r.getTitle().toLowerCase().contains("checkup")) &&
                             r.getDocumentDate() != null &&
                             r.getDocumentDate().isAfter(LocalDate.now().minusYears(1)));
        
        if (!hasRecentPhysical) {
            alerts.add("Annual physical examination due");
        }
        
        return alerts;
    }

    private Map<String, Object> analyzeMedications(List<MedicalRecord> records) {
        Map<String, Object> insights = new HashMap<>();
        
        List<MedicalRecord> prescriptions = records.stream()
                .filter(r -> "Prescription".equals(r.getCategory()))
                .collect(Collectors.toList());
        
        insights.put("totalPrescriptions", prescriptions.size());
        
        // Recent prescriptions (last 6 months)
        long recentPrescriptions = prescriptions.stream()
                .filter(r -> r.getDocumentDate() != null && 
                           r.getDocumentDate().isAfter(LocalDate.now().minusMonths(6)))
                .count();
        
        insights.put("recentPrescriptions", recentPrescriptions);
        
        // Medication adherence insights (mock analysis)
        List<String> adherenceInsights = new ArrayList<>();
        if (recentPrescriptions > 3) {
            adherenceInsights.add("Multiple recent prescriptions - ensure medication adherence");
        }
        if (prescriptions.size() > 10) {
            adherenceInsights.add("Consider medication review with pharmacist");
        }
        
        insights.put("adherenceInsights", adherenceInsights);
        
        return insights;
    }
}