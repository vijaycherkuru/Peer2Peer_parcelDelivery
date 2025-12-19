# Complete Signup Flow Documentation

## 📋 4-Step Signup Process

### **Step 1: Phone Number Entry**
User enters their 10-digit mobile number.

**API Endpoint:** `POST http://localhost:8085/api/auth/send-otp`

**Request Body:**
```json
{
  "phoneNumber": "+919999999999"
}
```

**Response:**
```json
{
  "success": true,
  "message": "OTP sent successfully"
}
```

---

### **Step 2: OTP Verification**
User enters the 6-digit OTP received on their phone.

**API Endpoint:** `POST http://localhost:8085/api/auth/verify-otp`

**Request Body:**
```json
{
  "phoneNumber": "+919999999999",
  "otp": "123456"
}
```

**Response:**
```json
{
  "success": true,
  "message": "OTP verified successfully",
  "verificationToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJwaG9uZSI6Iis5MTk5OTk5OTk5OTkiLCJpYXQiOjE3MDA1NjQwMDB9.abc123xyz"
}
```

**Important:** Save the `verificationToken` - it's required for registration.

---

### **Step 3: User Details**
User fills in personal information and address.

**Fields Collected:**
- Full Name
- Email
- Password (with confirmation)
- Age
- Gender
- Street Address
- City
- State
- PIN Code
- Country (default: India)

**Validation Rules:**
- Name: Min 2 characters
- Email: Valid email format
- Password: Min 8 characters, must contain uppercase, lowercase, number, and special character
- Age: 18-100 years
- PIN Code: 6 digits
- Phone: Already verified (auto-filled, read-only)

---

### **Step 4: KYC Verification**
User uploads identity documents.

**Documents Required:**
1. **Profile Picture** (Selfie)
   - Format: JPEG/PNG
   - Size: 500x500px recommended
   - Max: 2MB
   - Base64 encoded

2. **Aadhaar Card Front**
   - Format: JPEG/PNG
   - Size: 1200x800px recommended
   - Max: 5MB
   - Base64 encoded

3. **Aadhaar Card Back**
   - Format: JPEG/PNG
   - Size: 1200x800px recommended
   - Max: 5MB
   - Base64 encoded

---

## 🚀 Final Registration Request

### **API Endpoint:** `POST http://localhost:8085/api/auth/register`

### **Complete Request Body:**

```json
{
  "username": "john_doe123",
  "email": "john.doe@example.com",
  "password": "SecurePass@123",
  "name": "John Doe",
  "age": 28,
  "gender": "Male",
  "phone": "+919999999999",
  "street": "123 MG Road",
  "city": "Hyderabad",
  "state": "Telangana",
  "zipCode": "500001",
  "country": "India",
  "verificationToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJwaG9uZSI6Iis5MTk5OTk5OTk5OTkiLCJpYXQiOjE3MDA1NjQwMDB9.abc123xyz",
  "profilePhoto": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAIBAQIBAQICAgICAgICAwUDAwMDAwYEBAMFBwYHBwcGBwcICQsJCAgKCAcHCg0KCgsMDAwMBwkODw0MDgsMDAz/2wBDAQICAgMDAwYDAwYMCAcIDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAz/wAARCADIAMgDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL...",
  "aadharFront": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAIBAQIBAQICAgICAgICAwUDAwMDAwYEBAMFBwYHBwcGBwcICQsJCAgKCAcHCg0KCgsMDAwMBwkODw0MDgsMDAz/2wBDAQICAgMDAwYDAwYMCAcIDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAz/wAARCAGQASwDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL...",
  "aadharBack": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAIBAQIBAQICAgICAgICAwUDAwMDAwYEBAMFBwYHBwcGBwcICQsJCAgKCAcHCg0KCgsMDAwMBwkODw0MDgsMDAz/2wBDAQICAgMDAwYDAwYMCAcIDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAz/wAARCAGQASwDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL..."
}
```

### **Field Descriptions:**

