# Implementation Plan: Medical Records Management System

## Overview

This implementation plan breaks down the Medical Records Management System into discrete, manageable coding tasks. The system will be built incrementally, starting with core data models and services, then adding security features, and finally implementing the frontend components. Each task builds on previous work to ensure a cohesive, fully integrated system.

## Tasks

- [ ] 1. Set up core data models and database schema
  - [ ] 1.1 Create MedicalRecord entity with JPA annotations
    - Define all fields: id, patient, title, category, documentDate, description, associatedDoctor, filePath, fileName, fileSize, fileType, uploadDate, isDeleted, deletedDate
    - Add appropriate JPA relationships and constraints
    - _Requirements: 1.4, 1.5, 1.6, 1.7, 2.1, 2.2, 4.1, 4.4, 5.1_
  
  - [ ] 1.2 Create RecordCategory enum
    - Define all category values: PRESCRIPTION, TEST_REPORT, DIAGNOSIS, VACCINATION, IMAGING, LAB_RESULT, OTHER
    - _Requirements: 2.1_
  
  - [ ] 1.3 Create Consent entity with JPA annotations
    - Define fields: id, patient, doctor, records (ManyToMany), categories (ElementCollection), grantDate, expirationDate, isRevoked, revocationDate, isCategoryBased
    - Add appropriate JPA relationships and join tables
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.7, 7.4_
  
  - [ ] 1.4 Create AuditEntry entity with cryptographic hash fields
    - Define fields: id, action, timestamp, actorId, actorRole, recordId, metadata, previousHash, currentHash
    - Add JPA annotations and constraints
    - _Requirements: 10.1, 10.2, 10.4_
  
  - [ ] 1.5 Create AuditAction enum
    - Define all action types: RECORD_UPLOADED, RECORD_UPDATED, RECORD_DELETED, RECORD_DOWNLOADED, RECORD_ACCESSED, CONSENT_GRANTED, CONSENT_REVOKED, CONSENT_EXPIRED
    - _Requirements: 10.1_
  
  - [ ] 1.6 Create Reminder entity with JPA annotations
    - Define fields: id, patient, type, title, description, triggerDate, isRecurring, recurrenceInterval, isSent, sentDate, isDismissed, relatedRecord, relatedAppointmentId
    - Add appropriate JPA relationships
    - _Requirements: 11.1, 12.1, 12.2, 12.5, 13.1, 13.2_
  
  - [ ] 1.7 Create ReminderType and RecurrenceInterval enums
    - ReminderType: APPOINTMENT, PRESCRIPTION_REFILL, HEALTH_CHECKUP
    - RecurrenceInterval: WEEKLY, MONTHLY, QUARTERLY, SEMI_ANNUAL, ANNUAL, CUSTOM
    - _Requirements: 11.1, 12.5, 13.2_
  
  - [ ] 1.8 Create NotificationPreferences entity
    - Define fields: id, patient, inAppEnabled, emailEnabled, appointmentRemindersEnabled, prescriptionRemindersEnabled, checkupRemindersEnabled, consentRequestsEnabled, accessAlertsEnabled, quietHoursStart, quietHoursEnd
    - Add JPA annotations with OneToOne relationship to Patient
    - _Requirements: 14.1, 14.2, 14.3, 14.4, 14.6_
  
  - [ ] 1.9 Create JPA repositories for all entities
    - MedicalRecordRepository with custom query methods (findByPatientIdAndIsDeletedFalse, findByCategoryIn, etc.)
    - ConsentRepository with custom query methods (findByPatientId, findByDoctorId, findActiveConsents)
    - AuditEntryRepository with query methods (findByRecordId, findByTimestampBetween, findAllByOrderByIdAsc)
    - ReminderRepository with query methods (findByPatientId, findByTriggerDateBeforeAndIsSentFalse)
    - NotificationPreferencesRepository with findByPatientId
    - _Requirements: All data access requirements_

