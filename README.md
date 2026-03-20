# Avenue Z Service Page Generator

Internal tool for Avenue Z's marketing team to generate on-brand service/landing pages. Fill out the form, get back WordPress-ready HTML that matches the Avenue Z design system.

**Built for:** Tamar Terell, Brand & Marketing Lead

## What It Does

- Form-based UI to input service page content (hero, value props, process steps, icon grid, CTAs)
- Calls Groq API (Llama 3.3 70B) to generate complete HTML with inline styles
- Live preview + raw HTML view with one-click copy
- Output matches the Avenue Z hospitality LP structure and brand guidelines

## Local Setup

```bash
# Install dependencies
npm install

# Add your Groq API key
# Edit .env.local and replace "your_key_here" with your actual key
# Get a key at https://console.groq.com/keys

# Run dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy to Vercel

1. Push this repo to GitHub
2. Import the repo in [Vercel](https://vercel.com/new)
3. Add environment variable: `GROQ_API_KEY` = your Groq API key
4. Deploy

## Stack

- Next.js 14 (App Router)
- Tailwind CSS
- Groq API (Llama 3.3 70B Versatile)
- TypeScript
