import re
import uuid
from datetime import datetime

from flask import Blueprint, current_app, flash, jsonify, redirect, render_template, request, url_for
from psycopg2.extras import RealDictCursor

from db import get_db_conn
from firebase_service import notify_new_booking
from security import validate_csrf

public_bp = Blueprint("public", __name__)

ALLOWED_COURSES = {"Four Wheeler", "Two Wheeler", "Refresher"}
ALLOWED_STATUSES = {"New", "Called", "Confirmed"}
PHONE_RE = re.compile(r"^[6-9]\d{9}$")
NAME_RE = re.compile(r"^[A-Za-z .'-]{2,100}$")


def _validate_booking_payload(payload: dict):
    errors = {}

    name = (payload.get("name") or "").strip()
    phone = (payload.get("phone") or "").strip()
    course_type = (payload.get("course_type") or payload.get("course") or "").strip()
    preferred_time = (payload.get("preferred_time") or payload.get("timing") or "").strip()

    if not NAME_RE.match(name):
        errors["name"] = "Enter a valid name (2-100 letters)."

    if not PHONE_RE.match(phone):
        errors["phone"] = "Enter a valid 10-digit Indian mobile number."

    if course_type not in ALLOWED_COURSES:
        errors["course_type"] = "Select a valid course type."

    if not preferred_time:
        errors["preferred_time"] = "Preferred time is required."
    elif len(preferred_time) > 80:
        errors["preferred_time"] = "Preferred time is too long."

    return errors, {
        "name": name,
        "phone": phone,
        "course_type": course_type,
        "preferred_time": preferred_time,
    }


def _insert_booking(clean: dict):
    booking_id = str(uuid.uuid4())
    with get_db_conn() as conn:
        with conn.cursor(cursor_factory=RealDictCursor) as cur:
            cur.execute(
                """
                INSERT INTO bookings (id, name, phone, course_type, preferred_time, status)
                VALUES (%s, %s, %s, %s, %s, %s)
                RETURNING id, name, phone, course_type, preferred_time, status, created_at
                """,
                (
                    booking_id,
                    clean["name"],
                    clean["phone"],
                    clean["course_type"],
                    clean["preferred_time"],
                    "New",
                ),
            )
            booking = cur.fetchone()
    return booking


@public_bp.get("/")
def home():
    return render_template("public/booking.html")


@public_bp.post("/book")
def book():
    token = request.form.get("csrf_token")
    if not validate_csrf(token):
        flash("Invalid session. Please try again.", "error")
        return redirect(url_for("public.home"))

    errors, clean = _validate_booking_payload(request.form)
    if errors:
        for msg in errors.values():
            flash(msg, "error")
        return redirect(url_for("public.home"))

    booking = _insert_booking(clean)
    notify_new_booking(current_app.config["FIREBASE_TOPIC"], booking)
    return redirect(url_for("public.receipt", booking_id=booking["id"]))


@public_bp.post("/api/bookings")
def api_create_booking():
    origin = request.headers.get("Origin", "")
    allowed_origins = current_app.config.get("ALLOWED_ORIGINS", [])
    if origin and allowed_origins and origin not in allowed_origins:
        return jsonify({"error": "Origin not allowed"}), 403

    data = request.get_json(silent=True)
    if not data:
        data = request.form.to_dict() if request.form else {}

    errors, clean = _validate_booking_payload(data)
    if errors:
        return jsonify({"errors": errors}), 400

    booking = _insert_booking(clean)
    notify_new_booking(current_app.config["FIREBASE_TOPIC"], booking)

    return jsonify(
        {
            "booking_id": str(booking["id"]),
            "status": booking["status"],
            "created_at": booking["created_at"].isoformat() if isinstance(booking["created_at"], datetime) else str(booking["created_at"]),
            "receipt_url": url_for("public.receipt", booking_id=booking["id"], _external=True),
        }
    ), 201


@public_bp.get("/receipt/<uuid:booking_id>")
def receipt(booking_id):
    with get_db_conn() as conn:
        with conn.cursor(cursor_factory=RealDictCursor) as cur:
            cur.execute(
                """
                SELECT id, name, phone, course_type, preferred_time, status, created_at
                FROM bookings
                WHERE id = %s
                """,
                (str(booking_id),),
            )
            booking = cur.fetchone()

    if not booking:
        flash("Booking not found.", "error")
        return redirect(url_for("public.home"))

    return render_template("public/receipt.html", booking=booking)


@public_bp.get("/health")
def health():
    return jsonify({"ok": True})
