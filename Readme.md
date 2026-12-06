# DevFolio

**DevFolio** is a web application for creating personalized developer portfolios using GitHub profile and repository data.

The project includes a Vue.js frontend and a Node.js backend with PostgreSQL storage.

## Features

- User registration, authentication and email verification
- GitHub OAuth integration
- GitHub profile and repository data synchronization
- Programming language statistics
- AI-powered repository analysis using OpenRouter
- Portfolio creation and customization
- Multiple portfolio templates
- Custom portfolio layouts with drag-and-drop editing
- Public portfolio pages with unique URLs
- Avatar uploads
- Portfolio export to PDF

## Tech Stack

### Frontend
- Vue 3
- Vite 8
- Vue Router
- Pinia
- Axios
- Three.js
- Tailwind CSS / Bootstrap (where used)

### Backend
- Node.js
- Express 5
- PostgreSQL
- JWT authentication
- bcrypt
- Nodemailer
- GitHub API
- OpenRouter API
- Multer

### Infrastructure
- Neon PostgreSQL
- Railway (deployment)

## Project Structure

```text
DevFolio/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── services/
│   ├── uploads/
│   ├── utils/
│   ├── schema.sql
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── router/
│   │   ├── services/
│   │   ├── stores/
│   │   ├── utils/
│   │   └── views/
│   ├── package.json
│   └── .env.example
│
├── .gitignore
└── Readme.md
```

## Requirements

- Node.js 20.19+ or 22.12+
- npm
- PostgreSQL database (local PostgreSQL or Neon)
- Git

## Getting Started

### 1. Clone the repository

```bash
git clone YOUR_REPOSITORY_URL
cd DevFolio
```

### 2. Configure the database

Create a PostgreSQL database.

For a new database, execute the SQL schema from:

```text
backend/schema.sql
```

You can use a local PostgreSQL installation or a hosted PostgreSQL provider such as Neon.

### 3. Configure the backend

```bash
cd backend
npm install
```

Create your environment file:

```bash
copy .env.example .env
```

Configure the variables in `backend/.env`:

| Variable | Description |
|---|---|
| PORT | Backend server port |
| APP_NAME | Application name |
| BACKEND_URL | Public backend URL |
| FRONTEND_URL | Frontend URL |
| DB_HOST | PostgreSQL host |
| DB_PORT | PostgreSQL port |
| DB_USER | Database username |
| DB_PASSWORD | Database password |
| DB_NAME | Database name |
| JWT_SECRET | Secret used to sign JWT tokens |
| GITHUB_CLIENT_ID | GitHub OAuth application ID |
| GITHUB_CLIENT_SECRET | GitHub OAuth application secret |
| EMAIL_SERVICE | Email provider, for example gmail |
| EMAIL_USER | Email account |
| EMAIL_PASS | Email app password or SMTP password |
| EMAIL_FROM | Sender name and address |
| OPENROUTER_API_KEY | OpenRouter API key |
| OPENROUTER_BASE_URL | OpenRouter API endpoint |
| GITHUB_MAX_REPOS | Maximum number of repositories to process |
| GITHUB_README_CHARS | Maximum README characters to analyze |

For local development, the default URLs are:

```env
BACKEND_URL=http://localhost:3000
FRONTEND_URL=http://localhost:5173
```

### 4. Configure GitHub OAuth

Create a GitHub OAuth App in GitHub Developer Settings.

For local development, set the Authorization callback URL to:

```text
http://localhost:3000/api/auth/github/callback
```

Add the generated Client ID and Client Secret to `backend/.env`.

### 5. Configure email

Email verification requires valid email credentials.

For Gmail, use an App Password rather than your regular Google account password.

Alternatively, configure a custom SMTP server using:

```env
EMAIL_HOST=smtp.example.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your_email
EMAIL_PASS=your_password
```

### 6. Configure OpenRouter

Create an API key in OpenRouter and add it to:

```env
OPENROUTER_API_KEY=your_openrouter_api_key
```

AI analysis features require a valid API key.

### 7. Start the backend

From the `backend` directory:

```bash
npm start
```

The API will be available at:

```text
http://localhost:3000
```

Health check:

```text
http://localhost:3000/health
```

For development with automatic restarts:

```bash
npm run dev
```

### 8. Configure and start the frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:3000/api
```

Start the development server:

```bash
npm run dev
```

The frontend will be available at:

```text
http://localhost:5173
```

## Production Build

Build the frontend:

```bash
cd frontend
npm run build
```

The production files will be generated in:

```text
frontend/dist/
```

To preview the production build locally:

```bash
npm run preview
```

## Deployment

The application can be deployed using Render and Neon.

### Backend — Render Web Service

- Root Directory: `backend`
- Build Command: `npm install`
- Start Command: `npm start`

Configure the backend environment variables in Render.

Set:

```env
BACKEND_URL=https://YOUR-BACKEND.onrender.com
FRONTEND_URL=https://YOUR-FRONTEND.onrender.com
```

Use the connection details from your Neon PostgreSQL project for the `DB_*` variables.

### Frontend — Render Static Site

- Root Directory: `frontend`
- Build Command: `npm install && npm run build`
- Publish Directory: `dist`

Set the environment variable:

```env
VITE_API_URL=https://YOUR-BACKEND.onrender.com/api
```

Replace the example URLs with the actual service URLs.

### GitHub OAuth in production

Update the GitHub OAuth App Authorization callback URL to:

```text
https://YOUR-BACKEND.onrender.com/api/auth/github/callback
```

Make sure the backend `FRONTEND_URL` and `BACKEND_URL` match the deployed services.

**Note:** Render's ephemeral filesystem does not guarantee persistence of uploaded files. A persistent storage solution is needed to retain user-uploaded avatars across deployments and restarts.

## Important Security Notes

- Never commit `.env` files or API credentials.
- Keep GitHub OAuth Client Secrets and JWT secrets private.
- Do not expose the OpenRouter API key in frontend code.
- Use HTTPS in production.
- Configure production CORS origins correctly.

## Useful Commands

### Backend

```bash
cd backend
npm install
npm start
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
npm run build
npm run preview
```

## License

Add a license before distributing or reusing this project.
