# Daemon OTP Developer API v1 — Full Documentation

> This file is formatted for both human developers and AI coding assistants. You can attach or paste this entire `.md` file into any AI assistant to generate integrations quickly.

## 1. Platform Overview

**Daemon OTP** provides a unified REST API to purchase Telegram accounts/sessions, virtual OTP phone numbers, and SMM growth services from a single INR wallet balance.

| Server | Type | Key Notes |
| --- | --- | --- |
| **Server 1** | Economy TG Accounts | Ready-to-login Telegram accounts by country with full filter support (spam, geoblock, mail, premium, offline days, 2FA, date range, sort). Qty is always `1`. |
| **Server 2** | Telegram Sessions | Pre-built `.session` / `.zip` / Telethon `string` sessions split by `tier` (`good` or `cheap`) and `year`. Supports bulk quantities. |
| **Server 3** | Instant Virtual OTP | Single-use virtual numbers for OTP verification across apps and routes. Qty is always `1`. |
| **Server 4** | Fresh SIM / Carrier OTP | Private carrier SIM numbers for OTP verification. Qty is always `1`. |
| **Server 5** | SMM Boost Services | Growth services (members, views, followers, likes) using `service_id`, target `link`, and `qty`. Order IDs start with `SMM_`. |
| **Server 6** | Multi-Route Virtual OTP | Multi-route virtual OTP numbers using `service_code` and `server_code`. Supports pagination. Qty is always `1`. |
| **Server 7** | Direct Virtual OTP | Direct-route virtual OTP numbers with 15-minute window, 2-minute cancel cooldown, `next-sms`, and `reget` support. Qty is always `1`. |

---

## 2. Base URL & Authentication

- **Base URL:** `https://api.daemonx.in/api/v1`
- **Content-Type:** `application/json` (for `POST` requests)
- **Authentication Header:**
  ```
  X-API-Key: dk_live_YOUR_API_KEY
  ```
- Generate and manage API keys, optional IP allowlists, and webhook URLs in **Settings → Developer API**.
- **Rate Limit:** 60 requests per minute per API key and per IP address. Exceeding this returns HTTP `429`.

---

