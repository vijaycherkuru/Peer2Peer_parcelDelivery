# AWS Deployment Guide for Angular Ionic Web App

## 🏗️ **AWS Deployment Options**

### **Option 1: AWS S3 + CloudFront (Recommended)**
- **Cost**: Very low (~$1-5/month)
- **Performance**: Excellent with global CDN
- **Scalability**: Automatic
- **SSL**: Free with CloudFront

### **Option 2: AWS EC2 (Same as Backend)**
- **Cost**: Medium (~$10-20/month)
- **Performance**: Good
- **Control**: Full server control
- **SSL**: Manual setup required

### **Option 3: AWS Amplify**
- **Cost**: Low (~$5-15/month)
- **Performance**: Excellent
- **Features**: Built-in CI/CD, SSL, custom domains
- **Ease**: Easiest setup

---

## 🎯 **Option 1: S3 + CloudFront (Recommended)**

### **Step 1: Build Your App**
```bash
npm run build:web
```

### **Step 2: Create S3 Bucket**

#### **Using AWS CLI:**
```bash
# Install AWS CLI if not installed
# Configure AWS credentials
aws configure

# Create bucket (replace with your unique name)
aws s3 mb s3://your-app-name-web-bucket

# Enable static website hosting
aws s3 website s3://your-app-name-web-bucket --index-document index.html --error-document index.html

# Upload files
aws s3 sync www/ s3://your-app-name-web-bucket --delete

# Set public read policy
aws s3api put-bucket-policy --bucket your-app-name-web-bucket --policy file://s3-policy.json
```

#### **Using AWS Console:**
1. Go to AWS S3 Console
2. Create new bucket: `your-app-name-web-bucket`
3. Enable "Static website hosting"
4. Set index document: `index.html`
5. Set error document: `index.html`
6. Upload all files from `www/` folder
7. Make bucket public

### **Step 3: Create CloudFront Distribution**

#### **Using AWS CLI:**
```bash
aws cloudfront create-distribution --distribution-config file://cloudfront-config.json
```

#### **Using AWS Console:**
1. Go to CloudFront Console
2. Create Distribution
3. Origin Domain: Your S3 bucket website endpoint
4. Viewer Protocol Policy: Redirect HTTP to HTTPS
5. Allowed HTTP Methods: GET, HEAD, OPTIONS, PUT, POST, PATCH, DELETE
6. Cache Policy: Managed-CachingOptimized
7. Create Distribution

### **Step 4: Configure Custom Error Pages**
- Error Code: 403, 404
- Response Page Path: `/index.html`
- Response Code: 200

---

## 🖥️ **Option 2: Deploy on EC2 (Same Server as Backend)**

### **Step 1: Connect to Your EC2 Instance**
```bash
ssh -i your-key.pem ubuntu@your-ec2-ip
```

### **Step 2: Install Nginx**
```bash
sudo apt update
sudo apt install nginx -y
sudo systemctl start nginx
sudo systemctl enable nginx
```

### **Step 3: Upload Your App**
```bash
# On your local machine, build the app
npm run build:web

# Upload to EC2 (from your local machine)
scp -i your-key.pem -r www/* ubuntu@your-ec2-ip:/tmp/webapp/

# On EC2, move files to nginx directory
sudo mkdir -p /var/www/your-app
sudo mv /tmp/webapp/* /var/www/your-app/
sudo chown -R www-data:www-data /var/www/your-app
```

### **Step 4: Configure Nginx**
```bash
# Create nginx configuration
sudo nano /etc/nginx/sites-available/your-app
```

### **Step 5: Setup SSL with Let's Encrypt**
```bash
# Install certbot
sudo apt install certbot python3-certbot-nginx -y

# Get SSL certificate (replace with your domain)
sudo certbot --nginx -d your-domain.com

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

---

## ⚡ **Option 3: AWS Amplify (Easiest)**

### **Step 1: Install Amplify CLI**
```bash
npm install -g @aws-amplify/cli
amplify configure
```

### **Step 2: Initialize Amplify**
```bash
amplify init
```

### **Step 3: Add Hosting**
```bash
amplify add hosting
# Choose: Amazon CloudFront and S3
```

### **Step 4: Deploy**
```bash
amplify publish
```

---

## 📁 **Required Configuration Files**

Let me create the necessary configuration files for each option: