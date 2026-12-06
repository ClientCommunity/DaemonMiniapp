import{j as e}from"./index-D2_B_h5A.js";import{r as f,aK as k,h as C,i as S,aj as P,K as A,ae as T,Z as I,ay as O,a as E,a7 as R,c as B,d as M}from"./vendor-icons-DL7235YD.js";import"./vendor-react-8Sn7webh.js";const u="https://api.daemonx.in/api/v1",v=[{id:"auth",label:"Authentication"},{id:"balance",label:"Balance"},{id:"services",label:"List Services"},{id:"buy",label:"Place Order"},{id:"orders",label:"Order Status & Cancel"},{id:"webhooks",label:"Webhooks"},{id:"errors",label:"Error Codes"}],i=({title:s,code:h,isDark:d})=>{const[y,m]=f.useState(!1),g=()=>{var t;const b=()=>{m(!0),setTimeout(()=>m(!1),1600)},c=()=>{try{const r=document.createElement("textarea");r.value=h,r.setAttribute("readonly",""),r.style.position="fixed",r.style.opacity="0",r.style.pointerEvents="none",document.body.appendChild(r),r.select();const a=document.execCommand("copy");document.body.removeChild(r),a&&b()}catch{}};(t=navigator.clipboard)!=null&&t.writeText?navigator.clipboard.writeText(h).then(b).catch(c):c()};return e.jsxs("div",{style:{backgroundColor:d?"#0d0d13":"#0f172a",borderColor:d?"#252533":"#1e293b"},className:"rounded-2xl border overflow-hidden shadow-sm",children:[e.jsxs("div",{style:{backgroundColor:d?"#15151f":"#1e293b",borderColor:d?"#252533":"#334155"},className:"flex items-center justify-between gap-2 px-3.5 py-2 border-b",children:[e.jsx("span",{style:{color:"#94a3b8"},className:"text-[11px] font-mono font-semibold truncate",children:s}),e.jsxs("button",{type:"button",onClick:g,style:{color:y?"#22c55e":"#c4b5fd"},className:"inline-flex items-center gap-1 text-[11px] font-bold shrink-0 cursor-pointer whitespace-nowrap",children:[y?e.jsx(B,{className:"w-3.5 h-3.5"}):e.jsx(M,{className:"w-3.5 h-3.5"}),e.jsx("span",{children:y?"Copied":"Copy"})]})]}),e.jsx("pre",{style:{color:"#e2e8f0"},className:"p-3.5 text-[11px] sm:text-xs font-mono overflow-x-auto leading-relaxed no-scrollbar",children:e.jsx("code",{children:h})})]})},N={1:{label:"S1 · Economy TG",desc:"Purchase ready-to-login Telegram accounts from Server 1 (LZT Economy).",body:`{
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
}`}},$=()=>{const[s,h]=f.useState(()=>{try{return localStorage.getItem("krish_theme")!=="light"}catch{return!0}}),[d,y]=f.useState("curl"),[m,g]=f.useState(3),b=s?"#09090d":"#f8fafc",c=s?"#12121a":"#ffffff",t=s?"#232332":"#e2e8f0",r=s?"#ffffff":"#0f172a",a=s?"#a1a1aa":"#475569",x=s?"#71717a":"#64748b",n=s?"rgba(124,58,237,0.18)":"rgba(124,58,237,0.10)",o=s?"#c4b5fd":"#6d28d9",w=d==="curl"?`curl -s "${u}/balance" \\
  -H "X-API-Key: dk_live_YOUR_API_KEY"`:d==="python"?`import requests

res = requests.get(
    "${u}/balance",
    headers={"X-API-Key": "dk_live_YOUR_API_KEY"},
    timeout=10,
)
print(res.json())`:`const res = await fetch('${u}/balance', {
  headers: { 'X-API-Key': 'dk_live_YOUR_API_KEY' },
});
console.log(await res.json());`,j=N[m];return e.jsxs("div",{style:{backgroundColor:b,color:r},className:"min-h-screen w-full transition-colors",children:[e.jsxs("header",{style:{backgroundColor:s?"rgba(9,9,13,0.92)":"rgba(248,250,252,0.92)",borderColor:t},className:"sticky top-0 z-30 backdrop-blur-md border-b",children:[e.jsxs("div",{className:"max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-2",children:[e.jsxs("div",{className:"flex items-center gap-2.5 min-w-0",children:[e.jsx("div",{style:{backgroundColor:n,borderColor:s?"rgba(139,92,246,0.35)":"rgba(124,58,237,0.25)"},className:"w-8 h-8 rounded-xl border flex items-center justify-center shrink-0",children:e.jsx(k,{style:{color:o},className:"w-4 h-4"})}),e.jsxs("div",{className:"min-w-0",children:[e.jsx("div",{style:{color:r},className:"text-xs sm:text-sm font-extrabold tracking-tight truncate",children:"DaemonX API v1"}),e.jsx("div",{style:{color:x},className:"text-[10px] sm:text-[11px] truncate",children:"REST API & Webhooks · Servers 1–5"})]})]}),e.jsxs("div",{className:"flex items-center gap-2 shrink-0",children:[e.jsx("button",{type:"button",onClick:()=>h(l=>{const p=!l;try{localStorage.setItem("krish_theme",p?"dark":"light")}catch{}return p}),"aria-label":"Toggle theme",style:{backgroundColor:c,borderColor:t,color:r},className:"p-2 rounded-xl border cursor-pointer hover:opacity-80 transition-opacity",children:s?e.jsx(C,{className:"w-3.5 h-3.5 text-amber-400"}):e.jsx(S,{className:"w-3.5 h-3.5 text-violet-600"})}),e.jsxs("a",{href:"/",style:{backgroundColor:c,borderColor:t,color:r},className:"inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold whitespace-nowrap shrink-0 hover:opacity-85 transition-opacity",children:[e.jsx(P,{className:"w-3.5 h-3.5"}),e.jsx("span",{children:"Back to App"})]})]})]}),e.jsx("div",{style:{borderColor:t},className:"lg:hidden border-t px-4 py-2 flex items-center gap-1.5 overflow-x-auto no-scrollbar",children:v.map(l=>e.jsx("a",{href:`#${l.id}`,style:{backgroundColor:c,borderColor:t,color:a},className:"px-2.5 py-1 rounded-lg border text-[11px] font-semibold whitespace-nowrap shrink-0",children:l.label},l.id))})]}),e.jsxs("div",{className:"max-w-6xl mx-auto px-4 py-6 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start",children:[e.jsxs("aside",{className:"hidden lg:block lg:col-span-3 sticky top-20 space-y-1",children:[e.jsx("div",{style:{color:x},className:"text-[10px] font-extrabold uppercase tracking-wider px-3 pb-1.5",children:"API Reference"}),v.map(l=>e.jsx("a",{href:`#${l.id}`,style:{color:a},className:"block px-3 py-2 rounded-xl text-xs font-semibold hover:bg-violet-500/10 transition-colors",children:l.label},l.id))]}),e.jsxs("main",{className:"lg:col-span-9 min-w-0 space-y-10 pb-14",children:[e.jsxs("section",{id:"auth",className:"scroll-mt-28 lg:scroll-mt-20 space-y-4",children:[e.jsx("div",{className:"flex flex-wrap items-center gap-2",children:e.jsxs("span",{style:{backgroundColor:n,color:o},className:"inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold",children:[e.jsx(A,{className:"w-3.5 h-3.5"}),e.jsxs("span",{children:["Base URL: ",u]})]})}),e.jsx("h2",{style:{color:r},className:"text-xl sm:text-2xl font-extrabold tracking-tight",children:"Authentication & Rate Limits"}),e.jsxs("p",{style:{color:a},className:"text-xs sm:text-sm leading-relaxed",children:["Generate an API key in ",e.jsx("strong",{style:{color:r},children:"Settings → Developer API"}),". Include it in every request via"," ",e.jsx("code",{style:{backgroundColor:n,color:o},className:"px-1.5 py-0.5 rounded font-mono text-[11px] whitespace-nowrap",children:"X-API-Key"})," ","or"," ",e.jsx("code",{style:{backgroundColor:n,color:o},className:"px-1.5 py-0.5 rounded font-mono text-[11px] whitespace-nowrap",children:"Authorization: Bearer dk_live_..."}),". Default rate limit is ",e.jsx("strong",{style:{color:r},children:"60 req/min"})," per key (headers:"," ",e.jsx("code",{style:{backgroundColor:n,color:o},className:"px-1.5 py-0.5 rounded font-mono text-[11px] whitespace-nowrap",children:"X-RateLimit-Limit"}),","," ",e.jsx("code",{style:{backgroundColor:n,color:o},className:"px-1.5 py-0.5 rounded font-mono text-[11px] whitespace-nowrap",children:"X-RateLimit-Remaining"}),")."]}),e.jsx("div",{className:"flex items-center gap-1.5",children:["curl","python","node"].map(l=>e.jsx("button",{type:"button",onClick:()=>y(l),style:{backgroundColor:d===l?"#7c3aed":c,borderColor:d===l?"#7c3aed":t,color:d===l?"#ffffff":a},className:"px-3 py-1 rounded-lg border text-[11px] font-bold uppercase cursor-pointer transition-colors",children:l},l))}),e.jsx(i,{title:`${d.toUpperCase()} · Quick Start`,code:w,isDark:s})]}),e.jsxs("section",{id:"balance",className:"scroll-mt-28 lg:scroll-mt-20 space-y-3",children:[e.jsx("h2",{style:{color:r},className:"text-lg sm:text-xl font-extrabold",children:"1. Account Balance"}),e.jsxs("div",{style:{backgroundColor:c,borderColor:t},className:"p-4 sm:p-5 rounded-2xl border space-y-3",children:[e.jsxs("div",{className:"inline-flex items-center gap-2 flex-wrap",children:[e.jsx("span",{className:`px-2 py-0.5 rounded-md text-[11px] font-mono font-bold ${s?"bg-emerald-500/15 text-[#22c55e]":"bg-emerald-100 text-emerald-800"}`,children:"GET"}),e.jsx("code",{style:{color:r},className:"text-xs sm:text-sm font-mono font-bold",children:"/balance"})]}),e.jsx("p",{style:{color:a},className:"text-xs",children:"Returns your Main Balance, Promo Balance, and active INR/USDT conversion rate."}),e.jsx(i,{title:"200 OK · JSON",isDark:s,code:`{
  "success": true,
  "user_id": 123456789,
  "balance": 540,
  "promo_balance": 20,
  "currency": "INR",
  "exchange_rate_usdt": 87
}`})]})]}),e.jsxs("section",{id:"services",className:"scroll-mt-28 lg:scroll-mt-20 space-y-3",children:[e.jsxs("h2",{style:{color:r},className:"text-lg sm:text-xl font-extrabold flex items-center gap-2",children:[e.jsx(T,{className:"w-5 h-5 text-[#8b5cf6]"}),e.jsx("span",{children:"2. List Services (Servers 1–5)"})]}),e.jsxs("div",{style:{backgroundColor:c,borderColor:t},className:"p-4 sm:p-5 rounded-2xl border space-y-4",children:[e.jsxs("div",{className:"inline-flex items-center gap-2 flex-wrap",children:[e.jsx("span",{className:`px-2 py-0.5 rounded-md text-[11px] font-mono font-bold ${s?"bg-emerald-500/15 text-[#22c55e]":"bg-emerald-100 text-emerald-800"}`,children:"GET"}),e.jsx("code",{style:{color:r},className:"text-xs sm:text-sm font-mono font-bold break-all",children:"/services?server=1..5"})]}),e.jsxs("div",{style:{borderColor:t},className:"rounded-xl border overflow-hidden text-xs",children:[e.jsxs("div",{style:{backgroundColor:s?"#181824":"#f1f5f9",borderColor:t,color:x},className:"grid grid-cols-12 px-3 py-2 font-bold border-b",children:[e.jsx("div",{className:"col-span-4 sm:col-span-3",children:"Param"}),e.jsx("div",{className:"col-span-3 sm:col-span-2",children:"Type"}),e.jsx("div",{className:"col-span-5 sm:col-span-7",children:"Description"})]}),[["server","int","Required. 1 (TG Economy), 2 (Sessions), 3 (Fast OTP), 4 (Fresh SIM), 5 (SMM)."],["search","string","Optional keyword filter (e.g. whatsapp, india)."],["tier","string","Server 2 only: good (default) or cheap."],["platform / page","string / int","Server 5 only: platform slug (tg, ig, yt...) & page number."],["limit","int","Max items returned (1–200 for Servers 1–4, 1–100 for Server 5; default 50)."]].map(([l,p,_])=>e.jsxs("div",{style:{borderColor:t},className:"grid grid-cols-12 px-3 py-2 border-b last:border-none gap-1",children:[e.jsx("div",{style:{color:o},className:"col-span-4 sm:col-span-3 font-mono font-bold break-words",children:l}),e.jsx("div",{style:{color:x},className:"col-span-3 sm:col-span-2 font-mono",children:p}),e.jsx("div",{style:{color:a},className:"col-span-5 sm:col-span-7",children:_})]},l))]}),e.jsx(i,{title:"200 OK · Server 3 Sample",isDark:s,code:`{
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
}`})]})]}),e.jsxs("section",{id:"buy",className:"scroll-mt-28 lg:scroll-mt-20 space-y-3",children:[e.jsxs("h2",{style:{color:r},className:"text-lg sm:text-xl font-extrabold flex items-center gap-2",children:[e.jsx(I,{className:"w-5 h-5 text-amber-400"}),e.jsx("span",{children:"3. Place Order (Servers 1–5)"})]}),e.jsxs("div",{style:{backgroundColor:c,borderColor:t},className:"p-4 sm:p-5 rounded-2xl border space-y-4",children:[e.jsxs("div",{className:"inline-flex items-center gap-2 flex-wrap",children:[e.jsx("span",{className:`px-2 py-0.5 rounded-md text-[11px] font-mono font-bold ${s?"bg-[#7c3aed]/20 text-[#a78bfa]":"bg-violet-100 text-violet-800"}`,children:"POST"}),e.jsx("code",{style:{color:r},className:"text-xs sm:text-sm font-mono font-bold",children:"/orders/buy"})]}),e.jsx("div",{className:"flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1",children:[1,2,3,4,5].map(l=>e.jsx("button",{type:"button",onClick:()=>g(l),style:{backgroundColor:m===l?"#7c3aed":s?"#181824":"#f1f5f9",color:m===l?"#ffffff":a},className:"px-3 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors",children:N[l].label},l))}),e.jsx("p",{style:{color:a},className:"text-xs",children:j.desc}),e.jsxs("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-3",children:[e.jsx(i,{title:"Request Body (JSON)",code:j.body,isDark:s}),e.jsx(i,{title:"Response (200 OK)",code:j.response,isDark:s})]}),m===2&&e.jsxs("p",{style:{color:x},className:"text-[11px] leading-relaxed",children:["Note: Server 2 (",e.jsx("code",{style:{color:o},className:"font-mono",children:"good"})," /"," ",e.jsx("code",{style:{color:o},className:"font-mono",children:"cheap"}),") is session-file delivery (Servers 1, 3, and 4 handle OTP delivery). Pass optional"," ",e.jsx("code",{style:{color:o},className:"font-mono",children:"session_format"}),":"," ",e.jsx("code",{style:{color:o},className:"font-mono",children:'"session"'})," (default for ",e.jsx("code",{style:{color:o},className:"font-mono",children:"qty=1"}),"),"," ",e.jsx("code",{style:{color:o},className:"font-mono",children:'"zip"'})," (default for ",e.jsx("code",{style:{color:o},className:"font-mono",children:"qty>1"}),"), or"," ",e.jsx("code",{style:{color:o},className:"font-mono",children:'"string"'})," (returns Telethon"," ",e.jsx("code",{style:{color:o},className:"font-mono",children:"session_string"})," /"," ",e.jsx("code",{style:{color:o},className:"font-mono",children:"session_strings"}),")."," ",e.jsx("code",{style:{color:o},className:"font-mono",children:"download_url"})," (e.g."," ",e.jsxs("code",{style:{color:o},className:"font-mono",children:["/api/session/download/","{phone}"]})," or"," ",e.jsxs("code",{style:{color:o},className:"font-mono",children:["/api/session/download_zip/","{order_id}"]}),") is relative to the root host (",e.jsx("code",{style:{color:o},className:"font-mono",children:"https://api.daemonx.in"}),", not ",e.jsx("code",{style:{color:o},className:"font-mono",children:"/api/v1"}),"). Pass"," ",e.jsx("code",{style:{color:o},className:"font-mono",children:"X-API-Key"})," or"," ",e.jsx("code",{style:{color:o},className:"font-mono",children:"Authorization: Bearer dk_live_..."}),"; logged-out sessions return ",e.jsx("strong",{style:{color:r},children:"410 Gone"}),"."]})]})]}),e.jsxs("section",{id:"orders",className:"scroll-mt-28 lg:scroll-mt-20 space-y-3",children:[e.jsx("h2",{style:{color:r},className:"text-lg sm:text-xl font-extrabold",children:"4. Order Status & Cancel"}),e.jsxs("div",{style:{backgroundColor:c,borderColor:t},className:"p-4 sm:p-5 rounded-2xl border space-y-3",children:[e.jsxs("div",{className:"flex flex-wrap items-center gap-2",children:[e.jsxs("span",{className:"inline-flex items-center gap-1.5",children:[e.jsx("span",{className:`px-2 py-0.5 rounded-md text-[11px] font-mono font-bold ${s?"bg-emerald-500/15 text-[#22c55e]":"bg-emerald-100 text-emerald-800"}`,children:"GET"}),e.jsxs("code",{style:{color:r},className:"text-xs sm:text-sm font-mono font-bold",children:["/orders/","{order_id}"]})]}),e.jsx("span",{style:{color:x},className:"hidden sm:inline",children:"|"}),e.jsxs("span",{className:"inline-flex items-center gap-1.5",children:[e.jsx("span",{className:`px-2 py-0.5 rounded-md text-[11px] font-mono font-bold ${s?"bg-amber-500/15 text-amber-400":"bg-amber-100 text-amber-800"}`,children:"POST"}),e.jsxs("code",{style:{color:r},className:"text-xs sm:text-sm font-mono font-bold",children:["/orders/","{order_id}","/cancel"]})]})]}),e.jsxs("p",{style:{color:a},className:"text-xs",children:["Poll live OTP delivery or cancel a waiting Server 3/4 order for an instant atomic wallet refund. For Server 5 (",e.jsx("code",{style:{color:o},className:"font-mono",children:"SMM_<id>"}),"), ",e.jsxs("code",{style:{color:o},className:"font-mono",children:["GET /orders/","{order_id}"]})," returns ",e.jsx("code",{style:{color:o},className:"font-mono",children:"status"}),", ",e.jsx("code",{style:{color:o},className:"font-mono",children:"quantity"}),", ",e.jsx("code",{style:{color:o},className:"font-mono",children:"link"}),", ",e.jsx("code",{style:{color:o},className:"font-mono",children:"charge"}),", ",e.jsx("code",{style:{color:o},className:"font-mono",children:"start_count"}),", and ",e.jsx("code",{style:{color:o},className:"font-mono",children:"remains"}),"."]}),e.jsxs("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-3",children:[e.jsx(i,{title:"GET /orders/998120",isDark:s,code:`{
  "success": true,
  "order_id": "998120",
  "status": "completed",
  "otp": "482910",
  "phone": "+919876543210",
  "server": "Server 3"
}`}),e.jsx(i,{title:"POST /orders/998120/cancel",isDark:s,code:`{
  "success": true,
  "order_id": "998120",
  "message": "Order cancelled successfully. ₹45 refunded to your balance.",
  "refund_amount": 45,
  "refunded_amount": 45,
  "new_balance": 540
}`})]})]})]}),e.jsxs("section",{id:"webhooks",className:"scroll-mt-28 lg:scroll-mt-20 space-y-3",children:[e.jsxs("h2",{style:{color:r},className:"text-lg sm:text-xl font-extrabold flex items-center gap-2",children:[e.jsx(O,{className:"w-5 h-5 text-amber-400"}),e.jsx("span",{children:"5. Real-Time Webhooks"})]}),e.jsxs("p",{style:{color:a},className:"text-xs sm:text-sm leading-relaxed",children:["Configure a ",e.jsx("strong",{style:{color:r},children:"Webhook URL"})," on your API key to receive signed"," ",e.jsx("code",{style:{backgroundColor:n,color:o},className:"px-1.5 py-0.5 rounded font-mono text-[11px]",children:"POST"})," ","callbacks (",e.jsx("code",{style:{backgroundColor:n,color:o},className:"px-1.5 py-0.5 rounded font-mono text-[11px]",children:"otp.received"}),","," ",e.jsx("code",{style:{backgroundColor:n,color:o},className:"px-1.5 py-0.5 rounded font-mono text-[11px]",children:"order.cancelled"}),") routed strictly to the key used to place the order. Verify"," ",e.jsx("code",{style:{backgroundColor:n,color:o},className:"px-1.5 py-0.5 rounded font-mono text-[11px] whitespace-nowrap",children:"X-Daemon-Signature"})," ","with that key's Webhook Secret. Optionally pass"," ",e.jsx("code",{style:{backgroundColor:n,color:o},className:"px-1.5 py-0.5 rounded font-mono text-[11px]",children:'"webhook": true | false'})," ","in ",e.jsx("code",{style:{backgroundColor:n,color:o},className:"px-1.5 py-0.5 rounded font-mono text-[11px]",children:"POST /orders/buy"})," to require or opt out per order."]}),e.jsx(i,{title:"Webhook Payload (otp.received)",isDark:s,code:`{
  "event": "otp.received",
  "timestamp": "2026-11-30T13:45:00Z",
  "data": {
    "order_id": "998120",
    "server": 3,
    "phone": "+919876543210",
    "otp": "482910",
    "status": "completed"
  }
}`}),e.jsxs("div",{className:"grid grid-cols-1 md:grid-cols-2 gap-3",children:[e.jsx(i,{title:"Python · Verify Signature",isDark:s,code:`import hmac, hashlib

def verify(secret: str, body: bytes, sig: str | None) -> bool:
    exp = "sha256=" + hmac.new(
        secret.encode(), body, hashlib.sha256
    ).hexdigest()
    return hmac.compare_digest(exp, sig or "")`}),e.jsx(i,{title:"Node.js · Verify Signature",isDark:s,code:`import crypto from 'crypto';

export function verify(secret, body, sig) {
  const exp = 'sha256=' + crypto
    .createHmac('sha256', secret)
    .update(body).digest('hex');
  const a = Buffer.from(exp);
  const b = Buffer.from(sig || '');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}`})]})]}),e.jsxs("section",{id:"errors",className:"scroll-mt-28 lg:scroll-mt-20 space-y-3",children:[e.jsxs("h2",{style:{color:r},className:"text-lg sm:text-xl font-extrabold flex items-center gap-2",children:[e.jsx(E,{className:"w-5 h-5 text-red-400"}),e.jsx("span",{children:"6. HTTP Error Codes"})]}),e.jsxs("div",{style:{backgroundColor:c,borderColor:t},className:"rounded-2xl border overflow-hidden text-xs",children:[e.jsxs("div",{style:{backgroundColor:s?"#181824":"#f1f5f9",borderColor:t,color:x},className:"grid grid-cols-12 px-4 py-2.5 font-bold border-b",children:[e.jsx("div",{className:"col-span-3 sm:col-span-2",children:"Status"}),e.jsx("div",{className:"col-span-9 sm:col-span-10",children:"Meaning"})]}),[["200","Success — request completed."],["400","Bad Request — invalid payload or out of stock (auto-refunded)."],["401","Unauthorized — missing, invalid, or revoked API key."],["402","Payment Required — insufficient wallet balance."],["403","Forbidden — IP not in key allowlist or account suspended."],["404","Not Found — order ID does not exist or belongs to another user."],["410","Gone — Server 2 bot session has already been logged out and removed (download endpoints)."],["429","Rate Limit Exceeded — wait Retry-After seconds before retrying."]].map(([l,p])=>e.jsxs("div",{style:{borderColor:t},className:"grid grid-cols-12 px-4 py-2.5 border-b last:border-none",children:[e.jsx("div",{style:{color:o},className:"col-span-3 sm:col-span-2 font-mono font-bold",children:l}),e.jsx("div",{style:{color:a},className:"col-span-9 sm:col-span-10",children:p})]},l))]}),e.jsxs("div",{style:{backgroundColor:c,borderColor:t,color:a},className:"p-3.5 rounded-2xl border flex items-center gap-2.5 text-xs",children:[e.jsx(R,{className:"w-4 h-4 text-[#22c55e] shrink-0"}),e.jsx("span",{children:"Manage API keys, IP allowlists, and webhooks inside Settings → Developer API."})]})]})]})]})]})};export{$ as ApiDocsPage};