## 3. Endpoints Summary

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/balance` | Get main balance, promo balance, currency (`INR`), and `exchange_rate_usdt`. |
| `GET` | `/services?server=1..7` | List available products/services with server-specific filters and pagination. |
| `GET` | `/server1/filters` | Get the API key owner's saved Server 1 filters. |
| `POST` | `/server1/filters` | Save/update the API key owner's default Server 1 filters. |
| `GET` | `/server1/check?country=India` | Check live filtered stock count and price for a specific country on Server 1. |
| `POST` | `/orders/buy` | Place an order on Servers 1–7. Deducts wallet balance atomically. |
| `GET` | `/orders/<order_id>` | Poll OTP/account status (or SMM order status for `SMM_<id>`). |
| `POST` | `/orders/<order_id>/cancel` | Cancel and refund an eligible active order. |
| `POST` | `/orders/<order_id>/next-sms` | Request the next SMS on a completed Server 7 order. |
| `POST` | `/orders/<order_id>/reget` | Re-order a new OTP on the same phone number for a closed Server 7 order. |

---

## 4. Check Balance

`GET /api/v1/balance`

```json
{
  "success": true,
  "user_id": 123456,
  "balance": 540,
  "promo_balance": 20,
  "currency": "INR",
  "exchange_rate_usdt": 93.0
}
```

---

## 5. Server 1 Filters (Full Reference)

All Server 1 filters are strictly validated. Invalid values return HTTP `400`.

| Parameter | Allowed Values | Default | Description |
| --- | --- | --- | --- |
| `spam` | `no`, `yes`, `any` | `no` | Filter by spam-block status. |
| `geoblock` | `no`, `yes`, `any` | `no` | Filter by geo-block status. |
| `login_mail` | `yes`, `no`, `any` | `any` | Filter by login email availability. |
| `premium` | `yes`, `no`, `any` | `any` | Filter by Telegram Premium status. |
| `offline` | `any` or integer `1`–`3650` | `any` | Minimum offline duration in days. |
| `twofa` | `no`, `yes`, `any` | `no` | Filter by 2FA password presence. |
| `published_from` | `YYYY-MM-DD` or `any` | `any` | Listing start date (auto-swaps if `>` `published_to`). |
| `published_to` | `YYYY-MM-DD` or `any` | `any` | Listing end date. |
| `sort` | `az`, `price_low`, `price_high`, `stock_high`, `stock_low` | `az` | Sort order for returned countries. |

### Get Saved Server 1 Filters
`GET /api/v1/server1/filters`

### Update Saved Server 1 Filters
`POST /api/v1/server1/filters`

```json
{
  "spam": "no",
  "geoblock": "no",
  "login_mail": "yes",
  "premium": "any",
  "offline": "7",
  "twofa": "yes",
  "published_from": "2025-01-01",
  "published_to": "2025-12-31",
  "sort": "price_low"
}
```

### Live Check Stock & Price for One Country
`GET /api/v1/server1/check?country=India&spam=no&twofa=yes&offline=7`

Supports per-request filter overrides without changing the saved DB filters. Accepts full country name (case-insensitive) or ISO code (e.g., `IN`, `US`).

```json
{
  "success": true,
  "country": "India",
  "iso_code": "IN",
  "stock": 14,
  "price": 55,
  "has_stock": true,
  "filters": {
    "spam": "no",
    "geoblock": "no",
    "login_mail": "any",
    "premium": "any",
    "offline": "7",
    "twofa": "yes",
    "published_from": "any",
    "published_to": "any",
    "sort": "az"
  },
  "live": true,
  "cached": true
}
```

---

## 6. List Services

`GET /api/v1/services`

### Common Query Parameters
- `server` (required): `1`, `2`, `3`, `4`, `5`, `6`, or `7`
- `search` (optional): Filter by country or service name
- `limit` (optional): `1`–`200` (default `50`; max `100` for Server 5)
- `page` (optional): Page number starting at `1` (Servers 5, 6, 7)

### Server-Specific Parameters
- **Server 1:** Supports all 9 filter parameters (`spam`, `geoblock`, `login_mail`, `premium`, `offline`, `twofa`, `published_from`, `published_to`, `sort`) as per-request overrides without modifying saved DB settings. Response includes `"filters"`.
- **Server 2:** `tier=good` (default) or `tier=cheap`.
- **Server 5:** `platform` filter + `page` / `has_more`.
- **Server 6 & Server 7:** `server_code` filter, `country` filter + `page` / `has_more`.

### Example: Server 1 with Filter Overrides
`GET /api/v1/services?server=1&search=India&spam=no&twofa=yes&offline=7&sort=price_low&limit=20`

```json
{
  "success": true,
  "server": 1,
  "filters": {
    "spam": "no",
    "geoblock": "no",
    "login_mail": "any",
    "premium": "any",
    "offline": "7",
    "twofa": "yes",
    "published_from": "any",
    "published_to": "any",
    "sort": "price_low"
  },
  "total": 14,
  "items": [
    {
      "id": "India",
      "name": "India",
      "country": "India",
      "code": "IN",
      "price": 55,
      "stock": 18
    }
  ]
}
```

---

## 7. Place Order

`POST /api/v1/orders/buy`

Prices are **always enforced server-side** using the Admin Panel's active markup and pricing rules. Passing a lower `item.price` will not bypass pricing.

Optional top-level fields:
- `qty`: Positive integer (forced to `1` for Servers 1, 3, 4, 6, 7)
- `tier`: `"good"` (default) or `"cheap"` (Server 2)
- `session_format`: `"session"`, `"zip"`, or `"string"` (Server 2)
- `filters`: Object of Server 1 filter overrides (Server 1 only; does not mutate saved DB filters)
- `webhook`: Boolean (`true` / `false`) to opt in/out of webhook notifications for Servers 3, 4, 6, 7

### Server 1 Example (with per-request `filters`)
```json
{
  "server": 1,
  "item": {
    "country": "India",
    "price": 55
  },
  "filters": {
    "spam": "no",
    "twofa": "yes",
    "offline": "7"
  }
}
```

### Server 2 Example
```json
{
  "server": 2,
  "tier": "good",
  "qty": 1,
  "session_format": "string",
  "item": {
    "country": "India",
    "year": 2025,
    "price": 65
  }
}
```

> **Note for Server 2 downloads:** `download_url` (e.g., `/api/session/download/{phone}` or `/api/session/download_zip/{order_id}`) is relative to the **root host** `https://api.daemonx.in`, not `/api/v1`.

