require("dotenv").config();
const express = require("express");
const session = require("express-session");
const path = require("path");

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(express.json());
app.use(session({
  name: "kaizen.sid",
  secret: process.env.SESSION_SECRET || "development-only-change-this",
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 8 *  60 * 60 * 1000 }
}));

app.use(express.static(path.join(__dirname, "public")));

function requireLogin(req, res, next) {
  if (req.session && req.session.loggedIn) return next();
  return res.status(401).json({ error: "سجّل الدخول أولاً." });
}

function configCheck() {
  const required = ["PTERODACTYL_URL", "PTERODACTYL_CLIENT_API_KEY", "PTERODACTYL_SERVER_ID"];
  return required.filter(k => !process.env[k] || process.env[k].includes("replace_me") || process.env[k].includes("example.com") || process.env[k].includes("your-server"));
}

async function panelRequest(endpoint, method = "GET", body) {
  const missing = configCheck();
  if (missing.length) {
    const err = new Error("لم يتم ربط لوحة الاستضافة بعد. أكمل إعدادات Pterodactyl في ملف البيئة.");
    err.status = 503;
    throw err;
  }
  const root = process.env.PTERODACTYL_URL.replace(/\/+$/, "");
  const response = await fetch(`${root}/api/client/servers/${encodeURIComponent(process.env.PTERODACTYL_SERVER_ID)}${endpoint}`, {
    method,
    headers: {
      "Authorization": `Bearer ${process.env.PTERODACTYL_CLIENT_API_KEY}`,
      "Accept": "Application/vnd.pterodactyl.v1+json",
      "Content-Type": "application/json"
    },
    body: body ? JSON.stringify(body) : undefined
  });
  if (!response.ok) {
    const msg = response.status === 401 || response.status === 403
      ? "مفتاح API غير صحيح أو لا يملك الصلاحية المطلوبة."
      : `لوحة الاستضافة ردّت بالرمز ${response.status}.`;
    const err = new Error(msg); err.status = response.status; throw err;
  }
  if (response.status === 204) return {};
  return response.json();
}

app.post("/api/login", (req, res) => {
  const password = process.env.KAIZEN_PASSWORD;
  if (!password) return res.status(503).json({ error: "اضبط KAIZEN_PASSWORD في إعدادات البيئة." });
  if (!req.body || req.body.password !== password) return res.status(401).json({ error: "كلمة المرور غير صحيحة." });
  req.session.loggedIn = true;
  res.json({ ok: true });
});

app.post("/api/logout", (req, res) => {
  req.session.destroy(() => res.json({ ok: true }));
});

app.get("/api/me", (req, res) => res.json({ loggedIn: !!req.session?.loggedIn }));

app.get("/api/config", requireLogin, (req, res) => {
  res.json({
    address: process.env.BEDROCK_ADDRESS || "غير مضبوط",
    port: process.env.BEDROCK_PORT || "19132",
    configured: configCheck().length === 0
  });
});

app.get("/api/resources", requireLogin, async (req, res) => {
  try {
    const data = await panelRequest("/resources");
    res.json(data.attributes || data);
  } catch (e) { res.status(e.status || 502).json({ error: e.message }); }
});

app.post("/api/power", requireLogin, async (req, res) => {
  const signal = req.body?.signal;
  if (!["start", "stop", "restart"].includes(signal)) return res.status(400).json({ error: "أمر غير صالح." });
  try {
    await panelRequest("/power", "POST", { signal });
    res.json({ ok: true, message: "تم إرسال الأمر إلى لوحة الاستضافة." });
  } catch (e) { res.status(e.status || 502).json({ error: e.message }); }
});

app.listen(PORT, () => console.log(`KAIZEN HOSTING listening on ${PORT}`));
