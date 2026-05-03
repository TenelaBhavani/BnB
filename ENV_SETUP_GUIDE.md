# Environment Setup Guide for Stripe & Email Configuration

## Frontend (.env)

Located at: `/.env`

### Stripe Configuration
```
VITE_STRIPE_PUBLISHABLE_KEY=pk_test_YOUR_TEST_PUBLISHABLE_KEY_HERE
```

**How to get this:**
1. Go to [Stripe Dashboard](https://dashboard.stripe.com)
2. Navigate to **Developers** → **API Keys**
3. Copy the **Publishable key** (starts with `pk_test_` or `pk_live_`)
4. Replace `YOUR_TEST_PUBLISHABLE_KEY_HERE` with your actual key

**Note**: Use `pk_test_*` keys for development/testing. Never commit live keys (`pk_live_*`) to version control.

---

## Backend (.env)

Located at: `/backend/.env`

### Stripe Configuration
```
STRIPE_SECRET_KEY=sk_test_YOUR_TEST_SECRET_KEY_HERE
STRIPE_PUBLISHABLE_KEY=pk_test_YOUR_TEST_PUBLISHABLE_KEY_HERE
STRIPE_WEBHOOK_SECRET=whsec_test_YOUR_WEBHOOK_SECRET_HERE
```

**How to get these:**
1. **STRIPE_SECRET_KEY**: From [Stripe Dashboard](https://dashboard.stripe.com) → **Developers** → **API Keys** → Copy **Secret key** (starts with `sk_test_` or `sk_live_`)
2. **STRIPE_PUBLISHABLE_KEY**: Same location as frontend key
3. **STRIPE_WEBHOOK_SECRET**: 
   - In Stripe Dashboard → **Developers** → **Webhooks**
   - Click **Add an endpoint**
   - Set endpoint URL to: `http://localhost:3001/api/payments/webhook` (for development)
   - Select events: `payment_intent.succeeded`, `payment_intent.payment_failed`
   - Copy the **Signing secret** (starts with `whsec_`)

### Email Configuration
```
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-specific-password
EMAIL_FROM=noreply@heritagestay.com
EMAIL_SECURE=false
```

**How to set up Gmail SMTP:**
1. Go to [Google Account](https://accounts.google.com)
2. Enable **2-Step Verification** (if not already enabled)
3. Go to **App passwords** → Generate one for **Mail** and **Windows**
4. Copy the 16-character password (spaces included)
5. Use this as `EMAIL_PASSWORD`

**For other providers (SendGrid, AWS SES, etc.):**
- **SendGrid**: `EMAIL_HOST=smtp.sendgrid.net`, `EMAIL_PORT=587`, `EMAIL_USER=apikey`, `EMAIL_PASSWORD=your-sendgrid-api-key`
- **AWS SES**: Use AWS SMTP endpoint, generate SMTP credentials in AWS console
- **Mailgun**: `EMAIL_HOST=smtp.mailgun.org`, `EMAIL_PORT=587`, credentials from Mailgun dashboard

**Note**: In development, if email is not configured, emails will be logged to console.

---

## Test Credentials

### Stripe Test Cards
These cards work in test mode with any valid expiration date and CVC:

- **Successful payment**: `4242 4242 4242 4242`
- **3D Secure verification**: `4000 0025 0000 3010` (completes auth automatically)
- **Declined card**: `4000 0000 0000 0002`
- **Expired card**: `4000 0000 0000 0069`

---

## Verification Checklist

- [ ] Frontend `.env` has valid `VITE_STRIPE_PUBLISHABLE_KEY` (no placeholder text)
- [ ] Backend `.env` has valid `STRIPE_SECRET_KEY`
- [ ] Backend `.env` has valid `STRIPE_WEBHOOK_SECRET`
- [ ] Backend `.env` has email configuration (or planned for later)
- [ ] Stripe webhook is registered and pointing to `http://localhost:3001/api/payments/webhook`
- [ ] No API keys committed to git (check `.gitignore` includes `.env`)

---

## Troubleshooting

**"Stripe publishable key is not configured" error:**
- Check `.env` file exists and has the key
- Restart the dev server after updating `.env`
- Verify key format starts with `pk_test_` or `pk_live_`

**Webhook not receiving events:**
- Verify webhook secret is correct in backend `.env`
- Check Stripe Dashboard → Developers → Webhooks for delivery logs
- Ensure endpoint URL is publicly accessible (use ngrok for local testing if behind firewall)

**Email not sending:**
- Check `EMAIL_HOST`, `EMAIL_USER`, `EMAIL_PASSWORD` are correct
- For Gmail, verify you're using an app-specific password, not your main password
- Check backend console logs for email errors
- In development, emails print to console if not fully configured