| Field | Type | Required | Description | Example |
|-------|------|----------|-------------|---------|
| `username` | string | ✅ Yes | Unique username (3+ chars, alphanumeric and underscore only) | "john_doe123" |
| `email` | string | ✅ Yes | User's email address | "john.doe@example.com" |
| `password` | string | ✅ Yes | User's password (8+ chars, mixed case, number, special char) | "SecurePass@123" |
| `name` | string | ✅ Yes | Full name (2+ chars) | "John Doe" |
| `age` | number | ✅ Yes | Age (18-100) | 28 |
| `gender` | string | ✅ Yes | Gender (Male/Female/Other) | "Male" |
| `phone` | string | ✅ Yes | Verified phone with country code | "+919999999999" |
| `street` | string | ✅ Yes | Street address | "123 MG Road" |
| `city` | string | ✅ Yes | City name | "Hyderabad" |
| `state` | string | ✅ Yes | State name | "Telangana" |
| `zipCode` | string | ✅ Yes | 6-digit PIN code | "500001" |
| `country` | string | ✅ Yes | Country name | "India" |
| `verificationToken` | string | ✅ Yes | Token from OTP verification | "eyJhbGci..." |
| `profilePhoto` | string | ✅ Yes | Base64 encoded profile image | "data:image/jpeg;base64,..." |
| `aadharFront` | string | ✅ Yes | Base64 encoded Aadhaar front | "data:image/jpeg;base64,..." |
| `aadharBack` | string | ✅ Yes | Base64 encoded Aadhaar back | "data:image/jpeg;base64,..." |

---

## 📤 Expected Backend Response

### **Success Response (201 Created):**

```json
{
  "success": true,
  "message": "Registration successful",
  "user": {
    "id": "user_123456",
    "name": "John Doe",
    "email": "john.doe@example.com",
    "phone": "+919999999999",
    "profilePictureUrl": "https://yourstorage.com/profiles/user_123456.jpg",
    "kycStatus": "pending",
    "createdAt": "2024-11-25T10:30:00Z"
  }
}
```

### **Error Response (400 Bad Request):**

```json
{
  "success": false,
  "message": "Registration failed",
  "errors": [
    {
      "field": "email",
      "message": "Email already exists"
    }
  ]
}
```

---

## 🔐 Backend Processing Steps

### **1. Validate Request Data**
- Check all required fields are present
- Validate email format
- Validate phone format
- Validate password strength
- Validate age range
- Validate PIN code format
- Verify verificationToken is valid and not expired

### **2. Check Duplicates**
```sql
-- Check if username already exists
SELECT * FROM users WHERE username = 'john_doe123';

-- Check if email already exists
SELECT * FROM users WHERE email = 'john.doe@example.com';

-- Check if phone already exists
SELECT * FROM users WHERE phone = '+919999999999';
```

### **3. Process Images**
```javascript
// Extract Base64 data
const extractBase64 = (dataUrl) => {
  return dataUrl.split(';base64,').pop();
};

// Validate image
const validateImage = (base64Data) => {
  const buffer = Buffer.from(base64Data, 'base64');
  const sizeInMB = buffer.length / (1024 * 1024);
  
  if (sizeInMB > 5) {
    throw new Error('Image size exceeds 5MB');
  }
  
  // Check image format (JPEG/PNG)
  // Scan for malware
  // Validate dimensions
};

// Upload to cloud storage (AWS S3, Firebase, etc.)
const uploadToS3 = async (imageData, userId, type) => {
  const buffer = Buffer.from(imageData, 'base64');
  const key = `kyc/${userId}/${type}_${Date.now()}.jpg`;
  
  await s3.upload({
    Bucket: 'your-bucket',
    Key: key,
    Body: buffer,
    ContentType: 'image/jpeg',
    ACL: 'private'
  }).promise();
  
  return `https://your-bucket.s3.amazonaws.com/${key}`;
};
```

### **4. Hash Password**
```javascript
const bcrypt = require('bcrypt');
const hashedPassword = await bcrypt.hash(password, 10);
```

### **5. Save to Database**
```sql
INSERT INTO users (
  username, email, password, name, age, gender, phone,
  street, city, state, zip_code, country,
  profile_photo_url, aadhar_front_url, aadhar_back_url,
  kyc_status, created_at
) VALUES (
  'john_doe123',
  'john.doe@example.com',
  '$2b$10$hashedpassword...',
  'John Doe',
  28,
  'Male',
  '+919999999999',
  '123 MG Road',
  'Hyderabad',
  'Telangana',
  '500001',
  'India',
  'https://storage.com/profiles/user_123.jpg',
  'https://storage.com/kyc/aadhaar_front_123.jpg',
  'https://storage.com/kyc/aadhaar_back_123.jpg',
  'pending',
  NOW()
);
```

### **6. Optional: OCR Processing**
```javascript
// Extract Aadhaar details using OCR
const extractAadhaarDetails = async (imageUrl) => {
  // Use Tesseract.js or Google Vision API
  const text = await performOCR(imageUrl);
  
  // Extract Aadhaar number (12 digits)
  const aadhaarNumber = text.match(/\d{4}\s\d{4}\s\d{4}/);
  
  // Extract name, DOB, etc.
  return {
    aadhaarNumber,
    name,
    dob,
    address
  };
};
```

### **7. Send Confirmation**
```javascript
// Send welcome email
await sendEmail({
  to: user.email,
  subject: 'Welcome to HaulMate!',
  body: 'Your registration is successful. KYC verification is in progress.'
});

