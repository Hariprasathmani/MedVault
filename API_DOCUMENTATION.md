# MedVault API Documentation

## 🚀 **COMPREHENSIVE API REFERENCE**

Complete API documentation for MedVault Healthcare Management System.

**Base URL**: `http://localhost:8080` (Development) | `https://your-domain.com/api` (Production)

---

## 🔐 **AUTHENTICATION**

### **Register User**
```http
POST /auth/signup
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securePassword123",
  "role": "patient"
}
```

### **Login**
```http
POST /auth/signin
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "securePassword123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "role": "patient"
    }
  }
}
```

---

## 👤 **USER MANAGEMENT**

### **Get User Profile**
```http
GET /users/profile
Authorization: Bearer {token}
```

### **Update Profile**
```http
PUT /users/profile
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "John Updated",
  "phone": "+1234567890",
  "address": "123 Main St"
}
```

---

## 📅 **APPOINTMENTS**

### **Book Appointment**
```http
POST /appointments/book
Authorization: Bearer {token}
Content-Type: application/json

{
  "doctorId": 2,
  "appointmentDate": "2024-03-15",
  "appointmentTime": "10:00",
  "reason": "Regular checkup"
}
```

### **Get Patient Appointments**
```http
GET /appointments/patient/{patientId}
Authorization: Bearer {token}
```

### **Get Doctor Appointments**
```http
GET /appointments/doctor/{doctorId}
Authorization: Bearer {token}
```

### **Update Appointment Status**
```http
PUT /appointments/{appointmentId}/status
Authorization: Bearer {token}
Content-Type: application/json

{
  "status": "APPROVED"
}
```

---

## 📋 **MEDICAL RECORDS**

### **Upload Medical Record**
```http
POST /records/upload
Authorization: Bearer {token}
Content-Type: multipart/form-data

file: [binary file]
title: "Blood Test Results"
category: "LAB_REPORT"
documentDate: "2024-03-10"
notes: "Routine blood work"
```

### **Get Patient Records**
```http
GET /records/my
Authorization: Bearer {token}
```

### **Search Records**
```http
GET /records/search?title=blood&category=LAB_REPORT&fromDate=2024-01-01&toDate=2024-12-31
Authorization: Bearer {token}
```

### **Download Record**
```http
GET /records/{recordId}/download
Authorization: Bearer {token}
```

### **Share Record with Doctor**
```http
POST /records/{recordId}/share
Authorization: Bearer {token}
Content-Type: application/json

{
  "doctorId": 2,
  "expirationDate": "2024-04-15"
}
```

### **Get Shared Records (Doctor)**
```http
GET /records/shared/{doctorId}
Authorization: Bearer {token}
```

---

## 🔔 **NOTIFICATIONS**

### **Get User Notifications**
```http
GET /notifications/{userId}
Authorization: Bearer {token}
```

### **Mark Notification as Read**
```http
PUT /notifications/{notificationId}/read
Authorization: Bearer {token}
```

### **Get Notification Preferences**
```http
GET /notifications/preferences/{userId}
Authorization: Bearer {token}
```

### **Update Notification Preferences**
```http
PUT /notifications/preferences/{userId}
Authorization: Bearer {token}
Content-Type: application/json

{
  "emailNotifications": true,
  "smsNotifications": false,
  "appointmentReminders": true,
  "prescriptionReminders": true,
  "quietHoursStart": "22:00",
  "quietHoursEnd": "08:00"
}
```

---

## 💊 **REMINDERS**

### **Get Prescription Reminders**
```http
GET /reminders/prescription/{patientId}
Authorization: Bearer {token}
```

### **Create Prescription Reminder**
```http
POST /reminders/prescription
Authorization: Bearer {token}
Content-Type: application/json

{
  "patientId": 1,
  "medicationName": "Aspirin",
  "dosage": "100mg",
  "frequency": "DAILY",
  "startDate": "2024-03-15",
  "endDate": "2024-04-15",
  "reminderTimes": ["08:00", "20:00"]
}
```

### **Get Health Checkup Reminders**
```http
GET /reminders/checkup/{patientId}
Authorization: Bearer {token}
```

---

## ⭐ **FEEDBACK**

### **Submit Feedback**
```http
POST /feedback
Authorization: Bearer {token}
Content-Type: application/json

{
  "doctorId": 2,
  "appointmentId": 5,
  "rating": 5,
  "comment": "Excellent service and care"
}
```

### **Get Doctor Feedback**
```http
GET /feedback/doctor/{doctorId}
Authorization: Bearer {token}
```

### **Get Feedback Statistics**
```http
GET /feedback/doctor/{doctorId}/stats
Authorization: Bearer {token}
```

---

## 🏥 **DOCTOR MANAGEMENT**

### **Get All Doctors**
```http
GET /doctors
Authorization: Bearer {token}
```

