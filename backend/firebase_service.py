import json
import logging

try:
    import firebase_admin
    from firebase_admin import credentials, messaging
except Exception:  # pragma: no cover
    firebase_admin = None


logger = logging.getLogger(__name__)


def init_firebase(service_account_json: str):
    if not service_account_json or firebase_admin is None:
        return
    if firebase_admin._apps:
        return

    try:
        cert_dict = json.loads(service_account_json)
        cred = credentials.Certificate(cert_dict)
        firebase_admin.initialize_app(cred)
        logger.info("Firebase initialized")
    except Exception as exc:
        logger.exception("Firebase initialization failed: %s", exc)


def notify_new_booking(topic: str, booking: dict):
    if firebase_admin is None or not firebase_admin._apps:
        return

    try:
        message = messaging.Message(
            notification=messaging.Notification(
                title="New Booking Received",
                body=f"{booking['name']} ({booking['phone']}) - {booking['course_type']}",
            ),
            data={
                "booking_id": str(booking["id"]),
                "phone": booking["phone"],
                "status": booking["status"],
            },
            topic=topic,
        )
        messaging.send(message)
    except Exception as exc:
        logger.exception("Failed to send Firebase booking notification: %s", exc)
