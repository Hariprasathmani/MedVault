# MedVault: Comprehensive Testing Guide

## 🧪 **COMPLETE TESTING CHECKLIST**

This guide ensures your MedVault application is working perfectly across all features.

---

## 🚀 **QUICK START TESTING**

### **1. Start Both Services**
```bash
# Frontend (already running on port 5173)
cd frontend && npm run dev

# Backend (start in IntelliJ)
# Run MedVaultApplication.java in IntelliJ IDEA
# Backend will be available on http://localhost:8080
```

### **2. Access Application**
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8080
- **H2 Database Console**: http://localhost:8080/h2-console

---

## 👤 **USER AUTHENTICATION TESTING**

### **Test 1: User Registration**
1. Go to http://localhost:5173/register
2. Fill in the form:
   - Name: "Test Patient"
   - Email: "patient@test.com"
   - Password: "test123"
   - Role: "Patient"
3. Click "Sign Up"
4. ✅ **Expected**: Success message and redirect to login

### **Test 2: User Login**
1. Go to http://localhost:5173/login
2. Enter credentials:
   - Email: "patient@test.com"
   - Password: "test123"
3. Click "Sign In"
4. ✅ **Expected**: Redirect to patient dashboard

### **Test 3: Doctor Registration & Login**
1. Register a doctor account:
   - Name: "Dr. Test"
   - Email: "doctor@test.com"
   - Password: "test123"
   - Role: "Doctor"
2. Login with doctor credentials
3. ✅ **Expected**: Access to doctor dashboard

---

## 📋 **MEDICAL RECORDS TESTING**

### **Test 4: Upload Medical Record**
1. Login as patient
2. Go to "Medical Records" section
3. Click "Upload New Record"
4. Fill in details:
   - Title: "Blood Test Results"
   - Category: "Lab Report"
   - Document Date: Select a date
   - Notes: "Routine blood work"
   - File: Upload a PDF/image
5. Click "Upload"
6. ✅ **Expected**: File uploaded with encryption, appears in records list

### **Test 5: Search Medical Records**
1. In Medical Records section
2. Use search bar to search for "Blood"
3. Apply filters (category, date range)
4. ✅ **Expected**: Filtered results appear instantly

### **Test 6: Download Medical Record**
1. Click on any uploaded record
2. Click "Download" button
3. ✅ **Expected**: File downloads successfully (decrypted)

---

## 📅 **APPOINTMENT SYSTEM TESTING**

### **Test 7: Book Appointment**
1. Login as patient
2. Go to "Book Appointment"
3. Select a doctor
4. Choose date and time
5. Enter reason for visit
6. Click "Book Appointment"
7. ✅ **Expected**: Appointment created, email sent to both parties

### **Test 8: Doctor Appointment Management**
1. Login as doctor
2. Go to "Appointments" section
3. View pending appointments
4. Approve/reject appointments
5. ✅ **Expected**: Status updates, email notifications sent

### **Test 9: Consultation Process**
1. Doctor approves appointment
2. Go to "Start of Care" → "Consultations List"
3. Click on approved appointment
4. Complete consultation with notes and prescriptions
5. ✅ **Expected**: Consultation data saved, patient notified

---

## 🔔 **NOTIFICATION SYSTEM TESTING**

### **Test 10: Email Notifications**
1. Book an appointment
2. Check email inbox for both patient and doctor
3. ✅ **Expected**: Confirmation emails received

### **Test 11: Real-time Notifications**
1. Open application in two browser tabs (patient and doctor)
2. Book appointment in patient tab
3. ✅ **Expected**: Doctor receives real-time notification

### **Test 12: Reminder System**
1. Create prescription reminder
2. Set reminder time
3. ✅ **Expected**: Email reminder sent at scheduled time

---

## 🧠 **HEALTH INSIGHTS TESTING**

### **Test 13: Health Score Calculation**
1. Login as patient with medical records
2. Go to "Health Insights" tab
3. ✅ **Expected**: Health score (0-100) displayed with recommendations

### **Test 14: Risk Assessment**
1. View health insights
2. Check risk level and alerts
3. ✅ **Expected**: Risk level shown with preventive care recommendations

### **Test 15: Medication Insights**
1. Complete consultation with prescriptions
2. View medication adherence score
3. ✅ **Expected**: Medication insights and adherence tracking

---

## 📊 **ANALYTICS TESTING**

### **Test 16: Patient Analytics**
1. Login as patient
2. Go to "Analytics" tab
3. ✅ **Expected**: Charts showing record trends, appointment history

### **Test 17: Doctor Analytics**
1. Login as doctor
2. View analytics dashboard
3. ✅ **Expected**: Patient statistics, rating trends, performance metrics

---

## ⭐ **FEEDBACK SYSTEM TESTING**

### **Test 18: Submit Feedback**
1. Complete an appointment
2. Rate the doctor (1-5 stars)
3. Add comments
4. Submit feedback
5. ✅ **Expected**: Feedback saved, appears in doctor's profile

### **Test 19: View Feedback Analytics**
1. Login as doctor
2. View feedback section
3. ✅ **Expected**: Rating distribution, average rating, comments

---

## 🔐 **SECURITY TESTING**

