# WhatsApp PDF Automation

## Project goal

Sender during testing: **Meta-provided test WhatsApp number** connected to your Meta developer app.

PDF recipient: **Your configured receiving number** (set via RECIPIENT_PHONE env var).

A website visitor submits a contact form. The backend converts the submitted details into a PDF and sends that PDF to your designated WhatsApp number.

## Stack

- **Node.js + Express** — backend API and contact-form handler
- **Puppeteer** — PDF generation from submitted form details
- **Meta WhatsApp Cloud API** — uploads the PDF and sends a document message to the receiving number
- **Sarvam AI and Twilio are not required** for this workflow

**Important:** The PDF is sent FROM the Meta test sender TO your configured receiving number.  
The customer who fills in the website form does **not** receive the PDF in this workflow.

---

## Step 1. Local setup

### Prerequisites
1. Meta Developer account (sign in with the Facebook account you control)
2. Create a new app with WhatsApp use case: *The Dot – WhatsApp PDF Automation*
3. In WhatsApp → API Setup (Quickstart), record privately:
   - Test phone number (sender)
   - Phone Number ID
   - WhatsApp Business Account ID (WABA ID)
   - Temporary access token
4. Add and verify your receiving number as a test recipient
5. Send Meta's `hello_world` test message from the test sender to your receiving number to confirm the connection

### Install & run
```bash
# Install dependencies
npm install

# Copy credentials template
cp .env.example .env
# Edit .env with PHONE_NUMBER_ID, WHATSAPP_ACCESS_TOKEN and RECIPIENT_PHONE

# Start the server
npm start
# Server runs on http://localhost:3000
```

Open `http://localhost:3000`, submit the contact form, and check WhatsApp on your configured receiving number for the delivered PDF.

---

## Step 2. Production setup — WhatsApp API webhooks

Set up one or more accounts to contact your customers through WhatsApp APIs.  
Configure webhooks to get notified about incoming messages and status updates (about 3 minutes to complete).

### Configure Webhooks endpoint
In your Meta app dashboard (WhatsApp → API Setup / Webhooks), provide:

| Field | Value |
|-------|-------|
| **Callback URL** | `https://your-vercel-domain.vercel.app/api/webhooks` |
| **Verify token** | `your-verify-token` (choose any secret string, e.g. `whatsapp_webhook_verify_2026`) |
| **Client certificate** | Optional — attach a client certificate to webhook requests if Meta requires it (see *About certificates* in the dashboard) |

### Webhook fields to subscribe to
Select the following subscription fields:
- `messages` — incoming messages
- `message_delivery_status` — delivery status updates
- `message_read` — read receipts
- `message_reaction` — reactions

### Implement the webhook endpoint
The app includes a `/api/webhooks` route (Express) that:
1. **Verifies** the hub challenge during subscription (returns `hub.challenge` when `hub.verify_token` matches)
2. **Receives** incoming message and status-update notifications from Meta
3. Logs the payload and acknowledges receipt with a `200 OK`

Add this route to `server.js` if you want to handle webhooks locally:
```js
app.use('/api/webhooks', require('./src/routes/webhookRoute'));
```

### Webhook security
- Always validate the `X-Hub-Signature-256` header using your App Secret to confirm requests originate from Meta
- Respond with `200 OK` promptly to avoid retries
- Never log access tokens or App Secrets

---

## Step 3. Deploy to Vercel

1. Push this repository to GitHub
2. In Vercel, **Add New Project** → import the GitHub repo
3. Vercel detects Node.js and uses `vercel.json` (Node.js runtime)
4. Add **Environment Variables** in Vercel project settings:
   - `PHONE_NUMBER_ID`
   - `WHATSAPP_ACCESS_TOKEN`
   - `RECIPIENT_PHONE` (= your receiving phone number)
   - `WEBHOOK_VERIFY_TOKEN` (= your chosen verify token)
5. Deploy. Your contact form is live at the Vercel URL.

> **Note:** Puppeteer/Chromium on Vercel may require the `sparsime/vercel-chrome` or a Chrome layer, or you may generate PDFs serverlessly. For production PDF generation on Vercel, consider using a dedicated PDF service or a serverless Chrome function.

---

## Security notes

- Never paste access tokens, App Secrets, passwords or OTPs into chat, source code, screenshots or public repositories.
- Keep credentials in a local `.env` file and exclude it from Git (see `.gitignore`). **Do not commit `.env`.**
- All submitted form data is sanitized before being rendered into the PDF.
- Do not embed scripts or executable attachments.

## WhatsApp limitations (test environment)

- Recipients are restricted to Meta's allowlist (commonly up to 5 verified numbers).
- Business-initiated messages outside the customer-service window may require an approved message template; a document message can include a PDF header in a suitable template.
- PDF limit is generally 100 MB (validate against current Meta documentation).
- A successful API response means Meta accepted the request; use message status webhooks/delivery status to confirm delivery.

## Production transition

Once local testing works, onboard the client's business number to the WhatsApp Business Platform, configure the appropriate message template, and replace test sender credentials with production credentials. Do not assume the temporary test token is suitable for deployment.

## Official resources

- [Meta for Developers](https://developers.facebook.com/)
- [WhatsApp Cloud API – Get Started](https://developers.facebook.com/docs/whatsapp/getting-started)
- [WhatsApp Cloud API Overview](https://developers.facebook.com/docs/whatsapp)
- [Message API Reference](https://developers.facebook.com/docs/whatsapp/business-platform-api/message-api)
