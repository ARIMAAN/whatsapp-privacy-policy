import os
import requests
import logging
from dotenv import load_dotenv

load_dotenv()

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

ACCESS_TOKEN = os.getenv("ACCESS_TOKEN")
PHONE_NUMBER_ID = os.getenv("PHONE_NUMBER_ID")
API_VERSION = os.getenv("API_VERSION", "v22.0")

BASE_URL = f"https://graph.facebook.com/{API_VERSION}"


def send_text_message(receiver, message):
    """Send a plain text WhatsApp message."""
    url = f"{BASE_URL}/{PHONE_NUMBER_ID}/messages"
    headers = {
        "Authorization": f"Bearer {ACCESS_TOKEN}",
        "Content-Type": "application/json",
    }
    payload = {
        "messaging_product": "whatsapp",
        "to": receiver,
        "type": "text",
        "text": {"body": message},
    }

    try:
        response = requests.post(url, headers=headers, json=payload, timeout=30)
        response.raise_for_status()
        result = response.json()
        logger.info(f"Text message sent to {receiver}: {result}")
        return result
    except requests.exceptions.RequestException as e:
        logger.error(f"Failed to send text message to {receiver}: {e}")
        if hasattr(e, "response") and e.response is not None:
            logger.error(f"Response: {e.response.text}")
        return None


def send_template_message(receiver, template_name="hello_world", language_code="en_US"):
    """Send a template WhatsApp message (e.g., hello_world for testing)."""
    url = f"{BASE_URL}/{PHONE_NUMBER_ID}/messages"
    headers = {
        "Authorization": f"Bearer {ACCESS_TOKEN}",
        "Content-Type": "application/json",
    }
    payload = {
        "messaging_product": "whatsapp",
        "to": receiver,
        "type": "template",
        "template": {
            "name": template_name,
            "language": {"code": language_code},
        },
    }

    try:
        response = requests.post(url, headers=headers, json=payload, timeout=30)
        response.raise_for_status()
        result = response.json()
        logger.info(f"Template message sent to {receiver}: {result}")
        return result
    except requests.exceptions.RequestException as e:
        logger.error(f"Failed to send template message to {receiver}: {e}")
        if hasattr(e, "response") and e.response is not None:
            logger.error(f"Response: {e.response.text}")
        return None


def send_pdf_message(receiver, document_url, filename="feedback.pdf", caption=None):
    """Send a PDF document via WhatsApp using a publicly accessible URL."""
    url = f"{BASE_URL}/{PHONE_NUMBER_ID}/messages"
    headers = {
        "Authorization": f"Bearer {ACCESS_TOKEN}",
        "Content-Type": "application/json",
    }
    payload = {
        "messaging_product": "whatsapp",
        "to": receiver,
        "type": "document",
        "document": {
            "link": document_url,
            "filename": filename,
        },
    }

    if caption:
        payload["document"]["caption"] = caption

    try:
        response = requests.post(url, headers=headers, json=payload, timeout=30)
        response.raise_for_status()
        result = response.json()
        logger.info(f"PDF sent to {receiver}: {result}")
        return result
    except requests.exceptions.RequestException as e:
        logger.error(f"Failed to send PDF to {receiver}: {e}")
        if hasattr(e, "response") and e.response is not None:
            logger.error(f"Response: {e.response.text}")
        return None


def send_multiple_messages(recipients, message):
    """Send the same text message to multiple recipients."""
    results = {}
    for recipient in recipients:
        results[recipient] = send_text_message(recipient, message)
    return results


if __name__ == "__main__":
    # Example usage — replace with your actual test recipient number
    RECEIVER = "YOUR_TEST_PHONE_NUMBER"  # e.g., "+1234567890"

    # 1. Send a template message (hello_world) — good for first test
    # result = send_template_message(RECEIVER)

    # 2. Send a plain text message
    # result = send_text_message(RECEIVER, "Hello from WhatsApp Cloud API!")

    # 3. Send a PDF (requires a public URL to the PDF file)
    # result = send_pdf_message(
    #     RECEIVER,
    #     document_url="https://your-domain.com/documents/feedback.pdf",
    #     filename="feedback.pdf",
    #     caption="Here is your feedback document",
    # )

    print("Configure your .env file and uncomment the calls above to test.")