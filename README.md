# Hiremax (Express + JWT + MongoDB)

Features:
- User signup/login/logout with JWT stored in cookie
- MongoDB with Mongoose models (`User`, `Post`)
- Multer image upload route
- Feed pagination (4 posts per page)
- Ownership logic: only post owner can update/delete
- Hiremax-like feed UI with stories bar and mobile layout
- Like/unlike posts
- Add comments on posts
- Profile page (`/feed/u/:username`)
- EJS templates + CSS styling
- Jest + Supertest flow tests

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure env:
   - `.env` already contains your MongoDB URI.
   - Update `JWT_SECRET` to a strong random value.
3. Run in dev mode:
   ```bash
   npm run dev
   ```
4. Open:
   - `http://localhost:3000`

## Scripts

- `npm run dev` -> run with nodemon
- `npm start` -> run server
- `npm test` -> run tests

## Routes

- `GET /signup`, `POST /signup`
- `GET /login`, `POST /login`
- `POST /logout`
- `GET /feed?page=1`
- `GET /posts/new`
- `POST /posts` (multipart form key: `image`)
- `GET /posts/:id/edit`
- `PUT /posts/:id`
- `DELETE /posts/:id`
