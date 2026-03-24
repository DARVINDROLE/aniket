# Render Deployment Guide - Tipash Luxurie 🚀

This guide explains how to deploy the **Next.js Frontend** and the **Socket.IO Signaling Server** on Render.

## 1. Socket.IO Signaling Server (Backend)

The signaling server must be deployed first so we can get its URL for the frontend.

### Steps:
1. Log in to [Render](https://render.com).
2. Click **New +** and select **Web Service**.
3. Connect your GitHub repository.
4. Configure the service:
   - **Name**: `tipash-signaling-server`
   - **Root Directory**: `server`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `node index.js`
   - **Instance Type**: Free (or starter)
5. Click **Deploy Web Service**.
6. Once deployed, Render will provide a URL (e.g., `https://tipash-signaling-server.onrender.com`). **Copy this URL.**

---

## 2. Next.js Frontend App

The main application needs the signaling server URL to enable video calls.

### Steps:
1. Click **New +** and select **Web Service**.
2. Connect the same repository.
3. Configure the service:
   - **Name**: `tipash-luxury-app`
   - **Root Directory**: `.` (Root)
   - **Environment**: `Node`
   - **Build Command**: `npm run build`
   - **Start Command**: `npm run start`
4. **Environment Variables**:
   Add the following keys (Copy them from your local `.env`):
   
| Key | Value |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase Anon Key |
| `SUPABASE_SERVICE_ROLE_KEY` | Your Supabase Service Role Key |
| `FIREBASE_PRIVATE_KEY` | Your Firebase Private Key (Include `\n`) |
| `FIREBASE_PRIVATE_KEY_ID` | Your Firebase Key ID |
| `FIREBASE_CLIENT_EMAIL` | Your Firebase Client Email |
| `FIREBASE_CLIENT_ID` | Your Firebase Client ID |
| `NEXT_PUBLIC_SOCKET_URL` | **Use the URL from Step 1** |
| `NEXT_PUBLIC_SITE_URL` | Your production domain (e.g., `https://tipashluxuries.com`) |

> [!IMPORTANT]
> When adding `FIREBASE_PRIVATE_KEY` to Render, ensure the literal `\n` characters are preserved, or wrap the key in double quotes if it spans multiple lines.

5. Click **Deploy Web Service**.

---

## 3. Environment Variable Checklist

Ensure your `.env` for production contains:
- `NEXT_PUBLIC_SUPABASE_URL`: To connect to your Supabase instance.
- `NEXT_PUBLIC_SOCKET_URL`: MUST be the Render link of your signaling server.
- `FIREBASE_*`: Required for push notifications/admin features.

## 4. Troubleshooting
- **CORS Issues**: If the video call gives a "CORS" error, ensure your signaling server allows the `NEXT_PUBLIC_SITE_URL` in its CORS configuration. Currently, it is set to `origin: "*"` which is safe but you can narrow it down later.
- **Port**: The signaling server automatically uses `process.env.PORT` provided by Render. Keep the default port settings.
