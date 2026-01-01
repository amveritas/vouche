# Supabase Setup Guide

## Step-by-Step Instructions

### Step 1: Create a Supabase Account & Project

1. Go to https://supabase.com
2. Click "Start your project" or "Sign up"
3. Sign up with GitHub, Google, or email
4. Click "New Project"
5. Fill in:
   - **Name**: MatchmakerFlow (or any name you like)
   - **Database Password**: Create a strong password (save this!)
   - **Region**: Choose closest to you
6. Click "Create new project"
7. Wait 2-3 minutes for setup to complete

### Step 2: Get Your Connection String

1. In your Supabase dashboard, click on your project
2. Go to **Settings** (gear icon in left sidebar)
3. Click **Database** in the settings menu
4. Scroll down to **Connection string**
5. Under **Connection pooling**, select **Transaction** mode
6. Copy the connection string (it looks like this):
   ```
   postgresql://postgres:[YOUR-PASSWORD]@db.xxxxx.supabase.co:5432/postgres
   ```
7. Replace `[YOUR-PASSWORD]` with the password you created in Step 1

### Step 3: Add to Your .env File

Your connection string should look like:
```
DATABASE_URL=postgresql://postgres:your_password_here@db.xxxxx.supabase.co:5432/postgres?sslmode=require
```

**Important**: Make sure to add `?sslmode=require` at the end!

### Step 4: Create Database Tables

Run this command to create all tables:

```bash
npm run db:push
```

You should see output like:
```
✓ Migration successful!
```

### Step 5: (Optional) Add Test Data

```bash
npx tsx server/seed.ts
```

### Step 6: Restart Your Server

```bash
npm run dev
```

## Testing

After setup, test your API:

```bash
# Create a user
curl -X POST http://localhost:5001/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","relationshipGoal":"long_term"}'

# Get users from Supabase dashboard
# Go to Table Editor in Supabase to see your data!
```

## Viewing Your Data

Supabase has a great dashboard! You can:
- View all your tables: **Table Editor** (left sidebar)
- See database structure: **Database** → **Tables**
- Run SQL queries: **SQL Editor** (left sidebar)

## Troubleshooting

**Error: "Connection refused"**
- Check your connection string is correct
- Make sure you replaced `[YOUR-PASSWORD]` with your actual password
- Verify `?sslmode=require` is at the end

**Error: "password authentication failed"**
- Double-check your password
- Make sure there are no extra spaces in the connection string

**Tables not created**
- Run `npm run db:push` again
- Check for errors in the terminal
- Verify your DATABASE_URL is correct

## Need Help?

- Supabase Docs: https://supabase.com/docs
- Supabase Discord: https://discord.supabase.com

