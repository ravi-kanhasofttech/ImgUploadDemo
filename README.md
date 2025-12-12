# Memory Upload Demo

A React Native (Expo) application for creating and uploading memories with images to Supabase.

## Features

- 📸 Image selection from device gallery
- 🗜️ Image compression for optimal upload size
- ☁️ Upload images to Supabase Storage
- 💾 Save memory metadata to Supabase database
- ✅ Success confirmation screen

## Tech Stack

- **React Native** with **Expo** (Managed workflow)
- **Expo Router** for file-based routing
- **Supabase** for storage and database
- **TypeScript** for type safety

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Expo CLI (installed globally or via npx)
- Supabase account with a project

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Supabase

#### Finding Your Supabase Credentials

1. Go to [Supabase Dashboard](https://app.supabase.com/)
2. Select your project (or create a new one)
3. Click on **Settings** (gear icon) in the left sidebar
4. Click on **API** in the settings menu
5. You'll find:
   - **Project URL**: This is your `EXPO_PUBLIC_SUPABASE_URL`
     - Located under "Project URL" section
   - **anon/public key**: This is your `EXPO_PUBLIC_SUPABASE_ANON_KEY`
     - Located under "Project API keys" section
     - Use the `anon` `public` key (NOT the `service_role` key)

#### Setting Up Environment Variables

1. Create a `.env` file in the root directory:

```bash
EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

2. Or update the values directly in `lib/supabase.ts`:

```typescript
const SUPABASE_URL = "your_supabase_project_url";
const SUPABASE_ANON_KEY = "your_supabase_anon_key";
```

**Note**: The `.env` file approach is recommended for security. Make sure to add `.env` to your `.gitignore` file (it should already be there).

### 3. Set Up Supabase Database and Storage

**Important**: Run the SQL setup file to create the table, enable RLS policies, and configure storage.

1. Go to your Supabase project dashboard
2. Navigate to **SQL Editor** (in the left sidebar)
3. Click **New Query**
4. Copy and paste the entire contents of `supabase-setup.sql` from this project
5. Click **Run** (or press Cmd/Ctrl + Enter)

This SQL script will:

- Create the `memories` table with the correct schema
- Enable Row Level Security (RLS) on the table
- Create RLS policies to allow inserts and reads (currently set to allow all operations for development)
- Create the `memories` storage bucket
- Set up storage policies to allow public uploads and reads

**Alternative Setup (if SQL script doesn't work):**

If you encounter RLS errors after running the SQL script, try this manual approach:

1. **Create Storage Bucket Manually:**

   - Go to **Storage** in your Supabase dashboard
   - Click **New bucket**
   - Name it `memories`
   - Set it to **Public**
   - Click **Create bucket**

2. **Set Storage Policies:**

   - Go to **Storage** → **Policies** (or click on the `memories` bucket → **Policies**)
   - Click **New Policy**
   - For **Upload Policy:**
     - Policy name: `Allow public uploads`
     - Allowed operation: `INSERT`
     - Target roles: `public`
     - Policy definition: `bucket_id = 'memories'`
   - For **Read Policy:**
     - Policy name: `Allow public reads`
     - Allowed operation: `SELECT`
     - Target roles: `public`
     - Policy definition: `bucket_id = 'memories'`

3. **Verify Database Policies:**
   - Go to **Table Editor** → `memories` table → **Policies**
   - Ensure there's a policy allowing `INSERT` for `public` or `authenticated` role

**Note**: The current setup allows anonymous access for development/testing. For production, you should:

1. Implement user authentication
2. Update the RLS policies to use authenticated users only (see comments in `supabase-setup.sql`)

### 4. Troubleshooting

**Error: "new row violates row-level security policy"**

This error occurs when RLS is enabled but policies don't allow the operation. Solutions:

1. **For Storage Upload Errors:**

   - Ensure the `memories` bucket exists and is set to **Public**
   - Check that storage policies allow `INSERT` for `public` role
   - Run the SQL script again, or manually create policies as described above

2. **For Database Insert Errors:**

   - Ensure the `memories` table has RLS policies allowing `INSERT`
   - Check that policies allow `public` or `authenticated` role (depending on your setup)
   - Verify the SQL script ran successfully

3. **Verify Policies:**
   - Go to **Storage** → **Policies** to check storage policies
   - Go to **Table Editor** → `memories` → **Policies** to check database policies
   - Ensure policies are **Active** (not disabled)

### 5. Run the Application

```bash
# Start the Expo development server
npm start

# Or run on specific platform
npm run ios
npm run android
npm run web
```

## Quick Start

1. Clone the repository and install dependencies:

   ```bash
   npm install
   ```

2. Set up your `.env` file with Supabase credentials (see [Configure Supabase](#2-configure-supabase))

3. Run the Supabase setup SQL script (see [Set Up Supabase Database and Storage](#3-set-up-supabase-database-and-storage))

4. Start the development server:
   ```bash
   npm start
   ```

## Project Structure

```
├── app/
│   ├── index.tsx              # Create Memory screen
│   ├── confirmation.tsx       # Success confirmation screen
│   └── _layout.tsx            # Root layout with navigation
├── lib/
│   ├── supabase.ts           # Supabase client configuration
│   ├── storage.ts            # Storage upload utilities
│   ├── database.ts           # Database operations
│   └── imageUtils.ts         # Image compression utilities
├── components/               # Reusable UI components
├── supabase-setup.sql        # Database and storage setup script
└── ARCHITECTURE.md           # Detailed architecture documentation
```

## Architecture & Development Notes

For detailed information about architecture decisions, challenges faced, and future improvements, please see [ARCHITECTURE.md](./ARCHITECTURE.md).

## License

This project is created for a technical assessment.
