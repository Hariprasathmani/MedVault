# Design Document: Medical Records Management System

## Overview

This design document specifies the technical architecture for the Medical Records Management System within the MedVault platform. The system enables secure storage, categorization, and consent-based sharing of medical records between patients and healthcare professionals, with comprehensive audit trails and automated reminders.

## Technology Stack

- **Backend**: Spring Boot (Java)
- **Frontend**: React
- **Database**: H2 (development/testing)
- **File Storage**: Local filesystem with AES-256 encryption
- **Existing Services**: User/Patient/Doctor models, EmailService, Authentication

## Architecture

### System Components

```
┌─────────────────────────────────────────────────────────────┐
│                     React Frontend                          │
│  - Record Upload/Management UI                              │
│  - Consent Management UI                                    │
│  - Reminder Configuration UI                                │
└─────────────────────────────────────────────────────────────┘
                            │
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                  Spring Boot REST API                       │
│  - MedicalRecordController                                  │
│  - ConsentController                                        │
│  - ReminderController                                       │
│  - AuditController                                          │
└─────────────────────────────────────────────────────────────┘
                            │
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                    Service Layer                            │
│  - MedicalRecordService                                     │
│  - ConsentService                                           │
│  - FileStorageService (with encryption)                     │
│  - AuditService (with cryptographic chaining)               │
│  - ReminderService                                          │
│  - NotificationService (uses existing EmailService)         │
└─────────────────────────────────────────────────────────────┘
                            │
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                  Data Access Layer                          │
│  - MedicalRecordRepository                                  │
│  - ConsentRepository                                        │
│  - AuditEntryRepository                                     │
│  - ReminderRepository                                       │
└─────────────────────────────────────────────────────────────┘
                            │
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                    H2 Database                              │
│  + Encrypted File Storage                                   │
└─────────────────────────────────────────────────────────────┘
```

## Data Models

### MedicalRecord Entity

```java
@Entity
@Table(name = "medical_records")
public class MedicalRecord {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne
    @JoinColumn(name = "patient_id", nullable = false)
    private Patient patient;
    
    @Column(nullable = false)
    private String title;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RecordCategory category;
    
    @Column(name = "document_date")
    private LocalDate documentDate;
    
    @Column(length = 1000)
    private String description;
    
    @ManyToOne
    @JoinColumn(name = "associated_doctor_id")
    private Doctor associatedDoctor;
    
    @Column(name = "file_path", nullable = false)
    private String filePath;
    
    @Column(name = "file_name", nullable = false)
    private String fileName;
    
    @Column(name = "file_size", nullable = false)
    private Long fileSize;
    
    @Column(name = "file_type", nullable = false)
    private String fileType;
    
    @Column(name = "upload_date", nullable = false)
    private LocalDateTime uploadDate;
    
    @Column(name = "is_deleted", nullable = false)
    private Boolean isDeleted = false;
    
    @Column(name = "deleted_date")
    private LocalDateTime deletedDate;
}
```

### RecordCategory Enum

```java
public enum RecordCategory {
    PRESCRIPTION,
    TEST_REPORT,
    DIAGNOSIS,
    VACCINATION,
    IMAGING,
    LAB_RESULT,
    OTHER
}
```

### Consent Entity

```java
@Entity
@Table(name = "consents")
public class Consent {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne
    @JoinColumn(name = "patient_id", nullable = false)
    private Patient patient;
    
    @ManyToOne
    @JoinColumn(name = "doctor_id", nullable = false)
    private Doctor doctor;
    
    @ManyToMany
    @JoinTable(
        name = "consent_records",
        joinColumns = @JoinColumn(name = "consent_id"),
        inverseJoinColumns = @JoinColumn(name = "record_id")
    )
    private Set<MedicalRecord> records;
    
    @ElementCollection
    @CollectionTable(name = "consent_categories")
    @Enumerated(EnumType.STRING)
    private Set<RecordCategory> categories;
    
    @Column(name = "grant_date", nullable = false)
    private LocalDateTime grantDate;
    
    @Column(name = "expiration_date")
    private LocalDateTime expirationDate;
    
    @Column(name = "is_revoked", nullable = false)
    private Boolean isRevoked = false;
    
    @Column(name = "revocation_date")
    private LocalDateTime revocationDate;
    
    @Column(name = "is_category_based", nullable = false)
    private Boolean isCategoryBased = false;
}
```

### AuditEntry Entity

```java
@Entity
@Table(name = "audit_entries")
public class Audit
Entry {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private AuditAction action;
    
    @Column(nullable = false)
    private LocalDateTime timestamp;
    
    @Column(name = "actor_id", nullable = false)
    private Long actorId;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "actor_role", nullable = false)
    private UserRole actorRole;
    
    @Column(name = "record_id")
    private Long recordId;
    
    @Column(length = 2000)
    private String metadata;
    
    @Column(name = "previous_hash")
    private String previousHash;
    
    @Column(name = "current_hash", nullable = false)
    private String currentHash;
}
```

