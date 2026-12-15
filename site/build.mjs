// Builds the site pages from videos/videos.json:
//   index.html               — home (bank + videos)
//   videos/<slug>/index.html — one page per video
// Run from the repo root:  node site/build.mjs
// Never touches the bank version folders (v1/, v2/, ...).
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";

const ROOT = new URL("..", import.meta.url).pathname;
const read = (p) => readFileSync(ROOT + p, "utf8");
const esc = (s = "") =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const LATEST = read("LATEST").trim(); // folder of the bank (always "bank")
const BANK_VERSION = JSON.parse(read(`${LATEST}/bank.config.json`)).version || "";
const catalog = JSON.parse(read(`${LATEST}/catalog.json`));
const motions = catalog.motions || [];
const hfCount = Array.isArray(catalog.hyperframes) ? catalog.hyperframes.length
  : (catalog.hyperframes && typeof catalog.hyperframes === "object" ? Object.keys(catalog.hyperframes).length : 0);
const catCount = Array.isArray(catalog.categories) ? catalog.categories.length
  : Object.keys(catalog.categories || {}).length;
const { videos = [] } = JSON.parse(read("videos/videos.json"));
const skillsList = existsSync(ROOT + "skills/skills.json") ? JSON.parse(read("skills/skills.json")).skills || [] : [];
const extList = existsSync(ROOT + "skills/skills.json") ? JSON.parse(read("skills/skills.json")).external || [] : [];
const guides = existsSync(ROOT + "skills/skills.json") ? JSON.parse(read("skills/skills.json")).guides || [] : [];
const tools = existsSync(ROOT + "site/tools.json") ? JSON.parse(read("site/tools.json")).items || [] : [];
const latestTool = tools.reduce((a, t) => (t.addedIn > a ? t.addedIn : a), "");
const newMotions = motions.filter((m) => m.addedIn === BANK_VERSION).length;
const newSkills = (catalog.skills || []).filter((x) => x.addedIn === BANK_VERSION).length;

import { createHash } from "node:crypto";
import { buildPortfolio } from "./portfolio.mjs";
const CSS_V = createHash("md5").update(readFileSync(ROOT + "site/site.css")).digest("hex").slice(0, 8);
const SITE = {
  name: "Mahmoud Ismail",
  title: "محمود إسماعيل · بنك الحركات والفيديوهات",
  desc: "بنك حركات موشن جاهزة بالكود، وصفحة لكل فيديو بعمله فيها الطريقة والأدوات. عشان Claude يعملك فيديوهات كأني أنا اللي عاملها.",
  instagram: "https://www.instagram.com/mahmoudismail.creative/",
  facebook: "https://www.facebook.com/mahmoudismail.creative/",
  linkedin: "https://www.linkedin.com/in/mahmoud-ismaiil",
  behance: "https://behance.net/mahmoud_ismaiil",
  youtube: "https://www.youtube.com/@mahmoudismail.creative",
  ytChannelId: "UCr3bRhAF_73LTxAiLluLcfw",
};
const YT_LIST = "UU" + SITE.ytChannelId.slice(2); // the channel's uploads (public videos, newest first)

const head = (title, desc, base) => `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<link rel="icon" type="image/png" sizes="64x64" href="${base}site/img/favicon-64.png">
<link rel="icon" type="image/png" sizes="32x32" href="${base}site/img/favicon-32.png">
<link rel="apple-touch-icon" href="${base}site/img/apple-touch-icon.png">
<link rel="stylesheet" href="${base}site/site.css?v=${CSS_V}">
</head>
<body>
<div class="wrap">`;

