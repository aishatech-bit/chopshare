# PostHub – React API Management App

A responsive CRUD application built with React, Vite and JSONPlaceholder. It demonstrates all four HTTP methods:

- **GET** – fetches the first five posts when the app loads (`useEffect`).
- **POST** – submits a new post.
- **PUT** – updates an existing post.
- **DELETE** – deletes a post.

It also uses `useState` for UI state, loading and error handling, and client-side search.

## Run locally

1. Install Node.js (LTS) if it is not already installed.
2. Open this folder in VS Code.
3. Open the terminal and run:

```bash
npm install
npm run dev
```

4. Open the local URL printed by Vite (usually http://localhost:5173).

## Deploy to Vercel

1. Push this project folder to a GitHub repository.
2. Sign in at https://vercel.com/ and choose **Add New → Project**.
3. Import the GitHub repository.
4. Vercel should detect Vite automatically. Use build command `npm run build` and output directory `dist`.
5. Click **Deploy** and copy your live URL.

## Important API note

JSONPlaceholder is a free fake REST API for testing. POST, PUT and DELETE return simulated successful responses but do not permanently change the remote database. This app updates its local screen state after each successful response, so changes are visible during the current session but reset when the page is refreshed.

API documentation: https://jsonplaceholder.typicode.com/guide/
