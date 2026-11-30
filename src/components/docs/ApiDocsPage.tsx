import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Code,
  Copy,
  Key,
  Server,
  Shield,
  Terminal,
  Webhook,
  Zap,
} from 'lucide-react';

const CodeBlock: React.FC<{ title: string; code: string }> = ({ title, code }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="rounded-2xl bg-[#0e0e14] border border-[#262632] overflow-hidden">
      <div className="flex items-center justify-between px-3.5 py-2 bg-[#16161f] border-b border-[#262632]">
        <span className="text-[11px] font-mono font-bold text-[#a1a1aa]">{title}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#a78bfa] hover:text-white cursor-pointer"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-[#22c55e]" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="p-3.5 text-[11px] sm:text-xs font-mono text-[#e4e4e7] overflow-x-auto leading-relaxed">
        <code>{code}</code>
      </pre>
    </div>
  );
};

export const ApiDocsPage: React.FC = () => {
  const apiBase = 'https://fahhh.duckdns.org/api/v1';

  return (
    <div className="min-h-screen w-full bg-[#0b0b0e] text-white">
      <header className="sticky top-0 z-20 bg-[#0b0b0e]/90 backdrop-blur-md border-b border-[#1f1f2b]">
        <div className="max-w-5xl mx-auto px-4 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#7c3aed]/20 border border-[#7c3aed]/40 flex items-center justify-center">
              <Terminal className="w-4 h-4 text-[#a78bfa]" />
            </div>
            <div>
              <h1 className="text-sm font-extrabold tracking-tight">DaemonX Developer API v1</h1>
              <p className="text-[11px] text-[#a1a1aa]">REST API &amp; Webhooks · All Servers (1–5)</p>
            </div>
          </div>

          <a
            href="/"
            className="btn-25d-secondary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to App</span>
          </a>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 space-y-10">
        {/* Intro & Auth */}
        <section className="space-y-3">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#7c3aed]/15 text-[#a78bfa] text-[11px] font-bold">
            <Key className="w-3.5 h-3.5" />
            <span>Base URL: {apiBase}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold">Authentication &amp; Rate Limits</h2>
          <p className="text-xs sm:text-sm text-[#a1a1aa] leading-relaxed">
            Generate an API key inside <strong className="text-white">Settings → Developer API</strong>.
            Pass your key in every request using either <code className="text-[#c084fc]">X-API-Key</code> or{' '}
            <code className="text-[#c084fc]">Authorization: Bearer dk_live_...</code>. All keys default to{' '}
            <strong className="text-white">60 requests / minute</strong> (sliding window), with response headers{' '}
            <code className="text-[#c084fc]">X-RateLimit-Limit</code> and{' '}
            <code className="text-[#c084fc]">X-RateLimit-Remaining</code>.
          </p>
          <CodeBlock
            title="curl · Check Balance"
            code={`curl -s "${apiBase}/balance" \\\n  -H "X-API-Key: dk_live_YOUR_API_KEY"`}
          />
        </section>

        {/* 1. Balance */}
        <section className="space-y-4">
          <h2 className="text-lg sm:text-xl font-extrabold flex items-center gap-2">
            <Code className="w-5 h-5 text-[#a78bfa]" />
            <span>1. Account Balance</span>
          </h2>
          <div className="p-4 rounded-2xl bg-[#14141d] border border-[#262630] space-y-3">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-[#22c55e] text-[11px] font-mono font-bold">GET</span>
              <code className="text-xs sm:text-sm font-mono font-bold">/balance</code>
            </div>
            <p className="text-xs text-[#a1a1aa]">Returns your Main Balance, Promo Balance, and active INR/USDT rate.</p>
            <CodeBlock
              title="Response (200 OK)"
              code={`{\n  "success": true,\n  "user_id": 123456789,\n  "balance": 540,\n  "promo_balance": 20,\n  "currency": "INR",\n  "exchange_rate_usdt": 87\n}`}
            />
          </div>
        </section>

        {/* 2. Services */}
        <section className="space-y-4">
          <h2 className="text-lg sm:text-xl font-extrabold flex items-center gap-2">
            <Server className="w-5 h-5 text-[#a78bfa]" />
            <span>2. List Services (Servers 1–5)</span>
          </h2>
          <div className="p-4 rounded-2xl bg-[#14141d] border border-[#262630] space-y-3">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-[#22c55e] text-[11px] font-mono font-bold">GET</span>
              <code className="text-xs sm:text-sm font-mono font-bold">/services?server=1..5&amp;search=...&amp;limit=50</code>
            </div>
            <ul className="text-xs text-[#a1a1aa] space-y-1 list-disc pl-5">
              <li><strong className="text-white">server=1</strong>: TG Accounts · Economy (LZT live stock, user discount applied)</li>
              <li><strong className="text-white">server=2</strong>: TG Sessions · Aged/Bulk (optional <code className="text-[#c084fc]">tier=good|cheap</code>)</li>
              <li><strong className="text-white">server=3</strong>: Instant Virtual OTP (1–3s fastest)</li>
              <li><strong className="text-white">server=4</strong>: Fresh Carrier Numbers (private SIM pool)</li>
              <li><strong className="text-white">server=5</strong>: Social Media Boost / SMM (supports <code className="text-[#c084fc]">page</code> &amp; <code className="text-[#c084fc]">platform</code>)</li>
            </ul>
            <CodeBlock
              title="curl · Fetch Server 3 & Server 2 Catalog"
              code={`# Server 3 (Virtual OTP)\ncurl -s "${apiBase}/services?server=3&search=whatsapp&limit=10" \\\n  -H "X-API-Key: dk_live_YOUR_API_KEY"\n\n# Server 2 (Good Quality Sessions)\ncurl -s "${apiBase}/services?server=2&tier=good" \\\n  -H "X-API-Key: dk_live_YOUR_API_KEY"`}
            />
            <CodeBlock
              title="Response (200 OK)"
              code={`{\n  "success": true,\n  "server": 3,\n  "total": 12,\n  "items": [\n    {\n      "id": "s3_wa_0",\n      "service_code": "wa",\n      "country_code": "0",\n      "name": "WhatsApp (India)",\n      "price": 45\n    }\n  ]\n}`}
            />
          </div>
        </section>

        {/* 3. Place Order (All 5 Servers) */}
        <section className="space-y-4">
          <h2 className="text-lg sm:text-xl font-extrabold flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-400" />
            <span>3. Place Order (All Servers 1–5)</span>
          </h2>
          <div className="p-4 rounded-2xl bg-[#14141d] border border-[#262630] space-y-4">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-md bg-[#7c3aed]/25 text-[#c084fc] text-[11px] font-mono font-bold">POST</span>
              <code className="text-xs sm:text-sm font-mono font-bold">/orders/buy</code>
            </div>
            <p className="text-xs text-[#a1a1aa]">
              Atomically deducts wallet balance and places the order. If upstream allocation fails, your balance is refunded immediately.
            </p>

            <CodeBlock
              title="Server 1 · Economy TG Account"
              code={`curl -X POST "${apiBase}/orders/buy" \\\n  -H "X-API-Key: dk_live_YOUR_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{\n    "server": 1,\n    "item": { "country": "India", "price": 55 }\n  }'`}
            />

            <CodeBlock
              title="Server 2 · Single Account (qty=1) vs Bulk .ZIP (qty>=2)"
              code={`# Qty 1 -> Live Phone + 2FA + OTP polling\ncurl -X POST "${apiBase}/orders/buy" \\\n  -H "X-API-Key: dk_live_YOUR_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{\n    "server": 2,\n    "qty": 1,\n    "tier": "good",\n    "item": { "country": "India", "year": 2025, "price": 60 }\n  }'\n\n# Qty 2+ -> Returns download_url for Bulk .session .ZIP\ncurl -X POST "${apiBase}/orders/buy" \\\n  -H "X-API-Key: dk_live_YOUR_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{\n    "server": 2,\n    "qty": 5,\n    "tier": "good",\n    "item": { "country": "India", "year": 2025, "price": 60 }\n  }'`}
            />

            <CodeBlock
              title="Server 3 / Server 4 · Virtual OTP"
              code={`curl -X POST "${apiBase}/orders/buy" \\\n  -H "X-API-Key: dk_live_YOUR_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{\n    "server": 3,\n    "item": { "service_code": "wa", "country_code": "0", "name": "WhatsApp", "price": 45 }\n  }'\n\n# Response:\n# {\n#   "success": true,\n#   "order_id": "998120",\n#   "phone": "+919876543210",\n#   "new_balance": 495\n# }`}
            />

            <CodeBlock
              title="Server 5 · SMM Boost Order"
              code={`curl -X POST "${apiBase}/orders/buy" \\\n  -H "X-API-Key: dk_live_YOUR_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{\n    "server": 5,\n    "qty": 1000,\n    "item": { "service_id": 1234, "link": "https://t.me/yourchannel", "price": 15 }\n  }'`}
            />
          </div>
        </section>

        {/* 4. Order Status & Cancel */}
        <section className="space-y-4">
          <h2 className="text-lg sm:text-xl font-extrabold">4. Check OTP / Order Status &amp; Cancel</h2>
          <div className="p-4 rounded-2xl bg-[#14141d] border border-[#262630] space-y-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-[#22c55e] text-[11px] font-mono font-bold">GET</span>
              <code className="text-xs sm:text-sm font-mono font-bold">/orders/{'{order_id}'}</code>
              <span className="text-[#71717a]">|</span>
              <span className="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-400 text-[11px] font-mono font-bold">POST</span>
              <code className="text-xs sm:text-sm font-mono font-bold">/orders/{'{order_id}'}/cancel</code>
            </div>
            <CodeBlock
              title="GET /orders/998120 · Response"
              code={`{\n  "success": true,\n  "order_id": "998120",\n  "status": "completed",\n  "otp": "482910",\n  "phone": "+919876543210",\n  "server": "Server 3"\n}`}
            />
            <CodeBlock
              title="POST /orders/998120/cancel · Response"
              code={`{\n  "success": true,\n  "order_id": "998120",\n  "refunded": 45,\n  "new_balance": 540\n}`}
            />
          </div>
        </section>

        {/* 5. Webhooks */}
        <section className="space-y-4">
          <h2 className="text-lg sm:text-xl font-extrabold flex items-center gap-2">
            <Webhook className="w-5 h-5 text-amber-400" />
            <span>5. Real-Time Webhooks (HMAC-SHA256)</span>
          </h2>
          <p className="text-xs sm:text-sm text-[#a1a1aa] leading-relaxed">
            When a <strong className="text-white">Webhook URL</strong> is configured on your key, DaemonX sends a signed{' '}
            <code className="text-[#c084fc]">POST</code> request for <code className="text-[#c084fc]">otp.received</code> and{' '}
            <code className="text-[#c084fc]">order.cancelled</code>. Verify <code className="text-[#c084fc]">X-Daemon-Signature</code> using your Webhook Secret.
          </p>
          <CodeBlock
            title="Webhook JSON Payload (otp.received)"
            code={`{\n  "event": "otp.received",\n  "timestamp": "2026-11-30T13:45:00Z",\n  "data": {\n    "order_id": "998120",\n    "server": 3,\n    "phone": "+919876543210",\n    "otp": "482910",\n    "status": "completed"\n  }\n}`}
          />
          <CodeBlock
            title="Python · Verify X-Daemon-Signature"
            code={`import hmac, hashlib\n\ndef verify_signature(secret: str, raw_body: bytes, header_sig: str) -> bool:\n    expected = "sha256=" + hmac.new(secret.encode(), raw_body, hashlib.sha256).hexdigest()\n    return hmac.compare_digest(expected, header_sig)`}
          />
          <CodeBlock
            title="Node.js · Verify X-Daemon-Signature"
            code={`import crypto from 'crypto';\n\nexport function verifySignature(secret, rawBody, headerSig) {\n  const expected = 'sha256=' + crypto.createHmac('sha256', secret).update(rawBody).digest('hex');\n  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(headerSig || ''));\n}`}
          />
        </section>

        {/* 6. Error Codes */}
        <section className="space-y-3 pb-8">
          <h2 className="text-lg sm:text-xl font-extrabold flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-400" />
            <span>6. HTTP Status &amp; Error Codes</span>
          </h2>
          <div className="rounded-2xl bg-[#14141d] border border-[#262630] overflow-hidden text-xs">
            <div className="grid grid-cols-12 px-4 py-2.5 bg-[#181824] font-bold text-[#a1a1aa] border-b border-[#262630]">
              <div className="col-span-2">Status</div>
              <div className="col-span-10">Meaning</div>
            </div>
            {[
              ['200', 'Success — request completed.'],
              ['400', 'Bad Request — invalid server/item payload, insufficient balance, or out of stock (auto-refunded).'],
              ['401', 'Unauthorized — missing, invalid, or revoked API key.'],
              ['403', 'Forbidden — IP not in key allowlist or account suspended.'],
              ['404', 'Not Found — order ID does not exist or belongs to another user.'],
              ['429', 'Rate Limit Exceeded — wait Retry-After seconds before retrying.'],
            ].map(([code, desc]) => (
              <div key={code} className="grid grid-cols-12 px-4 py-2.5 border-b border-[#262630]/60 last:border-none">
                <div className="col-span-2 font-mono font-bold text-[#c084fc]">{code}</div>
                <div className="col-span-10 text-[#d4d4d8]">{desc}</div>
              </div>
            ))}
          </div>
          <div className="p-3.5 rounded-2xl bg-[#14141d] border border-[#262630] flex items-center gap-2.5 text-xs text-[#a1a1aa]">
            <Shield className="w-4 h-4 text-[#22c55e] shrink-0" />
            <span>Manage keys, IP allowlists, and webhook URLs in Settings → Developer API.</span>
          </div>
        </section>
      </main>
    </div>
  );
};