### AuditAction Enum

```java
public enum AuditAction {
    RECORD_UPLOADED,
    RECORD_UPDATED,
    RECORD_DELETED,
    RECORD_DOWNLOADED,
    RECORD_ACCESSED,
    CONSENT_GRANTED,
    CONSENT_REVOKED,
    CONSENT_EXPIRED
}
```

### Reminder Entity

```java
@Entity
@Table(name = "reminders")
public class Reminder {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne
    @JoinColumn(name = "patient_id", nullable = false)
    private Patient patient;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ReminderType type;
    
    @Column(nullable = false)
    private String title;
    
    @Column(length = 500)
    private String description;
    
    @Column(name = "trigger_date", nullable = false)
    private LocalDateTime triggerDate;
    
    @Column(name = "is_recurring", nullable = false)
    private Boolean isRecurring = false;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "recurrence_interval")
    private RecurrenceInterval recurrenceInterval;
    
    @Column(name = "is_sent", nullable = false)
    private Boolean isSent = false;
    
    @Column(name = "sent_date")
    private LocalDateTime sentDate;
    
    @Column(name = "is_dismissed", nullable = false)
    private Boolean isDismissed = false;
    
    @ManyToOne
    @JoinColumn(name = "related_record_id")
    private MedicalRecord relatedRecord;
    
    @Column(name = "related_appointment_id")
    private Long relatedAppointmentId;
}
```

### ReminderType and RecurrenceInterval Enums

```java
public enum ReminderType {
    APPOINTMENT,
    PRESCRIPTION_REFILL,
    HEALTH_CHECKUP
}

public enum RecurrenceInterval {
    WEEKLY,
    MONTHLY,
    QUARTERLY,
    SEMI_ANNUAL,
    ANNUAL,
    CUSTOM
}
```

### NotificationPreferences Entity

```java
@Entity
@Table(name = "notification_preferences")
public class NotificationPreferences {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @OneToOne
    @JoinColumn(name = "patient_id", nullable = false, unique = true)
    private Patient patient;
    
    @Column(name = "in_app_enabled", nullable = false)
    private Boolean inAppEnabled = true;
    
    @Column(name = "email_enabled", nullable = false)
    private Boolean emailEnabled = true;
    
    @Column(name = "appointment_reminders_enabled", nullable = false)
    private Boolean appointmentRemindersEnabled = true;
    
    @Column(name = "prescription_reminders_enabled", nullable = false)
    private Boolean prescriptionRemindersEnabled = true;
    
    @Column(name = "checkup_reminders_enabled", nullable = false)
    private Boolean checkupRemindersEnabled = true;
    
    @Column(name = "consent_requests_enabled", nullable = false)
    private Boolean consentRequestsEnabled = true;
    
    @Column(name = "access_alerts_enabled", nullable = false)
    private Boolean accessAlertsEnabled = true;
    
    @Column(name = "quiet_hours_start")
    private LocalTime quietHoursStart;
    
    @Column(name = "quiet_hours_end")
    private LocalTime quietHoursEnd;
}
```

## Service Layer Design

### FileStorageService

Handles secure file storage with AES-256 encryption.

```java
@Service
public class FileStorageService {
    
    private static final String ALGORITHM = "AES/GCM/NoPadding";
    private static final int GCM_IV_LENGTH = 12;
    private static final int GCM_TAG_LENGTH = 16;
    
    /**
     * Stores an encrypted file and returns the file path
     * Validates: Requirements 1.1, 1.2, 1.3, 15.1
     */
    public String storeFile(MultipartFile file, Long patientId) throws Exception;
    
    /**
     * Retrieves and decrypts a file
     * Validates: Requirements 3.2, 15.2
     */
    public byte[] retrieveFile(String filePath) throws Exception;
    
    /**
     * Deletes a file from storage (soft delete)
     * Validates: Requirement 5.1
     */
    public void deleteFile(String filePath);
    
    /**
     * Validates file type and size
     * Validates: Requirements 1.1, 1.2
     */
    public void validateFile(MultipartFile file) throws InvalidFileException;
}
```

### MedicalRecordService

Manages medical record operations.