- [ ] 2. Implement file storage and encryption services
  - [ ] 2.1 Create EncryptionUtil class with AES-256-GCM encryption
    - Implement encrypt() method with IV generation and GCM mode
    - Implement decrypt() method with IV extraction
    - Use SecureRandom for IV generation
    - _Requirements: 1.3, 15.1, 15.2_
  
  - [ ]* 2.2 Write property test for encryption round-trip
    - **Property 3: Encryption Round-Trip**
    - **Validates: Requirements 1.3, 3.2**
    - Test that encrypting then decrypting produces identical content
  
  - [ ] 2.3 Create FileStorageService with secure file operations
    - Implement storeFile() method: validate file, encrypt content, save to filesystem, return file path
    - Implement retrieveFile() method: read encrypted file, decrypt, return bytes
    - Implement validateFile() method: check file type (PDF, JPEG, PNG, DICOM) and size (<10MB)
    - Implement deleteFile() method for soft delete
    - Configure upload directory from application.properties
    - _Requirements: 1.1, 1.2, 1.3, 3.2, 5.1, 15.1, 15.2_
  
  - [ ]* 2.4 Write unit tests for FileStorageService
    - Test file validation (valid types, invalid types, size limits)
    - Test file storage and retrieval
    - Test error handling for invalid files
    - _Requirements: 1.1, 1.2, 1.9_
  
  - [ ]* 2.5 Write property test for file size validation
    - **Property 9: File Size Validation**
    - **Validates: Requirement 1.2**
    - Test that files exceeding 10MB are rejected

- [ ] 3. Implement audit service with cryptographic chaining
  - [ ] 3.1 Create AuditService with hash chain implementation
    - Implement createAuditEntry() method: compute hash using previous entry's hash, create and save entry
    - Implement computeHash() method using SHA-256 with entry data and previous hash
    - Implement queryAuditEntries() method with filtering by date, actor, record, action
    - Implement verifyAuditChainIntegrity() method to validate entire chain
    - Handle first entry with null previousHash
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.6_
  
  - [ ]* 3.2 Write property test for audit trail integrity
    - **Property 1: Audit Trail Integrity**
    - **Validates: Requirements 10.4, 10.7**
    - Test that hash chain remains unbroken for all operation sequences
  
  - [ ]* 3.3 Write property test for audit entry immutability
    - **Property 6: Audit Entry Immutability**
    - **Validates: Requirement 10.3**
    - Test that audit entries cannot be modified after creation
    - Test that audit entry count only increases monotonically

- [ ] 4. Implement medical record service
  - [ ] 4.1 Create MedicalRecordService with CRUD operations
    - Implement uploadRecord() method: validate file, store encrypted file, create MedicalRecord entity, create audit entry
    - Implement getPatientRecords() method: return all non-deleted records for patient
    - Implement getRecord() method: check authorization, retrieve and decrypt file, create audit entry
    - Implement updateRecord() method: update metadata fields, preserve upload date and ID, create audit entry with old/new values
    - Implement deleteRecord() method: soft delete (set isDeleted=true), revoke all consents, create audit entry
    - Add @Transactional annotations for multi-step operations
    - _Requirements: 1.1-1.9, 3.1, 3.2, 3.4, 4.1-4.5, 5.1-5.6_
  
  - [ ] 4.2 Add filtering and search methods to MedicalRecordService
    - Implement filterByCategory() method: filter by one or more categories, ensure <500ms response
    - Implement searchRecords() method: search by title, description, or doctor name
    - Add sorting support (by document date, upload date, title)
    - _Requirements: 2.4, 2.5, 2.6, 3.5_
  
  - [ ]* 4.3 Write property test for category filter correctness
    - **Property 4: Category Filter Correctness**
    - **Validates: Requirement 2.4**
    - Test that filtered results are subset of unfiltered results
    - Test that all filtered results match specified categories
  
  - [ ]* 4.4 Write property test for deleted record inaccessibility
    - **Property 8: Deleted Record Inaccessibility**
    - **Validates: Requirements 5.4, 5.6**
    - Test that deleted records don't appear in query results
    - Test that deleted records cannot be accessed by doctors
  
  - [ ]* 4.5 Write unit tests for MedicalRecordService
    - Test upload with valid and invalid files
    - Test update operations and metadata preservation
    - Test soft delete and consent revocation
    - Test filtering and search functionality
    - _Requirements: 1.1-1.9, 2.4-2.6, 3.1-3.5, 4.1-4.5, 5.1-5.6_

