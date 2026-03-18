# Gemini Chatbot (Local Proxy)

This project is a simple browser-based chatbot UI that uses the Google Generative Language API.

## Why `Failed to fetch` happens

The Google Generative Language API **does not support direct calls from browser-only apps** due to **CORS restrictions** and the need to keep API keys secret.

To fix this, this project includes a small local server that proxies requests to the Google API.

## Setup

1. **Install dependencies**

```bash
npm install
```

2. **Create a `.env` file** (copy from `.env.example`)

```bash
cp .env.example .env
```

Then edit `.env` and set your key:

```env
GOOGLE_API_KEY=AIzaSyD9HYBoJHSr_dBUsT7MYOoQg2bp_HCOWZ8
```

3. **Run the server**

```bash
npm start
```

4. Open your browser at:

```
http://localhost:5500
```

## Notes

- The server serves the app and handles `/api/generate` requests.
- Your real API key stays on the server and is never exposed to client-side JavaScript.