```java
@Service
public class MedicalRecordService {
    
    /**
     * Uploads a new medical record
     * Validates: Requirements 1.1-1.9
     */
    public MedicalRecord uploadRecord(
        MultipartFile file,
        Long patientId,
        String title,
        RecordCategory category,
        LocalDate documentDate,
        String description,
        Long associatedDoctorId
    ) throws Exception;
    
    /**
     * Retrieves all records for a patient (excluding deleted)
     * Validates: Requirements 3.1, 5.4
     */
    public List<MedicalRecord> getPatientRecords(Long patientId);
    
    /**
     * Retrieves a specific record with decrypted file
     * Validates: Requirement 3.2
     */
    public MedicalRecordDTO getRecord(Long recordId, Long userId, UserRole role) throws Exception;
    
    /**
     * Updates record metadata
     * Validates: Requirements 4.1-4.4
     */
    public MedicalRecord updateRecord(
        Long recordId,
        Long patientId,
        String title,
        RecordCategory category,
        LocalDate documentDate,
        String description,
        Long associatedDoctorId
    ) throws Exception;
    
    /**
     * Soft deletes a record
     * Validates: Requirements 5.1-5.6
     */
    public void deleteRecord(Long recordId, Long patientId) throws Exception;
    
    /**
     * Filters records by category
     * Validates: Requirements 2.4, 2.6
     */
    public List<MedicalRecord> filterByCategory(
        Long patientId,
        Set<RecordCategory> categories
    );
    
    /**
     * Searches records by text
     * Validates: Requirement 3.5
     */
    public List<MedicalRecord> searchRecords(Long patientId, String searchTerm);
}
```

### ConsentService

Manages consent operations and authorization.

```java
@Service
public class ConsentService {
    
    /**
     * Grants consent to a doctor for specific records
     * Validates: Requirements 6.1-6.5
     */
    public Consent grantConsent(
        Long patientId,
        Long doctorId,
        Set<Long> recordIds,
        LocalDateTime expirationDate
    ) throws Exception;
    
    /**
     * Grants category-based consent
     * Validates: Requirements 6.7, 6.8
     */
    public Consent grantCategoryConsent(
        Long patientId,
        Long doctorId,
        Set<RecordCategory> categories,
        LocalDateTime expirationDate
    ) throws Exception;
    
    /**
     * Revokes consent
     * Validates: Requirements 7.1-7.5
     */
    public void revokeConsent(Long consentId, Long patientId) throws Exception;
    
    /**
     * Checks if a doctor has access to a specific record
     * Validates: Requirements 8.1, 8.2
     */
    public boolean hasAccess(Long doctorId, Long recordId);
    
    /**
     * Gets all consents granted by a patient
     */
    public List<Consent> getPatientConsents(Long patientId);
    
    /**
     * Gets all consents granted to a doctor
     * Validates: Requirement 8.5
     */
    public List<Consent> getDoctorConsents(Long doctorId);
    
    /**
     * Processes expired consents
     * Validates: Requirement 6.6
     */
    @Scheduled(cron = "0 0 * * * *") // Every hour
    public void processExpiredConsents();
    
    /**
     * Creates a consent request from doctor to patient
     * Validates: Requirements 9.1-9.4
     */
    public void requestConsent(
        Long doctorId,
        Long patientId,
        String reason
    ) throws Exception;
}
```

### AuditService

Manages immutable audit trail with cryptographic chaining.

```java
@Service
public class AuditService {
    
    /**
     * Creates an audit entry with cryptographic hash
     * Validates: Requirements 10.1-10.4
     */
    public AuditEntry createAuditEntry(
        AuditAction action,
        Long actorId,
        UserRole actorRole,
        Long recordId,
        String metadata
    );
    
    /**
     * Retrieves audit entries with filters
     * Validates: Requirement 10.6
     */
    public List<AuditEntry> queryAuditEntries(
        LocalDateTime startDate,
        LocalDateTime endDate,
        Long actorId,
        Long recordId,
        AuditAction action
    );
    
    /**
     * Verifies audit chain integrity
     * Validates: Requirements 10.4, 10.7
     */
    public boolean verifyAuditChainIntegrity();
    
    /**
     * Computes hash for audit entry
     */
    private String computeHash(AuditEntry entry, String previousHash);
}
```

### ReminderService

Manages reminder creation and scheduling.

```java
@Service
public class ReminderService {
    
    /**
     * Creates appointment reminder
     * Validates: Requirements 11.1, 11.5
     */
    public Reminder createAppointmentReminder(
        Long patientId,
        Long appointmentId,
        LocalDateTime appointmentTime,
        int hoursBeforeAppointment
    );
    
    /**
     * Creates prescription refill reminder
     * Validates: Requirements 12.1-12.5
     */
    public Reminder createPrescriptionReminder(
        Long patientId,
        Long recordId,
        LocalDate reminderDate,
        RecurrenceInterval interval
    );
    
    /**
     * Creates health checkup reminder
     * Validates: Requirements 13.1-13.5
     */
    public Reminder createHealthCheckupReminder(
        Long patientId,
        String title,
        String description,
        LocalDateTime reminderDate,
        RecurrenceInterval interval
    );
    
    /**
     * Processes due reminders and sends notifications
     * Validates: Requirements 11.2-11.3, 12.3-12.4, 13.3-13.4
     */
    @Scheduled(fixedRate = 60000) // Every minute
    public void processDueReminders();
    
    /**
     * Dismisses a reminder
     * Validates: Requirements 12.6, 12.7
     */
    public void dismissReminder(Long reminderId, Long patientId);
    
    /**
     * Updates or deletes reminder when appointment changes
     * Validates: Requirements 11.4, 11.5
     */
    public void handleAppointmentChange(
        Long appointmentId,
        LocalDateTime newTime,
        boolean isCancelled
    );
    
    /**
     * Gets patient reminders
     * Validates: Requirement 13.6
     */
    public List<Reminder> getPatientReminders(Long patientId);
}
```

