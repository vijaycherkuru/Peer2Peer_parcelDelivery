#!/bin/bash

# AWS S3 Deployment Script for Ionic Angular App
# Make sure to configure AWS CLI first: aws configure

# Configuration
BUCKET_NAME="your-app-name-web-bucket"
REGION="us-east-1"
DISTRIBUTION_ID=""  # Will be filled after CloudFront creation

echo "🚀 Starting deployment to AWS S3..."

# Step 1: Build the app
echo "📦 Building the app..."
npm run build:web

if [ $? -ne 0 ]; then
    echo "❌ Build failed!"
    exit 1
fi

# Step 2: Create S3 bucket if it doesn't exist
echo "🪣 Creating S3 bucket..."
aws s3 mb s3://$BUCKET_NAME --region $REGION 2>/dev/null || echo "Bucket already exists"

# Step 3: Configure bucket for static website hosting
echo "🌐 Configuring static website hosting..."
aws s3 website s3://$BUCKET_NAME --index-document index.html --error-document index.html

# Step 4: Upload files to S3
echo "📤 Uploading files to S3..."
aws s3 sync www/ s3://$BUCKET_NAME --delete --cache-control "max-age=31536000" --exclude "index.html"
aws s3 cp www/index.html s3://$BUCKET_NAME/index.html --cache-control "max-age=0, no-cache, no-store, must-revalidate"

# Step 5: Set bucket policy for public access
echo "🔓 Setting bucket policy..."
sed "s/your-app-name-web-bucket/$BUCKET_NAME/g" aws-configs/s3-policy.json > temp-policy.json
aws s3api put-bucket-policy --bucket $BUCKET_NAME --policy file://temp-policy.json
rm temp-policy.json

# Step 6: Get website URL
WEBSITE_URL=$(aws s3api get-bucket-website --bucket $BUCKET_NAME --query 'WebsiteConfiguration.IndexDocument.Suffix' --output text 2>/dev/null)
if [ $? -eq 0 ]; then
    echo "✅ Deployment successful!"
    echo "🌍 Website URL: http://$BUCKET_NAME.s3-website-$REGION.amazonaws.com"
    echo ""
    echo "📋 Next steps:"
    echo "1. Create CloudFront distribution for HTTPS and better performance"
    echo "2. Configure custom domain name"
    echo "3. Set up CI/CD pipeline"
else
    echo "❌ Deployment failed!"
    exit 1
fi

# Step 7: Invalidate CloudFront cache if distribution exists
if [ ! -z "$DISTRIBUTION_ID" ]; then
    echo "🔄 Invalidating CloudFront cache..."
    aws cloudfront create-invalidation --distribution-id $DISTRIBUTION_ID --paths "/*"
fi

echo "🎉 Deployment complete!"