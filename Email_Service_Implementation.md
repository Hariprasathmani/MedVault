# Email Service Implementation for Appointment Status

## Overview
Implemented comprehensive email notifications for both patients and doctors based on appointment status changes throughout the appointment lifecycle.

## Email Notifications Implemented

### 1. Patient Emails

#### Appointment Booking Confirmation
- **Trigger**: When patient books an appointment
- **Recipient**: Patient
- **Content**: Confirmation of appointment request submission with details (doctor, date, time, status: pending)

#### Appointment Approved
- **Trigger**: When doctor approves appointment
- **Recipient**: Patient
- **Content**: Approval notification with appointment details and instructions for in-person/video consultations

#### Appointment Rejected
- **Trigger**: When doctor rejects appointment
- **Recipient**: Patient
- **Content**: Rejection notification with suggestion to book another slot

#### Consultation Completed
- **Trigger**: When doctor marks consultation as completed
- **Recipient**: Patient
- **Content**: Completion notification with information about updated medical records

#### Appointment Reminder (24 hours before)
- **Trigger**: Automated daily at 8 AM for next day appointments
- **Recipient**: Patient
- **Content**: Reminder with appointment details and arrival instructions

### 2. Doctor Emails

#### New Appointment Request
- **Trigger**: When patient books an appointment
- **Recipient**: Doctor
- **Content**: Notification of new appointment request with patient details and reason

#### Appointment Cancelled
- **Trigger**: When patient cancels appointment
- **Recipient**: Doctor
- **Content**: Cancellation notification with patient and appointment details

#### Appointment Reminder (24 hours before)
- **Trigger**: Automated daily at 8 AM for next day appointments
- **Recipient**: Doctor
- **Content**: Reminder with patient details and suggestion to review medical history

## Files Modified

### 1. EmailService.java
- Added 8 new email methods for different appointment statuses
- All methods include proper error handling and logging

### 2. PatientController.java
- Integrated email service for appointment booking
- Added cancellation endpoint with email notification
- Sends emails to both patient and doctor on booking

### 3. DoctorController.java
- Integrated email service for appointment approval/rejection
- Added email notification for consultation completion
- Status-based email routing (approved vs rejected)

### 4. ReminderService.java
- Enhanced scheduled reminder service to send emails
- Sends reminders to both patients and doctors 24 hours before appointments
- Runs daily at 8 AM

## Appointment Status Flow with Emails

```
1. PENDING (Patient books)
   → Email to Patient: Booking confirmation
   → Email to Doctor: New appointment request

2. APPROVED (Doctor approves)
   → Email to Patient: Approval notification

3. REJECTED (Doctor rejects)
   → Email to Patient: Rejection notification

4. CANCELLED (Patient cancels)
   → Email to Doctor: Cancellation notification

5. COMPLETED (Doctor completes consultation)
   → Email to Patient: Completion notification

6. REMINDER (24 hours before)
   → Email to Patient: Appointment reminder
   → Email to Doctor: Appointment reminder
```

## Configuration Required

Ensure the following properties are configured in `application.properties`:

```properties
spring.mail.host=smtp.gmail.com
spring.mail.port=587
spring.mail.username=your-email@gmail.com
spring.mail.password=your-app-password
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.enable=true
```

## Testing

To test the email functionality:

1. Book an appointment as a patient
2. Check both patient and doctor emails for notifications
3. Approve/reject the appointment as a doctor
4. Check patient email for status update
5. Complete a consultation as a doctor
6. Check patient email for completion notification
7. Cancel an appointment as a patient
8. Check doctor email for cancellation notification

## Notes

- All emails are sent asynchronously to avoid blocking the main request
- Email failures are logged but don't prevent the appointment operation from completing
- The reminder service runs on a cron schedule (daily at 8 AM)
- Email templates use simple text format and can be enhanced with HTML templates if needed