### **Test 20: File Encryption**
1. Upload a medical record
2. Check the uploads folder on server
3. ✅ **Expected**: File is encrypted (unreadable without decryption)

### **Test 21: Access Control**
1. Try accessing another patient's records
2. ✅ **Expected**: Access denied, proper error message

### **Test 22: JWT Token Expiration**
1. Login and wait for token expiration (24 hours)
2. Try making API calls
3. ✅ **Expected**: Redirect to login page

### **Test 23: Rate Limiting**
1. Make rapid API calls (>100 per minute)
2. ✅ **Expected**: Rate limit error after 100 requests

---

## 📱 **UI/UX TESTING**

### **Test 24: Responsive Design**
1. Open application on different screen sizes
2. Test mobile, tablet, desktop views
3. ✅ **Expected**: Layout adapts properly to all screen sizes

### **Test 25: Navigation Testing**
1. Test all sidebar menu items
2. Verify submenu functionality
3. ✅ **Expected**: All navigation works without overlap

### **Test 26: Form Validation**
1. Submit forms with invalid data
2. ✅ **Expected**: Proper validation messages displayed

---

## 🔍 **SEARCH FUNCTIONALITY TESTING**

### **Test 27: Advanced Search**
1. Search medical records with multiple filters
2. Test sorting options
3. ✅ **Expected**: Accurate, fast search results

### **Test 28: Doctor Search**
1. Search doctors by specialization
2. Filter by availability
3. ✅ **Expected**: Relevant doctors displayed

---

## 🌐 **WEBSOCKET TESTING**

### **Test 29: Real-time Updates**
1. Open two browser sessions
2. Perform actions in one session
3. ✅ **Expected**: Other session receives real-time updates

---

## 🗄️ **DATABASE TESTING**

### **Test 30: Data Persistence**
1. Add data (records, appointments, etc.)
2. Restart application
3. ✅ **Expected**: All data persists correctly

### **Test 31: H2 Console Access**
1. Go to http://localhost:8080/h2-console
2. Use connection: `jdbc:h2:file:./medvaultdb`
3. Username: `sa`, Password: (empty)
4. ✅ **Expected**: Can view all tables and data

---

## 🚨 **ERROR HANDLING TESTING**

### **Test 32: Network Errors**
1. Stop backend server
2. Try using frontend
3. ✅ **Expected**: Proper error messages displayed

### **Test 33: Invalid File Upload**
1. Try uploading invalid file types
2. Try uploading oversized files
3. ✅ **Expected**: Validation errors shown

---

## 📊 **PERFORMANCE TESTING**

### **Test 34: Large File Upload**
1. Upload large medical files (within limits)
2. ✅ **Expected**: Upload completes successfully with progress indication

### **Test 35: Multiple Users**
1. Simulate multiple users accessing system
2. ✅ **Expected**: System handles concurrent users properly

---

## 🎯 **INTEGRATION TESTING**

### **Test 36: End-to-End Workflow**
1. Patient registers → uploads records → books appointment
2. Doctor approves → conducts consultation → prescribes medication
3. Patient receives reminders → provides feedback
4. ✅ **Expected**: Complete workflow works seamlessly

---

## 📋 **TESTING CHECKLIST**

### **Core Features**
- [ ] User registration and login
- [ ] Medical record upload/download
- [ ] Appointment booking and management
- [ ] Email notifications
- [ ] Real-time notifications
- [ ] Search functionality
- [ ] Health insights
- [ ] Analytics dashboard
- [ ] Feedback system

### **Security Features**
- [ ] File encryption/decryption
- [ ] Access control
- [ ] JWT authentication
- [ ] Rate limiting
- [ ] Input validation

### **UI/UX Features**
- [ ] Responsive design
- [ ] Navigation functionality
- [ ] Form validation
- [ ] Error handling
- [ ] Loading states

### **Performance Features**
- [ ] Fast search results
- [ ] Efficient file handling
- [ ] Real-time updates
- [ ] Database performance

---

## 🐛 **COMMON ISSUES & SOLUTIONS**

### **Backend Not Starting**
```bash
# Solution: Start in IntelliJ IDEA
# File → Open → Select backend folder
# Run MedVaultApplication.java
```

### **Database Connection Error**
```bash
# Solution: Check H2 database path
# Ensure medvaultdb.mv.db file exists in project root
```

### **File Upload Failing**
```bash
# Solution: Check uploads directory exists
mkdir uploads
chmod 755 uploads
```

### **Email Not Sending**
```bash
# Solution: Verify SMTP configuration in application.properties
# Check Gmail app password is correct
```

---

## 🏆 **SUCCESS CRITERIA**

**MedVault passes all tests when:**
- ✅ All 36 test cases pass
- ✅ No security vulnerabilities found
- ✅ UI is responsive on all devices
- ✅ Performance meets expectations
- ✅ Error handling is comprehensive
- ✅ Data integrity is maintained

---

## 📞 **TESTING SUPPORT**

**If any test fails:**
1. Check browser console for errors
2. Verify backend is running on port 8080
3. Check application logs
4. Ensure database is accessible
5. Verify file permissions

**MedVault: Thoroughly Tested Healthcare Platform** ✅