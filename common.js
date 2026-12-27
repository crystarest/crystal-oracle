const DECO_GLYPHS = { star: "✦", moon: "☾", petal: "❀", heart: "♡", sparkle: "✧" };

/* 只在頁面最上緣或最下緣兩個安全帶狀區域放裝飾,避開中間的標題/內文,
   避免圖示疊在文字上造成閱讀干擾。 */
function scatterInSafeBands(glyphs, count) {
  const items = [];
  for (let i = 0; i < count; i++) {
    const top = i % 2 === 0 ? Math.random() * 7 : 90 + Math.random() * 9;
    items.push({ type: glyphs[i % glyphs.length], left: Math.random() * 100 + "%", top: top + "%" });
  }
  return items;
}

/* 寬螢幕(電腦版)裝飾數量加倍,避免兩側背景看起來太空 */
function wideFactor() {
  return window.innerWidth >= 900 ? 2.2 : 1;
}

const DECO_THEMES = {
  hub: () => {
    const f = wideFactor();
    const items = [{ type: "moon", left: "78%", top: "5%" }];
    if (f > 1) items.push({ type: "moon", left: "6%", top: "8%" });
    for (let i = 0; i < Math.round(5 * f); i++) items.push({ type: "star", left: Math.random() * 100 + "%", top: Math.random() * 45 + "%" });
    for (let i = 0; i < Math.round(3 * f); i++) items.push({ type: "leaf", left: Math.random() * 100 + "%", top: 55 + Math.random() * 40 + "%" });
    return items;
  },
  fortune: () => {
    const f = wideFactor();
    const items = [{ type: "moon", left: "76%", top: "4%" }];
    if (f > 1) items.push({ type: "moon", left: "8%", top: "6%" });
    for (let i = 0; i < Math.round(9 * f); i++) items.push({ type: "star", left: Math.random() * 100 + "%", top: Math.random() * 42 + "%" });
    return items;
  },
  draw: () => scatterInSafeBands(["leaf", "petal"], Math.round(8 * wideFactor())),
  chakra: () => {
    const colors = ["#ff5c5c", "#ff9a4d", "#ffd84d", "#5cd67a", "#4dc7ff", "#7a5cff", "#d8b3ff"];
    const base = colors.map((c, i) => ({ type: "blob", color: c, left: (6 + i * 13) + "%", top: (Math.random() * 65) + "%" }));
    if (wideFactor() > 1) {
      colors.forEach((c, i) => base.push({ type: "blob", color: c, left: (10 + i * 12) + "%", top: (Math.random() * 65) + "%" }));
    }
    return base;
  },
  match: () => scatterInSafeBands(["heart", "sparkle"], Math.round(8 * wideFactor())),
};

function renderDeco() {
  const el = document.getElementById("stars");
  if (!el) return;
  const theme = el.dataset.decoTheme || "hub";
  const build = DECO_THEMES[theme] || DECO_THEMES.hub;
  const items = build();
  el.innerHTML = "";
  items.forEach(it => {
    const node = document.createElement("div");
    if (it.type === "blob") {
      node.className = "deco-item deco-blob";
      node.style.width = "150px";
      node.style.height = "150px";
      node.style.background = it.color;
    } else if (it.type === "leaf") {
      node.className = "deco-item deco-leaf-shape";
    } else {
      node.className = `deco-item glyph deco-${it.type}`;
      node.textContent = DECO_GLYPHS[it.type];
    }
    node.style.left = it.left;
    node.style.top = it.top;
    node.style.setProperty("--delay", (Math.random() * 3).toFixed(2) + "s");
    node.style.setProperty("--rot", (Math.random() * 20 - 10).toFixed(1) + "deg");
    el.appendChild(node);
  });
  renderFireflies(el);
}

/* 螢火蟲光點:全站每個頁面都加,跟主題裝飾疊在同一層,緩慢往上飄、忽明忽暗 */
function renderFireflies(container) {
  const count = Math.round(10 * wideFactor());
  for (let i = 0; i < count; i++) {
    const node = document.createElement("div");
    node.className = "firefly";
    node.style.left = Math.random() * 100 + "%";
    node.style.top = 40 + Math.random() * 55 + "%";
    node.style.setProperty("--fly-dur", (10 + Math.random() * 8).toFixed(1) + "s");
    node.style.setProperty("--fly-delay", (Math.random() * 10).toFixed(1) + "s");
    container.appendChild(node);
  }
}

