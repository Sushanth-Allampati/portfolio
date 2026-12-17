const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

function roc(auc) {
  // Curve family y = 1 - (1 - x)^k has AUC = k / (k + 1), so k = auc / (1 - auc)
  const k = auc / (1 - auc), X = (x) => 30 + x * 280, Y = (y) => 290 - y * 280;
  const f = (x) => 1 - Math.pow(1 - x, k);
  let d = `M${X(0)},${Y(0)}`;
  for (let i = 1; i <= 80; i++) d += ` L${X(i / 80).toFixed(1)},${Y(f(i / 80)).toFixed(1)}`;
  $("curve").setAttribute("d", d);
  $("area").setAttribute("d", d + ` L${X(1)},${Y(0)} Z`);
  $("curve").style.setProperty("--len", Math.ceil($("curve").getTotalLength()) + 2);
  const move = () => {
    const x = $("thr").value / 100, y = f(x);
    $("dot").setAttribute("cx", X(x)); $("dot").setAttribute("cy", Y(y));
    $("readout").textContent = `Catches ${(y * 100).toFixed(0)}% of churners at ${(x * 100).toFixed(0)}% false alarms`;
  };
  $("thr").addEventListener("input", move); move();
}

function render(p) {
  document.title = `${p.name} | Data Scientist & Analyst`;
  $("name").textContent = p.name; $("title").textContent = p.title; $("summary").textContent = p.summary;
  $("auc").textContent = p.auc.toFixed(2);
  const links = $("links");
  for (const [label, href] of Object.entries(p.links)) { const a = el("a", "", label); a.href = href; a.target = "_blank"; a.rel = "noopener"; links.append(a); }
  const m = el("a", "", "Email me"); m.href = "mailto:" + p.email; links.append(m);
  roc(p.auc);

  p.stats.forEach(([n, l]) => { const s = el("div", "stat"); s.append(el("b", "", n), el("span", "", l)); $("stats").append(s); });

  p.projects.forEach((pr) => {
    const r = el("article", "proj"), a = el("div"), b = el("div"), ul = el("ul"), chips = el("div", "chips");
    a.append(el("h3", "", pr.name), el("p", "kind", pr.kind));
    pr.stack.forEach((s) => chips.append(el("span", "", s)));
    a.append(chips);
    const lk = el("a", "", "Live Demo"); lk.href = pr.link; lk.target = "_blank"; lk.rel = "noopener"; a.append(lk);
    pr.points.forEach((t) => ul.append(el("li", "", t))); b.append(ul);
    r.append(a, b); $("projects").append(r);
  });

  for (const [k, v] of Object.entries(p.skills)) $("skilllist").append(el("dt", "", k), el("dd", "", v.join(", ")));

  const bg = $("bg"), exp = el("div"), side = el("div");
  exp.append(el("h3", "", "Experience"));
  p.experience.forEach((x) => {
    const d = el("div"), s = el("strong", "", `${x.org}, ${x.when}`), t = el("p", "", `${x.role}. ${x.text} `);
    if (x.url && x.url !== "#") { const v = el("a", "", "Verify"); v.href = x.url; v.target = "_blank"; v.rel = "noopener"; t.append(v); }
    d.append(s, t); exp.append(d);
  }); const L = p.leadership, E = p.education, ul = el("ul");
  side.append(el("h3", "", "Leadership"));
  const ld = el("p"); const ls = el("strong", "", L.role); ld.append(ls, ` at ${L.org}. ${L.text}`); side.append(ld);
  side.append(el("h3", "", "Education"));
  const ed = el("p"); ed.append(el("strong", "", E.degree), ` at ${E.school}. ${E.grad}. ${E.cgpa}.`); side.append(ed);
  side.append(el("h3", "", "Certifications"));
  p.certs.forEach((c) => {
    const li = el("li", "", c.name + " ");
    if (c.url && c.url !== "#") { const v = el("a", "", "Verify"); v.href = c.url; v.target = "_blank"; v.rel = "noopener"; li.append(v); }
    ul.append(li);
  });
  side.append(ul);
  bg.append(exp, side);
  $("foot").textContent = `© ${new Date().getFullYear()} ${p.name}`;
}

fetch("/api/profile").then((r) => r.json()).then(render).catch(() => { $("summary").textContent = "Could not load profile data. Refresh to try again."; });

$("form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const f = e.target, st = $("status"), btn = f.querySelector("button");
  if (!f.checkValidity()) { st.textContent = "Check your name, a valid email, and a message of at least 10 characters."; return; }
  btn.disabled = true; st.textContent = "Sending…";
  try {
    const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(f))) });
    if (res.ok) { st.textContent = "Message sent. I’ll reply by email."; f.reset(); }
    else { const j = await res.json().catch(() => ({})); st.textContent = typeof j.detail === "string" ? j.detail : "Could not send. Check the fields and try again."; }
  } catch { st.textContent = "Network error. Try again in a moment."; }
  btn.disabled = false;
});

// circle that follows the mouse
(() => {
  if (matchMedia("(pointer:coarse) and (hover:none)").matches) return; // skip phones and tablets
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const c = document.createElement("div");
  c.id = "follower";
  c.style.cssText = "position:fixed;left:0;top:0;width:34px;height:34px;border-radius:50%;pointer-events:none;z-index:2147483647;opacity:0;" +
    "background:color-mix(in srgb,var(--blue) 22%,transparent);border:1.5px solid color-mix(in srgb,var(--blue) 55%,transparent);" +
    "transition:opacity .25s,scale .25s,background .25s;";
  document.body.append(c);
  let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
  addEventListener("pointermove", (e) => { if (e.pointerType === "touch") return; x = e.clientX; y = e.clientY; c.style.opacity = 1; });
  document.addEventListener("mouseleave", () => { c.style.opacity = 0; });
  document.addEventListener("mouseover", (e) => {
    const hot = !!(e.target.closest && e.target.closest("a,button,input,textarea,label"));
    c.style.scale = hot ? 1.9 : 1;
    c.style.background = `color-mix(in srgb,var(${hot ? "--mint" : "--blue"}) ${hot ? 25 : 22}%,transparent)`;
  });
  document.addEventListener("mousedown", () => { c.style.scale = 0.8; });
  document.addEventListener("mouseup", () => { c.style.scale = 1; });
  (function loop() {
    const k = calm ? 1 : 0.2;
    cx += (x - cx) * k; cy += (y - cy) * k;
    c.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
    requestAnimationFrame(loop);
  })();
  console.log("cursor follower ready");
})();