# Deployment Guide - SpotOn Backend

## Pre-Deployment Checklist

- [ ] All tests passing locally
- [ ] Environment variables configured
- [ ] Database migrations completed
- [ ] Security settings verified
- [ ] API documentation reviewed
- [ ] Rate limiting configured
- [ ] CORS settings appropriate for production

## Local Development Setup

```bash
# 1. Install dependencies
npm install

# 2. Create .env file
cp .env.example .env

# 3. Update .env with your values
# Configure MongoDB, JWT secret, etc.

# 4. Run development server
npm run dev

# 5. Access API documentation
# Visit http://localhost:5000/api/docs
```

## Production Deployment Options

### Option 1: Heroku Deployment

```bash
# 1. Install Heroku CLI
# https://devcenter.heroku.com/articles/heroku-cli

# 2. Login to Heroku
heroku login

# 3. Create Heroku app
heroku create your-app-name

# 4. Set environment variables
heroku config:set JWT_SECRET=your_secret_key
heroku config:set MONGODB_URI=your_mongodb_uri
heroku config:set NODE_ENV=production
# ... set other variables

# 5. Deploy
git push heroku main

# 6. View logs
heroku logs --tail

# 7. Open app
heroku open
```

**Procfile:**
```
web: npm start
```

### Option 2: AWS EC2 Deployment

```bash
# 1. Launch EC2 instance (Ubuntu 20.04 LTS)

# 2. SSH into instance
ssh -i your-key.pem ubuntu@your-ip

# 3. Update system
sudo apt update && sudo apt upgrade -y

# 4. Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# 5. Install MongoDB (or use MongoDB Atlas)
sudo apt install -y mongodb

# 6. Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod

# 7. Clone repository
git clone your-repo-url
cd SpotOn-Backend

# 8. Install dependencies
npm install

# 9. Create .env file with production variables
nano .env

# 10. Install PM2 for process management
sudo npm install -g pm2

# 11. Start application
pm2 start src/server.js --name "spoton"
pm2 startup
pm2 save

# 12. Install and configure Nginx
sudo apt install -y nginx
# Create Nginx config (see below)

# 13. Set up SSL with Let's Encrypt
sudo apt install -y certbot python3-certbot-nginx
sudo certbot certonly --standalone -d your-domain.com
```

**Nginx Configuration:**
```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### Option 3: Docker + AWS ECS

**Dockerfile:**
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 5000

CMD ["npm", "start"]
```

**docker-compose.yml:**
```yaml
version: '3.8'
services:
  api:
    build: .
    ports:
      - "5000:5000"
    environment:
      MONGODB_URI: mongodb://mongo:27017/spoton
      JWT_SECRET: your_secret
      NODE_ENV: production
    depends_on:
      - mongo
  
  mongo:
    image: mongo:5
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db

volumes:
  mongo_data:
```

**Build and run:**
```bash
docker-compose up -d
```

### Option 4: Azure App Service

```bash
# 1. Install Azure CLI
# https://learn.microsoft.com/en-us/cli/azure/install-azure-cli

# 2. Login to Azure
az login

# 3. Create resource group
az group create --name spoton-rg --location eastus

# 4. Create App Service plan
az appservice plan create --name spoton-plan --resource-group spoton-rg --sku B2 --is-linux

# 5. Create web app
az webapp create --resource-group spoton-rg --plan spoton-plan --name spoton-api --runtime "NODE|18"

# 6. Configure deployment
az webapp deployment source config-zip --resource-group spoton-rg --name spoton-api --src app.zip

# 7. Set environment variables
az webapp config appsettings set --resource-group spoton-rg --name spoton-api --settings JWT_SECRET=xxx MONGODB_URI=xxx
```

## Environment Variables for Production

```env
# Server
NODE_ENV=production
PORT=5000
API_URL=https://api.spoton.com

# Database
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/spoton

# Authentication
JWT_SECRET=your-super-secret-key-min-32-chars
JWT_EXPIRE=7d
REFRESH_TOKEN_SECRET=another-secret-key

# Security
CORS_ORIGIN=https://spoton-frontend.vercel.app,https://app.spoton.com
RATE_LIMIT_MAX_REQUESTS=100
RATE_LIMIT_WINDOW=15

# File Upload
CLOUDINARY_CLOUD_NAME=your_cloud
CLOUDINARY_API_KEY=your_key
CLOUDINARY_API_SECRET=your_secret

# Payment
STRIPE_PUBLIC_KEY=pk_live_xxx
STRIPE_SECRET_KEY=sk_live_xxx

# Email
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=noreply@spoton.com
EMAIL_PASSWORD=app_password
EMAIL_FROM=SpotOn <noreply@spoton.com>

# Redis
REDIS_HOST=redis.cloud.com
REDIS_PORT=6379
REDIS_PASSWORD=your_password

# Logging
LOG_LEVEL=info
```