### NotificationService

Handles notification delivery through multiple channels.

```java
@Service
public class NotificationService {
    
    @Autowired
    private EmailService emailService;
    
    /**
     * Sends notification through enabled channels
     * Validates: Requirements 14.1-14.4
     */
    public void sendNotification(
        Long patientId,
        String title,
        String message,
        NotificationType type
    );
    
    /**
     * Sends in-app notification
     */
    private void sendInAppNotification(Long patientId, String title, String message);
    
    /**
     * Sends email notification using existing EmailService
     * Validates: Requirements 11.3, 12.4, 13.4
     */
    private void sendEmailNotification(Long patientId, String subject, String body);
    
    /**
     * Checks if notification should be sent based on preferences
     * Validates: Requirements 14.2, 14.3, 14.4
     */
    private boolean shouldSendNotification(
        Long patientId,
        NotificationType type,
        NotificationChannel channel
    );
    
    /**
     * Sends access alert to patient
     * Validates: Requirement 15.5
     */
    public void sendAccessAlert(Long patientId, Long doctorId, Long recordId);
}
```

## REST API Endpoints

### MedicalRecordController

```java
@RestController
@RequestMapping("/api/records")
public class MedicalRecordController {
    
    @PostMapping("/upload")
    public ResponseEntity<MedicalRecord> uploadRecord(
        @RequestParam("file") MultipartFile file,
        @RequestParam("title") String title,
        @RequestParam("category") RecordCategory category,
        @RequestParam(value = "documentDate", required = false) LocalDate documentDate,
        @RequestParam(value = "description", required = false) String description,
        @RequestParam(value = "associatedDoctorId", required = false) Long associatedDoctorId
    );
    
    @GetMapping("/patient/{patientId}")
    public ResponseEntity<List<MedicalRecord>> getPatientRecords(
        @PathVariable Long patientId
    );
    
    @GetMapping("/{recordId}")
    public ResponseEntity<MedicalRecordDTO> getRecord(
        @PathVariable Long recordId
    );
    
    @PutMapping("/{recordId}")
    public ResponseEntity<MedicalRecord> updateRecord(
        @PathVariable Long recordId,
        @RequestBody UpdateRecordRequest request
    );
    
    @DeleteMapping("/{recordId}")
    public ResponseEntity<Void> deleteRecord(
        @PathVariable Long recordId
    );
    
    @GetMapping("/patient/{patientId}/filter")
    public ResponseEntity<List<MedicalRecord>> filterRecords(
        @PathVariable Long patientId,
        @RequestParam Set<RecordCategory> categories
    );
    
    @GetMapping("/patient/{patientId}/search")
    public ResponseEntity<List<MedicalRecord>> searchRecords(
        @PathVariable Long patientId,
        @RequestParam String query
    );
    
    @GetMapping("/{recordId}/download")
    public ResponseEntity<byte[]> downloadRecord(
        @PathVariable Long recordId
    );
}
```

### ConsentController

```java
@RestController
@RequestMapping("/api/consents")
public class ConsentController {
    
    @PostMapping("/grant")
    public ResponseEntity<Consent> grantConsent(
        @RequestBody GrantConsentRequest request
    );
    
    @PostMapping("/grant-category")
    public ResponseEntity<Consent> grantCategoryConsent(
        @RequestBody GrantCategoryConsentRequest request
    );
    
    @PostMapping("/{consentId}/revoke")
    public ResponseEntity<Void> revokeConsent(
        @PathVariable Long consentId
    );
    
    @GetMapping("/patient/{patientId}")
    public ResponseEntity<List<Consent>> getPatientConsents(
        @PathVariable Long patientId
    );
    
    @GetMapping("/doctor/{doctorId}")
    public ResponseEntity<List<Consent>> getDoctorConsents(
        @PathVariable Long doctorId
    );
    
    @PostMapping("/request")
    public ResponseEntity<Void> requestConsent(
        @RequestBody ConsentRequestDTO request
    );
}
```

### ReminderController