/* 總覽頁的水晶球每次進站隨機換成一顆礦石,而不是固定的水晶球 */
function renderHubOrb() {
  const el = document.getElementById("hub-orb");
  if (!el || typeof CRYSTALS === "undefined") return;
  const pick = CRYSTALS[Math.floor(Math.random() * CRYSTALS.length)];
  el.style.setProperty("--img", `url('${pick.id}.png')`);
  el.style.setProperty("--c1", pick.c1);
  const nameEl = document.getElementById("hub-orb-name");
  if (nameEl) nameEl.textContent = pick.name;
  const linkEl = document.getElementById("hub-orb-link");
  if (linkEl && typeof crystalSearchUrl === "function") linkEl.href = crystalSearchUrl(pick);
}

/* 每個頁面有 2 張插畫背景可選,隨機挑一張,疊上一層淡淡的米色調
   讓插畫不會蓋過文字可讀性,也維持整體暖色調一致。 */
const BG_IMAGES = {
  hub: ["bg-hub-1.jpg", "bg-hub-2.jpg"],
  fortune: ["bg-fortune-1.jpg", "bg-fortune-2.jpg"],
  draw: ["bg-draw-1.jpg", "bg-draw-2.jpg"],
  chakra: ["bg-chakra-1.jpg", "bg-chakra-2.jpg"],
  match: ["bg-match-1.jpg", "bg-match-2.jpg"],
};

function renderBodyBackground() {
  const el = document.getElementById("stars");
  const theme = el ? (el.dataset.decoTheme || "hub") : "hub";
  const options = BG_IMAGES[theme] || BG_IMAGES.hub;
  const pick = options[Math.floor(Math.random() * options.length)];
  document.body.style.backgroundImage =
    `linear-gradient(180deg, rgba(251,246,234,0.45) 0%, rgba(245,234,210,0.35) 55%, rgba(239,224,191,0.55) 100%), url('${pick}')`;
}

/* 嵌在 Cyberbiz 的 iframe 高度是固定的,內容變短/變長時框框不會跟著變。
   這裡把實際內容高度回報給外層頁面,搭配 Cyberbiz 那邊加的一小段監聽
   程式碼,就能讓 iframe 自動貼合內容高度,不會再有多餘空白。 */
function initAutoResize() {
  if (window.parent === window) return; // 沒有被嵌在 iframe 裡就不用做
  function postHeight() {
    window.parent.postMessage({ source: "crystal-oracle", height: document.body.scrollHeight }, "*");
  }
  postHeight();
  if (window.ResizeObserver) {
    new ResizeObserver(postHeight).observe(document.body);
  } else {
    window.addEventListener("resize", postHeight);
    setInterval(postHeight, 1000);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  renderDeco();
  renderHubOrb();
  renderBodyBackground();
  initAutoResize();
});