const header = (base, current) => `
<header class="top">
  <a class="logo" href="${base}" aria-label="الرئيسية"><img src="${base}site/img/logo-BK.svg" alt="Mahmoud Ismail" width="80" height="44"></a>
  <nav class="nav">
    <a href="${base}"${current === "home" ? ' aria-current="page"' : ""}>الصفحة الأساسية</a>
    <a href="${base}portfolio/"${current === "portfolio" ? ' aria-current="page"' : ""}>البورتفوليو</a>
    <a href="${base}${LATEST}/">بنك الحركات</a>
    <a href="${base}videos/"${current === "videos" ? ' aria-current="page"' : ""}>الفيديوهات</a>
    <a href="${base}skills/"${current === "skills" ? ' aria-current="page"' : ""}>السكيلز</a>
    <a href="${base}tools/"${current === "tools" ? ' aria-current="page"' : ""}>الأدوات</a>
  </nav>
</header>`;

const footer = () => `
<footer>
  <div class="links">
    <a href="${SITE.youtube}" target="_blank" rel="noopener">YouTube<small>@mahmoudismail.creative</small></a>
    <a href="${SITE.instagram}" target="_blank" rel="noopener">Instagram<small>@mahmoudismail.creative</small></a>
    <a href="${SITE.facebook}" target="_blank" rel="noopener">Facebook<small>@mahmoudismail.creative</small></a>
    <a href="${SITE.linkedin}" target="_blank" rel="noopener">LinkedIn<small>in/mahmoud-ismaiil</small></a>
    <a href="${SITE.behance}" target="_blank" rel="noopener">Behance<small>mahmoud_ismaiil</small></a>
  </div>
  <small>© ${new Date().getFullYear()} Mahmoud Ismail Creative</small>
</footer>
</div>
</body>
</html>
`;

const tagList = (v) => [...new Set((v.tools || []).map((t) => t.name))].slice(0, 4).map((n) => `<span class="tag">${esc(n)}</span>`).join("");

const videoCard = (v, i, pre = "videos/") => `
  <a class="vcard" href="${pre}${esc(v.slug)}/">
    <div class="thumb">
      ${v.poster ? `<img src="${pre}${esc(v.slug)}/${esc(v.poster)}" alt="" loading="lazy">` : ""}
      <span class="num">${String(videos.length - i).padStart(2, "0")}</span>
    </div>
    <div class="body">
      <h3>${esc(v.title)}</h3>
      <div class="tags">${tagList(v)}</div>
    </div>
  </a>`;

const seen = new Set();
const sampleCodes = [];
for (const m of motions) { if (!seen.has(m.category)) { seen.add(m.category); sampleCodes.push(m.code); } }
for (const m of motions) { if (sampleCodes.length >= 8) break; if (!sampleCodes.includes(m.code)) sampleCodes.push(m.code); }
sampleCodes.length = Math.min(sampleCodes.length, 8);