## Database Setup

### MongoDB Atlas (Cloud)

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create cluster
3. Create database user
4. Add IP whitelist
5. Get connection string
6. Set `MONGODB_URI` in .env

### Local MongoDB

```bash
# Install MongoDB
# macOS
brew install mongodb-community

# Ubuntu
sudo apt install -y mongodb

# Start service
sudo systemctl start mongod

# Create database backups
mongodump --uri="mongodb://localhost:27017/spoton" --out dump/
```

## Monitoring & Logging

### PM2 Monitoring

```bash
# Install PM2 monitoring
npm install -g pm2
pm2 start src/server.js
pm2 describe 0
pm2 logs
```

### Application Insights (Azure)

```bash
npm install applicationinsights

# In server.js
const appInsights = require('applicationinsights');
appInsights.setup().start();
```

### CloudWatch (AWS)

```bash
npm install aws-sdk winston

# Configure logging in your app
```

## Performance Optimization

### 1. Enable Caching
```env
REDIS_HOST=your-redis-host
REDIS_PORT=6379
```

### 2. Database Indexing
```javascript
// Ensure indexes are created in production
Event.collection.createIndex({ 'location.coordinates': '2dsphere' });
Event.collection.createIndex({ dateTime: 1 });
Event.collection.createIndex({ organizer: 1 });
```

### 3. Compression
```javascript
const compression = require('compression');
app.use(compression());
```

### 4. Load Balancing
```nginx
upstream api {
    server api1.example.com;
    server api2.example.com;
    server api3.example.com;
}

server {
    location / {
        proxy_pass http://api;
    }
}
```

## SSL/TLS Configuration

```bash
# Using Let's Encrypt (free)
sudo certbot certonly --standalone -d api.spoton.com

# Set in Nginx
server {
    listen 443 ssl;
    ssl_certificate /etc/letsencrypt/live/api.spoton.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.spoton.com/privkey.pem;
}

# Auto-renewal
sudo systemctl enable certbot.timer
sudo systemctl start certbot.timer
```

## Backup Strategy

### MongoDB Backup

```bash
# Automated daily backups
0 2 * * * mongodump --uri="mongodb+srv://user:pass@cluster.mongodb.net/spoton" --out /backups/$(date +\%Y-\%m-\%d)

# Restore from backup
mongorestore --uri="mongodb+srv://..." /backups/2024-01-15
```

### Application Code Backup

```bash
# Git push to backup repo
git remote add backup https://backup-repo-url.git
git push backup main --all --tags
```

## Scaling Strategy

### Horizontal Scaling
1. Use load balancer (Nginx, AWS ELB)
2. Run multiple instances
3. Use shared database (MongoDB Atlas)
4. Use shared cache (Redis Cloud)

### Vertical Scaling
1. Increase server resources (CPU, RAM)
2. Optimize database queries
3. Add connection pooling
4. Enable caching

## Security Hardening

### 1. Update Dependencies
```bash
npm audit fix
npm update
```

### 2. Environment Variables
- Never commit .env
- Use .env.example as template
- Rotate secrets regularly

### 3. Firewall Rules
```bash
# Allow only necessary ports
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 80/tcp    # HTTP
sudo ufw allow 443/tcp   # HTTPS
sudo ufw enable
```

### 4. DDoS Protection
- Use Cloudflare or AWS Shield
- Enable rate limiting
- Implement WAF rules

### 5. Regular Updates
```bash
# Security updates
sudo apt update && sudo apt upgrade -y
npm audit fix
```

## Rollback Procedure

```bash
# If deployment fails
pm2 restart spoton

# Roll back to previous version
git revert HEAD
git push
pm2 restart spoton

# Restore from backup
mongorestore --uri="..." /backups/previous-date
```

## Monitoring Endpoints

Add these to your monitoring:

```
GET /health              # Basic health check
GET /api/docs           # API documentation
```

## Continuous Integration/Deployment

### GitHub Actions

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy
        run: npm run build && npm test
```

## Support & Troubleshooting

### Common Issues

1. **Port already in use**
   ```bash
   lsof -i :5000
   kill -9 <PID>
   ```

2. **MongoDB connection timeout**
   - Check IP whitelist in MongoDB Atlas
   - Check connection string
   - Verify firewall rules

3. **High memory usage**
   - Check for memory leaks
   - Ensure proper cleanup
   - Restart service

## Post-Deployment

1. ✅ Monitor error logs
2. ✅ Check API response times
3. ✅ Monitor server resources
4. ✅ Test critical workflows
5. ✅ Update monitoring alerts
6. ✅ Document production URLs
7. ✅ Brief team on changes

---

**Deployment Checklist Complete! 🚀**
