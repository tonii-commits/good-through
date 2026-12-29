// Draws the LinkedIn cards. The brand rules live here once: two colors, one typeface, one idea per card, logo spot bottom left.
(function (root) {
  const BRAND = { ink: "#000000", sun: "#FFD400", paper: "#FFFFFF", font: "Atkinson Hyperlegible Next", size: [1080, 1350], margin: 96, name: "Your logo" };
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  // Roughly how wide the words are, so long ones wrap or shrink and never run off the card.
  const wide = (s, px) => [...s].reduce((n, c) => n + (/[mwMW]/.test(c) ? 0.86 : /[iljtfr.,'’ ]/.test(c) ? 0.33 : /[A-Z0-9$¢%]/.test(c) ? 0.66 : 0.56), 0) * px;
  function wrap(s, px, max) { const out = [""]; for (const w of s.split(" ")) { const t = (out[out.length - 1] + " " + w).trim(); if (wide(t, px) <= max || !out[out.length - 1]) out[out.length - 1] = t; else out.push(w); } return out; }
  function card(c, i, total, source, fontUrl) {
    const [W, H] = BRAND.size, M = BRAND.margin, max = W - M * 2, dark = i === 0;
    let px = /^[\d$.,¢]+$/.test(c.big) ? 330 : 150; while (px > 60 && (wrap(c.big, px, max).some((l) => wide(l, px) > max) || wrap(c.big, px, max).length > 3)) px -= 6;
    const big = wrap(c.big, px, max), bg = dark ? BRAND.ink : i === 1 ? BRAND.sun : BRAND.paper, fg = dark ? BRAND.sun : BRAND.ink, sub = dark ? BRAND.paper : BRAND.ink;
    let y = c.list ? 300 : i === 0 ? 420 : 560, out = "";
    const text = (s, size, w, fill, lh) => { for (const l of wrap(s, size, max)) { out += `<text x="${M}" y="${y}" font-size="${size}" font-weight="${w}" fill="${fill}">${esc(l)}</text>`; y += size * lh; } };
    for (const l of big) { out += `<text x="${M}" y="${y}" font-size="${px}" font-weight="800" letter-spacing="${-px * 0.02}" fill="${fg}">${esc(l)}</text>`; y += px * 1.02; }
    y += c.list ? 20 : px > 200 ? 195 - px * 1.02 : 0;
    if (c.list) { for (const l of c.list) { out += `<path d="M${M} ${y - 18}l16 17 32-36" fill="none" stroke="${BRAND.ink}" stroke-width="11"/>`; for (const w of wrap(l, 60, max - 84)) { out += `<text x="${M + 84}" y="${y}" font-size="60" font-weight="500" fill="${fg}">${esc(w)}</text>`; y += 72; } y += 26; } y += 40; }
    text(c.small, 58, 450, sub, 1.25);
    out += `<text x="${M}" y="${H - M}" font-size="34" font-weight="700" fill="${sub}">${esc(BRAND.name)}</text><text x="${W - M}" y="${H - M}" text-anchor="end" font-size="30" font-weight="450" fill="${sub}">${esc(source)}</text>`;
    return { bottom: y, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="'${BRAND.font}', Arial, sans-serif" role="img" aria-label="${esc(`Card ${i + 1} of ${total}. ${c.big}. ${(c.list || []).join(", ")} ${c.small}`)}">${fontUrl ? `<style>@font-face{font-family:'${BRAND.font}';src:url(${fontUrl});font-weight:200 800}</style>` : ""}<rect width="${W}" height="${H}" fill="${bg}"/>${out}</svg>` };
  }
  const api = { BRAND, card, wide, wrap };
  if (typeof module !== "undefined") module.exports = api; else root.CARDS = api;
})(typeof window !== "undefined" ? window : { });
