from flask import Flask, request, jsonify
import os
from dotenv import load_dotenv
import logging

load_dotenv()

app = Flask(__name__)

VERIFY_TOKEN = os.getenv("VERIFY_TOKEN", "my_whatsapp_verify_2026")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(levelname)s - %(message)s",
    handlers=[
        logging.FileHandler("logs/messages.log"),
        logging.StreamHandler(),
    ],
)
logger = logging.getLogger(__name__)


# Meta verifies your webhook using GET
@app.route("/webhook", methods=["GET"])
def verify_webhook():
    mode = request.args.get("hub.mode")
    token = request.args.get("hub.verify_token")
    challenge = request.args.get("hub.challenge")

    if mode == "subscribe" and token == VERIFY_TOKEN:
        logger.info("Webhook verified successfully")
        return challenge, 200

    logger.warning("Webhook verification failed")
    return "Verification failed", 403


# Meta sends notifications using POST
@app.route("/webhook", methods=["POST"])
def receive_webhook():
    data = request.get_json()
    logger.info("WhatsApp notification received:")
    logger.info(data)

    # Process incoming messages and status updates here
    # Example: extract message details from data["entry"][0]["changes"][0]["value"]

    return "EVENT_RECEIVED", 200


if __name__ == "__main__":
    port = int(os.getenv("FLASK_PORT", 5000))
    debug = os.getenv("FLASK_DEBUG", "True").lower() == "true"
    app.run(port=port, debug=debug)