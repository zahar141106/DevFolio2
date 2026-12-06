# DevFolio

**DevFolio** is a web application for creating personalized developer portfolios using GitHub profile and repository data.

Connect your GitHub account, synchronize your repositories, explore programming language statistics, and build a personal portfolio with customizable layouts and templates.

## Live Demo

- **Frontend:** https://devfolio2-production-f7d63b9b.up.railway.app
- **Backend API:** https://devfolio2-production.up.railway.app
- **API Health Check:** https://devfolio2-production.up.railway.app/health

## Features

- User registration and authentication
- Email verification
- GitHub OAuth authentication
- GitHub profile and repository synchronization
- Programming language statistics
- AI-assisted repository analysis using OpenRouter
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
- Tailwind CSS / Bootstrap

### Backend
- Node.js
- Express 5
- PostgreSQL
- JWT
- bcrypt
- Nodemailer
- GitHub API
- OpenRouter API
- Multer

### Infrastructure
- Neon PostgreSQL
- Railway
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
└── README.md
```

## Requirements

- Node.js 20.19+ or 22.12+
- npm
- PostgreSQL database
- Git

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/zahar141106/DevFolio2.git
cd DevFolio2
```

### 2. Set up the database

Create a PostgreSQL database using a local PostgreSQL installation or a hosted provider such as Neon.

Execute the SQL schema:

```text
backend/schema.sql
```

### 3. Configure the backend

```bash
cd backend
npm install
```

Create a `.env` file using the example configuration:

```bash
copy .env.example .env
```

Configure the required environment variables:

| Variable | Description |
|---|---|
| `PORT` | Backend server port |
| `APP_NAME` | Application name |
| `BACKEND_URL` | Backend URL |
| `FRONTEND_URL` | Frontend URL |
| `DB_HOST` | PostgreSQL host |
| `DB_PORT` | PostgreSQL port |
| `DB_USER` | Database username |
| `DB_PASSWORD` | Database password |
| `DB_NAME` | Database name |
| `JWT_SECRET` | JWT signing secret |
| `GITHUB_CLIENT_ID` | GitHub OAuth Client ID |
| `GITHUB_CLIENT_SECRET` | GitHub OAuth Client Secret |
| `EMAIL_SERVICE` | Email provider |
| `EMAIL_USER` | Email account |
| `EMAIL_PASS` | Email app password or SMTP password |
| `EMAIL_FROM` | Sender name and address |
| `EMAIL_HOST` | SMTP server host, if applicable |
| `EMAIL_PORT` | SMTP server port, if applicable |
| `EMAIL_SECURE` | SMTP TLS configuration |
| `OPENROUTER_API_KEY` | OpenRouter API key |
| `OPENROUTER_BASE_URL` | OpenRouter API endpoint |
| `GITHUB_MAX_REPOS` | Maximum repositories to process |
| `GITHUB_README_CHARS` | Maximum README characters to analyze |

For local development, use:

```env
BACKEND_URL=http://localhost:3000
FRONTEND_URL=http://localhost:5173
```

Refer to `backend/.env.example` for the complete configuration.

### 4. Configure GitHub OAuth

Create a GitHub OAuth App in [GitHub Developer Settings](https://github.com/settings/developers).

For local development, configure the callback URL:

```text
http://localhost:3000/api/auth/github/callback
```

Add the generated Client ID and Client Secret to `backend/.env`.

### 5. Configure email

Email verification requires valid SMTP credentials.

For Gmail, use a Google App Password instead of your regular account password.

Alternatively, configure another SMTP provider using the corresponding environment variables.

### 6. Configure OpenRouter

Create an API key at [OpenRouter](https://openrouter.ai/) and add it to `backend/.env`:

```env
OPENROUTER_API_KEY=your_openrouter_api_key
```

AI repository analysis requires a valid API key and access to a supported model.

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

### 8. Start the frontend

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

The generated production files will be located in:

```text
frontend/dist/
```

Preview the production build locally:

```bash
npm run preview
```

## Deployment

DevFolio is deployed using **Railway** and **Neon PostgreSQL**.

### Backend — Railway

Configure the backend service:

| Setting | Value |
|---|---|
| Root Directory | `backend` |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Health Check Path | `/health` |

Set the required backend environment variables in Railway.

Production URLs:

```env
BACKEND_URL=https://devfolio2-production.up.railway.app
FRONTEND_URL=https://devfolio2-production-f7d63b9b.up.railway.app
```

Configure the `DB_*` variables using your Neon PostgreSQL connection details.

### Frontend — Railway

Configure the frontend service:

| Setting | Value |
|---|---|
| Root Directory | `frontend` |
| Build Command | `npm run build` |
| Start Command | `npm run preview -- --host 0.0.0.0 --port $PORT` |

Set the frontend environment variable:

```env
VITE_API_URL=https://devfolio2-production.up.railway.app/api
```

### GitHub OAuth in production

Update the GitHub OAuth App callback URL:

```text
https://devfolio2-production.up.railway.app/api/auth/github/callback
```

Make sure the backend URLs and CORS configuration match the deployed frontend and backend domains.

## Security

- Never commit `.env` files or API credentials.
- Keep GitHub OAuth Client Secrets and JWT secrets private.
- Never expose the OpenRouter API key in frontend code.
- Use HTTPS in production.
- Configure CORS to allow only trusted origins.
- Use secure passwords for database and SMTP access.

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

No license has been specified yet.
