# Quick AWS Deployment Setup

## 🎯 **Recommended: Deploy on Same EC2 as Backend**

Since your backend is already running on EC2, the easiest approach is to serve your web app from the same server.

### **Step 1: Prepare Your App**
```bash
# Build for web
npm run build:web
```

### **Step 2: Deploy to Your EC2 Instance**
```bash
# Replace with your actual key file and EC2 details
./aws-configs/deploy-to-ec2.sh your-key.pem ubuntu@your-ec2-ip
```

### **Step 3: Configure Your Backend API**
Update your environment to use relative URLs since both frontend and backend will be on the same server:

```typescript
// src/environments/environment.web.ts
export const environment = {
  production: true,
  platform: 'web',
  apiUrl: '/api', // Relative URL - nginx will proxy to your backend
  enableHttps: false,
  corsEnabled: true
};
```

### **Step 4: Update Your Backend CORS (if needed)**
Make sure your backend allows requests from your domain:

```java
// In your Spring Boot backend
@CrossOrigin(origins = {"http://your-domain.com", "https://your-domain.com"})
```

---

## 🚀 **Alternative: S3 + CloudFront (Better Performance)**

If you want better performance and global CDN:

### **Step 1: Configure AWS CLI**
```bash
# Install AWS CLI
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
unzip awscliv2.zip
sudo ./aws/install

# Configure with your AWS credentials
aws configure
```

### **Step 2: Deploy to S3**
```bash
# Edit the bucket name in the script first
nano aws-configs/deploy-to-s3.sh
# Change: BUCKET_NAME="your-unique-app-name-web-bucket"

# Deploy
npm run deploy:s3
```

### **Step 3: Create CloudFront Distribution**
1. Go to AWS CloudFront Console
2. Create Distribution
3. Origin: Your S3 bucket website endpoint
4. Enable HTTPS redirect
5. Set custom error pages (403, 404 → /index.html)

---

## 🔧 **Handle API Calls from Web App**

Since your backend is HTTP and web apps need HTTPS for production, you have options:

### **Option A: Same Server (Recommended)**
- Deploy web app on same EC2 as backend
- Use nginx proxy to route `/api/*` to your backend
- No CORS issues, everything on same domain

### **Option B: Enable HTTPS on Backend**
```bash
# On your EC2 instance, set up SSL for your backend
sudo certbot --nginx -d api.your-domain.com
```

### **Option C: Use CORS Proxy**
```typescript
// For development/testing only
export const environment = {
  apiUrl: 'https://cors-anywhere.herokuapp.com/http://44.198.84.209:8085/api'
};
```

---

## 📋 **Complete Setup Checklist**

### **For EC2 Deployment:**
- [ ] Build app: `npm run build:web`
- [ ] Deploy: `./aws-configs/deploy-to-ec2.sh your-key.pem ubuntu@your-ec2-ip`
- [ ] Configure domain (optional)
- [ ] Set up SSL with Let's Encrypt (optional)

### **For S3 + CloudFront:**
- [ ] Configure AWS CLI: `aws configure`
- [ ] Edit bucket name in deploy script
- [ ] Deploy: `npm run deploy:s3`
- [ ] Create CloudFront distribution
- [ ] Configure custom domain (optional)

### **Security Setup:**
- [ ] Configure firewall: `sudo ufw allow 'Nginx Full'`
- [ ] Set up SSL: `sudo certbot --nginx`
- [ ] Update DNS records
- [ ] Test HTTPS redirect

---

## 🌍 **Domain Configuration**

### **Step 1: Point Domain to Your Server**
```bash
# For EC2 deployment
A Record: your-domain.com → your-ec2-public-ip

# For CloudFront deployment  
CNAME Record: your-domain.com → your-cloudfront-domain.cloudfront.net
```

### **Step 2: SSL Certificate**
```bash
# For EC2 (Let's Encrypt)
sudo certbot --nginx -d your-domain.com

# For CloudFront (AWS Certificate Manager)
# Request certificate in AWS Console
```

---

## 🚀 **Quick Commands**

```bash
# Deploy to EC2 (same server as backend)
npm run deploy:ec2 your-key.pem ubuntu@your-ec2-ip

# Deploy to S3 (separate hosting)
npm run deploy:s3

# Test locally with web config
npm run serve:web
```

Your web app will be live and working with your existing backend! 🎉