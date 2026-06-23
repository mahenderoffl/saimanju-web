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


@public_bp.post("/api/track-call")
def track_call():
    """Track call button clicks"""
    try:
        data = request.get_json(silent=True) or {}
        interaction_type = data.get("type", "call")  # "call", "whatsapp", or "both"
        page_url = data.get("page_url", "")
        source = data.get("source", "")
        
        if interaction_type not in ("call", "whatsapp", "both"):
            interaction_type = "call"
        
        ip_address = request.headers.get("X-Forwarded-For", request.remote_addr)
        user_agent = request.headers.get("User-Agent", "")[:500]
        
        with get_db_conn() as conn:
            with conn.cursor() as cur:
                cur.execute(
                    """
                    INSERT INTO call_analytics (interaction_type, page_url, source, ip_address, user_agent)
                    VALUES (%s, %s, %s, %s, %s)
                    """,
                    (interaction_type, page_url[:500], source[:100], ip_address[:45], user_agent)
                )
        
        return jsonify({"success": True}), 201
    except Exception as e:
        current_app.logger.error(f"Error tracking call: {e}")
        return jsonify({"error": "Tracking failed"}), 500


@public_bp.get("/api/call-stats")
def get_call_stats():
    """Get call statistics (public API)"""
    try:
        from datetime import datetime as dt, timedelta
        
        # Get current month and last month dates
        today = dt.now()
        current_month_start = today.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        last_month_end = current_month_start - timedelta(days=1)
        last_month_start = last_month_end.replace(day=1)
        
        with get_db_conn() as conn:
            with conn.cursor(cursor_factory=RealDictCursor) as cur:
                # Current month stats
                cur.execute(
                    """
                    SELECT 
                        COUNT(*) as total,
                        SUM(CASE WHEN interaction_type = 'call' THEN 1 ELSE 0 END) as calls,
                        SUM(CASE WHEN interaction_type = 'whatsapp' THEN 1 ELSE 0 END) as whatsapp,
                        SUM(CASE WHEN interaction_type = 'both' THEN 1 ELSE 0 END) as both
                    FROM call_analytics
                    WHERE created_at >= %s
                    """,
                    (current_month_start,)
                )
                current_month = cur.fetchone()
                
                # Last month stats
                cur.execute(
                    """
                    SELECT 
                        COUNT(*) as total,
                        SUM(CASE WHEN interaction_type = 'call' THEN 1 ELSE 0 END) as calls,
                        SUM(CASE WHEN interaction_type = 'whatsapp' THEN 1 ELSE 0 END) as whatsapp,
                        SUM(CASE WHEN interaction_type = 'both' THEN 1 ELSE 0 END) as both
                    FROM call_analytics
                    WHERE created_at >= %s AND created_at < %s
                    """,
                    (last_month_start, current_month_start)
                )
                last_month = cur.fetchone()
        
        # Calculate totals
        current_total = (current_month.get('calls') or 0) + (current_month.get('whatsapp') or 0) + (current_month.get('both') or 0)
        last_total = (last_month.get('calls') or 0) + (last_month.get('whatsapp') or 0) + (last_month.get('both') or 0)
        
        return jsonify({
            "this_month": current_total,
            "last_month": last_total,
            "calls_this_month": (current_month.get('calls') or 0) + (current_month.get('both') or 0),
            "whatsapp_this_month": (current_month.get('whatsapp') or 0) + (current_month.get('both') or 0),
            "calls_last_month": (last_month.get('calls') or 0) + (last_month.get('both') or 0),
            "whatsapp_last_month": (last_month.get('whatsapp') or 0) + (last_month.get('both') or 0),
        })
    except Exception as e:
        current_app.logger.error(f"Error getting call stats: {e}")
        return jsonify({
            "this_month": 0,
            "last_month": 0,
            "calls_this_month": 0,
            "whatsapp_this_month": 0,
            "calls_last_month": 0,
            "whatsapp_last_month": 0,
        })