### **Get Doctor by Specialization**
```http
GET /doctors/specialization/{specialization}
Authorization: Bearer {token}
```

### **Update Doctor Availability**
```http
PUT /doctors/{doctorId}/availability
Authorization: Bearer {token}
Content-Type: application/json

{
  "dayOfWeek": "MONDAY",
  "startTime": "09:00",
  "endTime": "17:00",
  "isAvailable": true
}
```

---

## 📊 **ANALYTICS**

### **Get Patient Analytics**
```http
GET /analytics/patient/{patientId}
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "totalRecords": 15,
    "recordsByCategory": {
      "LAB_REPORT": 8,
      "PRESCRIPTION": 4,
      "DIAGNOSIS": 3
    },
    "appointmentHistory": {
      "total": 12,
      "completed": 10,
      "cancelled": 2
    },
    "healthMetrics": {
      "lastCheckup": "2024-02-15",
      "upcomingReminders": 3
    }
  }
}
```

### **Get Doctor Analytics**
```http
GET /analytics/doctor/{doctorId}
Authorization: Bearer {token}
```

---

## 🧠 **HEALTH INSIGHTS**

### **Get Health Insights**
```http
GET /health-insights/{patientId}
Authorization: Bearer {token}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "healthScore": 85,
    "riskLevel": "LOW",
    "recommendations": [
      "Schedule annual physical exam",
      "Consider flu vaccination",
      "Maintain regular exercise routine"
    ],
    "preventiveCareAlerts": [
      {
        "type": "MAMMOGRAM",
        "dueDate": "2024-06-15",
        "priority": "HIGH"
      }
    ],
    "medicationInsights": {
      "adherenceScore": 92,
      "missedDoses": 2,
      "interactions": []
    }
  }
}
```

---

## 🔍 **ADVANCED SEARCH**

### **Search Medical Records**
```http
GET /search/records
Authorization: Bearer {token}
Query Parameters:
- query: Search term
- category: Record category
- fromDate: Start date (YYYY-MM-DD)
- toDate: End date (YYYY-MM-DD)
- doctorId: Associated doctor
- sortBy: title|date|category
- sortOrder: asc|desc
- page: Page number (default: 0)
- size: Page size (default: 10)
```

---

## 🚨 **DIAGNOSTIC ENDPOINTS**

### **Check System Health**
```http
GET /diagnostic/health
```

### **Get All Users (Admin)**
```http
GET /diagnostic/users
Authorization: Bearer {admin-token}
```

### **Reset User Password (Admin)**
```http
POST /diagnostic/reset-password
Authorization: Bearer {admin-token}
Content-Type: application/json

{
  "email": "user@example.com",
  "newPassword": "newSecurePassword123"
}
```

---

## 📡 **WEBSOCKET ENDPOINTS**

### **Real-time Notifications**
```javascript
// Connect to WebSocket
const socket = new WebSocket('ws://localhost:8080/ws');

// Listen for notifications
socket.onmessage = function(event) {
  const notification = JSON.parse(event.data);
  console.log('New notification:', notification);
};

// Send message
socket.send(JSON.stringify({
  type: 'APPOINTMENT_UPDATE',
  userId: 1,
  message: 'Appointment confirmed'
}));
```

---

## 📋 **RESPONSE FORMAT**

### **Success Response**
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": { /* response data */ }
}
```

### **Error Response**
```json
{
  "success": false,
  "message": "Error description",
  "error": "VALIDATION_ERROR",
  "details": {
    "field": "email",
    "message": "Invalid email format"
  }
}
```

---

## 🔒 **SECURITY HEADERS**

All API requests require:
```http
Authorization: Bearer {jwt-token}
Content-Type: application/json
```

**Rate Limiting**: 100 requests per minute per IP address

---

## 📊 **HTTP STATUS CODES**

| Code | Description |
|------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Not Found |
| 429 | Too Many Requests |
| 500 | Internal Server Error |

---

## 🧪 **TESTING**

### **Postman Collection**
Import the following environment variables:
```json
{
  "baseUrl": "http://localhost:8080",
  "authToken": "{{token}}",
  "userId": "1",
  "doctorId": "2"
}
```

### **Sample Test Data**
```json
{
  "testPatient": {
    "name": "Test Patient",
    "email": "patient@test.com",
    "password": "test123",
    "role": "patient"
  },
  "testDoctor": {
    "name": "Dr. Test",
    "email": "doctor@test.com",
    "password": "test123",
    "role": "doctor"
  }
}
```

---

## 🚀 **API VERSIONING**

Current API Version: **v1**

Future versions will be accessible via:
```http
GET /api/v2/endpoint
```

---

## 📞 **SUPPORT**

For API support and questions:
- Check response error messages
- Verify authentication tokens
- Ensure proper request format
- Review rate limiting status

**MedVault API: Enterprise-Ready Healthcare Integration** ✨