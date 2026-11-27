from flask import Flask, request
import os
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)

VERIFY_TOKEN = os.getenv("VERIFY_TOKEN", "my_whatsapp_verify_2026")


# Meta verifies your webhook using GET
@app.route("/webhook", methods=["GET"])
def verify_webhook():
    mode = request.args.get("hub.mode")
    token = request.args.get("hub.verify_token")
    challenge = request.args.get("hub.challenge")

    if mode == "subscribe" and token == VERIFY_TOKEN:
        return challenge, 200

    return "Verification failed", 403


# Meta sends notifications using POST
@app.route("/webhook", methods=["POST"])
def receive_webhook():
    data = request.get_json()
    print("WhatsApp notification received:")
    print(data)

    return "EVENT_RECEIVED", 200


# Vercel serverless entry point
handler = app