const home = `${head(SITE.title, SITE.desc, "")}
${header("", "home")}
<figure class="teaser">
  <video poster="site/teaser/poster.jpg" autoplay muted loop playsinline webkit-playsinline disablepictureinpicture preload="auto" width="1920" height="1080" aria-label="تيزر بنك الحركات — كل لقطة فيه حركة من البنك بكودها">
    <source src="site/teaser/teaser-720.mp4" type="video/mp4" media="(max-width: 900px)">
    <source src="site/teaser/teaser.mp4" type="video/mp4">
  </video>
</figure>
<script>(function(){var v=document.querySelector(".teaser video");if(!v)return;
v.muted=true;v.defaultMuted=true;v.setAttribute("muted","");
if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches){v.removeAttribute("autoplay");v.pause();return;}
function go(){var p=v.play();if(p&&p.catch)p.catch(function(){});}
go();v.addEventListener("loadeddata",go);
/* phones in low-power mode / in-app browsers block autoplay: start on the first touch or scroll */
["touchstart","pointerdown","scroll","keydown"].forEach(function(e){window.addEventListener(e,function h(){if(v.paused)go();window.removeEventListener(e,h);},{passive:true});});
document.addEventListener("visibilitychange",function(){if(!document.hidden&&v.paused)go();});})();</script>
<section class="hero">
  <img class="me" src="site/img/me.webp" alt="محمود إسماعيل" width="132" height="132">
  <div>
    <h1>خلّي Claude يعملك فيديوهات <u>كأني أنا اللي عاملها</u></h1>
    <p>أنا محمود، مصمم ومونتير. هنا هتلاقي بنك الحركات بتاعي، وكل فيديو بنزّله ليه صفحة فيها هو اتعمل إزاي وبأنهي أدوات.</p>
  </div>
</section>


<section class="news" aria-label="البورتفوليو">
  <div class="news-h"><b>موقعي الشخصي بقى هنا</b><span class="en" style="text-transform:none">Portfolio · CV</span></div>
  <div class="news-stats"><span><b>10+</b> سنين خبرة</span><span><b>60+</b> براند</span><span><b>51</b> صفحة شغل</span><span><b>110+</b> ريل</span></div>
  <ul><li>السي في والبورتفوليو وشغلي كله في صفحة واحدة: ريلز، وبراندات اشتغلت معاها، وخبرتي.</li></ul>
  <a class="btn ghost" href="portfolio/">شوف البورتفوليو ←</a>
</section>

${(catalog.highlights || []).length ? `<section class="news" aria-label="الجديد">
  <div class="news-h"><b>الجديد</b><span class="en" style="text-transform:none">BanKmotion ${esc(BANK_VERSION)} · ${esc(catalog.updated || "")}</span></div>
  <div class="news-stats">${newMotions ? `<span><b>+${newMotions}</b> حركة جديدة</span>` : ""}${newSkills ? `<span><b>+${newSkills}</b> سكيل</span>` : ""}${tools.length ? `<span><b>${tools.length}</b> أداة</span>` : ""}</div>
  <ul>${catalog.highlights.map((h) => `<li>${esc(h)}</li>`).join("")}</ul>
  <a class="btn ghost" href="${esc(LATEST)}/">شوف الجديد في البنك ←</a>
