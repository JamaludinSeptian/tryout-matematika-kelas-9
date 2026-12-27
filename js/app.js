"use strict";
const JUMLAH_SOAL = 40;
const DURASI_DETIK = 120 * 60;
const HURUF = ["A", "B", "C", "D"];
let soalUjian = [], jawaban = [], ragu = [], posisi = 0, sisaDetik = DURASI_DETIK, timerId = null;
let hasilTerakhir = null;
const URUTAN_TOPIK = ["Bilangan", "Aljabar", "Kuadrat", "Fungsi", "Barisan", "Perbandingan",
  "Aritmetika Sosial", "Geometri", "Bangun Ruang", "Statistika", "Peluang"];
const LINK_APLIKASI = "tryout-matematika-kelas-9.vercel.app";

const $ = (id) => document.getElementById(id);
function acak(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function tampil(id) {
  ["layar-awal", "layar-ujian", "layar-hasil"].forEach(s => $(s).classList.toggle("hidden", s !== id));
  window.scrollTo(0, 0);
}
function riwayat() {
  try { return JSON.parse(localStorage.getItem("tryout-mat-9") || "[]"); } catch { return []; }
}
function renderRiwayatAwal() {
  const r = riwayat();
  $("riwayat-awal").innerHTML = r.length
    ? `<p style="margin-top:18px">Percobaan sebelumnya: <strong>${r.length}×</strong> · nilai terakhir <strong>${r[r.length-1].nilai}</strong> · terbaik <strong>${Math.max(...r.map(x=>x.nilai))}</strong></p>`
    : "";
}
function mulai() {
  const bank = (window.BANK_SOAL && window.BANK_SOAL.matematika) || [];
  soalUjian = acak(bank).slice(0, JUMLAH_SOAL).map(q => {
    const opsi = acak(q.opsi.map((teks, i) => ({ teks, benar: i === q.jawaban })));
    return { ...q, opsiAcak: opsi, kunci: opsi.findIndex(o => o.benar) };
  });
  jawaban = Array(soalUjian.length).fill(-1);
  ragu = Array(soalUjian.length).fill(false);
  posisi = 0; sisaDetik = DURASI_DETIK;
  tampil("layar-ujian");
  $("timer").classList.remove("hidden", "hampir-habis");
  gambarTimer(); gambarSoal(); gambarNav();
  clearInterval(timerId);
  timerId = setInterval(() => {
    sisaDetik--;
    gambarTimer();
    if (sisaDetik <= 0) selesai(true);
  }, 1000);
}
function gambarTimer() {
  const m = Math.floor(Math.max(0, sisaDetik) / 60), d = Math.max(0, sisaDetik) % 60;
  $("timer").textContent = `⏱ ${m}:${String(d).padStart(2, "0")}`;
  $("timer").classList.toggle("hampir-habis", sisaDetik <= 300);
}
function gambarSoal() {
  const q = soalUjian[posisi];
  $("soal-nomor").textContent = `Soal ${posisi + 1} dari ${soalUjian.length}`;
  $("soal-topik").textContent = q.topik;
  $("soal-teks").textContent = q.soal;
  $("opsi-list").innerHTML = "";
  q.opsiAcak.forEach((o, i) => {
    const b = document.createElement("button");
    b.className = "opsi" + (jawaban[posisi] === i ? " terpilih" : "");
    b.innerHTML = `<span class="huruf">${HURUF[i]}.</span> `;
    b.appendChild(document.createTextNode(o.teks));
    b.onclick = () => { jawaban[posisi] = i; gambarSoal(); gambarNav(); };
    $("opsi-list").appendChild(b);
  });
  $("cek-ragu").checked = ragu[posisi];
  $("btn-sebelum").disabled = posisi === 0;
  $("btn-sesudah").disabled = posisi === soalUjian.length - 1;
}
function gambarNav() {
  const nav = $("nav-nomor");
  nav.innerHTML = "";
  soalUjian.forEach((_, i) => {
    const b = document.createElement("button");
    b.textContent = i + 1;
    if (ragu[i]) b.className = "ragu-k";
    else if (jawaban[i] >= 0) b.className = "dijawab";
    if (i === posisi) b.classList.add("aktif");
    b.onclick = () => { posisi = i; gambarSoal(); gambarNav(); };
    nav.appendChild(b);
  });
  const terjawab = jawaban.filter(j => j >= 0).length;
  $("progres-teks").textContent = `Terjawab ${terjawab} dari ${soalUjian.length} soal`;
}
function kumpulkan() {
  const kosong = jawaban.filter(j => j < 0).length;
  const raguN = ragu.filter(Boolean).length;
  let pesan = "Kumpulkan jawaban sekarang?";
  if (kosong) pesan += `\nMasih ada ${kosong} soal kosong.`;
  if (raguN) pesan += `\nAda ${raguN} soal ditandai ragu-ragu.`;
  if (confirm(pesan)) selesai(false);
}
function selesai(waktuHabis) {
  clearInterval(timerId);
  $("timer").classList.add("hidden");
  let benar = 0, salah = 0, kosong = 0;
  soalUjian.forEach((q, i) => {
    if (jawaban[i] < 0) kosong++;
    else if (jawaban[i] === q.kunci) benar++;
    else salah++;
  });
  const nilai = Math.round(benar / soalUjian.length * 100);
  const perTopikMap = {};
  soalUjian.forEach((q, i) => {
    const t = q.topik || "Lainnya";
    if (!perTopikMap[t]) perTopikMap[t] = { topik: t, benar: 0, total: 0 };
    perTopikMap[t].total++;
    if (jawaban[i] === q.kunci) perTopikMap[t].benar++;
  });
  const perTopik = Object.values(perTopikMap)
    .map(x => ({ ...x, persen: Math.round(x.benar / x.total * 100) }))
    .sort((a, b) => {
      const ia = URUTAN_TOPIK.indexOf(a.topik), ib = URUTAN_TOPIK.indexOf(b.topik);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
  hasilTerakhir = { nilai, benar, salah, kosong, total: soalUjian.length, perTopik, tanggal: new Date() };
  const r = riwayat();
  r.push({ nilai, benar, salah, kosong, tanggal: new Date().toISOString() });
  localStorage.setItem("tryout-mat-9", JSON.stringify(r.slice(-30)));

  $("nilai-besar").textContent = nilai;
  $("hasil-ringkas").textContent =
    `${waktuHabis ? "Waktu habis! " : ""}Benar ${benar} · Salah ${salah} · Kosong ${kosong} dari ${soalUjian.length} soal.`;
  $("grafik").innerHTML = "<h3 style='text-align:center'>Progres Nilai</h3>" + r.slice(-10).map((x, i) =>
    `<div class="batang-baris"><span class="batang-label">Percobaan ${r.length - Math.min(10, r.length) + i + 1}</span>
     <span class="batang-luar"><span class="batang-dalam" style="display:block;width:${x.nilai}%"></span></span>
     <strong>${x.nilai}</strong></div>`).join("");

  $("pembahasan").innerHTML = soalUjian.map((q, i) => {
    const status = jawaban[i] < 0 ? ["kosong-s", "Kosong"] : jawaban[i] === q.kunci ? ["benar", "Benar ✓"] : ["salah", "Salah ✗"];
    const jawabanku = jawaban[i] < 0 ? "—" : `${HURUF[jawaban[i]]}. ${q.opsiAcak[jawaban[i]].teks}`;
    return `<div class="bahas-item">
      <p><strong>${i + 1}. ${q.soal}</strong></p>
      <p class="status ${status[0]}">${status[1]}</p>
      <p>Jawabanmu: ${jawabanku}</p>
      <p>Jawaban benar: <strong>${HURUF[q.kunci]}. ${q.opsiAcak[q.kunci].teks}</strong></p>
      <p>${q.pembahasan}</p></div>`;
  }).join("");
  tampil("layar-hasil");
  renderRiwayatAwal();
  siapkanKartu();
}

/* ---------- Kartu hasil gambar (share WhatsApp) ---------- */
function namaSiswa() {
  return ($("input-nama").value || "").trim().slice(0, 40);
}
function teksPendamping() {
  const h = hasilTerakhir;
  const nama = namaSiswa();
  return `${nama ? nama + " dapat" : "Gw dapat"} nilai ${h.nilai} (benar ${h.benar} dari ${h.total}) ` +
    `di Tryout Matematika Kelas 9. Coba kalahin: https://${LINK_APLIKASI}`;
}
function gambarKartu() {
  const h = hasilTerakhir;
  const W = 1080, H = 1350;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const x = c.getContext("2d");
  const F = (berat, ukuran) => `${berat} ${ukuran}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
  const rr = (px, py, w, hgt, r) => {
    x.beginPath();
    x.moveTo(px + r, py);
    x.arcTo(px + w, py, px + w, py + hgt, r);
    x.arcTo(px + w, py + hgt, px, py + hgt, r);
    x.arcTo(px, py + hgt, px, py, r);
    x.arcTo(px, py, px + w, py, r);
    x.closePath();
  };

  // Latar gradasi hijau + kartu putih
  const grad = x.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, "#14532d");
  grad.addColorStop(1, "#16a34a");
  x.fillStyle = grad;
  x.fillRect(0, 0, W, H);
  x.fillStyle = "#ffffff";
  rr(48, 48, W - 96, H - 96, 44);
  x.fill();

  x.textAlign = "center";
  x.fillStyle = "#14532d";
  x.font = F(800, 52);
  x.fillText("Tryout Matematika Kelas 9", W / 2, 150);
  x.fillStyle = "#64748b";
  x.font = F(600, 32);
  x.fillText("Hasil Tryout Penuh · CBT 40 Soal", W / 2, 200);

  const nama = namaSiswa();
  let y = 258;
  if (nama) {
    x.fillStyle = "#1c2733";
    x.font = F(800, 56);
    let tampilNama = nama;
    while (x.measureText(tampilNama).width > W - 220 && tampilNama.length > 3) {
      tampilNama = tampilNama.slice(0, -2).trim() + "…";
    }
    x.fillText(tampilNama, W / 2, y);
    y += 52;
  }
  x.fillStyle = "#64748b";
  x.font = F(500, 32);
  const tanggal = h.tanggal.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
  x.fillText(tanggal, W / 2, y);

  // Lingkaran nilai
  const cy = y + 168, rad = 128;
  x.beginPath();
  x.arc(W / 2, cy, rad, 0, Math.PI * 2);
  x.fillStyle = "#e8f7ee";
  x.fill();
  x.lineWidth = 14;
  x.strokeStyle = "#16a34a";
  x.stroke();
  x.fillStyle = "#14532d";
  x.font = F(800, 118);
  x.fillText(String(h.nilai), W / 2, cy + 42);
  x.fillStyle = "#64748b";
  x.font = F(600, 28);
  x.fillText("dari 100", W / 2, cy + rad + 46);

  y = cy + rad + 104;
  x.fillStyle = "#1c2733";
  x.font = F(700, 38);
  x.fillText(`Benar ${h.benar} dari ${h.total} soal`, W / 2, y);
  x.fillStyle = "#64748b";
  x.font = F(500, 30);
  x.fillText(`Salah ${h.salah} · Kosong ${h.kosong}`, W / 2, y + 44);

  // Indikator per bab
  y += 108;
  x.textAlign = "left";
  x.fillStyle = "#14532d";
  x.font = F(800, 34);
  x.fillText("Indikator per Bab", 110, y);
  y += 26;
  const labelW = 300, barX = 110 + labelW + 20, barW = W - barX - 190;
  const sisa = (H - 150) - y;
  const barisH = Math.min(52, Math.floor(sisa / Math.max(1, h.perTopik.length)));
  h.perTopik.forEach(t => {
    const tengah = y + barisH / 2;
    x.fillStyle = "#1c2733";
    x.font = F(600, 28);
    x.textAlign = "right";
    x.fillText(t.topik, 110 + labelW, tengah + 10);
    x.fillStyle = "#e5edf5";
    rr(barX, tengah - 13, barW, 26, 13);
    x.fill();
    if (t.persen > 0) {
      x.fillStyle = t.persen >= 70 ? "#16a34a" : t.persen >= 40 ? "#f59e0b" : "#dc2626";
      rr(barX, tengah - 13, Math.max(26, barW * t.persen / 100), 26, 13);
      x.fill();
    }
    x.fillStyle = "#475569";
    x.font = F(700, 28);
    x.textAlign = "left";
    x.fillText(`${t.persen}%`, barX + barW + 16, tengah + 10);
    y += barisH;
  });

  x.textAlign = "center";
  x.fillStyle = "#14532d";
  x.font = F(800, 34);
  x.fillText(LINK_APLIKASI, W / 2, H - 96);
  x.fillStyle = "#64748b";
  x.font = F(500, 27);
  x.fillText("Gratis · tanpa login · coba kalahin nilai ini", W / 2, H - 58);
  return c;
}
function siapkanKartu() {
  $("input-nama").value = localStorage.getItem("tryout-nama-siswa") || "";
  $("bagikan-status").textContent = "";
  perbaruiPratinjau();
}
let pratinjauTimer = null;
function perbaruiPratinjau() {
  if (!hasilTerakhir) return;
  $("kartu-pratinjau").src = gambarKartu().toDataURL("image/png");
}
async function bagikanHasil() {
  if (!hasilTerakhir) return;
  const status = $("bagikan-status");
  const teks = teksPendamping();
  const blob = await new Promise(res => gambarKartu().toBlob(res, "image/png"));
  const berkas = new File([blob], "kartu-hasil-tryout-matematika.png", { type: "image/png" });
  if (navigator.canShare && navigator.canShare({ files: [berkas] })) {
    try {
      await navigator.share({ files: [berkas], title: "Hasil Tryout Matematika Kelas 9", text: teks });
      status.textContent = "Kartu hasil terkirim. Mantap!";
      return;
    } catch (e) {
      if (e && e.name === "AbortError") { status.textContent = ""; return; }
    }
  }
  // Fallback: unduh gambar + teks siap kirim via WhatsApp
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "kartu-hasil-tryout-matematika.png";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  status.innerHTML = "Gambar kartu hasil terunduh. Lampirkan gambar itu di WhatsApp, atau " +
    `<a href="https://wa.me/?text=${encodeURIComponent(teks)}" target="_blank" rel="noopener">kirim teksnya via WhatsApp</a>.`;
}
$("btn-mulai").onclick = mulai;
$("btn-lagi").onclick = mulai;
$("btn-sebelum").onclick = () => { if (posisi > 0) { posisi--; gambarSoal(); gambarNav(); } };
$("btn-sesudah").onclick = () => { if (posisi < soalUjian.length - 1) { posisi++; gambarSoal(); gambarNav(); } };
$("cek-ragu").onchange = (e) => { ragu[posisi] = e.target.checked; gambarNav(); };
$("btn-kumpul").onclick = kumpulkan;
$("btn-bagikan").onclick = bagikanHasil;
$("input-nama").addEventListener("input", (e) => {
  localStorage.setItem("tryout-nama-siswa", e.target.value.trim().slice(0, 40));
  clearTimeout(pratinjauTimer);
  pratinjauTimer = setTimeout(perbaruiPratinjau, 350);
});
renderRiwayatAwal();
