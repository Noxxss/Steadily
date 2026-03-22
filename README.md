# 🌿 Steadily — Build habits that actually stick

A forgiving habit tracker with AI coaching and accountability.

## Deploy to Vercel (easiest — 5 minutes)

### Step 1: Install Node.js
Go to https://nodejs.org and download the LTS version. Install it like any Mac app.

### Step 2: Open Terminal
Press **Cmd + Space**, type **Terminal**, press Enter.

### Step 3: Navigate to this folder
Type `cd ` (with a space), then drag this folder onto the Terminal window. Press Enter.

### Step 4: Test locally
```
npm install
npm run dev
```
Open http://localhost:5173 in your browser. You should see Steadily!

### Step 5: Create accounts (free)
1. Go to https://github.com and sign up
2. Go to https://vercel.com and sign up (connect with GitHub)

### Step 6: Push to GitHub
```
git init
git add .
git commit -m "Steadily v1"
```
On GitHub, click **+** → **New repository** → name it **steadily** → Create.
Then copy the two lines GitHub shows you and paste them in Terminal:
```
git remote add origin https://github.com/YOURUSERNAME/steadily.git
git push -u origin main
```

### Step 7: Deploy
Go to https://vercel.com/new — select your **steadily** repo — click **Deploy**.

Done! Your app is live at **steadily.vercel.app** (or similar).

## Making changes
Edit files, then:
```
git add .
git commit -m "describe your change"
git push
```
Vercel auto-deploys in ~30 seconds.

## Tech stack
- React 18 + Vite
- No backend needed (localStorage for data)
- Ready to upgrade to Supabase/Firebase when you want real accounts
