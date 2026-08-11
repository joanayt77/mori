# Mori

Mori is a transparent AI-companion memory demo built with Next.js. Its Atlas keeps claims,
evidence, uncertainty, and corrections visible to the user. The Ask page can use DeepSeek to
compose grounded answers from the visible Atlas, with the original local answer builder as a
fallback.

## Local setup

Requirements: Node.js 20+ and a DeepSeek API key.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open <http://localhost:3000>. Add your key to `.env.local` before testing the Ask page:

```dotenv
DEEPSEEK_API_KEY=your_key_here
```

The key stays in the server-side Route Handler and is never exposed to the browser. `.env.local`
is ignored by Git.

## DeepSeek configuration

The defaults are:

```dotenv
DEEPSEEK_MODEL=deepseek-v4-flash
DEEPSEEK_BASE_URL=https://api.deepseek.com
```

Use `deepseek-v4-pro` when higher answer quality matters more than latency and cost. If the API
key is missing or DeepSeek fails, `/ask` displays the existing deterministic archive answer and a
small fallback status message.

## Vercel deployment

Add `DEEPSEEK_API_KEY` in **Project Settings → Environment Variables**, then redeploy. Optionally
add `DEEPSEEK_MODEL` and `DEEPSEEK_BASE_URL` to override the defaults. Do not create a
`NEXT_PUBLIC_DEEPSEEK_API_KEY`; variables with `NEXT_PUBLIC_` are included in browser code.

## Checks

```bash
npm run lint
npm run build
```
