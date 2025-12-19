export const environment = {
  production: true,
  platform: 'web',
  apiUrl: 'http://44.198.84.209:8085/api',
  // Web-specific configurations
  enableHttps: false, // Set to true when you have HTTPS
  corsEnabled: true,
  // Add any web-specific features
  webFeatures: {
    pushNotifications: false, // Web push notifications
    geolocation: true,
    camera: true, // Full camera support for web
    fileSystem: true, // File selection support
    imageCapture: true,
    videoCapture: false, // Video capture not implemented yet
    multipleFileSelection: true
  },
  // Camera settings for web
  camera: {
    maxFileSize: 10 * 1024 * 1024, // 10MB
    allowedFormats: ['image/jpeg', 'image/png', 'image/webp'],
    defaultQuality: 90,
    maxWidth: 1024,
    maxHeight: 1024,
    enableFrontCamera: true,
    enableBackCamera: true
  }
};