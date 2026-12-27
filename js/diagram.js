// Renderer diagram soal: SVG digambar pakai kode dari data soal.
// Soal cukup punya field gambar: { jenis: "rangkaian", mode: "seri", ... }
window.DiagramSoal = (function () {
  "use strict";
  const INK = "#1c2733", BIRU = "#2456e6", MERAH = "#dc2626", HIJAU = "#16a34a",
    ORANYE = "#ea580c", ABU = "#64748b", KUNING = "#f59e0b", PINK = "#e11d74";
  const esc = (s) => String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const teks = (x, y, s, opt) => {
    const o = opt || {};
    return `<text x="${x}" y="${y}" font-size="${o.ukuran || 20}" font-weight="${o.tebal || 600}" ` +
      `fill="${o.warna || INK}" text-anchor="${o.jangkar || "middle"}" ` +
      `font-family="system-ui,-apple-system,'Segoe UI',Roboto,sans-serif">${esc(s)}</text>`;
  };
  const ID_PANAH = { "#1c2733": "panah-ink", "#dc2626": "panah-merah", "#ea580c": "panah-oranye", "#16a34a": "panah-hijau" };
  const garis = (x1, y1, x2, y2, opt) => {
    const o = opt || {};
    const warna = o.warna || INK;
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${warna}" ` +
      `stroke-width="${o.tebal || 3}" stroke-linecap="round"` +
      (o.putus ? ` stroke-dasharray="7 6"` : "") +
      (o.panah ? ` marker-end="url(#${ID_PANAH[warna] || "panah-ink"})"` : "") + `/>`;
  };
  const panah = (x1, y1, x2, y2, warna, tebal) =>
    garis(x1, y1, x2, y2, { warna: warna || MERAH, tebal: tebal || 5, panah: true });
  const kotak = (x, y, w, h, opt) => {
    const o = opt || {};
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r || 4}" ` +
      `fill="${o.isi || "none"}" stroke="${o.warna || INK}" stroke-width="${o.tebal || 3}"/>`;
  };
  const lingkaran = (cx, cy, r, opt) => {
    const o = opt || {};
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${o.isi || "none"}" ` +
      `stroke="${o.warna || INK}" stroke-width="${o.tebal || 3}"/>`;
  };
  function bungkus(isi, tinggi) {
    return `<svg viewBox="0 0 640 ${tinggi || 340}" role="img" aria-label="Diagram soal" ` +
      `xmlns="http://www.w3.org/2000/svg">` +
      `<defs>` + Object.entries(ID_PANAH).map(([warna, id]) =>
        `<marker id="${id}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" ` +
        `orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${warna}"/></marker>`).join("") +
      `</defs>` +
      isi + `</svg>`;
  }
  // Resistor zigzag horizontal dari (x,y) sepanjang w
  function resistor(x, y, w, label) {
    const n = 6, seg = w / n;
    let d = `M${x},${y}`;
    for (let i = 0; i < n; i++) {
      d += ` L${x + seg * (i + 0.5)},${y + (i % 2 === 0 ? -14 : 14)} L${x + seg * (i + 1)},${y}`;
    }
    return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>` +
      (label ? teks(x + w / 2, y - 26, label, { tebal: 700 }) : "");
  }
  function baterai(x, yTengah, label) {
    // pelat panjang + pendek di kabel vertikal
    return garis(x - 26, yTengah - 8, x + 26, yTengah - 8, { tebal: 5 }) +
      garis(x - 13, yTengah + 8, x + 13, yTengah + 8, { tebal: 8 }) +
      (label ? teks(x - 8, yTengah + 46, label, { tebal: 700, jangkar: "end" }) : "");
  }

  const RENDER = {
    rangkaian(g) {
      const R = g.resistor || ["R"];
      let s = "";
      if (g.mode === "paralel") {
        const xKiri = 110, xKanan = 530, yAtas = 80, yBawah = 280;
        s += garis(xKiri, yAtas, xKiri, 162) + garis(xKiri, 198, xKiri, yBawah);
        s += baterai(xKiri, 180, g.baterai);
        s += garis(xKiri, yAtas, 200, yAtas) + garis(440, yAtas, xKanan, yAtas);
        s += garis(xKiri, yBawah, 200, yBawah) + garis(440, yBawah, xKanan, yBawah);
        s += garis(xKanan, yAtas, xKanan, yBawah);
        s += resistor(200, yAtas, 240, R[0]);
        s += resistor(200, yBawah, 240, R[1] || "");
        // titik cabang
        s += lingkaran(xKiri, yAtas, 6, { isi: INK }) + lingkaran(xKiri, yBawah, 6, { isi: INK });
        s += lingkaran(xKanan, yAtas, 6, { isi: INK }) + lingkaran(xKanan, yBawah, 6, { isi: INK });
        s += teks(320, 190, "rangkaian paralel", { warna: ABU, ukuran: 18 });
      } else {
        const xKiri = 110, xKanan = 530, yAtas = 80, yBawah = 280;
        s += garis(xKiri, yAtas, xKiri, 162) + garis(xKiri, 198, xKiri, yBawah);
        s += baterai(xKiri, 180, g.baterai);
        s += garis(xKiri, yBawah, xKanan, yBawah) + garis(xKanan, yBawah, xKanan, yAtas);
        if (R.length >= 2) {
          s += garis(xKiri, yAtas, 150, yAtas) + resistor(150, yAtas, 150, R[0]) +
            garis(300, yAtas, 340, yAtas) + resistor(340, yAtas, 150, R[1]) +
            garis(490, yAtas, xKanan, yAtas);
        } else {
          s += garis(xKiri, yAtas, 200, yAtas) + resistor(200, yAtas, 240, R[0]) +
            garis(440, yAtas, xKanan, yAtas);
        }
        s += teks(320, 190, "rangkaian seri", { warna: ABU, ukuran: 18 });
      }
      return bungkus(s, 340);
    },

    grafik(g) {
      const titik = g.titik || [[0, 0], [1, 1]];
      const maxX = Math.max(...titik.map(p => p[0])) || 1;
      const maxY = Math.max(...titik.map(p => p[1])) || 1;
      const x0 = 90, y0 = 290, w = 470, h = 230;
      const X = (v) => x0 + (v / maxX) * w, Y = (v) => y0 - (v / maxY) * h;
      let s = "";
      for (let i = 1; i <= 4; i++) {
        s += garis(x0, y0 - h * i / 4, x0 + w, y0 - h * i / 4, { warna: "#e2e8f0", tebal: 1.5 });
        s += garis(x0 + w * i / 4, y0, x0 + w * i / 4, y0 - h, { warna: "#e2e8f0", tebal: 1.5 });
      }
      s += panah(x0, y0, x0 + w + 34, y0, INK, 3) + panah(x0, y0, x0, y0 - h - 30, INK, 3);
      s += teks(x0 + w + 16, y0 + 54, g.sumbuX || "x", { tebal: 700 });
      s += teks(x0 - 8, y0 - h - 40, g.sumbuY || "y", { tebal: 700, jangkar: "end" });
      s += teks(x0 - 14, y0 + 22, "0", { warna: ABU });
      const jalur = titik.map(p => `${X(p[0])},${Y(p[1])}`).join(" ");
      s += `<polyline points="${jalur}" fill="none" stroke="${BIRU}" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"/>`;
      titik.forEach(p => {
        s += lingkaran(X(p[0]), Y(p[1]), 6, { isi: MERAH, warna: "#fff", tebal: 2 });
        if (p[0] > 0) s += teks(X(p[0]), y0 + 26, p[0], { warna: ABU, ukuran: 18 });
        if (p[1] > 0) s += teks(x0 - 16, Y(p[1]) + 6, p[1], { warna: ABU, ukuran: 18, jangkar: "end" });
      });
      return bungkus(s, 340);
    },

    gaya(g) {
      let s = kotak(270, 130, 100, 80, { isi: "#dbeafe", warna: BIRU, tebal: 3.5 });
      s += teks(320, 178, g.benda || "benda", { tebal: 700, ukuran: 19 });
      s += garis(60, 210, 580, 210, { warna: ABU, tebal: 3 });
      (g.gaya || []).forEach(f => {
        if (f.arah === "kanan") {
          s += panah(370, 150, 520, 150, MERAH) + teks(455, 128, f.label, { tebal: 800, warna: MERAH });
        } else if (f.arah === "kiri") {
          s += panah(270, 190, 120, 190, ORANYE) + teks(185, 168, f.label, { tebal: 800, warna: ORANYE });
        } else if (f.arah === "atas") {
          s += panah(320, 130, 320, 40, HIJAU) + teks(345, 70, f.label, { tebal: 800, warna: HIJAU, jangkar: "start" });
        }
      });
      return bungkus(s, 260);
    },

    tuas(g) {
      let s = garis(70, 150, 570, 110, { tebal: 7, warna: "#92400e" });
      s += `<polygon points="300,132 262,230 338,230" fill="#94a3b8" stroke="${INK}" stroke-width="3"/>`;
      s += kotak(78, 78, 92, 66, { isi: "#fee2e2", warna: MERAH, tebal: 3.5 });
      s += teks(124, 118, g.beban || "beban", { tebal: 800, ukuran: 19 });
      s += panah(520, 44, 520, 104, HIJAU) + teks(520, 32, g.kuasa || "kuasa", { tebal: 800, warna: HIJAU });
      s += garis(124, 264, 300, 264, { warna: ABU, tebal: 2.5, putus: true });
      s += garis(300, 282, 520, 282, { warna: ABU, tebal: 2.5, putus: true });
      s += teks(212, 254, g.lenganBeban || "", { warna: ABU, ukuran: 18 });
      s += teks(410, 272, g.lenganKuasa || "", { warna: ABU, ukuran: 18 });
      s += garis(40, 230, 600, 230, { warna: ABU, tebal: 3 });
      return bungkus(s, 310);
    },

    "bidang-miring"(g) {
      let s = `<polygon points="90,270 550,270 550,90" fill="#e0f2fe" stroke="${INK}" stroke-width="3.5"/>`;
      s += kotak(330, 128, 84, 62, { isi: "#fee2e2", warna: MERAH, tebal: 3.5 });
      s += teks(372, 166, g.beban || "beban", { tebal: 800, ukuran: 19 });
      s += panah(414, 150, 478, 112, HIJAU) + teks(500, 100, g.kuasa || "F", { tebal: 800, warna: HIJAU });
      s += teks(320, 300, g.panjang || "", { tebal: 700 });
      s += teks(582, 185, g.tinggi || "", { tebal: 700, jangkar: "start" });
      return bungkus(s, 330);
    },

    tekanan(g) {
      let s = kotak(220, 50, 200, 240, { isi: "#bae6fd", warna: BIRU, tebal: 3.5 });
      s += garis(220, 110, 420, 110, { warna: BIRU, tebal: 3 });
      s += teks(320, 92, "permukaan air", { warna: ABU, ukuran: 17 });
      [160, 220, 270].forEach((y, i) => {
        s += lingkaran(320, y, 9, { isi: MERAH, warna: "#fff", tebal: 2 });
        s += teks(345, y + 6, ["A", "B", "C"][i], { tebal: 800, jangkar: "start" });
      });
      s += teks(320, 322, g.label || "makin dalam, tekanan makin besar", { warna: ABU, ukuran: 18 });
      return bungkus(s, 345);
    },

    gelombang(g) {
      let d = "M40,170";
      for (let x = 40; x <= 600; x += 4) {
        d += ` L${x},${170 - Math.sin((x - 40) / 560 * Math.PI * 4) * 85}`;
      }
      let s = garis(40, 170, 605, 170, { warna: ABU, tebal: 2.5, putus: true });
      s += `<path d="${d}" fill="none" stroke="${BIRU}" stroke-width="4.5" stroke-linecap="round"/>`;
      // satu panjang gelombang: dari puncak ke puncak (x=110 ke 390)
      s += garis(110, 52, 390, 52, { warna: MERAH, tebal: 3 });
      s += garis(110, 42, 110, 62, { warna: MERAH, tebal: 3 }) + garis(390, 42, 390, 62, { warna: MERAH, tebal: 3 });
      s += teks(250, 38, g.label || "1 gelombang (λ)", { tebal: 800, warna: MERAH });
      return bungkus(s, 300);
    },

    optik(g) {
      let s = garis(50, 180, 600, 180, { warna: ABU, tebal: 2.5, putus: true });
      if (g.alat === "lensa cembung") {
        s += `<ellipse cx="400" cy="180" rx="34" ry="118" fill="#bae6fd" stroke="${BIRU}" stroke-width="3.5"/>`;
        s += teks(400, 330, "lensa cembung", { warna: ABU, ukuran: 18 });
      } else {
        s += `<path d="M430,62 Q360,180 430,298" fill="none" stroke="${BIRU}" stroke-width="6" stroke-linecap="round"/>`;
        s += teks(452, 330, g.alat || "cermin cekung", { warna: ABU, ukuran: 18 });
      }
      // benda: panah tegak di kiri
      s += panah(150, 180, 150, 92, MERAH) + teks(150, 76, g.benda || "benda", { tebal: 800, warna: MERAH });
      // sinar datang sejajar lalu dibiaskan/dipantulkan
      const xAlat = g.alat === "lensa cembung" ? 400 : 392;
      s += garis(150, 92, xAlat, 92, { warna: KUNING, tebal: 3.5 });
      s += garis(xAlat, 92, g.alat === "lensa cembung" ? 560 : 250, 180, { warna: KUNING, tebal: 3.5 });
      s += lingkaran(g.alat === "lensa cembung" ? 560 : 250, 180, 6, { isi: INK });
      s += teks(g.alat === "lensa cembung" ? 560 : 250, 212, "F", { tebal: 800 });
      return bungkus(s, 345);
    },

    bangun(g) {
      let s = "";
      const L = g.label || [];
      if (g.bentuk === "lingkaran") {
        s += lingkaran(320, 165, 120, { isi: "#dbeafe", warna: BIRU, tebal: 3.5 });
        s += garis(320, 165, 320 + 85, 165 - 85, { warna: MERAH, tebal: 3.5 });
        s += lingkaran(320, 165, 6, { isi: INK });
        s += teks(385, 105, L[0] || "r", { tebal: 800, warna: MERAH });
      } else if (g.bentuk === "persegi-panjang") {
        s += kotak(150, 80, 340, 180, { isi: "#dcfce7", warna: HIJAU, tebal: 3.5 });
        s += teks(320, 300, L[0] || "", { tebal: 800 });
        s += teks(512, 178, L[1] || "", { tebal: 800, jangkar: "start" });
      } else if (g.bentuk === "trapesium") {
        s += `<polygon points="220,80 420,80 510,260 130,260" fill="#fef9c3" stroke="${KUNING}" stroke-width="3.5"/>`;
        s += garis(420, 80, 420, 260, { warna: MERAH, tebal: 3, putus: true });
        s += teks(320, 62, L[0] || "", { tebal: 800 });
        s += teks(320, 300, L[1] || "", { tebal: 800 });
        s += teks(442, 178, L[2] || "", { tebal: 800, warna: MERAH, jangkar: "start" });
      } else if (g.bentuk === "segitiga-siku") {
        s += `<polygon points="170,260 470,260 170,70" fill="#fee2e2" stroke="${MERAH}" stroke-width="3.5"/>`;
        s += `<path d="M170,228 L202,228 L202,260" fill="none" stroke="${INK}" stroke-width="3"/>`;
        s += teks(320, 298, L[0] || "", { tebal: 800 });
        s += teks(140, 170, L[1] || "", { tebal: 800, jangkar: "end" });
        s += teks(345, 150, L[2] || "?", { tebal: 800, warna: MERAH });
      } else { // segitiga
        s += `<polygon points="320,60 520,270 120,270" fill="#dbeafe" stroke="${BIRU}" stroke-width="3.5"/>`;
        s += garis(320, 60, 320, 270, { warna: MERAH, tebal: 3, putus: true });
        s += teks(320, 308, L[0] || "", { tebal: 800 });
        s += teks(345, 175, L[1] || "", { tebal: 800, warna: MERAH, jangkar: "start" });
      }
      return bungkus(s, 330);
    },

    "bangun-ruang"(g) {
      let s = "";
      if (g.bentuk === "tabung") {
        s += `<path d="M230,90 L230,260 A90,26 0 0 0 410,260 L410,90" fill="#dbeafe" stroke="${BIRU}" stroke-width="3.5"/>`;
        s += `<ellipse cx="320" cy="90" rx="90" ry="26" fill="#bfdbfe" stroke="${BIRU}" stroke-width="3.5"/>`;
        s += garis(320, 90, 410, 90, { warna: MERAH, tebal: 3.5 });
        s += teks(368, 56, "r", { tebal: 800, warna: MERAH });
        s += teks(432, 185, g.label || "", { tebal: 800, jangkar: "start" });
      } else if (g.bentuk === "kerucut") {
        s += `<path d="M320,55 L215,265 A105,28 0 0 0 425,265 Z" fill="#fef9c3" stroke="${KUNING}" stroke-width="3.5"/>`;
        s += `<ellipse cx="320" cy="265" rx="105" ry="28" fill="none" stroke="${KUNING}" stroke-width="3"/>`;
        s += garis(320, 55, 320, 265, { warna: MERAH, tebal: 3, putus: true });
        s += teks(345, 170, g.label || "", { tebal: 800, warna: MERAH, jangkar: "start" });
      } else if (g.bentuk === "bola") {
        s += lingkaran(320, 165, 115, { isi: "#fce7f3", warna: PINK, tebal: 3.5 });
        s += `<ellipse cx="320" cy="165" rx="115" ry="34" fill="none" stroke="${PINK}" stroke-width="2.5" stroke-dasharray="7 6"/>`;
        s += garis(320, 165, 402, 83, { warna: MERAH, tebal: 3.5 });
        s += lingkaran(320, 165, 6, { isi: INK });
        s += teks(388, 105, g.label || "r", { tebal: 800, warna: MERAH });
      } else { // kubus / balok
        const w = g.bentuk === "balok" ? 250 : 190, h = g.bentuk === "balok" ? 140 : 190;
        const x = 320 - w / 2 - 35, y = 250 - h;
        s += kotak(x, y, w, h, { isi: "#dcfce7", warna: HIJAU, tebal: 3.5 });
        s += `<polygon points="${x},${y} ${x + 70},${y - 55} ${x + w + 70},${y - 55} ${x + w},${y}" fill="#bbf7d0" stroke="${HIJAU}" stroke-width="3.5"/>`;
        s += `<polygon points="${x + w},${y} ${x + w + 70},${y - 55} ${x + w + 70},${y + h - 55} ${x + w},${y + h}" fill="#86efac" stroke="${HIJAU}" stroke-width="3.5"/>`;
        s += teks(320, 292, g.label || "", { tebal: 800 });
      }
      return bungkus(s, 330);
    },

    fungsi(g) {
      const x0 = 320, y0 = 270;
      let s = panah(70, y0, 590, y0, INK, 3) + panah(x0, 310, x0, 30, INK, 3);
      s += teks(596, y0 + 26, "x", { tebal: 800 }) + teks(x0 + 22, 44, "y", { tebal: 800 });
      if (g.bentuk === "parabola") {
        let d = "";
        for (let px = -150; px <= 150; px += 5) {
          const py = 250 - (px * px) / 95;
          d += (px === -150 ? "M" : " L") + (x0 + 60 + px) + "," + py;
        }
        s += `<path d="${d}" fill="none" stroke="${BIRU}" stroke-width="4.5" stroke-linecap="round"/>`;
        s += lingkaran(x0 + 60, 250, 6, { isi: MERAH, warna: "#fff", tebal: 2 });
        s += teks(x0 + 60, 288, "titik puncak", { warna: MERAH, ukuran: 17, tebal: 700 });
      } else {
        s += garis(370, 295, 565, 55, { warna: BIRU, tebal: 4.5 });
        s += lingkaran(430, 221, 6, { isi: MERAH, warna: "#fff", tebal: 2 });
        s += lingkaran(520, 110, 6, { isi: MERAH, warna: "#fff", tebal: 2 });
      }
      if (g.label) s += teks(120, 52, g.label, { tebal: 800, warna: BIRU, jangkar: "start", ukuran: 24 });
      return bungkus(s, 330);
    },

    batang(g) {
      const data = g.data || [];
      const max = Math.max(...data.map(d => d[1])) || 1;
      const x0 = 80, y0 = 285, w = 500, h = 215;
      const lebar = Math.min(86, w / data.length - 22);
      const warna = [BIRU, HIJAU, KUNING, PINK, ORANYE, "#7c3aed"];
      let s = panah(x0, y0, x0 + w + 30, y0, INK, 3) + panah(x0, y0, x0, y0 - h - 28, INK, 3);
      if (g.sumbuY) s += teks(x0 - 6, y0 - h - 40, g.sumbuY, { tebal: 700, ukuran: 18, jangkar: "start" });
      data.forEach((d, i) => {
        const cx = x0 + (i + 0.5) * (w / data.length);
        const bh = (d[1] / max) * h;
        s += kotak(cx - lebar / 2, y0 - bh, lebar, bh, { isi: warna[i % warna.length], warna: warna[i % warna.length], r: 6 });
        s += teks(cx, y0 - bh - 12, d[1], { tebal: 800 });
        s += teks(cx, y0 + 26, d[0], { ukuran: 18, tebal: 700 });
      });
      return bungkus(s, 335);
    },

    "lingkaran-data"(g) {
      const data = g.data || [];
      const total = data.reduce((a, d) => a + d[1], 0) || 1;
      const warna = [BIRU, HIJAU, KUNING, PINK, ORANYE, "#7c3aed"];
      const cx = 215, cy = 165, r = 128;
      let s = "", sudut = -Math.PI / 2;
      data.forEach((d, i) => {
        const a2 = sudut + (d[1] / total) * Math.PI * 2;
        const x1 = cx + r * Math.cos(sudut), y1 = cy + r * Math.sin(sudut);
        const x2 = cx + r * Math.cos(a2), y2 = cy + r * Math.sin(a2);
        const besar = (a2 - sudut) > Math.PI ? 1 : 0;
        s += `<path d="M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${besar} 1 ${x2},${y2} Z" ` +
          `fill="${warna[i % warna.length]}" stroke="#fff" stroke-width="3"/>`;
        sudut = a2;
      });
      data.forEach((d, i) => {
        const y = 92 + i * 44;
        s += kotak(395, y - 15, 26, 26, { isi: warna[i % warna.length], warna: warna[i % warna.length], r: 5 });
        s += teks(434, y + 5, `${d[0]} ${Math.round(d[1] / total * 100)}%`, { jangkar: "start", tebal: 700 });
      });
      return bungkus(s, 335);
    },

    sel(g) {
      let s = `<path d="M320,45 C460,45 545,110 545,175 C545,245 455,305 320,305 C185,305 95,245 95,175 C95,110 180,45 320,45 Z" ` +
        `fill="#dcfce7" stroke="${HIJAU}" stroke-width="4"/>`;
      s += lingkaran(320, 175, 62, { isi: "#bbf7d0", warna: HIJAU, tebal: 3.5 });
      s += lingkaran(320, 175, 26, { isi: "#16a34a", warna: HIJAU, tebal: 2 });
      s += `<ellipse cx="185" cy="120" rx="42" ry="20" fill="#fde68a" stroke="${KUNING}" stroke-width="3" transform="rotate(-25 185 120)"/>`;
      s += `<ellipse cx="460" cy="235" rx="42" ry="20" fill="#fde68a" stroke="${KUNING}" stroke-width="3" transform="rotate(20 460 235)"/>`;
      s += garis(320, 175, 470, 70, { warna: ABU, tebal: 2.5 });
      s += teks(478, 62, g.label || "inti sel", { tebal: 800, jangkar: "start" });
      s += teks(320, 332, "sel hewan", { warna: ABU, ukuran: 18 });
      return bungkus(s, 350);
    },

    atom(g) {
      let s = lingkaran(320, 170, 46, { isi: "#fee2e2", warna: MERAH, tebal: 3.5 });
      s += teks(320, 162, "inti", { tebal: 800, ukuran: 19 });
      s += teks(320, 188, "atom", { tebal: 800, ukuran: 19 });
      [88, 132].forEach(r => {
        s += `<ellipse cx="320" cy="170" rx="${r + 40}" ry="${r - 18}" fill="none" stroke="${ABU}" stroke-width="2.5" stroke-dasharray="7 6"/>`;
      });
      [[448, 170], [192, 170], [320, 48], [415, 252]].forEach(p => {
        s += lingkaran(p[0], p[1], 15, { isi: BIRU, warna: "#fff", tebal: 2.5 });
        s += teks(p[0], p[1] + 6, "−", { warna: "#fff", tebal: 900, ukuran: 20 });
      });
      s += garis(448, 155, 520, 80, { warna: ABU, tebal: 2.5 });
      s += teks(526, 72, g.label || "elektron", { tebal: 800, jangkar: "start" });
      return bungkus(s, 340);
    },

    rantai(g) {
      const item = g.item || [];
      const w = 128, gap = (640 - item.length * w) / (item.length + 1);
      let s = "";
      item.forEach((nama, i) => {
        const x = gap + i * (w + gap);
        s += kotak(x, 110, w, 84, { isi: ["#dcfce7", "#fef9c3", "#dbeafe", "#fce7f3"][i % 4], warna: INK, tebal: 3, r: 14 });
        s += teks(x + w / 2, 160, nama, { tebal: 800, ukuran: 20 });
        if (i < item.length - 1) s += panah(x + w + 4, 152, x + w + gap - 4, 152, MERAH, 4);
      });
      s += teks(320, 250, "dimakan →", { warna: ABU, ukuran: 18 });
      return bungkus(s, 290);
    },

    punnett(g) {
      const x0 = 220, y0 = 70, sel = 100;
      let s = teks(x0 + sel / 2, y0 - 18, (g.atas || ["M", "m"])[0], { tebal: 900, ukuran: 26 });
      s += teks(x0 + sel * 1.5, y0 - 18, (g.atas || ["M", "m"])[1], { tebal: 900, ukuran: 26 });
      s += teks(x0 - 34, y0 + sel / 2 + 8, (g.kiri || ["M", "m"])[0], { tebal: 900, ukuran: 26 });
      s += teks(x0 - 34, y0 + sel * 1.5 + 8, (g.kiri || ["M", "m"])[1], { tebal: 900, ukuran: 26 });
      (g.isi || [["MM", "Mm"], ["Mm", "mm"]]).forEach((baris, r) => {
        baris.forEach((v, c) => {
          s += kotak(x0 + c * sel, y0 + r * sel, sel, sel,
            { isi: v === "mm" ? "#fee2e2" : "#dcfce7", warna: INK, tebal: 3 });
          s += teks(x0 + c * sel + sel / 2, y0 + r * sel + sel / 2 + 10, v, { tebal: 900, ukuran: 30 });
        });
      });
      return bungkus(s, 310);
    },

    // Kartu teks fungsional: label produk, poster, pengumuman, undangan, iklan
    kartu(g) {
      const baris = g.baris || [];
      const warna = g.warna || BIRU;
      const tinggi = 110 + baris.length * 40 + 34;
      let s = kotak(70, 24, 500, tinggi - 48, { isi: "#ffffff", warna, tebal: 4, r: 18 });
      s += `<rect x="70" y="24" width="500" height="64" rx="18" fill="${warna}"/>` +
        `<rect x="70" y="62" width="500" height="26" fill="${warna}"/>`;
      s += teks(320, 66, g.judul || "", { warna: "#ffffff", tebal: 900, ukuran: 27 });
      baris.forEach((b, i) => {
        const tebal = /^\*\*/.test(b);
        s += teks(320, 132 + i * 40, String(b).replace(/^\*\*|\*\*$/g, ""),
          { tebal: tebal ? 900 : 600, ukuran: tebal ? 24 : 22, warna: tebal ? warna : INK });
      });
      return bungkus(s, tinggi);
    },

    // Tabel jadwal/data
    tabel(g) {
      const kolom = g.kolom || [], baris = g.baris || [];
      const x0 = 50, lebar = 540, lebarKolom = lebar / Math.max(1, kolom.length);
      const yJudul = g.judul ? 44 : 8;
      const y0 = yJudul + 16, tinggiBaris = 44;
      const tinggi = y0 + (baris.length + 1) * tinggiBaris + 24;
      let s = "";
      if (g.judul) s += teks(320, 36, g.judul, { tebal: 900, ukuran: 25 });
      s += kotak(x0, y0, lebar, tinggiBaris, { isi: "#14532d", warna: "#14532d", r: 8 });
      kolom.forEach((k, i) => {
        s += teks(x0 + lebarKolom * (i + 0.5), y0 + 29, k, { warna: "#ffffff", tebal: 800, ukuran: 20 });
      });
      baris.forEach((b, r) => {
        const y = y0 + (r + 1) * tinggiBaris;
        s += kotak(x0, y, lebar, tinggiBaris, { isi: r % 2 ? "#f1f5f9" : "#ffffff", warna: "#cbd5e1", tebal: 2, r: 4 });
        (Array.isArray(b) ? b : [b]).forEach((sel, i) => {
          s += teks(x0 + lebarKolom * (i + 0.5), y + 29, sel, { tebal: i === 0 ? 800 : 600, ukuran: 20 });
        });
      });
      for (let i = 1; i < kolom.length; i++) {
        s += garis(x0 + lebarKolom * i, y0, x0 + lebarKolom * i, y0 + (baris.length + 1) * tinggiBaris,
          { warna: "#cbd5e1", tebal: 2 });
      }
      return bungkus(s, tinggi);
    },

    // Alur langkah prosedur vertikal
    alur(g) {
      const langkah = (g.langkah || []).slice(0, 5);
      const tinggi = langkah.length * 76 + 30;
      let s = "";
      langkah.forEach((l, i) => {
        const y = 18 + i * 76;
        s += kotak(120, y, 400, 56, { isi: ["#dcfce7", "#dbeafe", "#fef9c3", "#fce7f3", "#ffedd5"][i % 5], warna: INK, tebal: 3, r: 14 });
        s += lingkaran(152, y + 28, 17, { isi: HIJAU, warna: "#fff", tebal: 2.5 });
        s += teks(152, y + 35, i + 1, { warna: "#ffffff", tebal: 900, ukuran: 20 });
        s += teks(335, y + 36, l, { tebal: 700, ukuran: 20 });
        if (i < langkah.length - 1) s += panah(320, y + 58, 320, y + 74, MERAH, 4);
      });
      return bungkus(s, tinggi);
    },

    // Peta sederhana: titik tempat koordinat 0-1
    peta(g) {
      const titik = g.titik || [];
      const x0 = 60, y0 = 40, w = 520, h = 270;
      let s = kotak(x0, y0, w, h, { isi: "#f0fdf4", warna: HIJAU, tebal: 3.5, r: 16 });
      // jalan grid
      [0.25, 0.5, 0.75].forEach(f => {
        s += garis(x0 + w * f, y0 + 8, x0 + w * f, y0 + h - 8, { warna: "#bbf7d0", tebal: 10 });
        s += garis(x0 + 8, y0 + h * f, x0 + w - 8, y0 + h * f, { warna: "#bbf7d0", tebal: 10 });
      });
      s += teks(x0 + w - 26, y0 + 30, "N ↑", { tebal: 900, ukuran: 20, warna: ABU });
      titik.forEach((t, i) => {
        const cx = x0 + Math.min(0.95, Math.max(0.05, t[1])) * w;
        const cy = y0 + Math.min(0.92, Math.max(0.08, t[2])) * h;
        const warna = [MERAH, BIRU, ORANYE, PINK, "#7c3aed", HIJAU][i % 6];
        s += lingkaran(cx, cy, 13, { isi: warna, warna: "#fff", tebal: 3 });
        s += teks(cx, cy + 5, "★", { warna: "#ffffff", tebal: 900, ukuran: 15 });
        const jangkar = cx > x0 + w - 130 ? "end" : cx < x0 + 130 ? "start" : "middle";
        const tx = jangkar === "end" ? cx - 18 : jangkar === "start" ? cx + 18 : cx;
        s += teks(tx, cy - 22, t[0], { tebal: 800, ukuran: 20, jangkar });
      });
      return bungkus(s, 345);
    }
  };

  return {
    render(gambar) {
      if (!gambar || !RENDER[gambar.jenis]) return "";
      try { return RENDER[gambar.jenis](gambar); } catch (e) { return ""; }
    }
  };
})();