```java
@RestController
@RequestMapping("/api/reminders")
public class ReminderController {
    
    @PostMapping("/prescription")
    public ResponseEntity<Reminder> createPrescriptionReminder(
        @RequestBody CreatePrescriptionReminderRequest request
    );
    
    @PostMapping("/checkup")
    public ResponseEntity<Reminder> createHealthCheckupReminder(
        @RequestBody CreateCheckupReminderRequest request
    );
    
    @GetMapping("/patient/{patientId}")
    public ResponseEntity<List<Reminder>> getPatientReminders(
        @PathVariable Long patientId
    );
    
    @PostMapping("/{reminderId}/dismiss")
    public ResponseEntity<Void> dismissReminder(
        @PathVariable Long reminderId
    );
    
    @PutMapping("/{reminderId}")
    public ResponseEntity<Reminder> updateReminder(
        @PathVariable Long reminderId,
        @RequestBody UpdateReminderRequest request
    );
    
    @DeleteMapping("/{reminderId}")
    public ResponseEntity<Void> deleteReminder(
        @PathVariable Long reminderId
    );
}
```

### AuditController

```java
@RestController
@RequestMapping("/api/audit")
@PreAuthorize("hasRole('ADMIN')")
public class AuditController {
    
    @GetMapping("/entries")
    public ResponseEntity<List<AuditEntry>> queryAuditEntries(
        @RequestParam(required = false) LocalDateTime startDate,
        @RequestParam(required = false) LocalDateTime endDate,
        @RequestParam(required = false) Long actorId,
        @RequestParam(required = false) Long recordId,
        @RequestParam(required = false) AuditAction action
    );
    
    @GetMapping("/verify-integrity")
    public ResponseEntity<Boolean> verifyAuditChainIntegrity();
}
```

### NotificationPreferencesController

```java
@RestController
@RequestMapping("/api/notification-preferences")
public class NotificationPreferencesController {
    
    @GetMapping("/patient/{patientId}")
    public ResponseEntity<NotificationPreferences> getPreferences(
        @PathVariable Long patientId
    );
    
    @PutMapping("/patient/{patientId}")
    public ResponseEntity<NotificationPreferences> updatePreferences(
        @PathVariable Long patientId,
        @RequestBody NotificationPreferences preferences
    );
}
```

## Security Implementation

### File Encryption

```java
public class EncryptionUtil {
    
    /**
     * Encrypts file content using AES-256-GCM
     * Validates: Requirements 1.3, 15.1
     */
    public static byte[] encrypt(byte[] plaintext, SecretKey key) throws Exception {
        Cipher cipher = Cipher.getInstance(ALGORITHM);
        byte[] iv = new byte[GCM_IV_LENGTH];
        SecureRandom random = new SecureRandom();
        random.nextBytes(iv);
        
        GCMParameterSpec parameterSpec = new GCMParameterSpec(GCM_TAG_LENGTH * 8, iv);
        cipher.init(Cipher.ENCRYPT_MODE, key, parameterSpec);
        
        byte[] ciphertext = cipher.doFinal(plaintext);
        
        // Prepend IV to ciphertext
        byte[] encrypted = new byte[GCM_IV_LENGTH + ciphertext.length];
        System.arraycopy(iv, 0, encrypted, 0, GCM_IV_LENGTH);
        System.arraycopy(ciphertext, 0, encrypted, GCM_IV_LENGTH, ciphertext.length);
        
        return encrypted;
    }
    
    /**
     * Decrypts file content
     * Validates: Requirements 3.2, 15.2
     */
    public static byte[] decrypt(byte[] encrypted, SecretKey key) throws Exception {
        Cipher cipher = Cipher.getInstance(ALGORITHM);
        
        // Extract IV
        byte[] iv = new byte[GCM_IV_LENGTH];
        System.arraycopy(encrypted, 0, iv, 0, GCM_IV_LENGTH);
        
        GCMParameterSpec parameterSpec = new GCMParameterSpec(GCM_TAG_LENGTH * 8, iv);
        cipher.init(Cipher.DECRYPT_MODE, key, parameterSpec);
        
        // Decrypt ciphertext
        byte[] ciphertext = new byte[encrypted.length - GCM_IV_LENGTH];
        System.arraycopy(encrypted, GCM_IV_LENGTH, ciphertext, 0, ciphertext.length);
        
        return cipher.doFinal(ciphertext);
    }
}
```

### Authorization Filter

```java
@Component
public class ConsentAuthorizationFilter extends OncePerRequestFilter {
    
    @Override
    protected void doFilterInternal(
        HttpServletRequest request,
        HttpServletResponse response,
        FilterChain filterChain
    ) throws ServletException, IOException {
        
        // Check if accessing medical record endpoint
        // Verify consent if doctor is accessing patient record
        // Validates: Requirements 8.1, 8.2, 15.3
    }
}
```

