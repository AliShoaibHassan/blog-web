# OAuth Redirect URI Setup Guide

## Error: `redirect_uri_mismatch` (Error 400)

This error occurs when the redirect URI configured in your OAuth provider (Google, GitHub, etc.) doesn't match what Supabase is sending.

## Solution

### Step 1: Find Your Supabase Project URL

**For Local Development:**
- Supabase URL: `http://127.0.0.1:54321`
- Redirect URI: `http://127.0.0.1:54321/auth/v1/callback`

**For Production (Your Current Setup):**
- Supabase URL: `https://odwllvcqznvgbntvfyhn.supabase.co`
- Redirect URI: `https://odwllvcqznvgbntvfyhn.supabase.co/auth/v1/callback`

### Step 2: Configure OAuth Provider (Google Example)

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Navigate to **APIs & Services** → **Credentials**
3. Click on your **OAuth 2.0 Client ID**
4. Under **Authorized redirect URIs**, add:
   - **Local:** `http://127.0.0.1:54321/auth/v1/callback`
   - **Production:** `https://<your-project-ref>.supabase.co/auth/v1/callback`
5. Click **Save**

### Step 3: Configure Supabase Redirect URLs

**For Local Development:**
- The `config.toml` file should already include:
  ```toml
  additional_redirect_urls = ["http://localhost:3000", "http://localhost:3000/auth/callback", "http://localhost:3000/update-password"]
  ```

**For Production:**
1. Go to your Supabase Dashboard
2. Navigate to **Authentication** → **URL Configuration**
3. Under **Redirect URLs**, add:
   - `https://yourdomain.com/auth/callback`
   - `https://yourdomain.com/update-password`
4. Set **Site URL** to your production domain (e.g., `https://yourdomain.com`)

### Step 4: Verify Environment Variables

Ensure your `.env.local` file (or production environment variables) has:

```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000  # or https://yourdomain.com for production
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321  # or your production Supabase URL
```

## Important Notes

⚠️ **Critical:** The redirect URI in your OAuth provider (Google) must point to **Supabase's callback URL**, NOT your app's callback URL.

- ✅ Correct (Google): `https://<project-ref>.supabase.co/auth/v1/callback`
- ❌ Wrong (Google): `https://yourdomain.com/auth/callback`

Your app's callback URL (`/auth/callback`) is configured in Supabase's redirect URLs, not in Google's.

## Testing

After making these changes:

1. Restart your local Supabase instance (if using local)
2. Clear your browser cache or use an incognito window
3. Try signing in with OAuth again

## Troubleshooting

If you still see the error:

1. Double-check that the redirect URI in Google **exactly matches** (including http/https and trailing slashes)
2. Verify your Supabase project URL is correct
3. Make sure you saved changes in both Google Cloud Console and Supabase Dashboard
4. Wait a few minutes for changes to propagate (especially for production)

