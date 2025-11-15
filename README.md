# Blog Application - Next.js + Makerkit + Supabase

A fully functional blog application built with Next.js 15, Makerkit (authentication template), and Supabase. This application allows users to view blog posts, read individual entries, and create new posts after authentication.

## 🚀 Features

### Core Features
- ✅ **Homepage**: Paginated list of blog posts (5 per page) showing title, excerpt, published date, and author name
- ✅ **Post Details Page**: View full blog post with title, body, author information, and published date
- ✅ **Create Post Page**: Authenticated users can create new blog posts with title and body
- ✅ **Delete Post**: Authors can delete their own posts with confirmation dialog
- ✅ **Pagination**: URL-based pagination with navigation controls
- ✅ **Author Display**: Shows author name/email with fallback for OAuth users

### Authentication Methods
- ✅ **Email/Password**: Traditional email and password authentication
- ✅ **Google OAuth**: Sign in with Google account via Supabase
- ✅ **Email OTP (Magic Link)**: Passwordless authentication via email

### Bonus Features Implemented
- ✅ **ISR (Incremental Static Regeneration)**: Homepage and post detail pages use ISR with 60-second revalidation
- ✅ **Form Validation**: Zod schema validation with React Hook Form integration
- ✅ **Optimistic UI Updates**: Immediate UI feedback when creating posts
- ✅ **Profile Dropdown**: User profile dropdown with logout and profile info in header
- ✅ **Slug Generation**: Automatic URL-friendly slug generation from post titles
- ✅ **Row Level Security (RLS)**: Database-level security policies for posts

