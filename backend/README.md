# Deployment Guide

## 1) Setup locally

```bash
cd backend
python -m venv .venv
# Windows
.venv\Scripts\activate
# Linux/macOS
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Set `.env` values:
- `DATABASE_URL` -> Neon PostgreSQL connection URL
- `SECRET_KEY` -> random secret
- `ADMIN_PASSWORD` -> strong password
- `ALLOWED_ORIGINS` -> your Netlify domain (comma-separated if multiple)

## 2) Initialize DB

```bash
flask --app app.py init-db
```

This creates tables and a default admin user.

## 3) Run locally

```bash
python app.py
```

- Public booking: `http://127.0.0.1:5000/`
- Admin login: `http://127.0.0.1:5000/admin/login`

## 4) Deploy on Render

1. Push this repo to GitHub.
2. In Render, create a new Web Service from the repo.
3. Set Root Directory = `backend`.
4. Build Command: `pip install -r requirements.txt`
5. Start Command: `flask --app app.py init-db && gunicorn app:app`
6. Set environment variables from `.env.example`.
7. Add Neon connection URL in `DATABASE_URL`.

You can also use `backend/render.yaml` as Blueprint deployment.

## 5) Netlify frontend integration

If frontend is hosted separately on Netlify, set this before loading `script.js` in `index.html`:

```html
<script>
  window.BOOKING_API_BASE = "https://your-render-service.onrender.com";
</script>
```

Also set backend `ALLOWED_ORIGINS=https://sai-manju-driving-school.netlify.app`.

## 6) Firebase notifications (optional)

- Put Firebase service account JSON (single-line JSON string) in `FIREBASE_SERVICE_ACCOUNT_JSON`.
- Set topic name in `FIREBASE_TOPIC`.
- On each new booking, backend sends a push to that topic.

## Admin Features Included
- Secure login with bcrypt password hash
- Session-based auth
- CSRF protection
- Booking list with pagination
- Date filters + phone search + status filter
- Status updates: New / Called / Confirmed
- Click-to-call links

## Security Notes
- Parameterized SQL queries are used (SQL injection-safe).
- No plaintext passwords stored.
- Secrets via environment variables.
- Error handling + logging included.