- [ ] 5. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 6. Implement consent service
  - [ ] 6.1 Create ConsentService with consent management
    - Implement grantConsent() method: create Consent entity for specific records, set expiration if provided, create audit entry
    - Implement grantCategoryConsent() method: create category-based Consent, set isCategoryBased=true, create audit entry
    - Implement revokeConsent() method: set isRevoked=true, set revocationDate, create audit entry
    - Implement hasAccess() method: check for active, non-expired, non-revoked consent for doctor and record
    - Implement getPatientConsents() and getDoctorConsents() methods
    - Add @Transactional annotations
    - _Requirements: 6.1-6.8, 7.1-7.5, 8.1, 8.2, 8.5_
  
  - [ ] 6.2 Add consent expiration and request handling
    - Implement processExpiredConsents() scheduled method: find expired consents, mark as revoked, create audit entries
    - Add @Scheduled annotation with hourly cron expression
    - Implement requestConsent() method: create consent request, send notifications to patient
    - _Requirements: 6.6, 9.1-9.7_
  
  - [ ]* 6.3 Write property test for consent authorization
    - **Property 2: Consent Authorization**
    - **Validates: Requirements 8.1, 8.2**
    - Test that access is granted IFF active consent exists
  
  - [ ]* 6.4 Write property test for consent revocation idempotence
    - **Property 5: Consent Revocation Idempotence**
    - **Validates: Requirement 7.2**
    - Test that revoking consent multiple times produces same state
  
  - [ ]* 6.5 Write property test for consent expiration
    - **Property 10: Consent Expiration**
    - **Validates: Requirement 6.6**
    - Test that expired consents are treated as inactive
  
  - [ ]* 6.6 Write unit tests for ConsentService
    - Test consent granting (record-based and category-based)
    - Test consent revocation
    - Test access checking with various consent states
    - Test expiration processing
    - Test consent requests
    - _Requirements: 6.1-6.8, 7.1-7.5, 8.1-8.2, 9.1-9.7_

- [ ] 7. Implement notification service
  - [ ] 7.1 Create NotificationService with multi-channel delivery
    - Implement sendNotification() method: check preferences, send via enabled channels
    - Implement sendInAppNotification() method for in-app notifications
    - Implement sendEmailNotification() method using existing EmailService
    - Implement shouldSendNotification() method: check preferences, notification type, quiet hours
    - Implement sendAccessAlert() method for doctor access notifications
    - _Requirements: 11.2, 11.3, 12.3, 12.4, 13.3, 13.4, 14.1-14.4, 15.5_
  
  - [ ]* 7.2 Write property test for notification delivery
    - **Property 7: Notification Delivery**
    - **Validates: Requirements 11.2-11.3, 12.3-12.4**
    - Test that notification count equals enabled channel count
  
  - [ ]* 7.3 Write unit tests for NotificationService
    - Test notification delivery through different channels
    - Test preference checking
    - Test quiet hours enforcement
    - Test access alerts
    - _Requirements: 11.2-11.3, 12.3-12.4, 13.3-13.4, 14.1-14.4, 15.5_

- [ ] 8. Implement reminder service
  - [ ] 8.1 Create ReminderService with reminder management
    - Implement createAppointmentReminder() method: create reminder 24 hours (or configured) before appointment
    - Implement createPrescriptionReminder() method: create reminder with optional recurrence
    - Implement createHealthCheckupReminder() method: create reminder with optional recurrence
    - Implement dismissReminder() method: set isDismissed=true
    - Implement getPatientReminders() method
    - _Requirements: 11.1, 11.5, 12.1-12.2, 12.5-12.7, 13.1-13.2, 13.6_
  
  - [ ] 8.2 Add reminder processing and appointment integration
    - Implement processDueReminders() scheduled method: find due reminders, send notifications, mark as sent, create next instance if recurring
    - Add @Scheduled annotation with fixed rate (every minute)
    - Implement handleAppointmentChange() method: update or delete reminder when appointment changes
    - _Requirements: 11.2-11.5, 12.3-12.5, 13.3-13.5_
  
  - [ ]* 8.3 Write unit tests for ReminderService
    - Test reminder creation for all types
    - Test reminder processing and notification sending
    - Test recurring reminder generation
    - Test appointment change handling
    - Test dismissal functionality
    - _Requirements: 11.1-11.5, 12.1-12.7, 13.1-13.6_

