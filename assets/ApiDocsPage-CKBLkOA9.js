import{j as e}from"./index-DimPi95I.js";import{r as b,aQ as I,u as A,v as M,ac as O,ao as q,V as R,aj as E,Z as B,aA as L,a as D,ad as Y,g as K,h as $}from"./vendor-icons-DjL4hh-t.js";import"./vendor-react-ag5ktrDJ.js";const h="https://api.daemonx.in/api/v1",w=[{id:"auth",label:"Authentication"},{id:"balance",label:"Balance"},{id:"services",label:"List Services"},{id:"buy",label:"Place Order"},{id:"orders",label:"Order Status & Cancel"},{id:"webhooks",label:"Webhooks"},{id:"errors",label:"Error Codes"}],m=({title:r,code:f,isDark:i})=>{const[g,x]=b.useState(!1),S=()=>{var N;const y=()=>{x(!0),setTimeout(()=>x(!1),1600)},j=()=>{try{const a=document.createElement("textarea");a.value=f,a.setAttribute("readonly",""),a.style.position="fixed",a.style.opacity="0",a.style.pointerEvents="none",document.body.appendChild(a),a.select();const t=document.execCommand("copy");document.body.removeChild(a),t&&y()}catch{}};(N=navigator.clipboard)!=null&&N.writeText?navigator.clipboard.writeText(f).then(y).catch(j):j()};return e.jsxs("div",{style:{backgroundColor:i?"#0d0d13":"#0f172a",borderColor:i?"#252533":"#1e293b"},className:"rounded-2xl border overflow-hidden shadow-sm",children:[e.jsxs("div",{style:{backgroundColor:i?"#15151f":"#1e293b",borderColor:i?"#252533":"#334155"},className:"flex items-center justify-between gap-2 px-3.5 py-2 border-b",children:[e.jsx("span",{style:{color:"#94a3b8"},className:"text-[11px] font-mono font-semibold truncate",children:r}),e.jsxs("button",{type:"button",onClick:S,style:{color:g?"#22c55e":"#c4b5fd"},className:"inline-flex items-center gap-1 text-[11px] font-bold shrink-0 cursor-pointer whitespace-nowrap",children:[g?e.jsx(K,{className:"w-3.5 h-3.5"}):e.jsx($,{className:"w-3.5 h-3.5"}),e.jsx("span",{children:g?"Copied":"Copy"})]})]}),e.jsx("pre",{style:{color:"#e2e8f0"},className:"p-3.5 text-[11px] sm:text-xs font-mono overflow-x-auto leading-relaxed no-scrollbar",children:e.jsx("code",{children:f})})]})},k={1:{label:"S1 · Economy TG",query:"/services?server=1&search=India&spam=no&twofa=yes&offline=7&sort=price_low&limit=20",desc:"Lists ready-to-login Telegram accounts from Server 1 by country. Supports optional filter overrides: spam (no/yes/any), geoblock (no/yes/any), login_mail (yes/no/any), premium (yes/no/any), offline (any or 1-3650 days), twofa (no/yes/any), published_from / published_to (YYYY-MM-DD or any), and sort (az/price_low/price_high/stock_high/stock_low). Also available: GET/POST /server1/filters and GET /server1/check?country=India.",tip:"Copy country and price into POST /orders/buy -> item, and optionally pass the same filters object.",response:`{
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
      "code": "GL",
      "price": 55,
      "stock": 18
    }
  ]
}`},2:{label:"S2 · Sessions",query:"/services?server=2&tier=good&search=India&limit=20",desc:"Lists Server 2 Telegram session stock grouped by country and account year. Pass tier=good (default) or tier=cheap.",tip:"Copy country, year, and price into POST /orders/buy -> item (and set tier).",response:`{
  "success": true,
  "server": 2,
  "tier": "good",
  "total": 9,
  "items": [
    {
      "id": "India_2025",
      "name": "India (2025)",
      "country": "India",
      "year": 2025,
      "price": 60,
      "stock": 42
    }
  ]
}`},3:{label:"S3 · Fast OTP",query:"/services?server=3&search=whatsapp&limit=20",desc:"Lists Server 3 instant virtual OTP services with service_code, server_code, and price.",tip:"Copy service_code, server_code, name, and price into POST /orders/buy -> item.",response:`{
  "success": true,
  "server": 3,
  "total": 12,
  "items": [
    {
      "id": "wa_0",
      "service_code": "wa",
      "server_code": "0",
      "name": "WhatsApp",
      "country": "India",
      "price": 45
    }
  ]
}`},4:{label:"S4 · Fresh SIM",query:"/services?server=4&search=telegram&limit=20",desc:"Lists Server 4 private carrier SIM combinations with service_code, country_code, and operator_code.",tip:"Copy service_code, country_code, operator_code, name, and price into POST /orders/buy -> item.",response:`{
  "success": true,
  "server": 4,
  "total": 8,
  "items": [
    {
      "id": "s4_tg_22",
      "service_code": "tg",
      "country_code": "22",
      "operator_code": "1",
      "name": "Telegram (India)",
      "country": "India",
      "price": 82,
      "stock": 35
    }
  ]
}`},5:{label:"S5 · SMM Boost",query:"/services?server=5&platform=tg&page=1&limit=20",desc:"Lists paginated Server 5 SMM services. Filter by platform (tg, ig, yt, tt, fb) or search, and paginate with page.",tip:"Copy id (as service_id) and price into POST /orders/buy -> item, along with qty and link.",response:`{
  "success": true,
  "server": 5,
  "page": 1,
  "has_more": true,
  "total": 140,
  "items": [
    {
      "id": 1234,
      "name": "Telegram Channel Members",
      "category": "Telegram Members",
      "platform": "telegram",
      "price": 15,
      "min_qty": 100,
      "max_qty": 50000,
      "cancellable": true
    }
  ]
}`},6:{label:"S6 · Multi-Route",query:"/services?server=6&search=whatsapp&limit=20",desc:"Lists Server 6 multi-route virtual OTP services with service_code, server_code, and price.",tip:"Copy service_code, server_code, name, and price into POST /orders/buy -> item.",response:`{
  "success": true,
  "server": 6,
  "total": 45,
  "items": [
    {
      "id": "wa_India Server 3",
      "service_code": "wa",
      "server_code": "India Server 3",
      "name": "WhatsApp (India Server 3)",
      "country": "India Server 3",
      "price": 18,
      "stock": null
    }
  ]
}`},7:{label:"S7 · India Direct",query:"/services?server=7&search=whatsapp&limit=20",desc:"Lists Server 7 dedicated India SIM routes with service_code, server_code, country_code, and price.",tip:"Supports POST /orders/:id/next-sms (after SMS) and POST /orders/:id/reget (after completion). 2-minute cancel cooldown applies.",response:`{
  "success": true,
  "server": 7,
  "total": 30,
  "items": [
    {
      "id": "whatsapp_1_22",
      "service_code": "whatsapp",
      "server_code": "1",
      "country_code": "22",
      "name": "WhatsApp (India · Server-1)",
      "country": "Server-1",
      "price": 12,
      "stock": null
    }
  ]
}`}},C={1:{label:"S1 · Economy TG",desc:"Purchase ready-to-login Telegram accounts from Server 1 (LZT Economy).",body:`{
  "server": 1,
  "item": {
    "country": "India",
    "price": 55
  }
}`,response:`{
  "success": true,
  "order_id": "ORD_4812",
  "phone": "+919876543210",
  "twofa": "My2FA@2026",
  "delivery_type": "account_live",
  "metadata": {
    "is_premium": false,
    "has_spam": false,
    "has_geo_block": false,
    "offline_days": 14,
    "has_mail": false
  },
  "new_balance": 485,
  "new_promo_balance": 0
}`},2:{label:"S2 · Sessions",desc:'Session-file delivery (tiers: good / cheap). Optional session_format: "session" (default qty=1), "zip" (default qty>1), or "string" (returns Telethon session_string / session_strings). Servers 1, 3, and 4 handle OTP delivery.',body:`{
  "server": 2,
  "qty": 1,
  "tier": "good",
  "session_format": "session",
  "item": {
    "country": "India",
    "year": 2025,
    "price": 60
  }
}`,response:`{
  "success": true,
  "order_id": "919876543210",
  "phone": "+919876543210",
  "twofa": "Session2FA",
  "delivery_type": "account_live",
  "download_url": "/api/session/download/919876543210",
  "new_balance": 480,
  "new_promo_balance": 0
}`},3:{label:"S3 · Fast OTP",desc:"Allocate a fast 1–3s virtual OTP number. Poll /orders/{id} or receive webhook.",body:`{
  "server": 3,
  "item": {
    "service_code": "wa",
    "server_code": "0",
    "name": "WhatsApp",
    "price": 45
  }
}`,response:`{
  "success": true,
  "order_id": "998120",
  "phone": "+919876543210",
  "delivery_type": "account_live",
  "new_balance": 495,
  "new_promo_balance": 0
}`},4:{label:"S4 · Fresh SIM",desc:"Allocate a private carrier SIM number from Server 4.",body:`{
  "server": 4,
  "item": {
    "service_code": "tg",
    "country_code": "22",
    "operator_code": "1",
    "name": "Telegram",
    "price": 82
  }
}`,response:`{
  "success": true,
  "order_id": "T440912",
  "phone": "+919811223344",
  "delivery_type": "account_live",
  "new_balance": 458,
  "new_promo_balance": 0
}`},5:{label:"S5 · SMM Boost",desc:"Place an SMM growth order (members, views, followers, likes) with target link.",body:`{
  "server": 5,
  "qty": 1000,
  "item": {
    "service_id": 1234,
    "link": "https://t.me/yourchannel",
    "price": 15
  }
}`,response:`{
  "success": true,
  "order_id": "SMM_77210",
  "provider_order_id": "884120",
  "phone": "https://t.me/yourchannel",
  "charged_amount": 15,
  "delivery_type": "smm_order",
  "new_balance": 525,
  "new_promo_balance": 0
}`},6:{label:"S6 · Multi-Route",desc:"Allocate a virtual number from Server 6 using service_code and server_code.",body:`{
  "server": 6,
  "item": {
    "service_code": "wa",
    "server_code": "India Server 3",
    "name": "WhatsApp",
    "price": 18
  }
}`,response:`{
  "success": true,
  "order_id": "85749201",
  "phone": "+919876543210",
  "delivery_type": "account_live",
  "new_balance": 482,
  "new_promo_balance": 0
}`},7:{label:"S7 · India Direct",desc:"Allocate a dedicated India SIM number from Server 7. Supports POST /orders/:id/next-sms and POST /orders/:id/reget.",body:`{
  "server": 7,
  "item": {
    "service_code": "whatsapp",
    "server_code": "1",
    "country_code": "22",
    "name": "WhatsApp",
    "price": 12
  }
}`,response:`{
  "success": true,
  "order_id": "XyZ123AbC456",
  "phone": "+919876543210",
  "delivery_type": "account_live",
  "new_balance": 488,
  "new_promo_balance": 0
}`}},F=()=>{const[r,f]=b.useState(()=>{try{return localStorage.getItem("krish_theme")!=="light"}catch{return!0}}),[i,g]=b.useState("curl"),[x,S]=b.useState(3),[y,j]=b.useState(3);b.useEffect(()=>{document.title="DaemonX API v1 — Virtual OTP & Telegram API Docs";const o=document.querySelector('meta[name="description"]');o&&o.setAttribute("content","REST API v1 and Webhooks documentation for Daemon OTP: virtual SMS OTPs, aged Telegram .session/TData accounts, and SMM orders.");const d=document.querySelector('link[rel="canonical"]');d&&d.setAttribute("href","https://daemonx.in/docs")},[]);const N=r?"#09090d":"#f8fafc",a=r?"#12121a":"#ffffff",t=r?"#232332":"#e2e8f0",l=r?"#ffffff":"#0f172a",n=r?"#a1a1aa":"#475569",p=r?"#71717a":"#64748b",c=r?"rgba(124,58,237,0.18)":"rgba(124,58,237,0.10)",s=r?"#c4b5fd":"#6d28d9",P=i==="curl"?`curl -s "${h}/balance" \\
  -H "X-API-Key: dk_live_YOUR_API_KEY"`:i==="python"?`import requests

res = requests.get(
    "${h}/balance",
    headers={"X-API-Key": "dk_live_YOUR_API_KEY"},
    timeout=10,
)
print(res.json())`:`const res = await fetch('${h}/balance', {
  headers: { 'X-API-Key': 'dk_live_YOUR_API_KEY' },
});
console.log(await res.json());`,u=k[x],T=i==="curl"?`curl -s "${h}${u.query}" \\
  -H "X-API-Key: dk_live_YOUR_API_KEY"`:i==="python"?`import requests

res = requests.get(
    "${h}${u.query}",
    headers={"X-API-Key": "dk_live_YOUR_API_KEY"},
    timeout=10,
)
print(res.json())`:`const res = await fetch('${h}${u.query}', {
  headers: { 'X-API-Key': 'dk_live_YOUR_API_KEY' },
});
console.log(await res.json());`,_=C[y];return e.jsxs("div",{style:{backgroundColor:N,color:l},className:"min-h-screen w-full transition-colors select-text",children:[e.jsxs("header",{style:{backgroundColor:r?"rgba(9,9,13,0.92)":"rgba(248,250,252,0.92)",borderColor:t},className:"sticky top-0 z-30 backdrop-blur-md border-b",children:[e.jsxs("div",{className:"max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-2",children:[e.jsxs("div",{className:"flex items-center gap-2.5 min-w-0",children:[e.jsx("div",{style:{backgroundColor:c,borderColor:r?"rgba(139,92,246,0.35)":"rgba(124,58,237,0.25)"},className:"w-8 h-8 rounded-xl border flex items-center justify-center shrink-0",children:e.jsx(I,{style:{color:s},className:"w-4 h-4"})}),e.jsxs("div",{className:"min-w-0",children:[e.jsx("div",{style:{color:l},className:"text-xs sm:text-sm font-extrabold tracking-tight truncate",children:"DaemonX API v1"}),e.jsx("div",{style:{color:p},className:"text-[10px] sm:text-[11px] truncate",children:"REST API & Webhooks · Servers 1–7"})]})]}),e.jsxs("div",{className:"flex items-center gap-2 shrink-0",children:[e.jsx("button",{type:"button",onClick:()=>f(o=>{const d=!o;try{localStorage.setItem("krish_theme",d?"dark":"light")}catch{}return d}),"aria-label":"Toggle theme",style:{backgroundColor:a,borderColor:t,color:l},className:"p-2 rounded-xl border cursor-pointer hover:opacity-80 transition-opacity",children:r?e.jsx(A,{className:"w-3.5 h-3.5 text-amber-400"}):e.jsx(M,{className:"w-3.5 h-3.5 text-violet-600"})}),e.jsxs("a",{href:"/daemonx-api-docs.md",download:"daemonx-api-docs.md",style:{backgroundColor:r?"rgba(124, 58, 237, 0.16)":"rgba(124, 58, 237, 0.10)",borderColor:r?"rgba(167, 139, 250, 0.45)":"rgba(124, 58, 237, 0.35)",color:r?"#c4b5fd":"#6d28d9"},className:"inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold whitespace-nowrap shrink-0 hover:opacity-85 transition-opacity",title:"Download full Markdown documentation for developers and AI assistants",children:[e.jsx(O,{className:"w-3.5 h-3.5"}),e.jsx("span",{className:"hidden sm:inline",children:"Download full .md file for AI"}),e.jsx("span",{className:"sm:hidden",children:".md for AI"})]}),e.jsxs("a",{href:"/",style:{backgroundColor:a,borderColor:t,color:l},className:"inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold whitespace-nowrap shrink-0 hover:opacity-85 transition-opacity",children:[e.jsx(q,{className:"w-3.5 h-3.5"}),e.jsx("span",{children:"Back to App"})]})]})]}),e.jsx("div",{style:{borderColor:t},className:"lg:hidden border-t px-4 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar",children:w.map(o=>e.jsx("a",{href:`#${o.id}`,style:{backgroundColor:a,borderColor:t,color:n},className:"px-2.5 py-1 rounded-lg border text-[11px] font-semibold whitespace-nowrap shrink-0",children:o.label},o.id))})]}),e.jsxs("div",{className:"max-w-6xl mx-auto px-4 py-6 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start",children:[e.jsxs("aside",{className:"hidden lg:block lg:col-span-3 sticky top-20 space-y-1",children:[e.jsx("div",{style:{color:p},className:"text-[10px] font-extrabold uppercase tracking-wider px-3 pb-1.5",children:"API Reference"}),w.map(o=>e.jsx("a",{href:`#${o.id}`,style:{color:n},className:"block px-3 py-2 rounded-xl text-xs font-semibold hover:bg-violet-500/10 transition-colors",children:o.label},o.id))]}),e.jsxs("main",{className:"lg:col-span-9 min-w-0 space-y-10 pb-14",children:[e.jsxs("div",{style:{borderColor:t},className:"pb-6 border-b space-y-2",children:[e.jsx("h1",{style:{color:l},className:"text-2xl sm:text-3xl font-extrabold tracking-tight",children:"DaemonX API v1 Documentation"}),e.jsx("p",{style:{color:n},className:"text-xs sm:text-sm leading-relaxed",children:"Automate virtual SMS OTP verification, aged Telegram .session/TData purchases, and SMM orders with REST endpoints and signed webhooks."})]}),e.jsxs("section",{id:"auth",className:"scroll-mt-28 lg:scroll-mt-20 space-y-4",children:[e.jsx("div",{className:"flex flex-wrap items-center gap-2",children:e.jsxs("span",{style:{backgroundColor:c,color:s},className:"inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold",children:[e.jsx(R,{className:"w-3.5 h-3.5"}),e.jsxs("span",{children:["Base URL: ",h]})]})}),e.jsx("h2",{style:{color:l},className:"text-xl sm:text-2xl font-extrabold tracking-tight",children:"Authentication & Rate Limits"}),e.jsxs("p",{style:{color:n},className:"text-xs sm:text-sm leading-relaxed",children:["Generate an API key in ",e.jsx("strong",{style:{color:l},children:"Settings → Developer API"}),". Include it in every request via"," ",e.jsx("code",{style:{backgroundColor:c,color:s},className:"px-1.5 py-0.5 rounded font-mono text-[11px] whitespace-nowrap",children:"X-API-Key"})," ","or"," ",e.jsx("code",{style:{backgroundColor:c,color:s},className:"px-1.5 py-0.5 rounded font-mono text-[11px] whitespace-nowrap",children:"Authorization: Bearer dk_live_..."}),". Default rate limit is ",e.jsx("strong",{style:{color:l},children:"60 req/min"})," enforced both"," ",e.jsx("strong",{style:{color:l},children:"per API key and per IP address"})," (headers:"," ",e.jsx("code",{style:{backgroundColor:c,color:s},className:"px-1.5 py-0.5 rounded font-mono text-[11px] whitespace-nowrap",children:"X-RateLimit-Limit"}),","," ",e.jsx("code",{style:{backgroundColor:c,color:s},className:"px-1.5 py-0.5 rounded font-mono text-[11px] whitespace-nowrap",children:"X-RateLimit-Remaining"}),")."]}),e.jsx("div",{className:"flex items-center gap-1.5",children:["curl","python","node"].map(o=>e.jsx("button",{type:"button",onClick:()=>g(o),style:{backgroundColor:i===o?"#7c3aed":a,borderColor:i===o?"#7c3aed":t,color:i===o?"#ffffff":n},className:"px-3 py-1 rounded-lg border text-[11px] font-bold uppercase cursor-pointer transition-colors",children:o},o))}),e.jsx(m,{title:`${i.toUpperCase()} · Quick Start`,code:P,isDark:r})]}),e.jsxs("section",{id:"balance",className:"scroll-mt-28 lg:scroll-mt-20 space-y-3",children:[e.jsx("h2",{style:{color:l},className:"text-lg sm:text-xl font-extrabold",children:"1. Account Balance"}),e.jsxs("div",{style:{backgroundColor:a,borderColor:t},className:"p-4 sm:p-5 rounded-2xl border space-y-3",children:[e.jsxs("div",{className:"flex items-center justify-between gap-2 flex-wrap",children:[e.jsxs("div",{className:"inline-flex items-center gap-2 flex-wrap",children:[e.jsx("span",{className:`px-2 py-0.5 rounded-md text-[11px] font-mono font-bold ${r?"bg-emerald-500/15 text-[#22c55e]":"bg-emerald-100 text-emerald-800"}`,children:"GET"}),e.jsx("code",{style:{color:l},className:"text-xs sm:text-sm font-mono font-bold",children:"/balance"})]}),e.jsx("span",{style:{backgroundColor:c,color:s},className:"px-2 py-0.5 rounded-md text-[10px] font-bold",children:"No Query Params · No Body"})]}),e.jsxs("p",{style:{color:n},className:"text-xs",children:["Returns your Main Balance, Promo Balance, and active INR/USDT conversion rate. Send only your ",e.jsx("code",{style:{color:s},className:"font-mono",children:"X-API-Key"})," header."]}),e.jsx(m,{title:"200 OK · JSON",isDark:r,code:`{
  "success": true,
  "user_id": 123456789,
  "balance": 540,
  "promo_balance": 20,
  "currency": "INR",
  "exchange_rate_usdt": 87
}`})]})]}),e.jsxs("section",{id:"services",className:"scroll-mt-28 lg:scroll-mt-20 space-y-3",children:[e.jsxs("h2",{style:{color:l},className:"text-lg sm:text-xl font-extrabold flex items-center gap-2",children:[e.jsx(E,{className:"w-5 h-5 text-[#8b5cf6]"}),e.jsx("span",{children:"2. List Services (Servers 1–7)"})]}),e.jsxs("div",{style:{backgroundColor:a,borderColor:t},className:"p-4 sm:p-5 rounded-2xl border space-y-4",children:[e.jsxs("div",{className:"flex items-center justify-between gap-2 flex-wrap",children:[e.jsxs("div",{className:"inline-flex items-center gap-2 flex-wrap",children:[e.jsx("span",{className:`px-2 py-0.5 rounded-md text-[11px] font-mono font-bold ${r?"bg-emerald-500/15 text-[#22c55e]":"bg-emerald-100 text-emerald-800"}`,children:"GET"}),e.jsx("code",{style:{color:l},className:"text-xs sm:text-sm font-mono font-bold break-all",children:"/services?server=1..5"})]}),e.jsx("span",{style:{backgroundColor:c,color:s},className:"px-2 py-0.5 rounded-md text-[10px] font-bold",children:"URL Query Params · No Request Body"})]}),e.jsxs("p",{style:{color:n},className:"text-xs leading-relaxed",children:["This is a ",e.jsx("strong",{style:{color:l},children:"GET"})," endpoint. Pass all parameters in the"," ",e.jsx("strong",{style:{color:l},children:"URL query string"})," (e.g."," ",e.jsx("code",{style:{color:s},className:"font-mono",children:"?server=3&search=whatsapp"}),") — do"," ",e.jsx("strong",{style:{color:l},children:"not"})," send a JSON request body."]}),e.jsxs("div",{style:{borderColor:t},className:"rounded-xl border overflow-hidden text-xs",children:[e.jsxs("div",{style:{backgroundColor:r?"#181824":"#f1f5f9",borderColor:t,color:p},className:"grid grid-cols-12 px-3 py-2 font-bold border-b",children:[e.jsx("div",{className:"col-span-4 sm:col-span-3",children:"Query Param"}),e.jsx("div",{className:"col-span-3 sm:col-span-2",children:"Required"}),e.jsx("div",{className:"col-span-5 sm:col-span-7",children:"Type & Description"})]}),[["server","Yes","int — 1 (TG Economy), 2 (Sessions), 3 (Fast OTP), 4 (Fresh SIM), or 5 (SMM)."],["search","No","string — Keyword filter (country on S1/S2; service/country on S3/S4; name/category/id on S5)."],["tier","No",'string (Server 2 only) — "good" (default) or "cheap".'],["platform","No","string (Server 5 only) — Platform slug filter (e.g. tg, ig, yt, tt, fb)."],["page","No","int (Server 5 only) — Page number starting at 1 (default 1)."],["limit","No","int — Max items returned (1–200 for S1–S4, 1–100 for S5; default 50)."]].map(([o,d,v])=>e.jsxs("div",{style:{borderColor:t},className:"grid grid-cols-12 px-3 py-2 border-b last:border-none gap-1",children:[e.jsx("div",{style:{color:s},className:"col-span-4 sm:col-span-3 font-mono font-bold break-words",children:o}),e.jsx("div",{style:{color:d==="Yes"?"#22c55e":p},className:"col-span-3 sm:col-span-2 font-semibold",children:d}),e.jsx("div",{style:{color:n},className:"col-span-5 sm:col-span-7",children:v})]},o))]}),e.jsx("div",{className:"flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1",children:[1,2,3,4,5,6,7].map(o=>e.jsx("button",{type:"button",onClick:()=>S(o),style:{backgroundColor:x===o?"#7c3aed":r?"#181824":"#f1f5f9",color:x===o?"#ffffff":n},className:"px-3 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors",children:k[o].label},o))}),e.jsxs("p",{style:{color:n},className:"text-xs leading-relaxed",children:[u.desc," ",e.jsx("span",{style:{color:s},className:"font-semibold",children:u.tip})]}),e.jsxs("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-3",children:[e.jsx(m,{title:`${i.toUpperCase()} · GET ${u.query}`,code:T,isDark:r}),e.jsx(m,{title:`Response (200 OK · Server ${x})`,code:u.response,isDark:r})]})]})]}),e.jsxs("section",{id:"buy",className:"scroll-mt-28 lg:scroll-mt-20 space-y-3",children:[e.jsxs("h2",{style:{color:l},className:"text-lg sm:text-xl font-extrabold flex items-center gap-2",children:[e.jsx(B,{className:"w-5 h-5 text-amber-400"}),e.jsx("span",{children:"3. Place Order (Servers 1–7)"})]}),e.jsxs("div",{style:{backgroundColor:a,borderColor:t},className:"p-4 sm:p-5 rounded-2xl border space-y-4",children:[e.jsxs("div",{className:"flex items-center justify-between gap-2 flex-wrap",children:[e.jsxs("div",{className:"inline-flex items-center gap-2 flex-wrap",children:[e.jsx("span",{className:`px-2 py-0.5 rounded-md text-[11px] font-mono font-bold ${r?"bg-[#7c3aed]/20 text-[#a78bfa]":"bg-violet-100 text-violet-800"}`,children:"POST"}),e.jsx("code",{style:{color:l},className:"text-xs sm:text-sm font-mono font-bold",children:"/orders/buy"})]}),e.jsx("span",{style:{backgroundColor:c,color:s},className:"px-2 py-0.5 rounded-md text-[10px] font-bold",children:"JSON Request Body · Content-Type: application/json"})]}),e.jsxs("p",{style:{color:n},className:"text-xs leading-relaxed",children:["This is a ",e.jsx("strong",{style:{color:l},children:"POST"})," endpoint. Send all parameters in a"," ",e.jsx("strong",{style:{color:l},children:"JSON Request Body"})," with header"," ",e.jsx("code",{style:{color:s},className:"font-mono",children:"Content-Type: application/json"})," (not as URL query parameters)."]}),e.jsxs("div",{style:{borderColor:t},className:"rounded-xl border overflow-hidden text-xs",children:[e.jsxs("div",{style:{backgroundColor:r?"#181824":"#f1f5f9",borderColor:t,color:p},className:"grid grid-cols-12 px-3 py-2 font-bold border-b",children:[e.jsx("div",{className:"col-span-4 sm:col-span-3",children:"JSON Field"}),e.jsx("div",{className:"col-span-3 sm:col-span-2",children:"Required"}),e.jsx("div",{className:"col-span-5 sm:col-span-7",children:"Type & Description"})]}),[["server","Yes","int — 1, 2, 3, 4, or 5."],["item","Yes","object — Service item fields copied from GET /services?server=... (varies by server; see tabs below)."],["qty","No","int — Quantity (default 1). Used for Server 2 bulk orders and Server 5 SMM quantity."],["tier","No",'string (Server 2 only) — "good" (default) or "cheap".'],["session_format","No",'string (Server 2 only) — "session" (default qty=1), "zip" (default qty>1), or "string".'],["webhook","No","boolean (Servers 3 & 4) — Force enable/disable webhook callback for this order."]].map(([o,d,v])=>e.jsxs("div",{style:{borderColor:t},className:"grid grid-cols-12 px-3 py-2 border-b last:border-none gap-1",children:[e.jsx("div",{style:{color:s},className:"col-span-4 sm:col-span-3 font-mono font-bold break-words",children:o}),e.jsx("div",{style:{color:d==="Yes"?"#22c55e":p},className:"col-span-3 sm:col-span-2 font-semibold",children:d}),e.jsx("div",{style:{color:n},className:"col-span-5 sm:col-span-7",children:v})]},o))]}),e.jsx("div",{className:"flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1",children:[1,2,3,4,5,6,7].map(o=>e.jsx("button",{type:"button",onClick:()=>j(o),style:{backgroundColor:y===o?"#7c3aed":r?"#181824":"#f1f5f9",color:y===o?"#ffffff":n},className:"px-3 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors",children:C[o].label},o))}),e.jsx("p",{style:{color:n},className:"text-xs",children:_.desc}),e.jsxs("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-3",children:[e.jsx(m,{title:"Request Body (JSON)",code:_.body,isDark:r}),e.jsx(m,{title:"Response (200 OK)",code:_.response,isDark:r})]}),y===2&&e.jsxs("p",{style:{color:p},className:"text-[11px] leading-relaxed",children:["Note: Server 2 (",e.jsx("code",{style:{color:s},className:"font-mono",children:"good"})," /"," ",e.jsx("code",{style:{color:s},className:"font-mono",children:"cheap"}),") is session-file delivery (Servers 1, 3, and 4 handle OTP delivery). Pass optional"," ",e.jsx("code",{style:{color:s},className:"font-mono",children:"session_format"}),":"," ",e.jsx("code",{style:{color:s},className:"font-mono",children:'"session"'})," (default for ",e.jsx("code",{style:{color:s},className:"font-mono",children:"qty=1"}),"),"," ",e.jsx("code",{style:{color:s},className:"font-mono",children:'"zip"'})," (default for ",e.jsx("code",{style:{color:s},className:"font-mono",children:"qty>1"}),"), or"," ",e.jsx("code",{style:{color:s},className:"font-mono",children:'"string"'})," (returns Telethon"," ",e.jsx("code",{style:{color:s},className:"font-mono",children:"session_string"})," /"," ",e.jsx("code",{style:{color:s},className:"font-mono",children:"session_strings"}),")."," ",e.jsx("code",{style:{color:s},className:"font-mono",children:"download_url"})," (e.g."," ",e.jsxs("code",{style:{color:s},className:"font-mono",children:["/api/session/download/","{phone}"]})," or"," ",e.jsxs("code",{style:{color:s},className:"font-mono",children:["/api/session/download_zip/","{order_id}"]}),") is relative to the root host (",e.jsx("code",{style:{color:s},className:"font-mono",children:"https://api.daemonx.in"}),", not ",e.jsx("code",{style:{color:s},className:"font-mono",children:"/api/v1"}),"). Pass"," ",e.jsx("code",{style:{color:s},className:"font-mono",children:"X-API-Key"})," or"," ",e.jsx("code",{style:{color:s},className:"font-mono",children:"Authorization: Bearer dk_live_..."}),"; logged-out sessions return ",e.jsx("strong",{style:{color:l},children:"410 Gone"}),"."]})]})]}),e.jsxs("section",{id:"orders",className:"scroll-mt-28 lg:scroll-mt-20 space-y-3",children:[e.jsx("h2",{style:{color:l},className:"text-lg sm:text-xl font-extrabold",children:"4. Order Status & Cancel"}),e.jsxs("div",{style:{backgroundColor:a,borderColor:t},className:"p-4 sm:p-5 rounded-2xl border space-y-3",children:[e.jsxs("div",{className:"flex items-center justify-between gap-2 flex-wrap",children:[e.jsxs("div",{className:"flex flex-wrap items-center gap-2",children:[e.jsxs("span",{className:"inline-flex items-center gap-1.5",children:[e.jsx("span",{className:`px-2 py-0.5 rounded-md text-[11px] font-mono font-bold ${r?"bg-emerald-500/15 text-[#22c55e]":"bg-emerald-100 text-emerald-800"}`,children:"GET"}),e.jsxs("code",{style:{color:l},className:"text-xs sm:text-sm font-mono font-bold",children:["/orders/","{order_id}"]})]}),e.jsx("span",{style:{color:p},className:"hidden sm:inline",children:"|"}),e.jsxs("span",{className:"inline-flex items-center gap-1.5",children:[e.jsx("span",{className:`px-2 py-0.5 rounded-md text-[11px] font-mono font-bold ${r?"bg-amber-500/15 text-amber-400":"bg-amber-100 text-amber-800"}`,children:"POST"}),e.jsxs("code",{style:{color:l},className:"text-xs sm:text-sm font-mono font-bold",children:["/orders/","{order_id}","/cancel"]})]})]}),e.jsx("span",{style:{backgroundColor:c,color:s},className:"px-2 py-0.5 rounded-md text-[10px] font-bold",children:"URL Path Param: order_id · No Body"})]}),e.jsxs("p",{style:{color:n},className:"text-xs",children:["Poll live OTP delivery or cancel a waiting Server 3/4/6/7 order for an instant atomic wallet refund (Server 7 enforces a 2-minute cancel window after purchase). For Server 5 (",e.jsx("code",{style:{color:s},className:"font-mono",children:"SMM_<id>"}),"), ",e.jsxs("code",{style:{color:s},className:"font-mono",children:["GET /orders/","{order_id}"]})," returns ",e.jsx("code",{style:{color:s},className:"font-mono",children:"status"}),", ",e.jsx("code",{style:{color:s},className:"font-mono",children:"quantity"}),", ",e.jsx("code",{style:{color:s},className:"font-mono",children:"link"}),", ",e.jsx("code",{style:{color:s},className:"font-mono",children:"charge"}),", ",e.jsx("code",{style:{color:s},className:"font-mono",children:"start_count"}),", and ",e.jsx("code",{style:{color:s},className:"font-mono",children:"remains"}),". For Server 7, you can also request a follow-up SMS (",e.jsxs("code",{style:{color:s},className:"font-mono",children:["POST /orders/","{order_id}","/next-sms"]}),") or re-order OTP on a closed number (",e.jsxs("code",{style:{color:s},className:"font-mono",children:["POST /orders/","{order_id}","/reget"]}),")."]}),e.jsxs("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-3",children:[e.jsx(m,{title:"GET /orders/998120",isDark:r,code:`{
  "success": true,
  "order_id": "998120",
  "status": "completed",
  "otp": "482910",
  "phone": "+919876543210",
  "server": "Server 3"
}`}),e.jsx(m,{title:"POST /orders/998120/cancel",isDark:r,code:`{
  "success": true,
  "order_id": "998120",
  "message": "Order cancelled successfully. ₹45 refunded to your balance.",
  "refund_amount": 45,
  "refunded_amount": 45,
  "new_balance": 540
}`}),e.jsx(m,{title:"POST /orders/{order_id}/next-sms (Server 7)",isDark:r,code:`{
  "success": true,
  "order_id": "XyZ123AbC456",
  "phone": "+919876543210",
  "status": "waiting",
  "message": "Next SMS requested. Polling for new code..."
}`}),e.jsx(m,{title:"POST /orders/{order_id}/reget (Server 7)",isDark:r,code:`{
  "success": true,
  "order_id": "NewOrder789",
  "phone": "+919876543210",
  "charged": 12,
  "new_balance": 476,
  "new_promo_balance": 0
}`})]}),e.jsxs("div",{className:"pt-2 space-y-2",children:[e.jsxs("h3",{style:{color:l},className:"text-xs sm:text-sm font-extrabold",children:["Order Status Values (",e.jsx("code",{style:{color:s},className:"font-mono",children:"status"}),")"]}),e.jsxs("div",{style:{borderColor:t},className:"rounded-xl border overflow-hidden text-xs",children:[e.jsxs("div",{style:{backgroundColor:r?"#181824":"#f1f5f9",borderColor:t,color:p},className:"grid grid-cols-12 px-3 py-2 font-bold border-b",children:[e.jsx("div",{className:"col-span-4 sm:col-span-3",children:"Status"}),e.jsx("div",{className:"col-span-3 sm:col-span-2",children:"Servers"}),e.jsx("div",{className:"col-span-5 sm:col-span-7",children:"Meaning"})]}),[["waiting","S1–S4, S6, S7","Order is active and polling for the incoming OTP code (otp is null)."],["completed","All (S1–S7)","OTP received or SMM/account order fully delivered."],["cancelled","All (S1–S7)","Order cancelled or expired before OTP delivery — wallet refunded (refunded: true)."],["logged_out","S2","Server 2 bot session has already been logged out (session_logged_out: true)."],["session_invalid","S2","Server 2 session was dead/revoked and auto-refunded (refunded: true)."],["pending","S5 (SMM)","SMM order queued and waiting for provider pickup."],["processing","S5 (SMM)","SMM order is actively running upstream (may also appear as in_progress)."],["partial","S5 (SMM)","SMM order partially delivered; remaining quantity is auto-refunded."],["failed","S5 (SMM)","SMM order failed upstream and wallet balance was auto-refunded."]].map(([o,d,v])=>e.jsxs("div",{style:{borderColor:t},className:"grid grid-cols-12 px-3 py-2 border-b last:border-none gap-1 items-start",children:[e.jsx("div",{style:{color:s},className:"col-span-4 sm:col-span-3 font-mono font-bold break-words",children:o}),e.jsx("div",{style:{color:p},className:"col-span-3 sm:col-span-2 font-semibold",children:d}),e.jsx("div",{style:{color:n},className:"col-span-5 sm:col-span-7",children:v})]},o))]})]})]})]}),e.jsxs("section",{id:"webhooks",className:"scroll-mt-28 lg:scroll-mt-20 space-y-3",children:[e.jsxs("h2",{style:{color:l},className:"text-lg sm:text-xl font-extrabold flex items-center gap-2",children:[e.jsx(L,{className:"w-5 h-5 text-amber-400"}),e.jsx("span",{children:"5. Real-Time Webhooks"})]}),e.jsxs("p",{style:{color:n},className:"text-xs sm:text-sm leading-relaxed",children:["Configure a ",e.jsx("strong",{style:{color:l},children:"Webhook URL"})," on your API key to receive signed"," ",e.jsx("code",{style:{backgroundColor:c,color:s},className:"px-1.5 py-0.5 rounded font-mono text-[11px]",children:"POST"})," ","callbacks (",e.jsx("code",{style:{backgroundColor:c,color:s},className:"px-1.5 py-0.5 rounded font-mono text-[11px]",children:"otp.received"}),","," ",e.jsx("code",{style:{backgroundColor:c,color:s},className:"px-1.5 py-0.5 rounded font-mono text-[11px]",children:"order.cancelled"}),") routed strictly to the key used to place the order. Verify"," ",e.jsx("code",{style:{backgroundColor:c,color:s},className:"px-1.5 py-0.5 rounded font-mono text-[11px] whitespace-nowrap",children:"X-Daemon-Signature"})," ","with that key's Webhook Secret. Optionally pass"," ",e.jsx("code",{style:{backgroundColor:c,color:s},className:"px-1.5 py-0.5 rounded font-mono text-[11px]",children:'"webhook": true | false'})," ","in ",e.jsx("code",{style:{backgroundColor:c,color:s},className:"px-1.5 py-0.5 rounded font-mono text-[11px]",children:"POST /orders/buy"})," to require or opt out per order."]}),e.jsx(m,{title:"Webhook Payload (otp.received)",isDark:r,code:`{
  "event": "otp.received",
  "timestamp": "2026-11-30T13:45:00Z",
  "data": {
    "order_id": "998120",
    "server": 3,
    "phone": "+919876543210",
    "otp": "482910",
    "status": "completed"
  }
}`}),e.jsxs("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-3",children:[e.jsx(m,{title:"Python · Verify Signature",isDark:r,code:`import hmac, hashlib

def verify(secret: str, body: bytes, sig: str | None) -> bool:
    exp = "sha256=" + hmac.new(
        secret.encode(), body, hashlib.sha256
    ).hexdigest()
    return hmac.compare_digest(exp, sig or "")`}),e.jsx(m,{title:"Node.js · Verify Signature",isDark:r,code:`import crypto from 'crypto';

export function verify(secret, body, sig) {
  const exp = 'sha256=' + crypto
    .createHmac('sha256', secret)
    .update(body).digest('hex');
  const a = Buffer.from(exp);
  const b = Buffer.from(sig || '');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}`})]})]}),e.jsxs("section",{id:"errors",className:"scroll-mt-28 lg:scroll-mt-20 space-y-3",children:[e.jsxs("h2",{style:{color:l},className:"text-lg sm:text-xl font-extrabold flex items-center gap-2",children:[e.jsx(D,{className:"w-5 h-5 text-red-400"}),e.jsx("span",{children:"6. HTTP Error Codes"})]}),e.jsxs("div",{style:{backgroundColor:a,borderColor:t},className:"rounded-2xl border overflow-hidden text-xs",children:[e.jsxs("div",{style:{backgroundColor:r?"#181824":"#f1f5f9",borderColor:t,color:p},className:"grid grid-cols-12 px-4 py-2.5 font-bold border-b",children:[e.jsx("div",{className:"col-span-3 sm:col-span-2",children:"Status"}),e.jsx("div",{className:"col-span-9 sm:col-span-10",children:"Meaning"})]}),[["200","Success — request completed."],["400","Bad Request — invalid payload or out of stock (auto-refunded)."],["401","Unauthorized — missing, invalid, or revoked API key."],["402","Payment Required — insufficient wallet balance."],["403","Forbidden — IP not in key allowlist or account suspended."],["404","Not Found — order ID does not exist or belongs to another user."],["410","Gone — Server 2 bot session has already been logged out and removed (download endpoints)."],["429","Rate Limit Exceeded — wait Retry-After seconds before retrying."]].map(([o,d])=>e.jsxs("div",{style:{borderColor:t},className:"grid grid-cols-12 px-4 py-2.5 border-b last:border-none",children:[e.jsx("div",{style:{color:s},className:"col-span-3 sm:col-span-2 font-mono font-bold",children:o}),e.jsx("div",{style:{color:n},className:"col-span-9 sm:col-span-10",children:d})]},o))]}),e.jsxs("div",{style:{backgroundColor:a,borderColor:t,color:n},className:"p-3.5 rounded-2xl border flex items-center gap-2.5 text-xs",children:[e.jsx(Y,{className:"w-4 h-4 text-[#22c55e] shrink-0"}),e.jsx("span",{children:"Manage API keys, IP allowlists, and webhooks inside Settings → Developer API."})]})]})]})]})]})};export{F as ApiDocsPage};
