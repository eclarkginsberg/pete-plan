# The Pete Plan — Rowing Tracker

A training tracker for the Beginner Pete Plan (Wimpy Edition) with Strava integration and cloud storage.

## Setup

### 1. Import to Lovable
- Import this repo from GitHub in Lovable
- Lovable will auto-detect it as a Vite + React project

### 2. Connect Supabase
- In Lovable, click the Supabase icon in the sidebar
- Click "Connect Supabase" — this auto-sets the environment variables
- Open the Supabase SQL editor and run the contents of `supabase/schema.sql`

### 3. Strava Integration
To enable real Strava data pulling:

1. Go to https://www.strava.com/settings/api and create an application
2. Set the Authorization Callback Domain to your Lovable app's domain
3. Store your Client ID and Client Secret in Supabase Edge Function secrets
4. Ask Lovable to implement the Strava OAuth flow:
   - **Auth**: Redirect user to Strava OAuth → exchange code for tokens via Edge Function → store tokens in settings table
   - **Pull activities**: When logging a session, fetch recent rowing activities from `https://www.strava.com/api/v3/athlete/activities` and let user pick one to import pace/time/date

### Database Schema

**session_logs** — One row per logged workout
| Column | Type | Description |
|--------|------|-------------|
| session_id | TEXT (PK) | e.g. "w1d1" |
| date | DATE | When the session was done |
| pace | TEXT | Avg pace /500m |
| time | TEXT | Total session time |
| spm | TEXT | Stroke rate |
| notes | TEXT | Free text |
| completed_at | TIMESTAMPTZ | When it was logged |

**settings** — Single row for app config
| Column | Type | Description |
|--------|------|-------------|
| id | TEXT (PK) | Always "default" |
| baseline_pace | TEXT | Fallback target pace |
| strava_connected | BOOLEAN | Connection status |
| strava_access_token | TEXT | OAuth token |
| strava_refresh_token | TEXT | Refresh token |

## Tech Stack
- React 18 + Vite
- Supabase (Postgres + Edge Functions)
- Strava API v3