### Rate Limiting

```java
@Component
public class RateLimitingFilter extends OncePerRequestFilter {
    
    private static final int MAX_REQUESTS_PER_MINUTE = 100;
    
    @Override
    protected void doFilterInternal(
        HttpServletRequest request,
        HttpServletResponse response,
        FilterChain filterChain
    ) throws ServletException, IOException {
        
        // Implement rate limiting
        // Validates: Requirement 15.4
    }
}
```

## Frontend Components (React)

### RecordUpload Component

```jsx
// Handles file upload with metadata
// Validates: Requirements 1.1-1.9
function RecordUpload() {
    const [file, setFile] = useState(null);
    const [title, setTitle] = useState('');
    const [category, setCategory] = useState('');
    const [documentDate, setDocumentDate] = useState('');
    const [description, setDescription] = useState('');
    
    const handleUpload = async () => {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('title', title);
        formData.append('category', category);
        // ... upload logic
    };
    
    return (/* JSX */);
}
```

### RecordList Component

```jsx
// Displays patient records with filtering and search
// Validates: Requirements 2.4, 2.5, 3.1, 3.5
function RecordList() {
    const [records, setRecords] = useState([]);
    const [selectedCategories, setSelectedCategories] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    
    return (/* JSX */);
}
```

### ConsentManagement Component

```jsx
// Manages consent grants and revocations
// Validates: Requirements 6.1-6.8, 7.1-7.5
function ConsentManagement() {
    const [consents, setConsents] = useState([]);
    
    const grantConsent = async (doctorId, recordIds, expirationDate) => {
        // ... grant logic
    };
    
    const revokeConsent = async (consentId) => {
        // ... revoke logic
    };
    
    return (/* JSX */);
}
```

### ReminderConfiguration Component

```jsx
// Configures reminders
// Validates: Requirements 12.1-12.5, 13.1-13.7
function ReminderConfiguration() {
    const [reminders, setReminders] = useState([]);
    
    const createReminder = async (type, details) => {
        // ... create logic
    };
    
    return (/* JSX */);
}
```

### NotificationPreferences Component

```jsx
// Manages notification settings
// Validates: Requirements 14.1-14.6
function NotificationPreferences() {
    const [preferences, setPreferences] = useState({});
    
    const updatePreferences = async (newPreferences) => {
        // ... update logic
    };
    
    return (/* JSX */);
}
```

## Correctness Properties Implementation

### Property 1: Audit Trail Integrity

```java
// Validates: Property 1, Requirement 10.7
@Test
public void testAuditChainIntegrity() {
    // For all sequences of operations, verify hash chain
    List<AuditEntry> entries = auditRepository.findAllByOrderByIdAsc();
    
    for (int i = 1; i < entries.size(); i++) {
        AuditEntry current = entries.get(i);
        AuditEntry previous = entries.get(i - 1);
        
        String expectedHash = computeHash(current, previous.getCurrentHash());
        assertEquals(expectedHash, current.getCurrentHash());
        assertEquals(previous.getCurrentHash(), current.getPreviousHash());
    }
}
```

### Property 2: Consent Authorization

```java
// Validates: Property 2, Requirements 8.1, 8.2
@Test
public void testConsentAuthorization() {
    // Access granted IFF active consent exists
    boolean hasConsent = consentService.hasAccess(doctorId, recordId);
    boolean canAccess = medicalRecordService.canAccess(doctorId, recordId);
    
    assertEquals(hasConsent, canAccess);
}
```

### Property 3: Encryption Round-Trip

```java
// Validates: Property 3, Requirements 1.3, 3.2
@Test
public void testEncryptionRoundTrip() {
    byte[] original = Files.readAllBytes(testFile);
    byte[] encrypted = encryptionUtil.encrypt(original, key);
    byte[] decrypted = encryptionUtil.decrypt(encrypted, key);
    
    assertArrayEquals(original, decrypted);
}
```

### Property 4: Category Filter Correctness

```java
// Validates: Property 4, Requirement 2.4
@Test
public void testCategoryFilterCorrectness() {
    List<MedicalRecord> allRecords = recordService.getPatientRecords(patientId);
    List<MedicalRecord> filtered = recordService.filterByCategory(
        patientId, 
        Set.of(RecordCategory.PRESCRIPTION)
    );
    
    assertTrue(filtered.size() <= allRecords.size());
    assertTrue(filtered.stream().allMatch(
        r -> r.getCategory() == RecordCategory.PRESCRIPTION
    ));
}
```

### Property 5: Consent Revocation Idempotence