</section>` : ""}

<div class="sec"><h2>الأقسام</h2><span class="en">Sections</span></div>
<div class="sections">
  <a class="scard dark" href="${esc(LATEST)}/">
    <span class="en" style="text-transform:none">BanKmotion · ${esc(BANK_VERSION)}</span>
    <h3>بنك الحركات</h3>
    <p>حركات موشن جاهزة بالكود. كل حركة ليها كود تطلبه من Claude أو Codex.</p>
    <div class="nums"><span><b>${motions.length}</b> حركة</span>${(catalog.skills || []).length ? `<span><b>${catalog.skills.length}</b> سكيل</span>` : ""}${hfCount ? `<span><b>${hfCount}</b> HyperFrames</span>` : ""}</div>
    <span class="go">ادخل البنك ←</span>
  </a>
  <a class="scard" href="videos/">
    <span class="en">Videos</span>
    <h3>الفيديوهات</h3>
    <p>كل فيديو بنزّله ليه صفحة فيها الطريقة خطوة بخطوة، والأدوات والحركات اللي استخدمتها.</p>
    <div class="nums">${videos.length ? `<span><b>${videos.length}</b> فيديو</span>` : `<span>أول فيديو نازل قريب</span>`}</div>
    <span class="go">شوف الفيديوهات ←</span>
  </a>
  <a class="scard" href="skills/">
    <span class="en">Skills</span>
    <h3>السكيلز</h3>
    <p>سكيلز بعملها لـ Claude، تنزّلها وتركّبها وهو يشتغل بطريقتي: كاروسيل، موشن، وأكتر.</p>
    <div class="nums"><span><b>${skillsList.length + (catalog.skills || []).length + extList.reduce((a,k)=>a+13,0)}</b> سكيل</span></div>
    <span class="go">شوف السكيلز ←</span>
  </a>
  <a class="scard" href="tools/">
    <span class="en">Tools</span>
    <h3>الأدوات</h3>
    <p>الأدوات اللي بشتغل بيها مع البنك: للصوت والصور والـ3D والأنيميشن.</p>
    <div class="nums"><span><b>${tools.length}</b> أداة</span></div>
    <span class="go">شوف الأدوات ←</span>
  </a>
</div>

<div class="sec" id="youtube"><h2>قناة اليوتيوب</h2><span class="en">YouTube</span></div>
<section class="yt">
  <div class="yt-player" data-list="${YT_LIST}">
    <button type="button" class="yt-cover" aria-label="شغّل فيديوهات القناة">
      <span class="yt-play" aria-hidden="true"><svg width="30" height="34" viewBox="0 0 44 50"><path d="M4 2 L42 25 L4 48 Z" fill="currentColor"/></svg></span>
      <span class="yt-cap"><b>الفيديوهات الكبيرة</b><span>شرح كامل خطوة بخطوة، أحدث فيديو الأول</span></span>
    </button>
  </div>
  <div class="yt-card">
    <img class="me" src="site/img/me.webp" alt="" width="88" height="88">
    <div><b>Mahmoud Ismail Creative</b><span class="mono">@mahmoudismail.creative</span></div>
    <p>الشرح الطويل بنزّله على اليوتيوب: الفيديو كامل من الصفر لحد ما يطلع، وبعده الريلز على إنستجرام.</p>
    <a class="btn yt-sub" href="${SITE.youtube}?sub_confirmation=1" target="_blank" rel="noopener">اشترك في القناة</a>
    <a class="btn ghost" href="${SITE.youtube}/videos" target="_blank" rel="noopener">افتح القناة ↗</a>
  </div>
</section>
<script>(function(){var p=document.querySelector(".yt-player");if(!p)return;p.querySelector(".yt-cover").addEventListener("click",function(){
var f=document.createElement("iframe");f.src="https://www.youtube-nocookie.com/embed/videoseries?list="+p.dataset.list+"&autoplay=1&rel=0";
f.title="فيديوهات قناة Mahmoud Ismail Creative";f.allow="autoplay; encrypted-media; picture-in-picture; fullscreen";f.allowFullscreen=true;f.referrerPolicy="strict-origin-when-cross-origin";p.innerHTML="";p.appendChild(f);});})();</script>
${footer()}`;

writeFileSync(ROOT + "index.html", home);

// ---- videos page ----
const videosPage = `${head("الفيديوهات · " + SITE.name, "كل فيديو وطريقته والأدوات اللي اتعمل بيها.", "../")}
${header("../", "videos")}
<div class="pagehead"><span class="en">Videos · How they were made</span><h1>الفيديوهات</h1><p>كل فيديو بنزّله ليه صفحة فيها الفيديو، وطريقته خطوة بخطوة، والأدوات والحركات اللي استخدمتها.</p></div>
${videos.length
  ? `<div class="grid">${videos.map((v, i) => videoCard(v, i, "")).join("")}</div>`
  : `<div class="empty"><b>أول فيديو نازل قريب</b>أول ما ينزل هتلاقي صفحته هنا.</div>`}
${footer()}`;
writeFileSync(ROOT + "videos/index.html", videosPage);

// ---- tools page ----
mkdirSync(ROOT + "tools", { recursive: true });
const toolsPage = `${head("الأدوات · " + SITE.name, "الأدوات اللي بشتغل بيها مع البنك في الفيديوهات.", "../")}
${header("../", "tools")}
<div class="pagehead"><span class="en">Tools I use</span><h1>الأدوات</h1><p>الأدوات اللي بشتغل بيها مع البنك في الفيديوهات. السكيلز والحركات تلاقيها جوه <a href="../${esc(LATEST)}/">البنك</a>.</p></div>
<div class="tools">${tools.map((t) => `<a class="tool" href="${esc(t.url)}" target="_blank" rel="noopener"><span class="en">${esc(t.type)}${t.addedIn === latestTool && latestTool ? " · new" : ""}</span><b>${esc(t.name)}</b><span>${esc(t.use)}</span></a>`).join("")}</div>
${footer()}`;
writeFileSync(ROOT + "tools/index.html", toolsPage);
buildPortfolio({ ROOT, head, header, footer, SITE, esc });