## 🛠️ Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org/) (App Router)
- **Database & Backend**: [Supabase](https://supabase.com/)
- **Authentication**: [Makerkit](https://makerkit.dev) + Supabase Auth
- **UI Components**: [Shadcn UI](https://shadcn.com/) + [Tailwind CSS](https://tailwindcss.com/)
- **Data Fetching**: [React Query (TanStack Query)](https://tanstack.com/query/latest)
- **Form Handling**: [React Hook Form](https://react-hook-form.com/) + [Zod](https://zod.dev/)
- **Type Safety**: TypeScript
- **Monorepo**: [Turborepo](https://turborepo.org/)
- **Package Manager**: PNPM

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js**: 18.x or later (preferably the latest LTS version)
- **Docker**: Required for running Supabase locally
- **PNPM**: Package manager (install via `npm install -g pnpm`)

> ⚠️ **Important**: Make sure you have a Docker daemon running on your machine. This is required for the Supabase CLI to work.

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd blog-app
```

### 2. Install Dependencies

```bash
pnpm install
```

### 3. Set Up Environment Variables

Copy the example environment file and configure it:

```bash
cd apps/web
cp env.local.example .env.local
```

Edit `.env.local` and update the following variables:

```env
# Site Configuration
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_SITE_TITLE=Makerkit Blog
NEXT_PUBLIC_SITE_DESCRIPTION=An authenticated blog built with Makerkit, Next.js, and Supabase.
NEXT_PUBLIC_PRODUCT_NAME=Makerkit Blog

# Supabase Configuration (local development)
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=<will-be-provided-after-starting-supabase>
SUPABASE_SERVICE_ROLE_KEY=<will-be-provided-after-starting-supabase>

# Auth Feature Flags
NEXT_PUBLIC_AUTH_PASSWORD=true
NEXT_PUBLIC_AUTH_MAGIC_LINK=true
NEXT_PUBLIC_DISPLAY_TERMS_AND_CONDITIONS_CHECKBOX=false

# Google OAuth Configuration (for production)
SUPABASE_GOOGLE_CLIENT_ID=<your-google-client-id>
SUPABASE_GOOGLE_CLIENT_SECRET=<your-google-client-secret>
```

> 💡 **Note**: The Supabase keys will be automatically generated when you start Supabase locally. You can find them in the terminal output or in the Supabase Dashboard.

### 4. Start Supabase Locally

From the project root, run:

```bash
pnpm run supabase:web:start
```

This will:
- Start Docker containers for Supabase services
- Create a local Supabase instance
- Apply database migrations
- Seed the database

Once Supabase is running, you'll see output with:
- **Supabase Dashboard URL**: Usually `http://localhost:54323`
- **API URL**: `http://127.0.0.1:54321`
- **Anon Key**: Copy this to your `.env.local` file
- **Service Role Key**: Copy this to your `.env.local` file

**Access the Supabase Dashboard**: Open `http://localhost:54323` in your browser to view the local Supabase instance.

### 5. Generate TypeScript Types

After starting Supabase, generate TypeScript types for the database:

```bash
pnpm run supabase:web:typegen
```

This will generate types for the `posts` table and other database objects.

### 6. Start the Development Server

From the project root:

```bash
pnpm run dev
```

The application will be available at **http://localhost:3000**.

## 🔗 Linking to a Remote Supabase Project

To link your local development environment to a remote Supabase project:

### 1. Create a Supabase Project

1. Go to [https://supabase.com](https://supabase.com)
2. Sign up or log in
3. Create a new project
4. Wait for the project to be provisioned

### 2. Get Your Project Reference

1. In your Supabase project dashboard, go to **Settings** → **General**
2. Find your **Project Reference ID** (e.g., `abcdefghijklmnop`)

### 3. Link Local to Remote

```bash
cd apps/web
pnpm supabase link --project-ref <your-project-ref>
```

You'll be prompted to enter your database password (set during project creation).

### 4. Push Migrations to Remote

```bash
pnpm supabase db push
```

This will apply all local migrations to your remote Supabase project.

### 5. Update Environment Variables

For production or remote development, update your `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>
```

You can find these values in your Supabase project dashboard under **Settings** → **API**.

### 6. Configure OAuth Providers (Google)

To enable Google OAuth in production:

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new OAuth 2.0 Client ID
3. Add authorized redirect URI: `https://<your-project-ref>.supabase.co/auth/v1/callback`
4. Copy the Client ID and Client Secret
5. In Supabase Dashboard → **Authentication** → **Providers** → **Google**:
   - Enable Google provider
   - Paste your Client ID and Client Secret
   - Save
6. Update your `.env.local`:
   ```env
   SUPABASE_GOOGLE_CLIENT_ID=<your-google-client-id>
   SUPABASE_GOOGLE_CLIENT_SECRET=<your-google-client-secret>
   ```

> ⚠️ **Important**: For local development with Google OAuth, add `http://127.0.0.1:54321/auth/v1/callback` as an authorized redirect URI in Google Cloud Console.

## 🔐 Authentication Configuration

This application supports three authentication methods:

### 1. Email/Password Authentication

**Status**: ✅ Enabled by default

**Configuration**: Set in `.env.local`:
```env
NEXT_PUBLIC_AUTH_PASSWORD=true
```

**How it works**:
- Users sign up with email and password
- Passwords are securely hashed by Supabase
- Email verification can be configured in Supabase Dashboard

### 2. Google OAuth

**Status**: ✅ Configured and ready

**Configuration**:
1. Set up Google OAuth credentials (see "Linking to a Remote Supabase Project" above)
2. Enable in Supabase Dashboard → Authentication → Providers → Google
3. Add credentials to `.env.local`

**How it works**:
- Users click "Sign in with Google"
- Redirected to Google for authentication
- Upon success, redirected back to the app
- User profile is automatically created

**Files**:
- Configuration: `apps/web/config/auth.config.ts`
- OAuth callback: `apps/web/app/auth/callback/route.ts`

### 3. Email OTP (Magic Link)

**Status**: ✅ Enabled by default

**Configuration**: Set in `.env.local`:
```env
NEXT_PUBLIC_AUTH_MAGIC_LINK=true
```

**How it works**:
- Users enter their email address
- Receive a magic link via email
- Click the link to sign in (no password required)
- Link expires after a set time (configurable in Supabase)

**Files**:
- Sign-in page: `apps/web/app/auth/sign-in/page.tsx`
- Auth configuration: `apps/web/config/auth.config.ts`

### Authentication Flow

1. **Sign Up/Sign In**: Users access authentication pages at `/auth/sign-in` or `/auth/sign-up`
2. **OAuth Callback**: OAuth providers redirect to `/auth/callback`
3. **Session Management**: Supabase handles session management via HTTP-only cookies
4. **Protected Routes**: Routes like `/posts/create` require authentication
5. **User Profile**: User information is accessible via `getSupabaseServerClient().auth.getUser()`

### Access Control

- **Public Routes**: Homepage (`/`), post detail pages (`/posts/[slug]`)
- **Protected Routes**: Create post (`/posts/create`), settings (`/home/settings`)
- **Row Level Security (RLS)**: Database policies ensure users can only edit/delete their own posts

## 🎯 Bonus Features Explained

### 1. Incremental Static Regeneration (ISR)

**Implementation**: Both the homepage and post detail pages use Next.js ISR with a 60-second revalidation period.

**Files**:
- Homepage: `apps/web/app/(marketing)/page.tsx`
- Post detail: `apps/web/app/posts/[slug]/page.tsx`

**How it works**:
```typescript
export const revalidate = 60; // Revalidate every 60 seconds
```

**Benefits**:
- Faster page loads (pre-rendered at build time)
- Automatic content updates without full rebuilds
- Reduced server load

### 2. Form Validation with Zod

**Implementation**: Post creation form uses Zod schemas for validation.

**Files**:
- Schema: `apps/web/app/posts/create/_components/post-form-schema.ts`
- Form: `apps/web/app/posts/create/_components/create-post-form.tsx`

**Features**:
- Title: Required, minimum 3 characters, maximum 200 characters
- Body: Required, minimum 10 characters
- Real-time validation feedback
- Server-side validation for security

**Example**:
```typescript
const postSchema = z.object({
  title: z.string().min(3).max(200),
  body: z.string().min(10),
});
```

### 3. Optimistic UI Updates

**Implementation**: When creating a post, the UI immediately reflects the change before server confirmation.

**Files**:
- Hook: `apps/web/lib/hooks/use-create-post.ts`

**How it works**:
1. User submits form
2. Post immediately appears in the list (optimistic update)
3. Server request is made in the background
4. On success: Update is confirmed
5. On error: Update is rolled back, error is shown

**Benefits**:
- Instant user feedback
- Perceived faster performance
- Better user experience

### 4. Profile Dropdown

**Implementation**: User profile dropdown in the header shows user information and logout option.

**Files**:
- Component: `apps/web/app/(marketing)/_components/site-header-account-section.tsx`
- Navigation: `apps/web/app/(marketing)/_components/site-header.tsx`

**Features**:
- User avatar/initials
- User name/email
- Logout button
- Settings link

### 5. Slug Generation

**Implementation**: Automatic URL-friendly slug generation from post titles.

**Files**:
- Utility: `apps/web/lib/utils/slug.ts`
- Usage: `apps/web/lib/hooks/use-create-post.ts`

**Features**:
- Converts title to lowercase
- Replaces spaces with hyphens
- Removes special characters
- Ensures uniqueness (appends number if duplicate)
- Example: "Hello World!" → "hello-world"

### 6. Delete Post Functionality

**Implementation**: Authors can delete their own posts with a confirmation dialog.

**Files**:
- Component: `apps/web/app/posts/[slug]/_components/delete-post-button.tsx`
- Hook: `apps/web/lib/hooks/use-delete-post.ts`

**Features**:
- Only visible to post authors
- Confirmation dialog before deletion
- Optimistic UI update (post removed immediately)
- Automatic redirect to homepage after deletion

## 📁 Project Structure

```
blog-app/
├── apps/
│   └── web/                          # Next.js application
│       ├── app/                      # App Router pages
│       │   ├── (marketing)/          # Public marketing pages
│       │   │   ├── page.tsx          # Homepage (blog listing)
│       │   │   └── _components/      # Marketing components
│       │   ├── auth/                 # Authentication pages
│       │   │   ├── sign-in/          # Sign in page
│       │   │   ├── sign-up/          # Sign up page
│       │   │   └── callback/         # OAuth callback
│       │   ├── posts/                # Blog post routes
│       │   │   ├── [slug]/           # Post detail page
│       │   │   └── create/           # Create post page (protected)
│       │   └── home/                 # Protected app pages
│       │       └── settings/         # User settings
│       ├── lib/                      # Utility functions
│       │   ├── server/               # Server-side utilities
│       │   │   └── posts.ts          # Post fetching logic
│       │   ├── hooks/                # React hooks
│       │   │   ├── use-posts.ts      # Posts fetching hook
│       │   │   ├── use-create-post.ts # Create post hook
│       │   │   └── use-delete-post.ts # Delete post hook
│       │   └── utils/                # General utilities
│       │       └── slug.ts           # Slug generation
│       ├── supabase/                 # Supabase configuration
│       │   ├── migrations/           # Database migrations
│       │   │   └── 20250211120000_posts.sql
│       │   └── config.toml           # Supabase config
│       └── config/                   # App configuration
│           ├── auth.config.ts        # Auth configuration
│           └── paths.config.ts       # Route paths
├── packages/                         # Shared packages
│   ├── features/                     # Feature packages
│   │   ├── auth/                     # Authentication logic
│   │   └── accounts/                 # Account management
│   ├── ui/                           # UI components
│   └── supabase/                     # Supabase utilities
└── package.json                      # Root package.json
```

## 🗄️ Database Schema

### Posts Table

```sql
create table public.posts (
    id uuid primary key default extensions.uuid_generate_v4(),
    title text not null,
    slug text unique not null,
    excerpt text,
    body text not null,
    author_id uuid not null references auth.users (id) on delete cascade,
    published_at timestamp with time zone not null default timezone('utc'::text, now()),
    created_at timestamp with time zone not null default timezone('utc'::text, now()),
    updated_at timestamp with time zone not null default timezone('utc'::text, now())
);
```

### Row Level Security (RLS) Policies

- **Public Read**: Anyone can read posts
- **Authenticated Create**: Authenticated users can create posts (must be the author)
- **Authenticated Update**: Users can only update their own posts
- **Authenticated Delete**: Users can only delete their own posts

## 🔧 Development Commands

### Code Quality

```bash
# Format code
pnpm run format:fix

# Lint code
pnpm run lint

# Type check
pnpm run typecheck
```

### Supabase Commands

```bash
# Start Supabase locally
pnpm run supabase:web:start

# Stop Supabase
pnpm run supabase:web:stop

# Reset Supabase (apply migrations + seed)
pnpm run supabase:web:reset

# Generate TypeScript types
pnpm run supabase:web:typegen

# Create new migration
pnpm --filter web supabase migration new --name <migration-name>

# Link to remote Supabase project
pnpm --filter web supabase link --project-ref <project-ref>

# Push migrations to remote
pnpm --filter web supabase db push
```

### Development

```bash
# Start development server
pnpm run dev

# Build for production
pnpm run build

# Start production server
pnpm run start
```

## 🚀 Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Import project in Vercel
3. Set environment variables in Vercel dashboard
4. Deploy

### Environment Variables for Production

Make sure to set all environment variables in your hosting provider:

- `NEXT_PUBLIC_SITE_URL` - Your production URL
- `NEXT_PUBLIC_SUPABASE_URL` - Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Your Supabase anon key
- `SUPABASE_SERVICE_ROLE_KEY` - Your Supabase service role key
- `SUPABASE_GOOGLE_CLIENT_ID` - Google OAuth client ID (if using)
- `SUPABASE_GOOGLE_CLIENT_SECRET` - Google OAuth client secret (if using)

### Configure Supabase Callback URLs

In your Supabase project dashboard, add your production URL to:
- **Authentication** → **URL Configuration** → **Redirect URLs**: `https://your-domain.com/auth/callback`

## 🐛 Troubleshooting

### Supabase Not Starting

- **Issue**: Docker daemon not running
- **Solution**: Start Docker Desktop or your Docker daemon

### Authentication Not Working

- **Issue**: Redirect URI mismatch
- **Solution**: Ensure callback URLs are correctly configured in Supabase Dashboard and OAuth providers

### Types Not Generated

- **Issue**: Supabase not running or migrations not applied
- **Solution**: Run `pnpm run supabase:web:start` and then `pnpm run supabase:web:typegen`

### Posts Not Showing

- **Issue**: Migrations not applied
- **Solution**: Run `pnpm run supabase:web:reset` to apply migrations

## 📝 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Built with [Makerkit](https://makerkit.dev) - Next.js Supabase SaaS Starter Kit
- UI components from [Shadcn UI](https://shadcn.com/)
- Database and authentication powered by [Supabase](https://supabase.com/)
