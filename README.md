# SecurePass Vault

A minimal, privacy-first password vault built with Next.js (App Router), Tailwind, MongoDB (Mongoose), and JWT auth. All sensitive fields are encrypted on the client with AES (crypto-js) before sending to the server.

## Features

- Password generator with length and character controls
- Client-side AES encryption (server never sees plaintext)
- Vault CRUD (add, edit, delete), copy password with auto-clear
- Search entries by title/username
- Responsive design, light/dark theme

## Tech

- Next.js App Router + TypeScript
- Tailwind 
- MongoDB 
- JWT auth (jsonwebtoken, bcryptjs)

## Environment Variables

Set these in Project Settings → Environment Variables. Do NOT expose them to the client.

- `MONGO_URI` — your MongoDB connection string
- `JWT_SECRET` — a long random secret for signing JWTs

## Local Development (optional)

If you export and run locally:

1. Install Node 18+ and npm.
2. Add `MONGO_URI` and `JWT_SECRET` to your environment.
3. npm install
4. npm run dev
5. Visit http://localhost:3000

## Using the App

1. Register or log in.
2. On the Vault page, set your encryption key in the banner. This key never leaves your device, and is required to encrypt/decrypt entries.
3. Add entries. Title/username are stored as labels; password and notes are AES-encrypted with your key.
4. Use the Password Generator to create strong passwords. Copy to clipboard auto-clears after 15s.
5. Use search to filter entries by title/username.
