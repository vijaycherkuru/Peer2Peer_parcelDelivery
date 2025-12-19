#!/bin/bash

# EC2 Deployment Script for Ionic Angular App
# Usage: ./deploy-to-ec2.sh your-key.pem ubuntu@your-ec2-ip

# Configuration
KEY_FILE=$1
EC2_USER_HOST=$2
APP_NAME="ionic-app"
REMOTE_PATH="/var/www/$APP_NAME"

if [ -z "$KEY_FILE" ] || [ -z "$EC2_USER_HOST" ]; then
    echo "Usage: $0 <key-file.pem> <user@ec2-ip>"
    echo "Example: $0 my-key.pem ubuntu@54.123.45.67"
    exit 1
fi

echo "🚀 Starting deployment to EC2..."

# Step 1: Build the app
echo "📦 Building the app..."
npm run build:web

if [ $? -ne 0 ]; then
    echo "❌ Build failed!"
    exit 1
fi

# Step 2: Create deployment package
echo "📦 Creating deployment package..."
tar -czf app-build.tar.gz -C www .

# Step 3: Upload to EC2
echo "📤 Uploading to EC2..."
scp -i $KEY_FILE app-build.tar.gz $EC2_USER_HOST:/tmp/

# Step 4: Deploy on EC2
echo "🔧 Deploying on EC2..."
ssh -i $KEY_FILE $EC2_USER_HOST << EOF
    # Install nginx if not installed
    if ! command -v nginx &> /dev/null; then
        echo "Installing nginx..."
        sudo apt update
        sudo apt install nginx -y
        sudo systemctl start nginx
        sudo systemctl enable nginx
    fi

    # Create app directory
    sudo mkdir -p $REMOTE_PATH
    
    # Extract and deploy
    cd /tmp
    tar -xzf app-build.tar.gz
    sudo rm -rf $REMOTE_PATH/*
    sudo cp -r * $REMOTE_PATH/
    sudo chown -R www-data:www-data $REMOTE_PATH
    
    # Configure nginx if config doesn't exist
    if [ ! -f /etc/nginx/sites-available/$APP_NAME ]; then
        echo "Configuring nginx..."
        sudo tee /etc/nginx/sites-available/$APP_NAME > /dev/null << 'NGINX_CONFIG'
server {
    listen 80;
    server_name _;
    
    root $REMOTE_PATH;
    index index.html;
    
    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/json;
    
    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
    
    # API proxy to backend
    location /api/ {
        proxy_pass http://localhost:8085/api/;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
    
    # Angular routing
    location / {
        try_files \$uri \$uri/ /index.html;
    }
}
NGINX_CONFIG

        # Enable site
        sudo ln -sf /etc/nginx/sites-available/$APP_NAME /etc/nginx/sites-enabled/
        sudo rm -f /etc/nginx/sites-enabled/default
        
        # Test and reload nginx
        sudo nginx -t && sudo systemctl reload nginx
    else
        # Just reload nginx
        sudo systemctl reload nginx
    fi
    
    # Cleanup
    rm -f /tmp/app-build.tar.gz
    rm -rf /tmp/index.html /tmp/assets /tmp/*.js /tmp/*.css
    
    echo "✅ Deployment successful!"
    echo "🌍 Your app is available at: http://\$(curl -s http://169.254.169.254/latest/meta-data/public-ipv4)"
EOF

# Cleanup local files
rm -f app-build.tar.gz

echo "🎉 Deployment complete!"
echo ""
echo "📋 Next steps:"
echo "1. Configure your domain to point to the EC2 IP"
echo "2. Set up SSL with Let's Encrypt: sudo certbot --nginx"
echo "3. Configure firewall: sudo ufw allow 'Nginx Full'"