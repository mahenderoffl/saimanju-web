import math
from datetime import datetime, timedelta

from flask import Blueprint, flash, jsonify, redirect, render_template, request, session, url_for
from psycopg2.extras import RealDictCursor

from db import get_db_conn
from security import login_required, validate_csrf, verify_password

admin_bp = Blueprint("admin", __name__, url_prefix="/admin")
VALID_STATUSES = {"New", "Called", "Confirmed"}


@admin_bp.get("/login")
def login_page():
    if session.get("admin_user"):
        return redirect(url_for("admin.dashboard"))
    return render_template("admin/login.html")


@admin_bp.post("/login")
def login_submit():
    token = request.form.get("csrf_token")
    if not validate_csrf(token):
        flash("Invalid session token.", "error")
        return redirect(url_for("admin.login_page"))

    username = (request.form.get("username") or "").strip()
    password = request.form.get("password") or ""

    with get_db_conn() as conn:
        with conn.cursor(cursor_factory=RealDictCursor) as cur:
            cur.execute("SELECT id, username, password_hash FROM admin_users WHERE username = %s", (username,))
            user = cur.fetchone()

    if not user or not verify_password(password, user["password_hash"]):
        flash("Invalid username or password.", "error")
        return redirect(url_for("admin.login_page"))

    session["admin_user"] = {"id": user["id"], "username": user["username"]}
    flash("Logged in successfully.", "success")
    return redirect(url_for("admin.dashboard"))


@admin_bp.get("/logout")
def logout():
    session.clear()
    flash("Logged out.", "success")
    return redirect(url_for("admin.login_page"))


@admin_bp.get("/dashboard")
@login_required
def dashboard():
    page = max(1, int(request.args.get("page", 1)))
    per_page = 15
    offset = (page - 1) * per_page

    phone = (request.args.get("phone") or "").strip()
    status = (request.args.get("status") or "").strip()
    date_from = (request.args.get("date_from") or "").strip()
    date_to = (request.args.get("date_to") or "").strip()

    where = []
    params = []

    if phone:
        where.append("phone ILIKE %s")
        params.append(f"%{phone}%")

    if status in VALID_STATUSES:
        where.append("status = %s")
        params.append(status)

    if date_from:
        where.append("created_at >= %s")
        params.append(date_from)

    if date_to:
        try:
            day = datetime.strptime(date_to, "%Y-%m-%d") + timedelta(days=1)
            where.append("created_at < %s")
            params.append(day.strftime("%Y-%m-%d"))
        except ValueError:
            flash("Invalid end date format.", "error")

    where_sql = f"WHERE {' AND '.join(where)}" if where else ""

    with get_db_conn() as conn:
        with conn.cursor(cursor_factory=RealDictCursor) as cur:
            cur.execute(f"SELECT COUNT(*) AS total FROM bookings {where_sql}", tuple(params))
            total = int(cur.fetchone()["total"])

            cur.execute(
                f"""
                SELECT id, name, phone, course_type, preferred_time, status, created_at
                FROM bookings
                {where_sql}
                ORDER BY created_at DESC
                LIMIT %s OFFSET %s
                """,
                tuple(params + [per_page, offset]),
            )
            bookings = cur.fetchall()

    total_pages = max(1, math.ceil(total / per_page))

    return render_template(
        "admin/dashboard.html",
        bookings=bookings,
        page=page,
        total_pages=total_pages,
        total=total,
        filters={
            "phone": phone,
            "status": status,
            "date_from": date_from,
            "date_to": date_to,
        },
        statuses=sorted(VALID_STATUSES),
    )


@admin_bp.post("/bookings/<uuid:booking_id>/status")
@login_required
def update_status(booking_id):
    token = request.form.get("csrf_token") or request.headers.get("X-CSRF-Token")
    if not validate_csrf(token):
        if request.headers.get("X-Requested-With") == "XMLHttpRequest":
            return jsonify({"error": "Invalid CSRF token"}), 400
        flash("Invalid CSRF token.", "error")
        return redirect(url_for("admin.dashboard"))

    status = (request.form.get("status") or "").strip()
    if status not in VALID_STATUSES:
        if request.headers.get("X-Requested-With") == "XMLHttpRequest":
            return jsonify({"error": "Invalid status"}), 400
        flash("Invalid status.", "error")
        return redirect(url_for("admin.dashboard"))

    with get_db_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("UPDATE bookings SET status = %s WHERE id = %s", (status, str(booking_id)))
            updated = cur.rowcount

    if not updated:
        if request.headers.get("X-Requested-With") == "XMLHttpRequest":
            return jsonify({"error": "Booking not found"}), 404
        flash("Booking not found.", "error")
        return redirect(url_for("admin.dashboard"))

    if request.headers.get("X-Requested-With") == "XMLHttpRequest":
        return jsonify({"ok": True, "status": status})

    flash("Status updated.", "success")
    return redirect(url_for("admin.dashboard", **request.args.to_dict()))
