# Hostinger Production Deployment Guide

This guide details instructions for building and running the **Outing Obsession Tour and Travels** website on standard **Hostinger Node.js hosting** or **Hostinger VPS (Virtual Private Server) plans** using PM2.

---

## Part A: Preparing Environment Secrets

Before launching, gather your production environment variables. Create a secure files database (e.g., `.env`) inside the server environment.

```env
# SERVER CONTEXT
NODE_ENV=production
PORT=3000

# SUPABASE CLOUD (Optional - Falls back to local json storage if omit)
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-public-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key

# TRANSACTIONAL EMAIL (Optional - logs to server console if omit)
RESEND_API_KEY=re_your_api_key

# BUSINESS MAILS
ADMIN_NOTIFICATION_EMAIL=booking@outingobsession.com
NEXT_PUBLIC_SITE_URL=https://outingobsession.com
```

---

## Part B: Hostinger Node.js Traditional Shared Hosting Plan

Some Hostinger plans provide a built-in Node.js Application framework inside hPanel:

1. **Upload Code:** Zip the files (excluding `node_modules` and `dist`) and upload them via hPanel File Manager to your target directory (e.g., `/home/username/public_html`).
2. **Install Dependencies:** Navigate to hPanel **Node.js** panel, select your target workspace directory, and click **Install Packages** (this will triggers `npm install`).
3. **Build the Assets:** Run npm build inside the panel shell, or build locally and upload the generated `dist/` directory directly.
4. **Define Entry Point:** Set the **Application Startup File** inside Hostinger's setup form to:
   ```
   dist/server.cjs
   ```
5. **Add Environment Variables:** Input all keys defined in Part A into hPanel's Node.js Environment Variable fields context.
6. **Start Application:** Click **Start Application** button. This mounts the built application running under Hostinger's custom passenger passenger manager wrapping the port.

---

## Part C: Hostinger VPS Hosting (Recommended for Production)

If running a Hostinger Linux VPS (Ubuntu 22.04 LTS), deploy using standard **PM2** process managers:

### Step 1: Install Node.js & PM2 on VPS
Log into your Hostinger VPS terminal via SSH and prepare Node:

```bash
# Update repositories
sudo apt update
sudo apt install -y curl git build-essential

# Install Node.js LTS (v18+)
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verify installations
node -v
npm -v

# Install PM2 Process Manager globally
sudo npm install pm2 -g
```

### Step 2: Clone & Install Project
```bash
# Clone repository
cd /var/www
git clone https://github.com/your-username/outing-obsession.git
cd outing-obsession

# Install all workspace dependencies
npm install
```

### Step 3: Compile Code
Run Vite and server compilations (creates optimized production builds under `dist/`):
```bash
npm run build
```

### Step 4: Configure process.json (PM2 Configuration)
Create a `process.json` file to manage the PM2 lifecycle gracefully:

```json
{
  "apps": [
    {
      "name": "outing-obsession",
      "script": "dist/server.cjs",
      "instances": "max",
      "exec_mode": "cluster",
      "env": {
        "NODE_ENV": "production",
        "PORT": "3000",
        "NEXT_PUBLIC_SUPABASE_URL": "https://your-project.id.supabase.co",
        "NEXT_PUBLIC_SUPABASE_ANON_KEY": "your-anon-key",
        "SUPABASE_SERVICE_ROLE_KEY": "your-service-key",
        "RESEND_API_KEY": "re_your_api_key",
        "ADMIN_NOTIFICATION_EMAIL": "booking@outingobsession.com",
        "NEXT_PUBLIC_SITE_URL": "https://outingobsession.com"
      }
    }
  ]
}
```

### Step 5: Start & Monitor via PM2
```bash
# Start cluster applications
pm2 start process.json

# View live cluster details
pm2 status

# Save PM2 state to recover on system reboots
pm2 save
pm2 startup
```

---

## Part D: Setting up Nginx Reverse Proxy (VPS only)

Reverse-proxy incoming requests from port `80` (HTTP) or `443` (HTTPS) to our internal Express port `3000`:

1. Install Nginx:
   ```bash
   sudo apt install nginx -y
   ```
2. Open server default block config `sudo nano /etc/nginx/sites-available/default`:
   Replace contents with:
   ```nginx
   server {
       listen 80;
       server_name outingobsession.com www.outingobsession.com;

       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```
3. Restart Nginx:
   ```bash
   sudo systemctl restart nginx
   ```
4. Settle a free SSL certificate via Let's Encrypt Certbot:
   ```bash
   sudo apt install certbot python3-certbot-nginx -y
   sudo certbot --nginx -d outingobsession.com -d www.outingobsession.com
   ```