// ---- skills ----
mkdirSync(ROOT + "skills", { recursive: true });
const extSkills = (catalog.skills || []);
const skillCard = (k) => `
  <a class="kcard" href="${esc(k.slug)}/">
    <div class="kthumb">${k.cover ? `<img src="${esc(k.slug)}/${esc(k.cover)}" alt="" loading="lazy">` : ""}</div>
    <div class="body"><span class="en">${esc(k.name)} · by ${esc(k.by || "")}</span><h3>${esc(k.title)}</h3><p>${esc(k.summary || "")}</p></div>
  </a>`;
const skillsPage = `${head("السكيلز · " + SITE.name, "سكيلز لـ Claude بتخليه يشتغل بطريقتي.", "../")}
${header("../", "skills")}
<div class="pagehead"><span class="en">Skills for Claude</span><h1>السكيلز</h1><p>السكيل ملف تعليمات بتركّبه في Claude، فيعرف يعمل حاجة معيّنة بطريقة ثابتة. دي السكيلز اللي عملتها، ومعاها اللي بستخدمها مع البنك.</p></div>
<div class="kgrid">${skillsList.map(skillCard).join("")}</div>
${guides.length ? `<div class="sec"><h2>مقالات</h2><span class="en">Guides</span></div>
<div class="kgrid">${guides.map((g) => `
  <a class="kcard" href="${esc(g.slug)}/">
    <div class="body"><span class="en">مقال · ${esc(g.date || "")}</span><h3>${esc(g.title)}</h3><p>${esc(g.summary || "")}</p></div>
  </a>`).join("")}</div>` : ""}
${extList.map((k) => `<div class="sec"><h2>${esc(k.name)}</h2><span class="en">by ${esc(k.by)} · ${esc(k.license)}</span></div>
<div class="extk"><p>${esc(k.summary)}</p><div class="tools">${(k.items||[]).map(([n,u]) => `<div class="tool"><span class="en">${esc(n)}</span><b dir="ltr" style="text-align:right">/${esc(n)}</b><span>${esc(u)}</span></div>`).join("")}</div>
<p><a class="btn" href="${esc(k.url)}" target="_blank" rel="noopener">الكود على GitHub ↗</a></p>${k.install ? `<div class="prompt mono" style="direction:ltr;text-align:left;font-size:14px">${esc(k.install)}</div>` : ""}</div>`).join("")}
${extSkills.length ? `<div class="sec"><h2>سكيلز بستخدمها مع البنك</h2><span class="en">From others</span></div>
<div class="tools">${extSkills.map((k) => `<a class="tool" href="${esc(k.url)}" target="_blank" rel="noopener"><span class="en">${esc(k.code)} · ${esc(k.by || "")}</span><b>${esc(k.name)}</b><span>${esc(k.description || "")}</span></a>`).join("")}</div>` : ""}
${footer()}`;
writeFileSync(ROOT + "skills/index.html", skillsPage);