- [ ] 9. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 10. Implement REST API controllers
  - [ ] 10.1 Create MedicalRecordController with all endpoints
    - POST /api/records/upload: handle multipart file upload with metadata
    - GET /api/records/patient/{patientId}: return patient's records
    - GET /api/records/{recordId}: return specific record with file
    - PUT /api/records/{recordId}: update record metadata
    - DELETE /api/records/{recordId}: soft delete record
    - GET /api/records/patient/{patientId}/filter: filter by categories
    - GET /api/records/patient/{patientId}/search: search records
    - GET /api/records/{recordId}/download: download file with audit entry
    - Add @RestController, @RequestMapping, authentication checks
    - _Requirements: 1.1-1.9, 2.4-2.6, 3.1-3.5, 4.1-4.5, 5.1-5.6_
  
  - [ ] 10.2 Create ConsentController with consent endpoints
    - POST /api/consents/grant: grant record-based consent
    - POST /api/consents/grant-category: grant category-based consent
    - POST /api/consents/{consentId}/revoke: revoke consent
    - GET /api/consents/patient/{patientId}: get patient's consents
    - GET /api/consents/doctor/{doctorId}: get doctor's consents
    - POST /api/consents/request: create consent request
    - Add @RestController, @RequestMapping, authentication checks
    - _Requirements: 6.1-6.8, 7.1-7.5, 8.5, 9.1-9.7_
  
  - [ ] 10.3 Create ReminderController with reminder endpoints
    - POST /api/reminders/prescription: create prescription reminder
    - POST /api/reminders/checkup: create health checkup reminder
    - GET /api/reminders/patient/{patientId}: get patient's reminders
    - POST /api/reminders/{reminderId}/dismiss: dismiss reminder
    - PUT /api/reminders/{reminderId}: update reminder
    - DELETE /api/reminders/{reminderId}: delete reminder
    - Add @RestController, @RequestMapping, authentication checks
    - _Requirements: 12.1-12.7, 13.1-13.7_
  
  - [ ] 10.4 Create AuditController with admin endpoints
    - GET /api/audit/entries: query audit entries with filters
    - GET /api/audit/verify-integrity: verify audit chain
    - Add @RestController, @PreAuthorize("hasRole('ADMIN')")
    - _Requirements: 10.6, 10.7_
  
  - [ ] 10.5 Create NotificationPreferencesController
    - GET /api/notification-preferences/patient/{patientId}: get preferences
    - PUT /api/notification-preferences/patient/{patientId}: update preferences
    - Add @RestController, @RequestMapping, authentication checks
    - _Requirements: 14.1-14.6_
  
  - [ ]* 10.6 Write integration tests for all controllers
    - Test all endpoints with valid and invalid inputs
    - Test authentication and authorization
    - Test error responses
    - _Requirements: All API requirements_

- [ ] 11. Implement security features
  - [ ] 11.1 Create ConsentAuthorizationFilter
    - Extend OncePerRequestFilter
    - Check consent for doctor accessing patient records
    - Return 403 if no valid consent exists
    - _Requirements: 8.1, 8.2, 15.3_
  
  - [ ] 11.2 Create RateLimitingFilter
    - Extend OncePerRequestFilter
    - Implement rate limiting (100 requests per minute per user)
    - Use in-memory cache or Redis for request counting
    - Return 429 if rate limit exceeded
    - _Requirements: 15.4_
  
  - [ ] 11.3 Add input sanitization to all controllers
    - Use @Valid annotations on request bodies
    - Add validation for SQL injection and XSS prevention
    - Sanitize file names and user inputs
    - _Requirements: 15.8_
  
  - [ ] 11.4 Configure TLS and security headers
    - Configure application.properties for HTTPS
    - Add security headers (HSTS, X-Frame-Options, etc.)
    - _Requirements: 15.2_
  
  - [ ]* 11.5 Write security tests
    - Test rate limiting enforcement
    - Test consent authorization
    - Test input sanitization
    - _Requirements: 15.3, 15.4, 15.8_

