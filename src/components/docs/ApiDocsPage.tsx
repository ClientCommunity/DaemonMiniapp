import React, { useState } from 'react';
import { ArrowLeft, Check, Code, Copy, Key, Shield, Terminal, Webhook, Zap } from 'lucide-react';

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
              <p className="text-[11px] text-[#a1a1aa]">REST API &amp; Webhooks · Servers 1–5</p>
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

      <main className="max-w-5xl mx-auto px-4 py-8 space-y-8">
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
            <code className="text-[#c084fc]">Authorization: Bearer dk_live_...</code>. Default rate limit is{' '}
            <strong className="text-white">60 requests / minute</strong> per key.
          </p>
          <CodeBlock
            title="curl · Check Balance"
            code={`curl -s "${apiBase}/balance" \\\n  -H "X-API-Key: dk_live_YOUR_API_KEY"`}
          />
        </section>

        {/* Endpoints */}
        <section className="space-y-5">
          <h2 className="text-lg sm:text-xl font-extrabold flex items-center gap-2">
            <Code className="w-5 h-5 text-[#a78bfa]" />
            <span>Endpoints (All Servers 1–5)</span>
          </h2>

          {/* 1. Balance */}
          <div className="p-4 rounded-2xl bg-[#14141d] border border-[#262630] space-y-3">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-[#22c55e] text-[11px] font-mono font-bold">GET</span>
              <code className="text-xs sm:text-sm font-mono font-bold">/balance</code>
            </div>
            <p className="text-xs text-[#a1a1aa]">Returns your Main Balance, Promo Balance, and active USDT rate.</p>
            <CodeBlock
              title="Response (200 OK)"
              code={`{\n  "success": true,\n  "user_id": 123456789,\n  "balance": 540,\n  "promo_balance": 20,\n  "currency": "INR",\n  "exchange_rate_usdt": 87\n}`}
            />
          </div>

          {/* 2. Services */}
          <div className="p-4 rounded-2xl bg-[#14141d] border border-[#262630] space-y-3">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-[#22c55e] text-[11px] font-mono font-bold">GET</span>
              <code className="text-xs sm:text-sm font-mono font-bold">/services?server=1..5&amp;search=...</code>
            </div>
            <p className="text-xs text-[#a1a1aa]">
              Fetch live catalog &amp; pricing for any server: <strong className="text-white">1</strong> (TG Economy),{' '}
              <strong className="text-white">2</strong> (TG Sessions, optional <code className="text-[#c084fc]">tier=good|cheap</code>),{' '}
              <strong className="text-white">3</strong> (Fast OTP), <strong className="text-white">4</strong> (Fresh Carrier OTP),{' '}
              <strong className="text-white">5</strong> (SMM Hub, supports <code className="text-[#c084fc]">page</code> &amp; <code className="text-[#c084fc]">platform</code>).
            </p>
            <CodeBlock
              title="curl · List Server 3 OTP Services"
              code={`curl -s "${apiBase}/services?server=3&search=whatsapp&limit=20" \\\n  -H "X-API-Key: dk_live_YOUR_API_KEY"`}
            />
          </div>

          {/* 3. Buy */}
          <div className="p-4 rounded-2xl bg-[#14141d] border border-[#262630] space-y-3">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-md bg-[#7c3aed]/25 text-[#c084fc] text-[11px] font-mono font-bold">POST</span>
              <code className="text-xs sm:text-sm font-mono font-bold">/orders/buy</code>
            </div>
            <p className="text-xs text-[#a1a1aa]">
              Atomically purchases an account, OTP number, or SMM service on Servers 1–5. Failed upstream allocations are automatically refunded.
            </p>
            <CodeBlock
              title="curl · Buy Server 3/4 Virtual OTP"
              code={`curl -X POST "${apiBase}/orders/buy" \\\n  -H "X-API-Key: dk_live_YOUR_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{\n    "server": 3,\n    "item": { "service_code": "wa", "country_code": "0", "name": "WhatsApp", "price": 45 }\n  }'`}
            />
            <CodeBlock
              title="curl · Buy Server 5 SMM Service"
              code={`curl -X POST "${apiBase}/orders/buy" \\\n  -H "X-API-Key: dk_live_YOUR_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{\n    "server": 5,\n    "qty": 100,\n    "item": { "service_id": 1234, "link": "https://t.me/yourchannel", "price": 15 }\n  }'`}
            />
          </div>

          {/* 4. Order Status & Cancel */}
          <div className="p-4 rounded-2xl bg-[#14141d] border border-[#262630] space-y-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-[#22c55e] text-[11px] font-mono font-bold">GET</span>
              <code className="text-xs sm:text-sm font-mono font-bold">/orders/{'{order_id}'}</code>
              <span className="text-[#71717a]">|</span>
              <span className="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-400 text-[11px] font-mono font-bold">POST</span>
              <code className="text-xs sm:text-sm font-mono font-bold">/orders/{'{order_id}'}/cancel</code>
            </div>
            <p className="text-xs text-[#a1a1aa]">
              Poll live SMS OTP status or cancel a waiting Server 3/4 order for an instant atomic refund.
            </p>
          </div>
        </section>

        {/* Webhooks */}
        <section className="space-y-3">
          <h2 className="text-lg sm:text-xl font-extrabold flex items-center gap-2">
            <Webhook className="w-5 h-5 text-amber-400" />
            <span>Real-Time Webhooks (HMAC-SHA256)</span>
          </h2>
          <p className="text-xs sm:text-sm text-[#a1a1aa] leading-relaxed">
            When a <strong className="text-white">Webhook URL</strong> is configured on your API key, DaemonX sends a signed{' '}
            <code className="text-[#c084fc]">POST</code> request whenever an async OTP arrives (<code className="text-[#c084fc]">otp.received</code>) or cancels (<code className="text-[#c084fc]">order.cancelled</code>). Verify the{' '}
            <code className="text-[#c084fc]">X-Daemon-Signature</code> header using your Webhook Secret.
          </p>
          <CodeBlock
            title="Python · Verify Webhook Signature"
            code={`import hmac, hashlib\n\ndef verify_signature(secret: str, raw_body: bytes, header_sig: str) -> bool:\n    expected = "sha256=" + hmac.new(secret.encode(), raw_body, hashlib.sha256).hexdigest()\n    return hmac.compare_digest(expected, header_sig)`}
          />
          <div className="p-3.5 rounded-2xl bg-[#14141d] border border-[#262630] flex items-center gap-2.5 text-xs text-[#a1a1aa]">
            <Shield className="w-4 h-4 text-[#22c55e] shrink-0" />
            <span>Optional IP Allowlisting (IPv4/IPv6 &amp; CIDR) can be configured per key in Settings → Developer API.</span>
            <Zap className="w-4 h-4 text-amber-400 shrink-0 ml-auto hidden sm:block" />
          </div>
        </section>
      </main>
    </div>
  );
};