for (const k of skillsList) {
  const dir = `skills/${k.slug}`;
  if (!existsSync(ROOT + dir)) { console.warn(`! missing folder ${dir}`); continue; }
  const deck = (d) => `<div class="deck"><div class="deck-h"><b>${esc(d.name)}</b><span>${esc(d.note || "")}</span></div>
    <div class="strip">${Array.from({ length: d.n }, (_, i) => `<img src="img/${esc(d.dir)}/slide-${String(i + 1).padStart(2, "0")}.jpg" alt="${esc(d.name)} ${i + 1}" loading="lazy">`).join("")}</div></div>`;
  const page = `${head(`${k.title} · ${SITE.name}`, k.summary || SITE.desc, "../../")}
${header("../../", "skills")}
<article class="kpage">
  <span class="en">${esc(k.name)} · ${esc(k.date || "")}</span>
  <h1>${esc(k.title)}</h1>
  ${k.summary ? `<p class="lead">${esc(k.summary)}</p>` : ""}
  <div class="kbtns">${k.zip ? `<a class="btn" href="${esc(k.zip)}" download>نزّل السكيل (zip) ↓</a>` : ""}${k.files ? `<a class="btn ghost" href="${esc(k.files)}SKILL.md" target="_blank" rel="noopener">اقرا SKILL.md</a>` : ""}</div>
  ${(k.decks || []).length ? `<h2>كاروسيلات طلعت منها</h2>${k.decks.map(deck).join("")}` : ""}
  ${(k.steps || []).length ? `<h2>بتشتغل إزاي</h2><div class="howto">${k.steps.map((s) => `<section><h3>${esc(s.h)}</h3><p>${esc(s.p)}</p></section>`).join("")}</div>` : ""}
  ${k.prompt ? `<h2>جرّبها كده</h2><div class="prompt">${esc(k.prompt)}</div>` : ""}
  ${(k.layouts || []).length ? `<h2>أنواع السلايدات</h2><div class="codes-inline">${k.layouts.map((l) => `<span class="mono">${esc(l)}</span>`).join("")}</div>` : ""}
  <h2>التركيب</h2>
  <ol class="steps">
    <li><div><b>نزّل الملف</b>دوس «نزّل السكيل» فوق، هينزل ملف ${esc(k.slug)}.zip.</div></li>
    <li><div><b>في تطبيق Claude</b>من الإعدادات، افتح جزء الـ Skills وارفع ملف الـ zip زي ما هو.</div></li>
    <li><div><b>في Claude Code</b>فك الضغط وحط فولدر ${esc(k.slug)} جوه <span class="mono">~/.claude/skills/</span>.</div></li>
    <li><div><b>ابدأ</b>اكتب لـ Claude الموضوع، وهو هيسألك عن البراند أول مرة بس.</div></li>
  </ol>
  ${(k.tools || []).length ? `<h2>الأدوات</h2><div class="tools">${k.tools.map((t) => `<a class="tool" href="${esc(t.url || "#")}" target="_blank" rel="noopener"><span class="en">${esc(t.type || "")}</span><b>${esc(t.name)}</b><span>${esc(t.use || "")}</span></a>`).join("")}</div>` : ""}
  <p><a class="back" href="../">→ كل السكيلز</a></p>
</article>
${footer()}`;
  writeFileSync(ROOT + dir + "/index.html", page);
}

// ---- guides (articles in the skills section) ----
const linkify = (t) => esc(t).replace(/(claude\.ai\/download)/g, '<a href="https://claude.ai/download" target="_blank" rel="noopener">$1</a>');
for (const g of guides) {
  const dir = `skills/${g.slug}`;
  mkdirSync(ROOT + dir, { recursive: true });
  const sec = (x) => `<section class="gsec"><h2>${esc(x.h)}</h2>
    ${x.p ? `<p>${esc(x.p)}</p>` : ""}
    ${(x.ol || []).length ? `<ol class="steps">${x.ol.map(([b, t]) => `<li><div><b>${esc(b)}</b>${linkify(t)}</div></li>`).join("")}</ol>` : ""}
    ${x.h3 ? `<h3>${esc(x.h3)}</h3>` : ""}
    ${(x.list || []).length ? `<ul class="glist">${x.list.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}
    ${x.prompt ? `<div class="prompt">${esc(x.prompt)}</div>` : ""}
    ${x.after ? `<p>${esc(x.after)}</p>` : ""}
  </section>`;
  const page = `${head(`${g.title} · ${SITE.name}`, g.summary || SITE.desc, "../../")}
${header("../../", "skills")}
<article class="kpage guide">
  <span class="en">مقال · ${esc(g.date || "")}</span>
  <h1>${esc(g.title)}</h1>
  ${g.summary ? `<p class="lead">${esc(g.summary)}</p>` : ""}
  ${(g.sections || []).map(sec).join("")}
  ${(g.sources || []).length ? `<p class="gsrc">المصادر: ${g.sources.map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>`).join(" · ")}</p>` : ""}
  <p><a class="back" href="../">→ كل السكيلز</a></p>
</article>
${footer()}`;
  writeFileSync(ROOT + dir + "/index.html", page);
}