- [ ] 12. Implement frontend React components
  - [ ] 12.1 Create RecordUpload component
    - File input with drag-and-drop support
    - Form fields for title, category, document date, description, associated doctor
    - File validation (type and size) before upload
    - Progress indicator during upload
    - Error handling and display
    - _Requirements: 1.1-1.9_
  
  - [ ] 12.2 Create RecordList component
    - Display records in table or card layout
    - Category filter with multi-select
    - Search input for text search
    - Sort options (date, title)
    - Pagination for large result sets
    - View and download buttons for each record
    - _Requirements: 2.4-2.6, 3.1, 3.3, 3.5_
  
  - [ ] 12.3 Create RecordDetail component
    - Display full record metadata
    - File preview (for images) or download button
    - Edit button to update metadata
    - Delete button with confirmation
    - Audit trail display
    - _Requirements: 3.2, 3.3, 4.1-4.5, 5.1-5.6_
  
  - [ ] 12.4 Create ConsentManagement component
    - List of granted consents with doctor names and expiration dates
    - Grant consent form: select doctor, select records or categories, set expiration
    - Revoke consent button with confirmation
    - Display consent requests from doctors with approve/deny buttons
    - _Requirements: 6.1-6.8, 7.1-7.5, 9.5-9.7_
  
  - [ ] 12.5 Create ReminderConfiguration component
    - List of active reminders
    - Create reminder form: type, title, date, recurrence
    - Edit and delete buttons for each reminder
    - Dismiss button for triggered reminders
    - Default templates for common checkups
    - _Requirements: 12.1-12.7, 13.1-13.7_
  
  - [ ] 12.6 Create NotificationPreferences component
    - Toggle switches for each notification type
    - Toggle switches for in-app and email channels
    - Quiet hours time pickers
    - Save button with confirmation
    - _Requirements: 14.1-14.6_
  
  - [ ] 12.7 Create DoctorRecordAccess component (for doctors)
    - List of patients who granted consent
    - Filter by patient name or record category
    - View patient records with consent
    - Display access denied message for records without consent
    - _Requirements: 8.1-8.6_
  
  - [ ]* 12.8 Write component tests for all React components
    - Test rendering and user interactions
    - Test form validation
    - Test API integration
    - Test error handling

- [ ] 13. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 14. Add configuration and application properties
  - [ ] 14.1 Configure application.properties
    - Add file storage configuration (upload directory, max size, allowed types)
    - Add encryption configuration (algorithm, key size)
    - Add security configuration (rate limit, TLS)
    - Add notification configuration (delays, email settings)
    - Add audit configuration (retention period)
    - Add reminder configuration (check interval, default timing)
    - _Requirements: All configuration requirements_
  
  - [ ] 14.2 Create data retention scheduled job
    - Implement scheduled method to identify records eligible for permanent deletion (deleted >7 years ago)
    - Send notifications to patients about eligible records
    - Implement permanent deletion endpoint (admin only)
    - _Requirements: 16.1-16.5_

- [ ] 15. Integration and final wiring
  - [ ] 15.1 Wire appointment system integration
    - Subscribe to appointment creation events to create reminders
    - Subscribe to appointment update events to update reminders
    - Subscribe to appointment cancellation events to delete reminders
    - _Requirements: 11.1, 11.4, 11.5_
  
  - [ ] 15.2 Add default notification preferences for new patients
    - Create NotificationPreferences entity when new Patient is created
    - Set all preferences to enabled by default
    - _Requirements: 14.6_
  
  - [ ] 15.3 Add category-based consent auto-inclusion
    - When new record is uploaded, check for category-based consents
    - Automatically include record in matching consents
    - _Requirements: 6.8_
  
  - [ ] 15.4 Add access alert notifications
    - When doctor accesses a record, send notification to patient
    - Include doctor name, record title, and access timestamp
    - Respect notification preferences
    - _Requirements: 15.5_
  
  - [ ]* 15.5 Write end-to-end integration tests
    - Test complete workflows: upload → grant consent → doctor access
    - Test reminder creation and notification delivery
    - Test audit trail completeness
    - _Requirements: All integration requirements_

- [ ] 16. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP delivery
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation and allow for user feedback
- Property tests validate universal correctness properties from the design document
- Unit tests validate specific examples and edge cases
- The implementation follows a bottom-up approach: data layer → service layer → API layer → frontend
- All security requirements are implemented in task 11
- Integration with existing systems (EmailService, User/Patient/Doctor models, Appointment system) is handled in task 15
- The audit trail with cryptographic chaining is implemented early (task 3) to ensure all subsequent operations are audited
- File encryption is implemented before medical record operations to ensure security from the start