```java
// Validates: Property 5, Requirement 7.2
@Test
public void testConsentRevocationIdempotence() {
    consentService.revokeConsent(consentId, patientId);
    Consent state1 = consentRepository.findById(consentId).get();
    
    consentService.revokeConsent(consentId, patientId);
    Consent state2 = consentRepository.findById(consentId).get();
    
    assertEquals(state1.getIsRevoked(), state2.getIsRevoked());
    assertEquals(state1.getRevocationDate(), state2.getRevocationDate());
}
```

### Property 6: Audit Entry Immutability

```java
// Validates: Property 6, Requirement 10.3
@Test
public void testAuditEntryImmutability() {
    AuditEntry entry = auditService.createAuditEntry(
        AuditAction.RECORD_UPLOADED, actorId, UserRole.PATIENT, recordId, null
    );
    
    long initialCount = auditRepository.count();
    
    // Attempt to modify (should fail or have no effect)
    entry.setMetadata("modified");
    auditRepository.save(entry);
    
    AuditEntry retrieved = auditRepository.findById(entry.getId()).get();
    assertNotEquals("modified", retrieved.getMetadata());
    
    // Count should only increase
    assertTrue(auditRepository.count() >= initialCount);
}
```

### Property 7: Notification Delivery

```java
// Validates: Property 7, Requirements 11.2-11.3, 12.3-12.4
@Test
public void testNotificationDelivery() {
    NotificationPreferences prefs = preferencesRepository.findByPatientId(patientId);
    int enabledChannels = 0;
    if (prefs.getInAppEnabled()) enabledChannels++;
    if (prefs.getEmailEnabled()) enabledChannels++;
    
    notificationService.sendNotification(
        patientId, "Test", "Message", NotificationType.APPOINTMENT
    );
    
    int sentNotifications = countSentNotifications(patientId);
    assertEquals(enabledChannels, sentNotifications);
}
```

### Property 8: Deleted Record Inaccessibility

```java
// Validates: Property 8, Requirements 5.4, 5.6
@Test
public void testDeletedRecordInaccessibility() {
    recordService.deleteRecord(recordId, patientId);
    
    List<MedicalRecord> patientRecords = recordService.getPatientRecords(patientId);
    assertFalse(patientRecords.stream().anyMatch(r -> r.getId().equals(recordId)));
    
    assertThrows(AccessDeniedException.class, () -> {
        recordService.getRecord(recordId, doctorId, UserRole.DOCTOR);
    });
}
```

### Property 9: File Size Validation

```java
// Validates: Property 9, Requirement 1.2
@Test
public void testFileSizeValidation() {
    MockMultipartFile largeFile = new MockMultipartFile(
        "file", "large.pdf", "application/pdf", new byte[11 * 1024 * 1024]
    );
    
    assertThrows(InvalidFileException.class, () -> {
        fileStorageService.validateFile(largeFile);
    });
}
```

### Property 10: Consent Expiration

```java
// Validates: Property 10, Requirement 6.6
@Test
public void testConsentExpiration() {
    Consent expiredConsent = createConsentWithExpiration(
        patientId, doctorId, recordId, LocalDateTime.now().minusDays(1)
    );
    
    boolean hasAccess = consentService.hasAccess(doctorId, recordId);
    assertFalse(hasAccess);
}
```

## Database Schema