const bankLink = (code) => `../../${LATEST}/#${encodeURIComponent(code)}`;

for (const v of videos) {
  const dir = `videos/${v.slug}`;
  if (!existsSync(ROOT + dir)) { console.warn(`! missing folder ${dir}`); continue; }
  const page = `${head(`${v.title} · ${SITE.name}`, v.summary || SITE.desc, "../../")}
${header("../../", "videos")}
<article class="vpage${v.youtube ? " wide" : ""}">
  <div class="player">
    ${v.youtube ? `<img src="${esc(v.poster)}" alt="${esc(v.title)}">` : `<video src="${esc(v.video)}" ${v.poster ? `poster="${esc(v.poster)}"` : ""} controls playsinline preload="metadata"></video>`}
  </div>
  <div>
    <span class="en">${esc(v.date || "")}</span>
    <h1>${esc(v.title)}</h1>
    ${v.summary ? `<p class="lead">${esc(v.summary)}</p>` : ""}

    ${(v.article || []).length ? `<h2>إزاي اتعمل</h2>
    <div class="howto">${v.article.map((s) => `<section>
      ${s.h ? `<h3>${esc(s.h)}</h3>` : ""}
      ${[].concat(s.p || []).map((p) => `<p>${esc(p)}</p>`).join("")}
      ${s.img ? `<figure><img src="${esc(s.img)}" alt="${esc(s.cap || "")}" loading="lazy">${s.cap ? `<figcaption>${esc(s.cap)}</figcaption>` : ""}</figure>` : ""}
    </section>`).join("")}</div>` : ""}

    ${v.youtube ? `<div class="yt-cta"><h2>عايز تتفرج على الفيديو كامل؟</h2><p>الفيديو كامل، بالصوت والشرح خطوة بخطوة، على قناة اليوتيوب.</p><p><a class="btn yt-sub" href="https://www.youtube.com/watch?v=${esc(v.youtube)}" target="_blank" rel="noopener">شاهد الفيديو على يوتيوب ↗</a> <a class="btn ghost" href="${SITE.youtube}?sub_confirmation=1" target="_blank" rel="noopener">اشترك في القناة</a></p></div>` : ""}

    ${(v.steps || []).length ? `<h2>الطريقة</h2>
    <ol class="steps">${v.steps.map((s) => `<li><div><b>${esc(s.title)}</b>${esc(s.text || "")}</div></li>`).join("")}</ol>` : ""}

    ${(v.tools || []).length ? `<h2>الأدوات</h2>
    <div class="tools">${v.tools.map((t) => `<a class="tool" href="${esc(t.url || "#")}" target="_blank" rel="noopener"><span class="en">${esc(t.type || "")}</span><b>${esc(t.name)}</b><span>${esc(t.use || "")}</span></a>`).join("")}</div>` : ""}

    ${(v.motions || []).length ? `<h2>الحركات من البنك</h2>
    <div class="codes-inline">${v.motions.map((c) => `<a class="mono" href="${bankLink(c)}">${esc(c)}</a>`).join("")}</div>` : ""}

    <p><a class="back" href="../">→ كل الفيديوهات</a></p>
  </div>
</article>
${footer()}`;
  writeFileSync(ROOT + dir + "/index.html", page);
}

console.log(`ok — home + ${videos.length} video page(s); bank → ${LATEST}/ ${BANK_VERSION} (${motions.length} motions)`);
