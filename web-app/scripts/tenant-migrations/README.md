# Lyntra BYOD — Tenant Migration Guide

> **What is this?** These SQL files must be run in **your own Supabase project** (not Lyntra's database) to enable Lyntra to connect and manage your governance data.

---

## Prerequisites

- A Supabase project (free tier or above)
- Your project's **URL** and **Anon Key** (from Supabase Dashboard → Project Settings → API)
- Optionally, your **Service Role Key** for admin operations

---

## Step-by-Step Setup

### 1. Open the Supabase SQL Editor

1. Go to [supabase.com](https://supabase.com) and open your project
2. Click **SQL Editor** in the left sidebar
3. Click **+ New query**

### 2. Run migrations in order

Run each file **in order**, one at a time. Paste the contents and click **Run**.

| Order | File | Creates |
|-------|------|---------|
| 1 | `001_brain_policy_registry.sql` | Policy catalog table |
| 2 | `002_brain_policy_versions.sql` | Policy version history |
| 3 | `003_brain_policy_validations.sql` | Validation results |
| 4 | `004_eth_users.sql` | User profiles & roles |

> ⚠️ **Run them in order.** Each file depends on the previous one (foreign keys).

### 3. Verify the tables exist

After running all migrations, go to **Table Editor** in Supabase. You should see:

- `brain_policy_registry`
- `brain_policy_versions`
- `brain_policy_validations`
- `eth_users`

### 4. Connect your project to Lyntra

1. Go to **Lyntra → Onboarding** (or use the `/onboarding` URL)
2. Enter your company details and the Supabase credentials from step 0
3. Click **Verify Connection** — Lyntra will test the tables automatically
4. If all checks pass, click **Complete Setup**

---

## Row-Level Security (RLS)

All tables have RLS enabled with the following policies:

| Table | Authenticated users | Service Role |
|-------|---------------------|--------------|
| `brain_policy_registry` | Read only | Full access |
| `brain_policy_versions` | Read only | Full access |
| `brain_policy_validations` | Read only | Full access |
| `eth_users` | Read own row (SuperAdmin reads all) | Full access |

> Lyntra uses your **Service Role Key** (if provided) for write operations. Without it, Lyntra can only read data.

---

## Troubleshooting

### "Table does not exist" during connection verify
→ Re-run the migration files in order. Check the SQL Editor for errors.

### "RLS policy violation" 
→ Make sure you provided the **Service Role Key** (not just the Anon Key) in onboarding if you need write access.

### "Invalid URL" error
→ The URL must be exactly: `https://<your-ref>.supabase.co` (no trailing slash)

### "Connection timeout"
→ Check that your Supabase project is not paused (free tier projects pause after inactivity).

---

## Security Notes

- **Lyntra never stores your data** — all business data stays in your Supabase project
- Your credentials are **encrypted with AES-256-GCM** before being stored in Lyntra's database
- You can rotate your Supabase keys at any time by updating your connection in Lyntra settings
- The Service Role Key is **optional** — Lyntra degrades gracefully to read-only mode without it

---

## Need Help?

Contact Lyntra support at: support@lyntra.com
