// Portfolio page (CV + portfolio + reels + experience + brands).
// Rebuilt from scratch in the layout of the old portfolio site. Data: site/profile.json, assets: portfolio/assets/.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";

export function buildPortfolio({ ROOT, head, header, footer, SITE, esc }) {
  const P = JSON.parse(readFileSync(ROOT + "site/profile.json", "utf8"));
  const brands = JSON.parse(readFileSync(ROOT + "portfolio/assets/brands.json", "utf8")).filter((f) => existsSync(ROOT + "portfolio/assets/brands/" + f));
  const cssV = createHash("md5").update(readFileSync(ROOT + "site/portfolio.css")).digest("hex").slice(0, 8);
  const N = (P.pages || readdirSync(ROOT + "portfolio/assets/pages").length);

  const ICON = {
    case: '<svg viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/></svg>',
    tag: '<svg viewBox="0 0 24 24"><path d="M3 12V4h8l10 10-8 8L3 12z"/><circle cx="7.5" cy="8.5" r="1.2"/></svg>',
    chart: '<svg viewBox="0 0 24 24"><path d="M5 20V10M12 20V4M19 20v-7"/></svg>',
  };
  const SOC = [
    ["Instagram", SITE.instagram, '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".6"/></svg>'],
    ["Facebook", SITE.facebook, '<svg viewBox="0 0 24 24"><path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z"/></svg>'],
    ["YouTube", SITE.youtube, '<svg viewBox="0 0 24 24"><rect x="2.5" y="5" width="19" height="14" rx="4"/><path d="M10 9l5 3-5 3z"/></svg>'],
    ["LinkedIn", SITE.linkedin, '<svg viewBox="0 0 24 24"><path d="M6 9v10M6 5.5v.1M11 19V9m0 4a4 4 0 0 1 8 0v6"/></svg>'],
    ["Behance", SITE.behance, "Bē"],
    ["WhatsApp", "https://wa.me/201143421144", '<svg viewBox="0 0 24 24"><path d="M4 20l1.3-4A8 8 0 1 1 8 18.7L4 20z"/><path d="M9 9c0 3 3 6 6 6l1.2-1.4-2-1-1 .6a4 4 0 0 1-2-2l.6-1-1-2L9 9z"/></svg>'],
    ["Email", "mailto:mahmoud_esma3il@hotmail.com", '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>'],
  ];

  const brandRow = (list) => list.map((f) => `<img src="assets/brands/${esc(f)}" alt="" decoding="async">`).join("");
  const half = Math.ceil(brands.length / 2);
  const r1 = brands.slice(0, half), r2 = brands.slice(half);

  const body = `
<div class="folio">
  <section class="f-hero" aria-label="Intro">
    <div class="f-hero-grid">
      <div class="f-dots" aria-hidden="true"></div>
      <div class="f-quote">
        <div class="f-qm" aria-hidden="true">“</div>
        <h2>${P.quote.map(esc).join("<br>")}<br><em>${esc(P.quoteAccent)}</em></h2>
        <div class="f-rule"></div>
        <p>${esc(P.quoteP)}</p>
        <div class="f-sign" aria-hidden="true">Mahmoud</div>
      </div>
      <div class="f-photo">
        <div class="f-frame" aria-hidden="true"></div>
        <img src="assets/hero-me.webp" alt="Mahmoud Ismail" width="512" height="808" fetchpriority="high">
      </div>
      <div class="f-title">
        <div class="f-eyebrow">${esc(P.eyebrow)}</div>
        <h1>${esc(P.heroTitle)} <em>${esc(P.heroAccent)}</em></h1>
        <p>${esc(P.heroP)}</p>
      </div>
    </div>
    <div class="f-stats">
      ${P.stats.map(([v, l, s, ic]) => `<div class="f-stat"><div class="f-ic">${ICON[ic] || ""}</div><div><b>${esc(v)}</b><span>${esc(l)}</span><small>${esc(s)}</small></div></div>`).join("")}
    </div>
  </section>
  <div class="f-after"></div>

  <section class="f-intro" id="about">
    <h1>${esc(P.name)}</h1>
    <p class="f-role">${esc(P.role)}</p>
    ${P.bio.map((t) => `<p class="bio">${esc(t)}</p>`).join("")}
    <div class="f-btns">
      <a class="f-btn solid" href="assets/Mahmoud-Ismail-CV.pdf" target="_blank" rel="noopener">View CV</a>
      <a class="f-btn ghost" href="assets/Mahmoud-Ismail-CV.pdf" download>Download CV</a>
    </div>
  </section>

  <section class="f-sec alt" id="skills"><div class="container">
    <h2>Skills</h2>
    <div class="f-skills" style="margin-top:26px">
      ${P.skills.map(([h, items]) => `<div class="f-skill"><h3>${esc(h)}</h3><ul>${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul></div>`).join("")}
    </div>
  </div></section>

  <section class="f-sec" id="portfolio"><div class="container">
    <h2>Portfolio Work</h2>
    <p class="f-sub">A selection of creative visual work across branding, campaigns, and motion design.</p>
    <div class="f-pdf" id="pdf">
      <div class="stage"><img id="pdfimg" src="assets/pages/01.webp" alt="Portfolio page 1" width="1500" height="845"></div>
      <button class="f-nav prev" id="pdfprev" aria-label="Previous page" disabled>‹</button>
      <button class="f-nav next" id="pdfnext" aria-label="Next page">›</button>
    </div>
    <div class="f-dotsrow" id="pdfdots" role="tablist" aria-label="Portfolio pages"></div>
    <div class="f-pdfbtns">
      <a class="f-btn solid" href="assets/Mahmoud-Ismail-Portfolio-2026.pdf" target="_blank" rel="noopener">Open PDF</a>
      <a class="f-btn ghost" href="assets/Mahmoud-Ismail-Portfolio-2026.pdf" download>Download PDF</a>
    </div>
  </div></section>

  <section class="f-sec alt" id="reels"><div class="container">
    <h2>Video Reels &amp; Motion Work</h2>
    <p class="f-sub">Curated social media reels, brand campaigns, motion graphics, and AI-powered visual productions.</p>
    <div class="f-reels">
      <button class="f-nav prev" id="rprev" aria-label="Previous reels">‹</button>
      <div class="f-track" id="reels-track"></div>
      <button class="f-nav next" id="rnext" aria-label="Next reels">›</button>
    </div>
  </div></section>

  <section class="f-sec" id="f-experience"><div class="container">
    <h2>Work Experience</h2>
    <div class="f-exp" style="margin-top:24px">
      ${P.experience.map(([c, r, d]) => `<div class="f-card"><div><b>${esc(c)}</b><span>${esc(r)}</span><small>${esc(d)}</small></div></div>`).join("")}
    </div>
  </div></section>

  <section class="f-sec" id="brands" style="padding-top:20px"><div class="container">
    <h2>Brands I've Worked With</h2>
    <p class="f-sub">From long-term partnerships to campaign collaborations across fashion, fragrance, retail, education, and F&amp;B.</p>
  </div>
    <div class="container"><div class="f-brands"><div class="f-row">${brandRow(r1)}${brandRow(r1)}</div></div>
    <div class="f-brands"><div class="f-row rev">${brandRow(r2)}${brandRow(r2)}</div></div></div>
  </section>

  <div class="container"><div class="f-social">
    <div class="icons">${SOC.map(([n, u, ic]) => `<a href="${esc(u)}" aria-label="${esc(n)}" ${u.startsWith("http") ? 'target="_blank" rel="noopener"' : ""}>${ic.startsWith("<svg") ? ic : esc(ic)}</a>`).join("")}</div>
    <p>© ${new Date().getFullYear()} Mahmoud Ismail. Senior Graphic Designer &amp; Motion Creative.</p>
  </div></div>
</div>
<script>
(function(){
  var N=${N},cur=1,img=document.getElementById('pdfimg'),dots=document.getElementById('pdfdots'),pv=document.getElementById('pdfprev'),nx=document.getElementById('pdfnext');
  var pad=function(i){return (i<10?'0':'')+i};
  for(var i=1;i<=N;i++){var d=document.createElement('i');d.dataset.i=i;d.setAttribute('role','tab');d.setAttribute('aria-label','Page '+i);dots.appendChild(d)}
  function go(i){cur=Math.max(1,Math.min(N,i));img.src='assets/pages/'+pad(cur)+'.webp';img.alt='Portfolio page '+cur;
    [].forEach.call(dots.children,function(d,k){d.className=(k+1===cur)?'on':''});pv.disabled=cur===1;nx.disabled=cur===N;
    if(cur<N){var p=new Image();p.src='assets/pages/'+pad(cur+1)+'.webp'}}
  dots.addEventListener('click',function(e){if(e.target.dataset.i)go(+e.target.dataset.i)});
  pv.onclick=function(){go(cur-1)};nx.onclick=function(){go(cur+1)};
  var sx=0,st=document.querySelector('#pdf .stage');
  st.addEventListener('touchstart',function(e){sx=e.touches[0].clientX},{passive:true});
  st.addEventListener('touchend',function(e){var dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>40)go(cur+(dx<0?1:-1))});
  go(1);

  var ids=${JSON.stringify(P.reels)},tr=document.getElementById('reels-track');
  ids.forEach(function(id,k){var b=document.createElement('button');b.className='f-reel';b.type='button';b.setAttribute('aria-label','Play reel '+(k+1));
    b.innerHTML='<img src="https://i.ytimg.com/vi/'+id+'/hqdefault.jpg" alt="" loading="lazy" decoding="async"><span class="pl"></span>';
    b.addEventListener('click',function(){var f=document.createElement('iframe');f.src='https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&rel=0&playsinline=1';
      f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.title='Reel '+(k+1);f.referrerPolicy='strict-origin-when-cross-origin';b.innerHTML='';b.appendChild(f)},{once:true});
    tr.appendChild(b)});
  function sc(d){tr.scrollBy({left:d*tr.clientWidth*.8,behavior:'smooth'})}
  document.getElementById('rprev').onclick=function(){sc(-1)};document.getElementById('rnext').onclick=function(){sc(1)};
})();
</script>`;

  const fontLink = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Mrs+Saint+Delafield&display=swap"><link rel="stylesheet" href="../site/portfolio.css?v=' + cssV + '">';
  let page = `${head(P.title, P.desc, "../")}\n${header("../", "portfolio")}\n${body}\n${footer()}`;
  page = page.replace("</head>", fontLink + "\n</head>").replace("<body>", '<body class="pf">');
  mkdirSync(ROOT + "portfolio", { recursive: true });
  writeFileSync(ROOT + "portfolio/index.html", page);
}