### Server 3 Example
```json
{
  "server": 3,
  "item": {
    "service_code": "wa",
    "server_code": "0",
    "name": "WhatsApp",
    "price": 45
  }
}
```

### Server 4 Example
```json
{
  "server": 4,
  "item": {
    "service_code": "tg",
    "country_code": "22",
    "operator_code": "1",
    "name": "Telegram",
    "price": 82
  }
}
```

### Server 5 (SMM) Example
```json
{
  "server": 5,
  "qty": 1000,
  "item": {
    "service_id": 1234,
    "link": "https://t.me/yourchannel",
    "price": 15
  }
}
```

### Server 6 Example
```json
{
  "server": 6,
  "item": {
    "service_code": "wa",
    "server_code": "India Server 3",
    "name": "WhatsApp",
    "price": 18
  }
}
```

### Server 7 Example
```json
{
  "server": 7,
  "item": {
    "service_code": "wa",
    "server_code": "1",
    "country_code": "22",
    "name": "WhatsApp",
    "price": 16
  }
}
```

---

## 8. Order Status, Cancellation & Server 7 Actions

### Poll Order Status
`GET /api/v1/orders/<order_id>`

- For virtual OTP orders (Servers 3, 4, 6, 7), poll every 3–5 seconds until `status` is `completed` (with `otp`) or `cancelled`.
- For Server 5 SMM orders, pass the `SMM_<id>` order ID.

### Cancel & Refund Order
`POST /api/v1/orders/<order_id>/cancel`

- Eligible active orders are cancelled and refunded atomically.
- **Server 7 note:** Enforces a **2-minute cancel cooldown** after purchase. Cancelling too early returns HTTP `400` and does not refund.

### Server 7: Request Next SMS
`POST /api/v1/orders/<order_id>/next-sms`

Queues the same active number to receive another OTP (`status` resets to `waiting`).

### Server 7: Re-OTP on Same Number
`POST /api/v1/orders/<order_id>/reget`

Re-orders a new OTP on the same phone number for a **completed** (non-refunded) Server 7 order. Charges the order price again and returns a new `order_id`.

---

## 9. Webhooks

If your API key has a `webhook_url` configured (HTTPS only, public IPs only), Daemon OTP sends signed `POST` events for Servers 3, 4, 6, and 7:

- `otp.received` — OTP code arrived
- `order.cancelled` — Order was cancelled or expired

Verify the `X-Webhook-Signature` header (`sha256=<hex>`) using HMAC-SHA256 with your API key's `webhook_secret` over the raw request body.

---

## 10. HTTP Status Codes

| Code | Meaning |
| --- | --- |
| `200` | Success |
| `400` | Invalid parameter, invalid Server 1 filter, unsupported action, or cooldown active |
| `401` | Missing, invalid, or revoked API key |
| `402` | Insufficient wallet balance |
| `403` | Client IP is not in the API key's IP allowlist |
| `404` | Order not found |
| `410` | Server 2 session already logged out and removed |
| `429` | Rate limit exceeded (60 req/min) |

---

## 11. Quickstart Snippets

### Python (`requests`)
```python
import requests

BASE = "https://api.daemonx.in/api/v1"
HEADERS = {"X-API-Key": "dk_live_YOUR_API_KEY"}

# 1. Check balance
print(requests.get(f"{BASE}/balance", headers=HEADERS, timeout=10).json())

# 2. List Server 1 stock with per-request filters
res = requests.get(
    f"{BASE}/services",
    params={"server": 1, "search": "India", "spam": "no", "twofa": "yes", "sort": "price_low"},
    headers=HEADERS,
    timeout=10,
).json()
print(res)

# 3. Buy on Server 1 with filters
buy = requests.post(
    f"{BASE}/orders/buy",
    headers=HEADERS,
    json={
        "server": 1,
        "item": {"country": "India", "price": res["items"][0]["price"]},
        "filters": {"spam": "no", "twofa": "yes"},
    },
    timeout=25,
).json()
print(buy)
```

### Node.js (`fetch`)
```javascript
const BASE = 'https://api.daemonx.in/api/v1';
const HEADERS = { 'X-API-Key': 'dk_live_YOUR_API_KEY', 'Content-Type': 'application/json' };

const res = await fetch(`${BASE}/services?server=1&search=India&spam=no&twofa=yes&sort=price_low`, {
  headers: HEADERS,
});
const data = await res.json();
console.log(data);
```
