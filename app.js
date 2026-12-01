const $ = id => document.getElementById(id);
const loginBox = $("login"), dashboard = $("dashboard");
async function api(url, options={}) {
  const response = await fetch(url, {credentials:"same-origin", headers:{"Content-Type":"application/json"}, ...options});
  const data = await response.json().catch(()=>({}));
  if (!response.ok) throw new Error(data.error || "حدث خطأ في الاتصال.");
  return data;
}
function showDashboard(on) { loginBox.classList.toggle("hidden",on); dashboard.classList.toggle("hidden",!on); }
async function refresh() {
  try {
    const cfg = await api("/api/config");
    $("address").textContent = cfg.address; $("port").textContent = cfg.port;
    const r = await api("/api/resources");
    const state = r.current_state || "unknown";
    $("state").textContent = state === "running" ? "● يعمل" : state === "starting" ? "جارٍ التشغيل" : state === "offline" ? "متوقف" : state;
    $("statusText").textContent = state;
    $("cpu").textContent = `${Math.round(r.resources?.cpu_absolute || 0)}%`;
    const bytes = r.resources?.memory_bytes || 0;
    $("ram").textContent = `${(bytes/1024/1024).toFixed(0)} MB`;
    $("notice").textContent = "تم الاتصال بلوحة الاستضافة بنجاح.";
  } catch(e) {
    $("state").textContent = "غير متصل";
    $("notice").textContent = e.message;
  }
}
$("loginForm").addEventListener("submit", async e => {
  e.preventDefault(); $("loginMsg").textContent = "";
  try { await api("/api/login",{method:"POST",body:JSON.stringify({password:$("password").value})}); $("password").value=""; showDashboard(true); refresh(); }
  catch(err){ $("loginMsg").textContent=err.message; }
});
$("logout").addEventListener("click",async()=>{await api("/api/logout",{method:"POST"});showDashboard(false);});
document.querySelectorAll("[data-signal]").forEach(btn=>btn.addEventListener("click",async()=>{
  btn.disabled=true;
  try { const result=await api("/api/power",{method:"POST",body:JSON.stringify({signal:btn.dataset.signal})}); $("notice").textContent=result.message; setTimeout(refresh,1800); }
  catch(e){$("notice").textContent=e.message;}
  finally{btn.disabled=false;}
}));
$("copy").addEventListener("click",async()=>{
  try { await navigator.clipboard.writeText(`${$("address").textContent}:${$("port").textContent}`); $("notice").textContent="تم نسخ عنوان السيرفر."; }
  catch { $("notice").textContent="تعذر النسخ على هذا المتصفح."; }
});
(async()=>{try{const me=await api("/api/me");if(me.loggedIn){showDashboard(true);refresh();}}catch{} })();