/* ===== 分享圖卡（和挖礦、誕生石共用同一份程式：官網SEO小工具/src/share.js） ===== */
const PAGE_URL = 'https://www.crystarest.com/pages/crystal-oracle';
// 分享：產生成績圖卡（1080×1350），可以存圖、傳 LINE、複製連結。
// 官網是把工具放在嵌入框裡，瀏覽器會擋掉手機的分享選單，所以圖片直接顯示在頁面上，長按也能存。
const SH_LOGO = 'logo.png';
const shImg = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
async function shareCard(o) {
  const W = 1080, H = 1350, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W; c.height = H;
  const serif = '"Noto Serif TC","Songti TC","PMingLiU",serif', sans = '"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';
  const words = [o.title, o.head, o.big, o.unit, o.note, o.call, ...o.items.map(i => i.name), '水晶之森 Crystarest www.crystarest.com'].join('');
  if (document.fonts) await Promise.race([Promise.all([document.fonts.load('700 60px "Noto Serif TC"', words), document.fonts.load('500 40px "Noto Sans TC"', words)]).catch(() => {}), new Promise(r => setTimeout(r, 2500))]);
  const u = (getComputedStyle(document.querySelector('.scene .art') || document.body).backgroundImage.match(/url\("?(.*?)"?\)/) || [])[1];
  const [bg, logo, ...pics] = await Promise.all([u ? shImg(u) : null, shImg(SH_LOGO), ...o.items.map(i => i.img ? shImg(i.img) : null)]);
  x.fillStyle = '#f6ecd8'; x.fillRect(0, 0, W, H);
  if (bg) { const k = Math.max(W / bg.width, H / bg.height); x.drawImage(bg, (W - bg.width * k) / 2, (H - bg.height * k) / 2, bg.width * k, bg.height * k); }
  const t = (s, y, size, col, f = serif, w = 700, cx = W / 2) => { x.textAlign = 'center'; x.fillStyle = col; do { x.font = `${w} ${size}px ${f}`; size -= 2; } while (x.measureText(s).width > 800 && size > 20); x.fillText(s, cx, y); };
  const rr = (X, Y, w, h, r) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); };
  // 紙卡
  x.save(); x.shadowColor = 'rgba(91,70,54,.22)'; x.shadowBlur = 50; x.shadowOffsetY = 16; x.fillStyle = 'rgba(255,250,241,.93)'; rr(90, 90, 900, 1170, 48); x.fill(); x.restore();
  x.strokeStyle = 'rgba(184,134,63,.45)'; x.lineWidth = 2; rr(114, 114, 852, 1122, 34); x.stroke();
  t(o.title, 218, 60, '#4a3768');
  let y = 218;
  if (o.stars) { t('★'.repeat(o.stars) + '☆'.repeat(3 - o.stars), 312, 64, '#b8863f'); y = 312; }
  t(o.head, y + 82, 46, '#7d6b5a'); y += 82;
  if (o.unit) { x.font = `700 150px ${serif}`; const a = x.measureText(o.big).width; x.font = `700 48px ${serif}`; const b = x.measureText(o.unit).width, l = (W - a - b - 16) / 2; x.textAlign = 'left'; x.fillStyle = '#4a3768'; x.font = `700 150px ${serif}`; x.fillText(o.big, l, y + 164); x.font = `700 48px ${serif}`; x.fillText(o.unit, l + a + 16, y + 164); y += 164; }
  else { t(o.big, y + 112, 88, '#4a3768'); y += 112; }
  // 礦石：依數量排 1～2 排，區塊固定在分數和頁尾之間
  const top = y + 40, bot = 1034 - (o.note ? 66 : 0), n = pics.length;
  if (o.note) t(o.note.replace(/,/g, '，'), 1030, 34, '#7d6b5a', sans, 500);
  if (n) {
    const rows = n > 5 ? 2 : 1, per = Math.ceil(n / rows), rh = (bot - top) / rows, sz = Math.min(o.max || 240, 730 / per - 16, rh - 52);
    pics.forEach((p, i) => {
      const r = Math.floor(i / per), m = Math.min(per, n - r * per), gap = Math.min(730 / m, sz + 90), cx = W / 2 + (i - r * per - (m - 1) / 2) * gap, cy = top + rh * r + (rh - 46) / 2;
      if (p) { const k = sz / Math.max(p.width, p.height); x.save(); x.imageSmoothingQuality = 'high'; x.shadowColor = 'rgba(91,70,54,.28)'; x.shadowBlur = 20; x.shadowOffsetY = 10; x.drawImage(p, cx - p.width * k / 2, cy - p.height * k / 2, p.width * k, p.height * k); x.restore(); }
      else if (o.items[i].color) { x.save(); x.shadowColor = 'rgba(91,70,54,.28)'; x.shadowBlur = 20; x.shadowOffsetY = 10; x.fillStyle = o.items[i].color; x.beginPath(); x.arc(cx, cy, sz * .4, 0, 7); x.fill(); x.restore(); x.strokeStyle = 'rgba(91,70,54,.2)'; x.stroke(); }
      if (o.items[i].name) t(o.items[i].name, cy + sz / 2 + 44, per > 4 ? 26 : 32, '#4a3768', sans, 500, cx);
    });
  }
  // 頁尾：logo＋官網
  x.strokeStyle = 'rgba(91,70,54,.16)'; x.beginPath(); x.moveTo(170, 1066); x.lineTo(910, 1066); x.stroke();
  if (logo) { x.save(); x.globalCompositeOperation = 'multiply'; x.drawImage(logo, 176, 1076, 148, 148); x.restore(); }
  x.textAlign = 'left'; x.fillStyle = '#4a3768'; x.font = `700 38px ${serif}`; x.fillText(o.call, 350, 1140);
  x.fillStyle = '#b8863f'; x.font = `500 30px ${sans}`; x.fillText('水晶之森  www.crystarest.com', 350, 1192);
  return c.toDataURL('image/jpeg', .92);
}
async function shareIt(o, text, mount) {
  const all = text + ' ' + PAGE_URL, ua = navigator.userAgent, ios = /iPhone|iPad/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), mob = ios || /Android/i.test(ua);
  mount.innerHTML = '<p style="text-align:center;font-size:13.5px;color:var(--ink2,#7d6b5a);margin:14px 0">圖片製作中…</p>';
  const url = await shareCard(o), bin = atob(url.split(',')[1]), buf = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
  const file = new File([buf], o.file + '.jpg', { type: 'image/jpeg' });
  const line = mob ? 'https://line.me/R/share?text=' + encodeURIComponent(all) : 'https://social-plugins.line.me/lineit/share?url=' + encodeURIComponent(PAGE_URL) + '&text=' + encodeURIComponent(text);
  mount.innerHTML = `<img class="shPic" alt="${o.title}分享圖" style="display:block;width:min(100%,260px);height:auto;margin:10px auto 8px;border-radius:14px;box-shadow:0 6px 20px rgba(91,70,54,.2);-webkit-touch-callout:default;-webkit-user-select:auto;user-select:auto">
  <p class="shHint" style="text-align:center;font-size:13.5px;color:var(--ink2,#7d6b5a);margin:0 0 8px">${mob ? '長按圖片，就能存到手機' : '按「存圖片」，存到電腦'}</p>
  <button class="btn pri shSave" type="button" style="display:block;width:100%;max-width:340px;margin:0 auto;padding:12px 8px;font-size:15px">存圖片</button>
  <div style="display:flex;gap:8px;margin:8px auto 0;max-width:340px"><a class="btn secondary" style="flex:1;padding:11px 8px;font-size:14px;text-align:center;text-decoration:none" target="_blank" rel="noopener" href="${line}">連結傳到 LINE</a><button class="btn secondary shCopy" type="button" style="flex:1;padding:11px 8px;font-size:14px">複製連結</button></div>`;
  const q = s => mount.querySelector(s); q('.shPic').src = url;
  const save = () => {
    if (ios) { const h = q('.shHint'); h.innerHTML = '<b style="color:var(--ink,#4a3768)">請長按上面的圖片，再選「儲存到照片」</b>'; q('.shPic').scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
    const a = document.createElement('a'), b = URL.createObjectURL(file); a.href = b; a.download = file.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(b), 10000); q('.shSave').textContent = '已存圖片';
  };
  q('.shSave').onclick = () => { // 手機允許時開系統選單（可存照片、傳 LINE、發 IG）；被擋就改用一般存圖
    let can = false; try { can = mob && navigator.canShare && navigator.canShare({ files: [file] }); } catch (e) {}
    if (can) navigator.share({ files: [file] }).catch(e => { if (e.name !== 'AbortError') save(); }); else save();
  };
  q('.shCopy').onclick = () => {
    const b = q('.shCopy'), t = document.createElement('textarea'); t.value = all; t.readOnly = true; t.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px'; document.body.appendChild(t);
    t.focus({ preventScroll: true }); t.select(); t.setSelectionRange(0, all.length); let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} t.remove();
    const done = () => { b.textContent = '已複製'; }, hand = () => { b.outerHTML = '<textarea class="shText" readonly rows="3" style="flex:1;min-width:0;font-size:16px;border:1px solid var(--line,rgba(91,70,54,.2));border-radius:14px;padding:8px" onclick="this.select()"></textarea>'; q('.shText').value = all; };
    if (ok) done(); else if (navigator.clipboard) navigator.clipboard.writeText(all).then(done, hand); else hand();
  };
  q('.shPic').scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

/* 在結果下方放「分享結果圖片」按鈕 */
function addShare(resultEl, card, text) {
  const d = document.createElement('div'); d.style.cssText = 'margin-top:16px;text-align:center';
  d.innerHTML = '<button class="btn" type="button">分享結果圖片</button><div></div>';
  d.firstChild.onclick = () => { d.firstChild.style.display = 'none'; shareIt(card, text, d.lastChild); };
  resultEl.appendChild(d);
}
