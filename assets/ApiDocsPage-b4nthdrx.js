import{j as e}from"./index-BEOkXsL9.js";import{r as p,ag as Z,x as Q,y as ee,ar as se,F as re,g as M,h as $,aR as oe,aS as te}from"./vendor-icons-CtK5djnY.js";import"./vendor-react-m38Bohxt.js";const F="https://api.daemonx.in/api/v1",K="daemonx_docs_theme";var q,L;const O=(((L=(q=import.meta)==null?void 0:q.env)==null?void 0:L.BASE_URL)||"/").replace(/\/$/,""),A=`${O}/`,ae=`${O}/daemonx-api-docs.md`,ne=`${O}/deamon-logo.png`,ie=[1,2,3,4,5,6,7],B=[{label:"Getting Started",items:[{id:"auth",label:"Authentication"}]},{label:"Endpoints",items:[{id:"balance",label:"Balance",method:"GET"},{id:"services",label:"List Services",method:"GET"},{id:"server1-filters",label:"Server 1 Filters",method:"GET/POST"},{id:"buy",label:"Place Order",method:"POST"},{id:"orders",label:"Order Status",method:"GET/POST"},{id:"server7-actions",label:"Server 7 Actions",method:"POST"}]},{label:"Events & Reference",items:[{id:"webhooks",label:"Webhooks"},{id:"errors",label:"Error Codes"}]}],ce=B.flatMap(a=>a.items.map(n=>n.id));function le(){try{const a=localStorage.getItem(K);if(a==="light"||a==="dark")return a}catch{}return typeof window<"u"&&window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}const de={canvas:"#FFFFFF",surface:"#F8FAFC",heading:"#0F172A",body:"#334155",secondary:"#53647C",accent:"#2563EB",accentSoft:"rgba(37, 99, 235, 0.08)",divider:"#E2E8F0",codeBg:"#F1F5F9",codeHeaderBg:"#E2E8F0",codeText:"#0F172A",getBadgeBg:"#DCFCE7",getBadgeText:"#166534",postBadgeBg:"#DBEAFE",postBadgeText:"#1E40AF",warnBg:"#FFFBEB",warnBorder:"#FDE68A",warnText:"#92400E"},me={canvas:"#000000",surface:"#0A0A0A",heading:"#FAFAFA",body:"#D4D4D4",secondary:"#A3A3A3",accent:"#93C5FD",accentSoft:"rgba(147, 197, 253, 0.12)",divider:"#262626",codeBg:"#050505",codeHeaderBg:"#111111",codeText:"#E5E5E5",getBadgeBg:"rgba(34, 197, 94, 0.16)",getBadgeText:"#86EFAC",postBadgeBg:"rgba(59, 130, 246, 0.18)",postBadgeText:"#93C5FD",warnBg:"rgba(245, 158, 11, 0.10)",warnBorder:"rgba(245, 158, 11, 0.35)",warnText:"#FCD34D"};async function R(a){var n;if((n=navigator.clipboard)!=null&&n.writeText)try{return await navigator.clipboard.writeText(a),!0}catch{}try{const r=document.createElement("textarea");r.value=a,r.setAttribute("readonly",""),r.style.position="fixed",r.style.opacity="0",r.style.pointerEvents="none",document.body.appendChild(r),r.select();const o=document.execCommand("copy");return document.body.removeChild(r),o}catch{return!1}}const Y={1:{label:"S1 · Economy TG",shortLabel:"S1 · TG",query:"/services?server=1&search=India&spam=no&twofa=yes&offline=7&sort=price_low&limit=20",desc:"Lists ready-to-login Telegram accounts from Server 1 by country. Supports optional per-request filter overrides (spam, geoblock, login_mail, premium, offline, twofa, published_from, published_to, sort) without mutating saved DB filters.",tip:"Copy country and price into POST /orders/buy → item, and optionally pass the same filters object.",response:`{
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
}`},2:{label:"S2 · Sessions",shortLabel:"S2 · Sessions",query:"/services?server=2&tier=good&search=India&limit=20",desc:"Lists Server 2 Telegram session stock grouped by country and account year. Pass tier=good (default) or tier=cheap.",tip:"Copy country, year, and price into POST /orders/buy → item (and set tier).",response:`{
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
}`},3:{label:"S3 · Fast OTP",shortLabel:"S3 · OTP",query:"/services?server=3&search=whatsapp&limit=20",desc:"Lists Server 3 instant virtual OTP services with service_code, server_code, and price.",tip:"Copy service_code, server_code, name, and price into POST /orders/buy → item.",response:`{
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
}`},4:{label:"S4 · Fresh SIM",shortLabel:"S4 · SIM",query:"/services?server=4&search=telegram&limit=20",desc:"Lists Server 4 private carrier SIM combinations with service_code, country_code, and operator_code.",tip:"Copy service_code, country_code, operator_code, name, and price into POST /orders/buy → item.",response:`{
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
}`},5:{label:"S5 · SMM Boost",shortLabel:"S5 · SMM",query:"/services?server=5&platform=tg&page=1&limit=20",desc:"Lists paginated Server 5 SMM services. Filter by platform (tg, ig, yt, tt, fb) or search, and paginate with page.",tip:"Copy id (as service_id) and price into POST /orders/buy → item, along with qty and link.",response:`{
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
}`},6:{label:"S6 · Multi-Route",shortLabel:"S6 · Multi",query:"/services?server=6&search=whatsapp&page=1&limit=20",desc:"Lists paginated Server 6 multi-route virtual OTP services. Also accepts server_code and country query filters.",tip:"Copy service_code, server_code, name, and price into POST /orders/buy → item.",response:`{
  "success": true,
  "server": 6,
  "page": 1,
  "has_more": true,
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
}`},7:{label:"S7 · India Direct",shortLabel:"S7 · India",query:"/services?server=7&search=whatsapp&page=1&limit=20",desc:"Lists paginated Server 7 dedicated India SIM routes. Also accepts server_code and country query filters.",tip:"Supports POST /orders/:id/next-sms and POST /orders/:id/reget. Strict 2-minute (120s) cancel cooldown applies.",response:`{
  "success": true,
  "server": 7,
  "page": 1,
  "has_more": true,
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
}`}},pe={1:{label:"S1 · Economy TG",desc:"Purchase a ready-to-login Telegram account from Server 1. Optional filters object overrides saved DB filters for this order.",body:`{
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
}`},2:{label:"S2 · Sessions",desc:'Session-file delivery (tiers: good / cheap). session_format accepts "session" (default qty=1), "zip" (default qty>1), or "string" (returns Telethon session_string / session_strings).',body:`{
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
}`},3:{label:"S3 · Fast OTP",desc:"Allocate a fast virtual OTP number. Poll /orders/{id} every 3–5s or receive webhook events.",body:`{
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
}`}};function T(a,n,r="GET",o){const t=`${F}${n}`;return a==="curl"?r==="POST"&&o?`curl -s -X POST "${t}" \\
  -H "X-API-Key: dk_live_YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '${o}'`:r==="POST"?`curl -s -X POST "${t}" \\
  -H "X-API-Key: dk_live_YOUR_API_KEY"`:`curl -s "${t}" \\
  -H "X-API-Key: dk_live_YOUR_API_KEY"`:a==="python"?r==="POST"&&o?`import requests

res = requests.post(
    "${t}",
    headers={"X-API-Key": "dk_live_YOUR_API_KEY"},
    json=${o.replace(/: true/g,": True").replace(/: false/g,": False").replace(/: null/g,": None")},
    timeout=15,
)
print(res.json())`:r==="POST"?`import requests

res = requests.post(
    "${t}",
    headers={"X-API-Key": "dk_live_YOUR_API_KEY"},
    timeout=15,
)
print(res.json())`:`import requests

res = requests.get(
    "${t}",
    headers={"X-API-Key": "dk_live_YOUR_API_KEY"},
    timeout=10,
)
print(res.json())`:r==="POST"&&o?`const res = await fetch('${t}', {
  method: 'POST',
  headers: {
    'X-API-Key': 'dk_live_YOUR_API_KEY',
    'Content-Type': 'application/json',
  },
  body: JSON.stringify(${o}),
});
console.log(await res.json());`:r==="POST"?`const res = await fetch('${t}', {
  method: 'POST',
  headers: { 'X-API-Key': 'dk_live_YOUR_API_KEY' },
});
console.log(await res.json());`:`const res = await fetch('${t}', {
  headers: { 'X-API-Key': 'dk_live_YOUR_API_KEY' },
});
console.log(await res.json());`}const G={curl:{badge:"cURL",darkColor:"#38BDF8",darkBg:"rgba(56, 189, 248, 0.14)",lightColor:"#0369A1",lightBg:"rgba(3, 105, 161, 0.10)"},python:{badge:"Python",darkColor:"#FACC15",darkBg:"rgba(250, 204, 21, 0.14)",lightColor:"#A16207",lightBg:"rgba(161, 98, 7, 0.10)"},node:{badge:"Node.js",darkColor:"#4ADE80",darkBg:"rgba(74, 222, 128, 0.14)",lightColor:"#15803D",lightBg:"rgba(21, 128, 61, 0.10)"},json:{badge:"JSON",darkColor:"#C4B5FD",darkBg:"rgba(196, 181, 253, 0.14)",lightColor:"#6D28D9",lightBg:"rgba(109, 40, 217, 0.10)"}};function xe(a,n,r){if(r)return r;const o=a.trimStart();return o.startsWith("{")||o.startsWith("[")||/response|payload|json/i.test(n)?"json":o.startsWith("import ")||o.includes("requests.")?"python":o.startsWith("const ")||o.includes("fetch(")?"node":"curl"}function ue(a,n,r){const o=r?"#7DD3FC":"#0369A1",t=r?"#86EFAC":"#15803D",c=r?"#FCD34D":"#B45309",m=r?"#F472B6":"#BE185D",h=r?"#60A5FA":"#1D4ED8",S=r?"#FBBF24":"#B45309",g=r?"#C4B5FD":"#7C3AED",j=r?"#38BDF8":"#0284C7",f=r?"#A3A3A3":"#64748B",s=n==="json"?/("(?:\\.|[^"\\])*")(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d+)?/g:n==="python"?/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\b(import|from|as|True|False|None|return|def|await|async)\b|\b(requests|print|json|get|post|timeout)\b|-?\d+(?:\.\d+)?/g:n==="node"?/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\b(const|let|var|await|async|return|true|false|null)\b|\b(fetch|console|log|JSON|stringify|json|headers|method|body)\b|-?\d+(?:\.\d+)?/g:/("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\b(curl|GET|POST|PUT|DELETE)\b|(\s-[sXHd]\b|\\$)/gm,v=[];let y=0,P=0,l;for(;(l=s.exec(a))!==null;){l.index>y&&v.push(a.slice(y,l.index));const _=l[0];let x;if(n==="json")if(l[1]){if(l[2]){v.push(e.jsx("span",{style:{color:o},children:l[1]},P++)),v.push(e.jsx("span",{style:{color:f},children:l[2]},P++)),y=s.lastIndex;continue}x=t}else l[3]?x=g:x=c;else n==="python"||n==="node"?l[1]?x=t:l[2]?x=m:l[3]?x=h:x=c:l[1]?x=t:l[2]==="curl"?x=j:l[2]?x=g:x=S;v.push(e.jsx("span",{style:{color:x},children:_},P++)),y=s.lastIndex}return y<a.length&&v.push(a.slice(y)),v}const b=({label:a,code:n,p:r,allowWrap:o=!0,language:t})=>{const[c,m]=p.useState("idle"),[h,S]=p.useState(!1),g=r.canvas==="#000000",j=xe(n,a,t),f=G[j],s=p.useMemo(()=>ue(n,j,g),[n,j,g]),v=async()=>{const y=await R(n);m(y?"copied":"error"),window.setTimeout(()=>m("idle"),1800)};return e.jsxs("div",{style:{backgroundColor:r.codeBg,borderColor:r.divider},className:"rounded-lg border overflow-hidden flex flex-col self-start w-full",children:[e.jsxs("div",{style:{backgroundColor:r.codeHeaderBg,borderColor:r.divider},className:"flex items-center justify-between gap-2 px-3 py-1.5 border-b",children:[e.jsxs("div",{className:"flex items-center gap-2 min-w-0",children:[e.jsx("span",{style:{backgroundColor:g?f.darkBg:f.lightBg,color:g?f.darkColor:f.lightColor},className:"px-1.5 py-0.5 rounded font-mono text-[11px] font-semibold shrink-0",children:f.badge}),e.jsx("span",{style:{color:r.secondary},className:"text-[12px] font-mono font-medium truncate",children:a})]}),e.jsxs("div",{className:"flex items-center gap-1 shrink-0",children:[o&&e.jsxs("button",{type:"button",onClick:()=>S(y=>!y),"aria-pressed":h,"aria-label":h?`Disable line wrapping for ${a}`:`Wrap lines for ${a}`,style:{color:h?r.accent:r.secondary,backgroundColor:h?r.accentSoft:"transparent"},className:"inline-flex items-center gap-1 min-h-[32px] px-2 rounded-md text-[12px] font-medium cursor-pointer transition-colors hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-500",children:[e.jsx(te,{className:"w-3.5 h-3.5"}),e.jsx("span",{className:"hidden sm:inline",children:"Wrap"})]}),e.jsxs("button",{type:"button",onClick:()=>void v(),"aria-label":`Copy ${a}`,style:{color:c==="copied"?r.getBadgeText:c==="error"?"#DC2626":r.body},className:"inline-flex items-center gap-1 min-h-[32px] px-2 rounded-md text-[12px] font-medium cursor-pointer transition-colors hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-500",children:[c==="copied"?e.jsx(M,{className:"w-3.5 h-3.5"}):e.jsx($,{className:"w-3.5 h-3.5"}),e.jsx("span",{children:c==="copied"?"Copied":c==="error"?"Failed":"Copy"})]})]})]}),e.jsx("pre",{tabIndex:0,"aria-label":a,style:{color:r.codeText},className:`p-4 text-[14px] leading-[22px] font-mono overflow-x-auto docs-code-scroll ${g?"docs-code-scroll-dark":"docs-code-scroll-light"} focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-blue-500 ${h?"whitespace-pre-wrap break-words":"whitespace-pre"}`,children:e.jsx("code",{children:s})})]})},I=({lang:a,onChange:n,p:r})=>{const o=r.canvas==="#000000";return e.jsx("div",{role:"group","aria-label":"Request language",style:{borderColor:r.divider,backgroundColor:r.surface},className:"inline-flex items-center gap-0.5 p-0.5 rounded-lg border",children:[{id:"curl",label:"cURL"},{id:"python",label:"Python"},{id:"node",label:"Node.js"}].map(t=>{const c=a===t.id,m=G[t.id];return e.jsx("button",{type:"button","aria-pressed":c,onClick:()=>n(t.id),style:{backgroundColor:c?o?m.darkBg:m.lightBg:"transparent",color:c?o?m.darkColor:m.lightColor:r.secondary,borderColor:c?o?m.darkColor:m.lightColor:"transparent"},className:"px-2.5 py-1 rounded-md border text-[12px] font-semibold cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-500",children:t.label},t.id)})})},D=({selected:a,onChange:n,p:r,label:o})=>e.jsxs("div",{className:"space-y-2",children:[e.jsx("div",{style:{color:r.secondary},className:"text-[12px] font-medium",children:o}),e.jsx("div",{role:"group","aria-label":o,className:"flex flex-wrap items-center gap-1.5",children:ie.map(t=>{const c=a===t;return e.jsx("button",{type:"button","aria-pressed":c,onClick:()=>n(t),style:{backgroundColor:c?r.accentSoft:r.surface,borderColor:c?r.accent:r.divider,color:c?r.accent:r.body},className:"px-2.5 py-1.5 rounded-md border text-[13px] font-medium cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-500",children:Y[t].shortLabel},t)})})]}),w=({method:a,p:n})=>{const r=a==="GET";return e.jsx("span",{style:{backgroundColor:r?n.getBadgeBg:n.postBadgeBg,color:r?n.getBadgeText:n.postBadgeText},className:"inline-flex items-center px-2 py-0.5 rounded font-mono text-[12px] font-semibold tracking-wide shrink-0",children:a})},N=({id:a,children:n,p:r})=>{const[o,t]=p.useState(!1),c=async()=>{const m=`${window.location.origin}${window.location.pathname}#${a}`;await R(m)&&(t(!0),window.setTimeout(()=>t(!1),1500))};return e.jsxs("div",{className:"flex items-center gap-2 group",children:[e.jsx("h2",{style:{color:r.heading},className:"text-[22px] leading-[30px] font-semibold tracking-tight",children:n}),e.jsx("button",{type:"button",onClick:()=>void c(),"aria-label":`Copy link to ${a} section`,style:{color:o?r.getBadgeText:r.secondary},className:"p-1.5 rounded-md opacity-60 group-hover:opacity-100 focus-visible:opacity-100 cursor-pointer transition-opacity focus-visible:outline-2 focus-visible:outline-blue-500",children:o?e.jsx(M,{className:"w-4 h-4"}):e.jsx(oe,{className:"w-4 h-4"})})]})},k=({caption:a,headers:n,rows:r,p:o})=>e.jsx("div",{style:{borderColor:o.divider},className:"w-full overflow-x-auto rounded-lg border",children:e.jsxs("table",{className:"w-full border-collapse text-left text-[14px] leading-[22px]",children:[e.jsx("caption",{className:"sr-only",children:a}),e.jsx("thead",{style:{backgroundColor:o.surface,borderColor:o.divider},className:"border-b",children:e.jsx("tr",{children:n.map(t=>e.jsx("th",{scope:"col",style:{color:o.secondary},className:"px-4 py-2.5 font-semibold whitespace-nowrap",children:t},t))})}),e.jsx("tbody",{children:r.map((t,c)=>e.jsx("tr",{style:{borderColor:o.divider},className:"border-b last:border-b-0 align-top",children:t.map((m,h)=>h===0?e.jsx("th",{scope:"row",style:{color:o.heading},className:"px-4 py-3 font-medium whitespace-nowrap",children:m},h):e.jsx("td",{style:{color:o.body},className:"px-4 py-3",children:m},h))},c))})]})}),be=()=>{const[a,n]=p.useState(le),[r,o]=p.useState("curl"),[t,c]=p.useState(3),[m,h]=p.useState("auth"),[S,g]=p.useState("idle"),j=p.useRef(null),f=a==="dark",s=f?me:de;p.useEffect(()=>{document.title="Daemon OTP API v1 — Virtual OTP & Telegram API Docs";const d=document.querySelector('meta[name="description"]');d&&d.setAttribute("content","REST API v1 and Webhooks documentation for Daemon OTP: virtual SMS OTPs, aged Telegram .session/TData accounts, and SMM orders across Servers 1–7.");const i=document.querySelector('link[rel="canonical"]');i&&i.setAttribute("href","https://daemonx.in/docs")},[]),p.useEffect(()=>{const d=()=>{const u=window.location.hash.replace(/^#/,"");if(!u)return;const C=document.getElementById(u);C&&(C.scrollIntoView({behavior:"auto",block:"start"}),h(u))},i=requestAnimationFrame(d);return window.addEventListener("hashchange",d),()=>{cancelAnimationFrame(i),window.removeEventListener("hashchange",d)}},[]),p.useEffect(()=>{if(typeof IntersectionObserver>"u")return;const d=new IntersectionObserver(i=>{var C;const u=i.filter(E=>E.isIntersecting).sort((E,J)=>E.boundingClientRect.top-J.boundingClientRect.top);(C=u[0])!=null&&C.target.id&&h(u[0].target.id)},{rootMargin:"-88px 0px -65% 0px",threshold:[0,.25]});return ce.forEach(i=>{const u=document.getElementById(i);u&&d.observe(u)}),()=>d.disconnect()},[]);const v=()=>{n(d=>{const i=d==="dark"?"light":"dark";try{localStorage.setItem(K,i)}catch{}return i})},y=async()=>{const d=await R(F);g(d?"copied":"error"),window.setTimeout(()=>g("idle"),1600)},P=d=>{h(d),j.current&&(j.current.open=!1)},l=Y[t],_=pe[t],x=p.useMemo(()=>T(r,"/balance","GET"),[r]),U=p.useMemo(()=>T(r,l.query,"GET"),[r,l.query]),H=p.useMemo(()=>T(r,"/orders/buy","POST",_.body),[r,_.body]),W=p.useMemo(()=>T(r,"/orders/998120","GET"),[r]),X=p.useMemo(()=>T(r,"/orders/998120/cancel","POST"),[r]),V=p.useMemo(()=>T(r,"/orders/XyZ123AbC456/next-sms","POST"),[r]),z=p.useMemo(()=>T(r,"/orders/XyZ123AbC456/reget","POST"),[r]);return e.jsxs("div",{style:{backgroundColor:s.canvas,color:s.body,colorScheme:f?"dark":"light",fontFamily:"'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"},className:"min-h-screen w-full transition-colors duration-150 select-text",children:[e.jsx("header",{style:{backgroundColor:f?"rgba(0, 0, 0, 0.94)":"rgba(255, 255, 255, 0.94)",borderColor:s.divider},className:"sticky top-0 z-30 border-b backdrop-blur-md",children:e.jsxs("div",{className:"max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-3",children:[e.jsxs("div",{className:"flex items-center gap-2.5 min-w-0",children:[e.jsxs("a",{href:A,style:{color:s.heading},className:"inline-flex items-center gap-2 font-semibold text-[15px] tracking-tight truncate hover:opacity-85",children:[e.jsx("img",{src:ne,alt:"Daemon OTP logo",className:"w-7 h-7 rounded-md object-contain bg-black p-0.5 shrink-0 border border-neutral-800",onError:d=>{const i=d.currentTarget;i.src.endsWith("deamon-logo.webp")||(i.src=`${O}/deamon-logo.webp`)}}),e.jsx("span",{className:"truncate",children:"Daemon OTP"})]}),e.jsx("span",{style:{color:s.divider},"aria-hidden":"true",children:"/"}),e.jsx("span",{style:{color:s.secondary},className:"text-[14px] font-medium whitespace-nowrap",children:"API v1"})]}),e.jsxs("div",{className:"flex items-center gap-2 shrink-0",children:[e.jsx("a",{href:A,style:{backgroundColor:f?"#FAFAFA":"#0F172A",color:f?"#000000":"#FFFFFF"},className:"inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-md text-[13px] font-medium whitespace-nowrap hover:opacity-90 transition-opacity focus-visible:outline-2 focus-visible:outline-blue-500",children:e.jsx("span",{children:"Get API Key"})}),e.jsxs("a",{href:ae,download:"daemonx-api-docs.md",style:{color:s.body,borderColor:s.divider,backgroundColor:s.surface},className:"inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-md border text-[13px] font-medium whitespace-nowrap hover:opacity-85 transition-opacity focus-visible:outline-2 focus-visible:outline-blue-500",title:"Download full Markdown reference for developers and AI tools",children:[e.jsx(Z,{className:"w-3.5 h-3.5 shrink-0"}),e.jsx("span",{className:"hidden sm:inline",children:"Download .md"}),e.jsx("span",{className:"sm:hidden",children:".md"})]}),e.jsx("button",{type:"button",onClick:v,"aria-label":f?"Switch documentation to light theme":"Switch documentation to dark theme",title:f?"Light theme":"Dark theme",style:{color:s.body,borderColor:s.divider,backgroundColor:s.surface},className:"inline-flex items-center justify-center w-[34px] h-[34px] rounded-md border cursor-pointer hover:opacity-85 transition-opacity focus-visible:outline-2 focus-visible:outline-blue-500",children:f?e.jsx(Q,{className:"w-4 h-4"}):e.jsx(ee,{className:"w-4 h-4"})}),e.jsxs("a",{href:A,style:{color:s.accent},className:"hidden md:inline-flex items-center gap-1 min-h-[34px] px-2 text-[13px] font-medium whitespace-nowrap hover:underline focus-visible:outline-2 focus-visible:outline-blue-500 rounded-md",children:[e.jsx(se,{className:"w-3.5 h-3.5 shrink-0"}),e.jsx("span",{children:"Dashboard"})]})]})]})}),e.jsxs("div",{className:"max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10",children:[e.jsxs("details",{ref:j,style:{borderColor:s.divider,backgroundColor:s.surface},className:"lg:hidden mb-8 rounded-lg border",children:[e.jsxs("summary",{style:{color:s.heading},className:"flex items-center justify-between px-4 py-3 text-[14px] font-medium cursor-pointer list-none",children:[e.jsx("span",{children:"On this page"}),e.jsx(re,{className:"w-4 h-4 opacity-70"})]}),e.jsx("nav",{"aria-label":"API sections",style:{borderColor:s.divider},className:"border-t px-4 py-3 space-y-4",children:B.map(d=>e.jsxs("div",{className:"space-y-1",children:[e.jsx("div",{style:{color:s.secondary},className:"text-[12px] font-semibold uppercase tracking-wider",children:d.label}),e.jsx("ul",{className:"space-y-0.5",children:d.items.map(i=>{const u=m===i.id;return e.jsx("li",{children:e.jsxs("a",{href:`#${i.id}`,"aria-current":u?"location":void 0,onClick:()=>P(i.id),style:{color:u?s.accent:s.body,backgroundColor:u?s.accentSoft:"transparent"},className:"flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md text-[14px] leading-[21px]",children:[e.jsx("span",{children:i.label}),i.method&&e.jsx("span",{style:{color:s.secondary},className:"font-mono text-[11px]",children:i.method})]})},i.id)})})]},d.label))})]}),e.jsxs("div",{className:"lg:grid lg:grid-cols-[248px_minmax(0,1fr)] lg:gap-10",children:[e.jsx("aside",{className:"hidden lg:block",children:e.jsx("nav",{"aria-label":"API documentation navigation",className:"sticky top-24 space-y-6",children:B.map(d=>e.jsxs("div",{className:"space-y-1.5",children:[e.jsx("div",{style:{color:s.secondary},className:"px-2.5 text-[12px] font-semibold uppercase tracking-wider",children:d.label}),e.jsx("ul",{className:"space-y-0.5",children:d.items.map(i=>{const u=m===i.id;return e.jsx("li",{children:e.jsxs("a",{href:`#${i.id}`,"aria-current":u?"location":void 0,onClick:()=>P(i.id),style:{color:u?s.accent:s.body,backgroundColor:u?s.accentSoft:"transparent",borderLeftColor:u?s.accent:"transparent"},className:"flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-r-md border-l-2 text-[14px] leading-[21px] font-medium transition-colors hover:opacity-85 focus-visible:outline-2 focus-visible:outline-blue-500",children:[e.jsx("span",{className:"truncate",children:i.label}),i.method&&e.jsx("span",{style:{color:s.secondary},className:"font-mono text-[11px] shrink-0",children:i.method})]})},i.id)})})]},d.label))})}),e.jsxs("main",{className:"min-w-0 space-y-14 pb-20",children:[e.jsxs("header",{style:{borderColor:s.divider},className:"pb-10 border-b space-y-5",children:[e.jsxs("div",{className:"max-w-[70ch] space-y-3",children:[e.jsx("h1",{style:{color:s.heading},className:"text-[30px] leading-[38px] font-semibold tracking-tight",children:"Daemon OTP REST API Reference"}),e.jsx("p",{style:{color:s.body},className:"text-[16px] leading-[26px]",children:"Programmatic access to virtual SMS OTP numbers (Servers 3, 4, 6, 7), aged Telegram accounts and sessions (Servers 1, 2), and SMM growth services (Server 5) using your wallet balance in INR."})]}),e.jsx("div",{className:"flex flex-wrap items-center gap-3 pt-1",children:e.jsxs("div",{style:{backgroundColor:s.surface,borderColor:s.divider},className:"inline-flex items-center gap-2 max-w-full rounded-md border px-3 py-1.5",children:[e.jsx("span",{style:{color:s.secondary},className:"text-[12px] font-medium shrink-0",children:"Base URL"}),e.jsx("code",{style:{color:s.heading},className:"font-mono text-[14px] break-all select-all",children:F}),e.jsxs("button",{type:"button",onClick:()=>void y(),"aria-label":"Copy API base URL",style:{color:S==="copied"?s.getBadgeText:s.accent},className:"inline-flex items-center gap-1 min-h-[28px] px-1.5 rounded text-[12px] font-medium shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-500",children:[S==="copied"?e.jsx(M,{className:"w-3.5 h-3.5"}):e.jsx($,{className:"w-3.5 h-3.5"}),e.jsx("span",{children:S==="copied"?"Copied":S==="error"?"Failed":"Copy"})]})]})}),e.jsxs("dl",{className:"grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-[70ch] pt-2 text-[14px] leading-[21px]",children:[e.jsxs("div",{children:[e.jsx("dt",{style:{color:s.secondary},className:"text-[12px] font-medium",children:"Servers supported"}),e.jsx("dd",{style:{color:s.heading},className:"font-medium mt-0.5",children:"Servers 1–7 (JSON REST)"})]}),e.jsxs("div",{children:[e.jsx("dt",{style:{color:s.secondary},className:"text-[12px] font-medium",children:"Rate limit"}),e.jsx("dd",{style:{color:s.heading},className:"font-medium mt-0.5",children:"60 req/min per key & IP"})]}),e.jsxs("div",{children:[e.jsx("dt",{style:{color:s.secondary},className:"text-[12px] font-medium",children:"Webhooks"}),e.jsx("dd",{style:{color:s.heading},className:"font-medium mt-0.5",children:"HTTPS · HMAC-SHA256"})]})]})]}),e.jsxs("section",{id:"auth",style:{borderColor:s.divider},className:"scroll-mt-20 pb-12 border-b space-y-5",children:[e.jsxs("div",{className:"space-y-2 max-w-[70ch]",children:[e.jsx(N,{id:"auth",p:s,children:"Authentication"}),e.jsxs("p",{className:"text-[16px] leading-[26px]",children:["Create and manage API keys inside"," ",e.jsx("a",{href:A,style:{color:s.accent},className:"font-medium hover:underline",children:"Daemon OTP Dashboard → Settings → Developer API"}),". Pass your key on every request using either the"," ",e.jsx("code",{style:{color:s.heading},className:"font-mono text-[14px]",children:"X-API-Key"})," ","header or an"," ",e.jsx("code",{style:{color:s.heading},className:"font-mono text-[14px]",children:"Authorization: Bearer"})," ","header."]})]}),e.jsxs("div",{className:"flex flex-wrap items-center justify-between gap-3 max-w-[70ch]",children:[e.jsx(I,{lang:r,onChange:o,p:s}),e.jsx("span",{style:{color:s.secondary},className:"text-[13px]",children:"Keep keys secret — never expose them in browser code."})]}),e.jsxs("div",{className:"2xl:grid 2xl:grid-cols-[minmax(0,560px)_minmax(0,1fr)] 2xl:gap-8 space-y-5 2xl:space-y-0",children:[e.jsx("div",{className:"space-y-3 text-[15px] leading-[24px]",children:e.jsx(k,{caption:"Supported authentication headers",headers:["Header","Value"],rows:[[e.jsx("code",{className:"font-mono text-[13px]",children:"X-API-Key"},"x"),e.jsx("code",{className:"font-mono text-[13px]",children:"dk_live_YOUR_API_KEY"},"xv")],[e.jsx("code",{className:"font-mono text-[13px]",children:"Authorization"},"a"),e.jsx("code",{className:"font-mono text-[13px]",children:"Bearer dk_live_YOUR_API_KEY"},"av")]],p:s})}),e.jsx(b,{label:`Verify key · ${r==="node"?"Node.js":r==="python"?"Python":"cURL"}`,code:x,p:s})]})]}),e.jsxs("section",{id:"balance",style:{borderColor:s.divider},className:"scroll-mt-20 pb-12 border-b space-y-5",children:[e.jsxs("div",{className:"space-y-3 max-w-[70ch]",children:[e.jsx(N,{id:"balance",p:s,children:"Get Balance"}),e.jsxs("div",{className:"flex flex-wrap items-center gap-2.5",children:[e.jsx(w,{method:"GET",p:s}),e.jsx("code",{style:{color:s.heading},className:"font-mono text-[15px] leading-[22px] font-medium",children:"/balance"})]}),e.jsx("p",{className:"text-[16px] leading-[26px]",children:"Returns the API key owner's wallet balance, non-transferable promo balance, currency (INR), and current USDT exchange rate. Use this as your first smoke test after generating a key."})]}),e.jsxs("div",{className:"2xl:grid 2xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] 2xl:gap-6 2xl:items-start space-y-4 2xl:space-y-0",children:[e.jsx(b,{label:`Request · ${r==="node"?"Node.js":r==="python"?"Python":"cURL"}`,code:x,p:s}),e.jsx(b,{label:"Response · 200 OK",code:`{
  "success": true,
  "user_id": 123456789,
  "balance": 540,
  "promo_balance": 20,
  "currency": "INR",
  "exchange_rate_usdt": 87
}`,p:s})]})]}),e.jsxs("section",{id:"services",style:{borderColor:s.divider},className:"scroll-mt-20 pb-12 border-b space-y-6",children:[e.jsxs("div",{className:"space-y-3 max-w-[70ch]",children:[e.jsx(N,{id:"services",p:s,children:"List Services"}),e.jsxs("div",{className:"flex flex-wrap items-center gap-2.5",children:[e.jsx(w,{method:"GET",p:s}),e.jsx("code",{style:{color:s.heading},className:"font-mono text-[15px] leading-[22px] font-medium",children:"/services?server=1..7"})]}),e.jsxs("p",{className:"text-[16px] leading-[26px]",children:["Pass all parameters in the URL query string (no JSON body). The server selector below stays synced with ",e.jsx("a",{href:"#buy",style:{color:s.accent},className:"hover:underline",children:"Place Order"})," so you can follow one server end-to-end."]})]}),e.jsx(k,{caption:"GET /services query parameters",headers:["Parameter","Required","Type & Description"],rows:[[e.jsx("code",{className:"font-mono text-[13px]",children:"server"},"server"),"Required","integer — 1 (TG Economy), 2 (Sessions), 3 (Fast OTP), 4 (Fresh SIM), 5 (SMM), 6 (Multi-Route), or 7 (India Direct)."],[e.jsx("code",{className:"font-mono text-[13px]",children:"search"},"search"),"Optional","string — Keyword filter by country or service name."],[e.jsx("code",{className:"font-mono text-[13px]",children:"tier"},"tier"),"Optional",'string (Server 2 only) — "good" (default) or "cheap".'],[e.jsx("code",{className:"font-mono text-[13px]",children:"platform"},"platform"),"Optional","string (Server 5 only) — Platform slug filter (e.g. tg, ig, yt, tt, fb)."],[e.jsx("code",{className:"font-mono text-[13px]",children:"server_code"},"server_code"),"Optional","string (Servers 6 & 7) — Filter by route/server code."],[e.jsx("code",{className:"font-mono text-[13px]",children:"country"},"country"),"Optional","string (Servers 6 & 7) — Filter by country name or country_code."],[e.jsx("code",{className:"font-mono text-[13px]",children:"page"},"page"),"Optional","integer (Servers 5, 6, 7) — Page number starting at 1 (default 1)."],[e.jsx("code",{className:"font-mono text-[13px]",children:"limit"},"limit"),"Optional","integer — Max items returned (1–200; capped at 100 on Server 5; default 50)."]],p:s}),e.jsxs("div",{className:"space-y-4",children:[e.jsxs("div",{className:"flex flex-col sm:flex-row sm:items-end justify-between gap-4",children:[e.jsx(D,{selected:t,onChange:c,p:s,label:"Shared server example (synced with Place Order)"}),e.jsx(I,{lang:r,onChange:o,p:s})]}),e.jsxs("div",{className:"max-w-[70ch] space-y-1.5",children:[e.jsx("p",{className:"text-[15px] leading-[24px]",children:l.desc}),e.jsx("p",{style:{color:s.secondary},className:"text-[14px] leading-[21px]",children:l.tip})]}),e.jsxs("div",{className:"2xl:grid 2xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] 2xl:gap-6 2xl:items-start space-y-4 2xl:space-y-0",children:[e.jsx(b,{label:`Request · ${l.label}`,code:U,p:s}),e.jsx(b,{label:`Response · 200 OK · ${l.label}`,code:l.response,p:s})]})]})]}),e.jsxs("section",{id:"server1-filters",style:{borderColor:s.divider},className:"scroll-mt-20 pb-12 border-b space-y-5",children:[e.jsxs("div",{className:"space-y-3 max-w-[70ch]",children:[e.jsx(N,{id:"server1-filters",p:s,children:"Server 1 Filters & Stock Check"}),e.jsxs("div",{className:"flex flex-wrap items-center gap-2.5",children:[e.jsx(w,{method:"GET/POST",p:s}),e.jsx("code",{style:{color:s.heading},className:"font-mono text-[15px] leading-[22px] font-medium",children:"/server1/filters"})]}),e.jsxs("div",{className:"flex flex-wrap items-center gap-2.5",children:[e.jsx(w,{method:"GET",p:s}),e.jsx("code",{style:{color:s.heading},className:"font-mono text-[15px] leading-[22px] font-medium",children:"/server1/check?country=India"})]}),e.jsxs("p",{className:"text-[16px] leading-[26px]",children:["Read or persist your default Server 1 Telegram account filters via"," ",e.jsx("code",{className:"font-mono text-[14px]",children:"/server1/filters"}),", or check live filtered stock for a single country via ",e.jsx("code",{className:"font-mono text-[14px]",children:"/server1/check"}),". You may also pass these keys as query overrides on ",e.jsx("code",{className:"font-mono text-[14px]",children:"GET /services?server=1"})," ","or inside ",e.jsx("code",{className:"font-mono text-[14px]",children:"filters"})," on"," ",e.jsx("code",{className:"font-mono text-[14px]",children:"POST /orders/buy"}),"."]})]}),e.jsx(k,{caption:"Server 1 filter keys",headers:["Filter Key","Accepted Values"],rows:[[e.jsx("code",{className:"font-mono text-[13px]",children:"spam"},"spam"),'"no", "yes", or "any"'],[e.jsx("code",{className:"font-mono text-[13px]",children:"geoblock"},"geo"),'"no", "yes", or "any"'],[e.jsx("code",{className:"font-mono text-[13px]",children:"login_mail"},"mail"),'"yes", "no", or "any"'],[e.jsx("code",{className:"font-mono text-[13px]",children:"premium"},"prem"),'"yes", "no", or "any"'],[e.jsx("code",{className:"font-mono text-[13px]",children:"offline"},"off"),'"any" or integer days (1–3650)'],[e.jsx("code",{className:"font-mono text-[13px]",children:"twofa"},"twofa"),'"no", "yes", or "any"'],[e.jsx("code",{className:"font-mono text-[13px]",children:"published_from"},"pf"),'"any" or YYYY-MM-DD'],[e.jsx("code",{className:"font-mono text-[13px]",children:"published_to"},"pt"),'"any" or YYYY-MM-DD'],[e.jsx("code",{className:"font-mono text-[13px]",children:"sort"},"sort"),'"az", "price_low", "price_high", "stock_high", or "stock_low"']],p:s})]}),e.jsxs("section",{id:"buy",style:{borderColor:s.divider},className:"scroll-mt-20 pb-12 border-b space-y-6",children:[e.jsxs("div",{className:"space-y-3 max-w-[70ch]",children:[e.jsx(N,{id:"buy",p:s,children:"Place Order"}),e.jsxs("div",{className:"flex flex-wrap items-center gap-2.5",children:[e.jsx(w,{method:"POST",p:s}),e.jsx("code",{style:{color:s.heading},className:"font-mono text-[15px] leading-[22px] font-medium",children:"/orders/buy"})]}),e.jsx("p",{className:"text-[16px] leading-[26px]",children:"Purchases an account, session, virtual OTP number, or SMM order from Servers 1–7 and debits your balance atomically."})]}),e.jsx(k,{caption:"POST /orders/buy body fields",headers:["Field","Required","Type & Description"],rows:[[e.jsx("code",{className:"font-mono text-[13px]",children:"server"},"b-srv"),"Required","integer — 1, 2, 3, 4, 5, 6, or 7."],[e.jsx("code",{className:"font-mono text-[13px]",children:"item"},"b-item"),"Required","object — Service descriptor copied from GET /services (must include positive numeric price if provided)."],[e.jsx("code",{className:"font-mono text-[13px]",children:"qty"},"b-qty"),"Optional","integer — Positive integer (1–1,000,000; default 1). Servers 1, 3, 4, 6, 7 enforce qty = 1."],[e.jsx("code",{className:"font-mono text-[13px]",children:"tier"},"b-tier"),"Optional",'string (Server 2) — "good" (default) or "cheap".'],[e.jsx("code",{className:"font-mono text-[13px]",children:"session_format"},"b-sfmt"),"Optional",'string (Server 2) — "session" (default qty=1), "zip" (default qty>1), or "string" (returns session_string / session_strings).'],[e.jsx("code",{className:"font-mono text-[13px]",children:"filters"},"b-flt"),"Optional","object (Server 1) — Optional per-order filter override object using the 9 keys above."],[e.jsx("code",{className:"font-mono text-[13px]",children:"webhook"},"b-wh"),"Optional","boolean — Enables webhook watcher for Servers 3, 4, 6, 7. Returns HTTP 400 if true and key has no webhook_url."]],p:s}),e.jsxs("div",{className:"space-y-4",children:[e.jsxs("div",{className:"flex flex-col sm:flex-row sm:items-end justify-between gap-4",children:[e.jsx(D,{selected:t,onChange:c,p:s,label:"Shared server example (synced with List Services)"}),e.jsx(I,{lang:r,onChange:o,p:s})]}),e.jsx("p",{className:"text-[15px] leading-[24px] max-w-[70ch]",children:_.desc}),e.jsxs("div",{className:"2xl:grid 2xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] 2xl:gap-6 2xl:items-start space-y-4 2xl:space-y-0",children:[e.jsx(b,{label:`Request · ${_.label}`,code:H,p:s}),e.jsx(b,{label:`Response · 200 OK · ${_.label}`,code:_.response,p:s})]})]})]}),e.jsxs("section",{id:"orders",style:{borderColor:s.divider},className:"scroll-mt-20 pb-12 border-b space-y-6",children:[e.jsxs("div",{className:"space-y-3 max-w-[70ch]",children:[e.jsx(N,{id:"orders",p:s,children:"Order Status & Cancel"}),e.jsxs("div",{className:"flex flex-wrap items-center gap-2.5",children:[e.jsx(w,{method:"GET",p:s}),e.jsx("code",{style:{color:s.heading},className:"font-mono text-[15px] leading-[22px] font-medium",children:"/orders/:order_id"})]}),e.jsxs("div",{className:"flex flex-wrap items-center gap-2.5",children:[e.jsx(w,{method:"POST",p:s}),e.jsx("code",{style:{color:s.heading},className:"font-mono text-[15px] leading-[22px] font-medium",children:"/orders/:order_id/cancel"})]}),e.jsxs("p",{className:"text-[16px] leading-[26px]",children:["Poll OTP orders (Servers 3, 4, 6, 7) every 3–5 seconds until"," ",e.jsx("code",{className:"font-mono text-[14px]",children:"status"})," reaches"," ",e.jsx("code",{className:"font-mono text-[14px]",children:"completed"})," (with"," ",e.jsx("code",{className:"font-mono text-[14px]",children:"otp"}),") or"," ",e.jsx("code",{className:"font-mono text-[14px]",children:"cancelled"}),". For Server 5 SMM orders, pass the"," ",e.jsx("code",{className:"font-mono text-[14px]",children:"SMM_<id>"})," order ID."]})]}),e.jsxs("div",{className:"2xl:grid 2xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] 2xl:gap-6 2xl:items-start space-y-4 2xl:space-y-0",children:[e.jsx(b,{label:"Poll order status",code:W,p:s}),e.jsx(b,{label:"Cancel & refund order",code:X,p:s})]}),e.jsx(k,{caption:"Order status reference across Servers 1–7",headers:["Status","Servers","Meaning"],rows:[[e.jsx("code",{className:"font-mono text-[13px]",children:"waiting"},"st-w"),"3, 4, 6, 7","Number allocated; waiting for incoming SMS OTP."],[e.jsx("code",{className:"font-mono text-[13px]",children:"completed"},"st-c"),"1–7","Delivered (OTP code received for virtual numbers; SMM finished)."],[e.jsx("code",{className:"font-mono text-[13px]",children:"cancelled"},"st-x"),"3, 4, 5, 6, 7","Cancelled and refunded atomically where eligible."],[e.jsx("code",{className:"font-mono text-[13px]",children:"pending / processing"},"st-p"),"5","SMM order submitted to provider and actively fulfilling."],[e.jsx("code",{className:"font-mono text-[13px]",children:"partial"},"st-par"),"5","Partially fulfilled; remaining quantity tracked in remains."]],p:s})]}),e.jsxs("section",{id:"server7-actions",style:{borderColor:s.divider},className:"scroll-mt-20 pb-12 border-b space-y-5",children:[e.jsxs("div",{className:"space-y-3 max-w-[70ch]",children:[e.jsx(N,{id:"server7-actions",p:s,children:"Server 7 Actions"}),e.jsxs("div",{className:"flex flex-wrap items-center gap-2.5",children:[e.jsx(w,{method:"POST",p:s}),e.jsx("code",{style:{color:s.heading},className:"font-mono text-[15px] leading-[22px] font-medium",children:"/orders/:order_id/next-sms"})]}),e.jsxs("div",{className:"flex flex-wrap items-center gap-2.5",children:[e.jsx(w,{method:"POST",p:s}),e.jsx("code",{style:{color:s.heading},className:"font-mono text-[15px] leading-[22px] font-medium",children:"/orders/:order_id/reget"})]}),e.jsxs("div",{style:{backgroundColor:s.warnBg,borderColor:s.warnBorder,color:s.warnText},className:"rounded-lg border px-4 py-3 text-[14px] leading-[22px]",children:[e.jsx("strong",{children:"2-minute cancel cooldown:"})," Server 7 enforces a strict 120-second cooldown after purchase. Calling ",e.jsx("code",{className:"font-mono text-[13px]",children:"/cancel"})," earlier returns HTTP"," ",e.jsx("code",{className:"font-mono text-[13px]",children:"400"})," and does not refund."]})]}),e.jsxs("div",{className:"2xl:grid 2xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] 2xl:gap-6 2xl:items-start space-y-4 2xl:space-y-0",children:[e.jsx(b,{label:"Request next SMS (same active number)",code:V,p:s}),e.jsx(b,{label:"Re-OTP (new paid order on same number)",code:z,p:s})]})]}),e.jsxs("section",{id:"webhooks",style:{borderColor:s.divider},className:"scroll-mt-20 pb-12 border-b space-y-5",children:[e.jsxs("div",{className:"space-y-2 max-w-[70ch]",children:[e.jsx(N,{id:"webhooks",p:s,children:"Webhooks"}),e.jsxs("p",{className:"text-[16px] leading-[26px]",children:["Configure an HTTPS webhook URL on your API key (public IPs only). For virtual OTP orders on"," ",e.jsx("strong",{style:{color:s.heading},children:"Servers 3, 4, 6, and 7"}),", Daemon OTP dispatches signed"," ",e.jsx("code",{className:"font-mono text-[14px]",children:"POST"})," events:"]})]}),e.jsx(k,{caption:"Webhook event types",headers:["Event","Trigger"],rows:[[e.jsx("code",{className:"font-mono text-[13px]",children:"otp.received"},"ev-otp"),'OTP code arrived (status is "completed" and otp field is populated).'],[e.jsx("code",{className:"font-mono text-[13px]",children:"order.cancelled"},"ev-can"),'Order terminated (status is "cancelled", "logged_out", or "session_invalid").']],p:s}),e.jsx(b,{label:"Webhook payload · otp.received",code:`{
  "event": "otp.received",
  "order_id": "998120",
  "server": 3,
  "phone": "+919876543210",
  "otp": "482910",
  "status": "completed"
}`,p:s})]}),e.jsxs("section",{id:"errors",className:"scroll-mt-20 space-y-5",children:[e.jsxs("div",{className:"space-y-2 max-w-[70ch]",children:[e.jsx(N,{id:"errors",p:s,children:"Error Codes"}),e.jsxs("p",{className:"text-[16px] leading-[26px]",children:["Failed requests return ",e.jsx("code",{className:"font-mono text-[14px]",children:'{ "success": false, "error": "..." }'})," ","with standard HTTP status codes."]})]}),e.jsx(k,{caption:"HTTP error codes",headers:["Status","Meaning"],rows:[[e.jsx("code",{className:"font-mono text-[13px]",children:"400"},"400"),"Invalid parameter, unsupported server/filter, missing webhook_url when webhook=true, or Server 7 cancel before 2-minute cooldown."],[e.jsx("code",{className:"font-mono text-[13px]",children:"401"},"401"),"Missing, revoked, or invalid API key."],[e.jsx("code",{className:"font-mono text-[13px]",children:"402"},"402"),"Insufficient wallet balance to complete the purchase."],[e.jsx("code",{className:"font-mono text-[13px]",children:"404"},"404"),"Order not found or does not belong to this API key owner."],[e.jsx("code",{className:"font-mono text-[13px]",children:"429"},"429"),"Rate limit exceeded (60 requests/minute per key and IP)."],[e.jsx("code",{className:"font-mono text-[13px]",children:"500"},"500"),"Unexpected server or upstream provider error."]],p:s})]})]})]})]})]})};export{be as ApiDocsPage};