```sql
CREATE TABLE medical_records (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    patient_id BIGINT NOT NULL,
    title VARCHAR(255) NOT NULL,
    category VARCHAR(50) NOT NULL,
    document_date DATE,
    description VARCHAR(1000),
    associated_doctor_id BIGINT,
    file_path VARCHAR(500) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_size BIGINT NOT NULL,
    file_type VARCHAR(50) NOT NULL,
    upload_date TIMESTAMP NOT NULL,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    deleted_date TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES users(id),
    FOREIGN KEY (associated_doctor_id) REFERENCES users(id)
);

CREATE TABLE consents (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    patient_id BIGINT NOT NULL,
    doctor_id BIGINT NOT NULL,
    grant_date TIMESTAMP NOT NULL,
    expiration_date TIMESTAMP,
    is_revoked BOOLEAN NOT NULL DEFAULT FALSE,
    revocation_date TIMESTAMP,
    is_category_based BOOLEAN NOT NULL DEFAULT FALSE,
    FOREIGN KEY (patient_id) REFERENCES users(id),
    FOREIGN KEY (doctor_id) REFERENCES users(id)
);

CREATE TABLE consent_records (
    consent_id BIGINT NOT NULL,
    record_id BIGINT NOT NULL,
    PRIMARY KEY (consent_id, record_id),
    FOREIGN KEY (consent_id) REFERENCES consents(id),
    FOREIGN KEY (record_id) REFERENCES medical_records(id)
);

CREATE TABLE consent_categories (
    consent_id BIGINT NOT NULL,
    category VARCHAR(50) NOT NULL,
    PRIMARY KEY (consent_id, category),
    FOREIGN KEY (consent_id) REFERENCES consents(id)
);

CREATE TABLE audit_entries (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    action VARCHAR(50) NOT NULL,
    timestamp TIMESTAMP NOT NULL,
    actor_id BIGINT NOT NULL,
    actor_role VARCHAR(50) NOT NULL,
    record_id BIGINT,
    metadata VARCHAR(2000),
    previous_hash VARCHAR(64),
    current_hash VARCHAR(64) NOT NULL
);

CREATE TABLE reminders (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    patient_id BIGINT NOT NULL,
    type VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description VARCHAR(500),
    trigger_date TIMESTAMP NOT NULL,
    is_recurring BOOLEAN NOT NULL DEFAULT FALSE,
    recurrence_interval VARCHAR(50),
    is_sent BOOLEAN NOT NULL DEFAULT FALSE,
    sent_date TIMESTAMP,
    is_dismissed BOOLEAN NOT NULL DEFAULT FALSE,
    related_record_id BIGINT,
    related_appointment_id BIGINT,
    FOREIGN KEY (patient_id) REFERENCES users(id),
    FOREIGN KEY (related_record_id) REFERENCES medical_records(id)
);

CREATE TABLE notification_preferences (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    patient_id BIGINT NOT NULL UNIQUE,
    in_app_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    email_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    appointment_reminders_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    prescription_reminders_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    checkup_reminders_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    consent_requests_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    access_alerts_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    quiet_hours_start TIME,
    quiet_hours_end TIME,
    FOREIGN KEY (patient_id) REFERENCES users(id)
);

CREATE INDEX idx_medical_records_patient ON medical_records(patient_id);
CREATE INDEX idx_medical_records_category ON medical_records(category);
CREATE INDEX idx_medical_records_deleted ON medical_records(is_deleted);
CREATE INDEX idx_consents_patient ON consents(patient_id);
CREATE INDEX idx_consents_doctor ON consents(doctor_id);
CREATE INDEX idx_audit_entries_record ON audit_entries(record_id);
CREATE INDEX idx_audit_entries_timestamp ON audit_entries(timestamp);
CREATE INDEX idx_reminders_patient ON reminders(patient_id);
CREATE INDEX idx_reminders_trigger_date ON reminders(trigger_date);
```

## Configuration

### Application Properties

```properties
# File Storage
medvault.file.upload-dir=./uploads/medical-records
medvault.file.max-size=10485760
medvault.file.allowed-types=application/pdf,image/jpeg,image/png,application/dicom

# Encryption
medvault.encryption.algorithm=AES
medvault.encryption.key-size=256

# Security
medvault.security.rate-limit=100
medvault.security.rate-limit-window=60000

# Notifications
medvault.notifications.in-app-delay=5000
medvault.notifications.email-delay=60000

# Audit
medvault.audit.retention-years=7

# Reminders
medvault.reminders.check-interval=60000
medvault.reminders.default-appointment-hours=24
```

## Implementation Notes

1. **File Storage**: Files are stored in the local filesystem with encrypted content. In production, consider using cloud storage (S3, Azure Blob) with server-side encryption.

2. **Encryption Keys**: The encryption key should be stored securely (e.g., AWS KMS, Azure Key Vault). For development, use environment variables.

3. **Audit Chain**: The first audit entry has a null previousHash. Each subsequent entry references the previous entry's hash.

4. **Scheduled Tasks**: Use Spring's @Scheduled annotation for reminder processing and consent expiration checks.

5. **Transaction Management**: Use @Transactional for operations that modify multiple entities (e.g., deleting a record and revoking consents).

6. **Error Handling**: Implement global exception handlers for consistent error responses.

7. **Testing**: Implement unit tests for services, integration tests for controllers, and property-based tests for correctness properties.

8. **Performance**: Add caching for frequently accessed records and consent checks. Use pagination for large result sets.

9. **Monitoring**: Add logging for all audit events and security-related operations.

10. **Compliance**: Ensure HIPAA-like compliance by implementing all security requirements, audit trails, and data retention policies.

## Requirements Mapping

Each component maps to specific requirements:

- **MedicalRecord Entity**: Requirements 1, 2, 3, 4, 5
- **Consent Entity**: Requirements 6, 7, 8, 9
- **AuditEntry Entity**: Requirement 10
- **Reminder Entity**: Requirements 11, 12, 13
- **NotificationPreferences Entity**: Requirement 14
- **FileStorageService**: Requirements 1, 3, 15
- **ConsentService**: Requirements 6, 7, 8, 9
- **AuditService**: Requirement 10
- **ReminderService**: Requirements 11, 12, 13
- **NotificationService**: Requirements 11, 12, 13, 14, 15
- **Security Components**: Requirements 15, 16

All 10 correctness properties are implemented as property-based tests to ensure system invariants hold across all operations.
