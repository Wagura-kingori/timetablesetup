# timetablesetup

A modern Next.js 15 frontend for school timetable management, integrated with a Django REST Framework backend featuring JWT authentication and Celery-powered auto-generation.

## 🚀 Features

- **Next.js 15** — Latest App Router with TypeScript for type-safe development
- **React 19** — Latest React with enhanced server/client component support
- **Tailwind CSS** — Utility-first CSS framework for rapid UI development
- **Django REST Framework** — Consumes a DRF API for all timetable and school data
- **JWT Authentication** — Secure token-based auth with access/refresh token flow
- **Celery Timetable Engine** — Triggers and monitors async auto-generation tasks via the backend

## 🛠️ Installation

1. Install dependencies:
   ```bash
   npm install
   # or
   yarn install
   ```

2. Configure environment variables (copy and edit):
   ```bash
   cp .env.example .env.local
   ```

   Key variables:
   ```env
   NEXT_PUBLIC_API_BASE_URL=http://localhost:8000/api
   NEXT_PUBLIC_APP_PORT=4028
   ```

3. Start the development server:
   ```bash
   npm run dev
   # or
   yarn dev
   ```

4. Open [http://localhost:4028](http://localhost:4028) in your browser.

> **Note:** Ensure the Django backend server and Redis/Memurai are running before starting the frontend.

## 🔗 Backend Requirements

This frontend is part of the **Scholaris** school management system. It requires:

| Service | Default URL / Port | Purpose |
|---|---|---|
| Django API | `http://localhost:8000` | REST API (DRF) |
| Redis / Memurai | `localhost:6379` | Celery broker for timetable tasks |
| PostgreSQL | `localhost:5432` | Primary database |

## 🔐 Authentication

Authentication uses **JWT tokens** via the Django backend:

- On login, the app receives an `access` token and a `refresh` token.
- The access token is attached to all API requests via the `Authorization: Bearer <token>` header.
- Expired access tokens are automatically refreshed using the refresh token.
- Superadmin users have no school assigned by default — they must select a school explicitly in the UI after login.

## ⚙️ Timetable Auto-Generation

Timetable generation is handled asynchronously by **Celery + Redis** on the backend. The frontend:

1. Sends a POST request to trigger a generation task.
2. Polls the task status endpoint to track progress.
3. Displays the result once the Celery task completes.

> If the generated timetable reports **0 entries**, verify that subjects, teachers, and class assignments are correctly configured in the Django admin before triggering generation.

## 📁 Project Structure

```
timetablesetup/
├── public/                  # Static assets
├── src/
│   ├── app/                 # App Router pages and layouts
│   │   ├── layout.tsx       # Root layout component
│   │   ├── page.tsx         # Main page component
│   │   └── (dashboard)/     # Authenticated route group
│   ├── components/          # Reusable UI components
│   ├── lib/                 # API clients, auth helpers, utilities
│   │   ├── api.ts           # Axios/fetch wrapper with JWT headers
│   │   └── auth.ts          # Token storage and refresh logic
│   ├── hooks/               # Custom React hooks
│   └── styles/              # Global styles and Tailwind configuration
├── .env.example             # Environment variable template
├── next.config.mjs          # Next.js configuration
├── package.json             # Project dependencies and scripts
├── postcss.config.js        # PostCSS configuration
└── tailwind.config.js       # Tailwind CSS configuration
```

## 🧩 Page Editing

Start editing pages under `src/app/`. The app auto-updates as you save files.

## 🎨 Styling

This project uses **Tailwind CSS** with:
- Utility-first approach for rapid development
- Custom theme configuration
- Responsive design utilities
- PostCSS and Autoprefixer integration

## 📦 Available Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start development server on port 4028 |
| `npm run build` | Build the application for production |
| `npm run start` | Start the development server |
| `npm run serve` | Start the production server |
| `npm run lint` | Run ESLint to check code quality |
| `npm run lint:fix` | Auto-fix ESLint issues |
| `npm run format` | Format code with Prettier |

## 📱 Deployment

Build the application for production:

```bash
npm run build
npm run serve
```

Ensure all environment variables (API base URL, ports) are set correctly for your production environment before building.

## 📚 Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Django REST Framework Docs](https://www.django-rest-framework.org/)
- [Simple JWT Documentation](https://django-rest-framework-simplejwt.readthedocs.io/)
- [Celery Documentation](https://docs.celeryq.dev/)

## 🙏 Acknowledgments

- Powered by Next.js 15 and React 19
- Styled with Tailwind CSS
- Backend API by Django REST Framework
- Async task processing by Celery + Redis
- This is a frontend interface of timetable app of KingdomNexus project