// Send SMS
await sendSMS({
  to: user.phone,
  message: 'Welcome to HaulMate! Your account has been created.'
});
```

---

## 🔄 Complete Flow Diagram

```
User Opens App
    ↓
Step 1: Enter Phone Number (+919999999999)
    ↓
API: POST /auth/send-otp
    ↓
Step 2: Enter OTP (123456)
    ↓
API: POST /auth/verify-otp
    ↓
Receive verificationToken
    ↓
Step 3: Fill Personal Details
    ↓
Step 4: Upload KYC Documents
    ↓
API: POST /auth/register (Complete Payload)
    ↓
Backend Processing:
  - Validate data
  - Check duplicates
  - Upload images to cloud
  - Hash password
  - Save to database
  - Send confirmation
    ↓
Success Response
    ↓
Redirect to Login Page
    ↓
User Logs In
    ↓
Choose Role (Customer/HaulMate)
    ↓
Access Dashboard
```

---

## 📊 Database Schema Suggestion

```sql
CREATE TABLE users (
  id VARCHAR(36) PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  age INT NOT NULL,
  gender ENUM('Male', 'Female', 'Other') NOT NULL,
  phone VARCHAR(20) UNIQUE NOT NULL,
  street VARCHAR(255) NOT NULL,
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100) NOT NULL,
  zip_code VARCHAR(10) NOT NULL,
  country VARCHAR(100) NOT NULL,
  profile_photo_url VARCHAR(500),
  aadhar_front_url VARCHAR(500),
  aadhar_back_url VARCHAR(500),
  kyc_status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
  kyc_verified_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_username (username),
  INDEX idx_email (email),
  INDEX idx_phone (phone),
  INDEX idx_kyc_status (kyc_status)
);
```

---

## 🔒 Security Checklist

- [ ] Validate verificationToken before registration
- [ ] Check token expiration (e.g., 10 minutes)
- [ ] Hash passwords with bcrypt (salt rounds: 10+)
- [ ] Validate image formats (JPEG/PNG only)
- [ ] Check image file sizes (max 5MB)
- [ ] Scan images for malware
- [ ] Store images in secure cloud storage (private ACL)
- [ ] Use HTTPS for all API calls
- [ ] Implement rate limiting on registration endpoint
- [ ] Log all registration attempts
- [ ] Sanitize all input data
- [ ] Prevent SQL injection
- [ ] Implement CSRF protection
- [ ] Add reCAPTCHA (optional)

---

## 📝 Notes

1. **Base64 Images:** The images are sent as Base64 encoded strings. Your backend should decode and save them to cloud storage (AWS S3, Firebase Storage, etc.)

2. **Token Expiration:** The verificationToken should expire after 10-15 minutes for security.

3. **KYC Status:** Initially set to "pending". Admin can approve/reject after manual verification.

4. **Phone Format:** Always includes country code (+91 for India).

5. **Password:** Never sent back in responses. Only hashed version stored in database.

6. **Image URLs:** After uploading to cloud storage, store the URLs in the database, not the Base64 data.

---

**Status:** ✅ Complete Signup Flow Documented | 📤 Ready for Backend Implementation
