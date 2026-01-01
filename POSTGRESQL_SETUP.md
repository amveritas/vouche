# PostgreSQL Setup Guide

## What is PostgreSQL?

**PostgreSQL** (often called "Postgres") is like a super-smart filing cabinet for your app's data. It's a **database** - a place where you can store information like:
- User accounts
- Matches between people
- Messages
- Settings
- Anything your app needs to remember

Think of it like this:
- **InstantDB** = Your personal notebook (stores data in the cloud, easy to use)
- **PostgreSQL** = A professional filing system (more powerful, you control it)

## Why Use PostgreSQL?

Your app currently uses **InstantDB** for storing data, which is great! But PostgreSQL gives you:
- ✅ More control over your data
- ✅ Better for complex queries
- ✅ Industry standard (used by big companies)
- ✅ Can work alongside InstantDB
- ✅ Better for server-side operations (like API routes)

## Quick Setup (5 minutes)

### Step 1: Get a Free PostgreSQL Database

**Option A: Neon (Recommended - Easiest)**
1. Go to https://neon.tech
2. Sign up (free)
3. Create a new project
4. Copy your connection string (it looks like: `postgresql://user:pass@host/db`)

**Option B: Supabase**
1. Go to https://supabase.com
2. Sign up (free)
3. Create a new project
4. Go to Settings → Database
5. Copy your connection string

**Option C: Railway**
1. Go to https://railway.app
2. Sign up (free)
3. Create a new PostgreSQL database
4. Copy your connection string

### Step 2: Add Your Database URL

1. Create a `.env` file in your project root:
   ```bash
   cp .env.example .env
   ```

2. Open `.env` and add your database URL:
   ```
   DATABASE_URL=postgresql://user:password@host:port/database?sslmode=require
   ```

### Step 3: Create Database Tables

Run this command to create all the tables your app needs:

```bash
npm run db:push
```

This reads your schema file (`shared/schema.ts`) and creates tables in PostgreSQL.

### Step 4: (Optional) Add Test Data

If you want to add sample users and matches:

```bash
npx tsx server/seed.ts
```

### Step 5: Restart Your Server

```bash
npm run dev
```

## How It Works in Your App

Your app now has **two ways** to store data:

1. **InstantDB** (Client-side)
   - Used by your React components
   - Stores: users, matches, feedback
   - Location: `app/lib/db.ts`

2. **PostgreSQL** (Server-side)
   - Used by your API routes
   - Stores: same data, but on your server
   - Location: `server/storage.ts`

## Testing

After setup, test your API routes:

```bash
# Create a user
curl -X POST http://localhost:5001/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","email":"test@example.com","relationshipGoal":"long_term"}'

# Get a user (use ID from above)
curl http://localhost:5001/api/users/[USER_ID]
```

## Troubleshooting

**Error: "DATABASE_URL not set"**
- Make sure you created `.env` file
- Check that `DATABASE_URL` is correct
- Restart your dev server

**Error: "Connection refused"**
- Check your database URL is correct
- Make sure your database is running (if local)
- Check firewall settings (if cloud)

**Tables not created**
- Run `npm run db:push` again
- Check your schema file is correct

## Need Help?

- Neon Docs: https://neon.tech/docs
- Supabase Docs: https://supabase.com/docs
- PostgreSQL Docs: https://www.postgresql.org/docs/

