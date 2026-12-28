"use strict";
const JUMLAH_SOAL = 40;
const DURASI_DETIK = 120 * 60;
const HURUF = ["A", "B", "C", "D"];
let soalUjian = [], jawaban = [], ragu = [], posisi = 0, sisaDetik = DURASI_DETIK, timerId = null;
let hasilTerakhir = null;
let mulaiPada = null, daftarSesi = [];
const KUNCI_SESI = "tryout-sesi-aktif-9";
const KUNCI_TAB = "tryout-sedang-ujian";
let putaranDengar = {}, posisiTerakhir = -1, audioDengar = null;
const MAKS_PUTAR = 3;
let mapelAktif = "matematika";
const MAPEL = {
  matematika: {
    nama: "Matematika", ikon: "📐",
    urutanTopik: ["Bilangan", "Aljabar", "Kuadrat", "Fungsi", "Barisan", "Perbandingan",
      "Aritmetika Sosial", "Geometri", "Bangun Ruang", "Statistika", "Peluang"],
    predikat: ["MASTER MATEMATIKA", "JAGOAN ANGKA", "PEJUANG TRYOUT", "TERUS NAIK!", "BARU PEMANASAN!"]
  },
  ipa: {
    nama: "IPA", ikon: "🔬",
    urutanTopik: ["Pengukuran & Gerak", "Gaya & Energi", "Tekanan & Pesawat", "Gelombang & Optik",
      "Listrik & Magnet", "Sel & Organ", "Sistem Tubuh", "Pewarisan & Biotek", "Ekosistem", "Materi & Kimia"],
    predikat: ["MASTER IPA", "JAGOAN SAINS", "PEJUANG TRYOUT", "TERUS NAIK!", "BARU PEMANASAN!"]
  },
  inggris: {
    nama: "Bahasa Inggris", ikon: "🇬🇧",
    urutanTopik: ["Reading: Recount", "Reading: Narrative", "Reading: Descriptive & Report",
      "Procedure Text", "Functional Text", "Dialogue", "Grammar in Context", "Vocabulary"],
    predikat: ["MASTER ENGLISH", "JAGOAN BAHASA", "PEJUANG TRYOUT", "TERUS NAIK!", "BARU PEMANASAN!"]
  },
  indonesia: {
    nama: "Bahasa Indonesia", ikon: "🇮🇩",
    urutanTopik: ["Teks Sastra", "Berita & Eksposisi", "Teks Fungsional", "Ide Pokok & Simpulan",
      "Makna Kata & Ungkapan", "Kalimat Efektif", "Ejaan & Tanda Baca", "Struktur Teks"],
    predikat: ["MASTER BAHASA", "JAGOAN SASTRA", "PEJUANG TRYOUT", "TERUS NAIK!", "BARU PEMANASAN!"]
  }
};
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
  $("badge-gratis").classList.toggle("hidden", id === "layar-ujian");
  if (id === "layar-awal") $("brand").textContent = "🎓 Tryout Kelas 9";
  window.scrollTo(0, 0);
}
function riwayat(mapel) {
  const id = mapel || mapelAktif;
  try {
    const baru = JSON.parse(localStorage.getItem(`tryout-${id}-9`) || "[]");
    if (baru.length) return baru;
    // Migrasi: riwayat Matematika lama tersimpan di kunci tryout-mat-9
    if (id === "matematika") return JSON.parse(localStorage.getItem("tryout-mat-9") || "[]");
    return [];
  } catch { return []; }
}
/* ---------- Autosave sesi tryout ---------- */
function bacaSesi() {
  try {
    const sesi = JSON.parse(localStorage.getItem(KUNCI_SESI) || "null");
    if (!sesi || sesi.versi !== 1 || !MAPEL[sesi.mapel]) return null;
    const bank = (window.BANK_SOAL && window.BANK_SOAL[sesi.mapel]) || [];
    if (!Array.isArray(sesi.soal) || sesi.soal.length !== JUMLAH_SOAL) return null;
    if (!sesi.soal.every(d => Number.isInteger(d.i) && d.i >= 0 && d.i < bank.length &&
        Array.isArray(d.opsi) && d.opsi.length === 4 &&
        [...d.opsi].sort().join() === "0,1,2,3")) return null;
    if (!Array.isArray(sesi.jawaban) || sesi.jawaban.length !== JUMLAH_SOAL) return null;
    if (!Number.isFinite(sesi.mulaiPada)) return null;
    return sesi;
  } catch { return null; }
}
function sisaDariSesi(sesi) {
  return DURASI_DETIK - Math.floor((Date.now() - sesi.mulaiPada) / 1000);
}
function formatSisa(detik) {
  const d = Math.max(0, detik);
  const jam = Math.floor(d / 3600), menit = Math.floor(d % 3600 / 60), det = d % 60;
  return jam > 0 ? `${jam} jam ${menit} menit` : `${menit}:${String(det).padStart(2, "0")}`;
}
function simpanSesi() {
  if (!mulaiPada || !daftarSesi.length) return;
  try {
    localStorage.setItem(KUNCI_SESI, JSON.stringify({
      versi: 1, mapel: mapelAktif, mulaiPada, soal: daftarSesi,
      jawaban, ragu, posisi, putaranDengar
    }));
  } catch (e) {}
}
function hapusSesi() {
  try { localStorage.removeItem(KUNCI_SESI); } catch (e) {}
  try { sessionStorage.removeItem(KUNCI_TAB); } catch (e) {}
  mulaiPada = null; daftarSesi = [];
}
function renderBannerSesi() {
  const banner = $("banner-sesi");
  const sesi = bacaSesi();
  if (!sesi || sisaDariSesi(sesi) <= 0) { banner.classList.add("hidden"); banner.innerHTML = ""; return; }
  const terjawab = sesi.jawaban.filter(j => j >= 0).length;
  banner.innerHTML =
    `<h2>⏳ Tryout ${MAPEL[sesi.mapel].nama} belum selesai</h2>` +
    `<p>Sisa waktu <strong>${formatSisa(sisaDariSesi(sesi))}</strong> · sudah dijawab <strong>${terjawab} dari ${JUMLAH_SOAL}</strong> soal. ` +
    `Waktu terus berjalan selama kamu pergi.</p>`;
  const btnLanjut = document.createElement("button");
  btnLanjut.className = "btn btn-utama btn-besar";
  btnLanjut.textContent = `Lanjutkan Tryout ${MAPEL[sesi.mapel].nama}`;
  btnLanjut.onclick = () => lanjutkanSesi(sesi);
  const btnBaru = document.createElement("button");
  btnBaru.className = "btn btn-besar";
  btnBaru.style.marginTop = "10px";
  btnBaru.textContent = "Mulai Baru (Hapus Sesi Lama)";
  btnBaru.onclick = () => {
    if (confirm(`Hapus sesi Tryout ${MAPEL[sesi.mapel].nama} yang belum selesai (${terjawab} soal terjawab)? Jawaban lama akan hilang.`)) {
      hapusSesi(); renderBannerSesi(); renderPilihanMapel();
    }
  };
  banner.appendChild(btnLanjut);
  banner.appendChild(btnBaru);
  banner.classList.remove("hidden");
}
function muatAudioLalu(mapel, lanjut) {
  if ((mapel === "inggris" || mapel === "indonesia") &&
      !(window.AUDIO_LISTENING && Object.keys(window.AUDIO_LISTENING).some(k => k.includes(mapel)))) {
    const s = document.createElement("script");
    s.src = `js/audio-${mapel}.js`;
    s.onload = lanjut;
    s.onerror = lanjut; // gagal muat: fallback suara browser tetap jalan
    document.head.appendChild(s);
    return;
  }
  lanjut();
}
function bangunSoalUjian(mapel, daftar) {
  const bank = (window.BANK_SOAL && window.BANK_SOAL[mapel]) || [];
  return daftar.map(d => {
    const q = bank[d.i];
    const opsi = d.opsi.map(i => ({ teks: q.opsi[i], benar: i === q.jawaban }));
    return { ...q, opsiAcak: opsi, kunci: opsi.findIndex(o => o.benar) };
  });
}
function masukLayarUjian() {
  const m = MAPEL[mapelAktif];
  $("brand").textContent = `${m.ikon} ${m.nama}`;
  sisaDetik = DURASI_DETIK - Math.floor((Date.now() - mulaiPada) / 1000);
  tampil("layar-ujian");
  $("timer").classList.remove("hidden", "hampir-habis");
  gambarTimer(); gambarSoal(); gambarNav();
  try { sessionStorage.setItem(KUNCI_TAB, "1"); } catch (e) {}
  clearInterval(timerId);
  timerId = setInterval(() => {
    sisaDetik = DURASI_DETIK - Math.floor((Date.now() - mulaiPada) / 1000);
    gambarTimer();
    if (sisaDetik <= 0) selesai(true);
  }, 1000);
}
function lanjutkanSesi(sesi) {
  mapelAktif = sesi.mapel;
  muatAudioLalu(mapelAktif, () => {
    daftarSesi = sesi.soal;
    soalUjian = bangunSoalUjian(mapelAktif, daftarSesi);
    jawaban = sesi.jawaban.slice();
    ragu = Array.isArray(sesi.ragu) && sesi.ragu.length === JUMLAH_SOAL ? sesi.ragu.slice() : Array(JUMLAH_SOAL).fill(false);
    posisi = Math.min(Math.max(0, sesi.posisi || 0), JUMLAH_SOAL - 1);
    putaranDengar = (sesi.putaranDengar && typeof sesi.putaranDengar === "object") ? { ...sesi.putaranDengar } : {};
    posisiTerakhir = -1; hentikanSuara();
    mulaiPada = sesi.mulaiPada;
    if (DURASI_DETIK - Math.floor((Date.now() - mulaiPada) / 1000) <= 0) {
      sisaDetik = 0;
      selesai(true); // waktu habis saat pergi: langsung dikumpulkan
      return;
    }
    masukLayarUjian();
  });
}
function renderPilihanMapel() {
  const wadah = $("pilihan-mapel");
  wadah.innerHTML = "";
  Object.entries(MAPEL).forEach(([id, m]) => {
    const r = riwayat(id);
    const kartu = document.createElement("div");
    kartu.className = `mapel-kartu mapel-${id}`;
    kartu.innerHTML =
      `<div class="mapel-ikon">${m.ikon}</div>` +
      `<h2>${m.nama}</h2>` +
      `<p>${JUMLAH_SOAL} soal · 120 menit</p>` +
      (r.length
        ? `<p class="mapel-riwayat">Terakhir <strong>${r[r.length - 1].nilai}</strong> · terbaik <strong>${Math.max(...r.map(x => x.nilai))}</strong> · ${r.length}× percobaan</p>`
        : `<p class="mapel-riwayat">Belum pernah dicoba</p>`);
    const btn = document.createElement("button");
    btn.className = "btn btn-utama btn-besar";
    btn.textContent = "Mulai →";
    btn.setAttribute("aria-label", `Mulai Tryout ${m.nama}`);
    btn.onclick = () => mulai(id);
    kartu.appendChild(btn);
    wadah.appendChild(kartu);
  });
}
function mulai(mapel) {
  if (mapel && MAPEL[mapel]) mapelAktif = mapel;
  const sesiLama = bacaSesi();
  if (sesiLama && sisaDariSesi(sesiLama) > 0) {
    const terjawab = sesiLama.jawaban.filter(j => j >= 0).length;
    if (!confirm(`Masih ada Tryout ${MAPEL[sesiLama.mapel].nama} belum selesai (${terjawab} soal terjawab, sisa ${formatSisa(sisaDariSesi(sesiLama))}).\nMulai tryout baru akan menghapus sesi itu. Lanjut mulai baru?`)) {
      renderBannerSesi();
      tampil("layar-awal");
      return;
    }
  }
  hapusSesi();
  // Audio listening dimuat hanya saat mapel bahasa dipilih (hemat kuota)
  muatAudioLalu(mapelAktif, mulaiIsi);
}
function mulaiIsi() {
  const bank = (window.BANK_SOAL && window.BANK_SOAL[mapelAktif]) || [];
  daftarSesi = acak(bank.map((_, i) => i)).slice(0, JUMLAH_SOAL)
    .map(i => ({ i, opsi: acak([0, 1, 2, 3]) }));
  soalUjian = bangunSoalUjian(mapelAktif, daftarSesi);
  jawaban = Array(soalUjian.length).fill(-1);
  putaranDengar = {}; posisiTerakhir = -1; hentikanSuara();
  ragu = Array(soalUjian.length).fill(false);
  posisi = 0;
  mulaiPada = Date.now();
  simpanSesi();
  masukLayarUjian();
}
function gambarTimer() {
  const m = Math.floor(Math.max(0, sisaDetik) / 60), d = Math.max(0, sisaDetik) % 60;
  $("timer").textContent = `⏱ ${m}:${String(d).padStart(2, "0")}`;
  $("timer").classList.toggle("hampir-habis", sisaDetik <= 300);
}
function hentikanSuara() {
  try { if ("speechSynthesis" in window) speechSynthesis.cancel(); } catch (e) {}
  if (audioDengar) { try { audioDengar.pause(); } catch (e) {} audioDengar = null; }
}
function gambarSoal() {
  const q = soalUjian[posisi];
  if (posisi !== posisiTerakhir) { hentikanSuara(); posisiTerakhir = posisi; }
  gambarDengar(q);
  $("soal-nomor").textContent = `Soal ${posisi + 1} dari ${soalUjian.length}`;
  $("soal-topik").textContent = q.topik;
  const bacaan = $("soal-bacaan");
  if (q.teks) {
    bacaan.innerHTML = "";
    String(q.teks).split(/\n{2,}/).forEach(par => {
      const p = document.createElement("p");
      p.textContent = par;
      bacaan.appendChild(p);
    });
    bacaan.classList.remove("hidden");
  } else {
    bacaan.innerHTML = "";
    bacaan.classList.add("hidden");
  }
  $("soal-teks").textContent = q.soal;
  $("soal-gambar").innerHTML = q.gambar ? window.DiagramSoal.render(q.gambar) : "";
  $("soal-gambar").classList.toggle("hidden", !q.gambar);
  $("opsi-list").innerHTML = "";
  q.opsiAcak.forEach((o, i) => {
    const b = document.createElement("button");
    b.className = "opsi" + (jawaban[posisi] === i ? " terpilih" : "");
    b.innerHTML = `<span class="huruf">${HURUF[i]}</span>`;
    b.appendChild(document.createTextNode(o.teks));
    b.onclick = () => { jawaban[posisi] = i; simpanSesi(); gambarSoal(); gambarNav(); };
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
    b.onclick = () => { posisi = i; simpanSesi(); gambarSoal(); gambarNav(); };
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
  hapusSesi();
  hentikanSuara();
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
      const urutan = MAPEL[mapelAktif].urutanTopik;
      const ia = urutan.indexOf(a.topik), ib = urutan.indexOf(b.topik);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
  hasilTerakhir = { nilai, benar, salah, kosong, total: soalUjian.length, perTopik, tanggal: new Date(), mapel: mapelAktif };
  const r = riwayat();
  r.push({ nilai, benar, salah, kosong, tanggal: new Date().toISOString() });
  localStorage.setItem(`tryout-${mapelAktif}-9`, JSON.stringify(r.slice(-30)));
  $("hasil-judul").textContent = `Hasil Tryout ${MAPEL[mapelAktif].nama}`;
  $("btn-lagi").textContent = `Tryout ${MAPEL[mapelAktif].nama} Lagi (Soal Diacak)`;

  $("nilai-besar").textContent = nilai;
  $("hasil-ringkas").textContent =
    `${waktuHabis ? "Waktu habis! " : ""}Benar ${benar} · Salah ${salah} · Kosong ${kosong} dari ${soalUjian.length} soal.`;
  $("grafik").innerHTML = "<h3>📈 Progres Nilai</h3>" + r.slice(-10).map((x, i) =>
    `<div class="batang-baris"><span class="batang-label">Percobaan ${r.length - Math.min(10, r.length) + i + 1}</span>
     <span class="batang-luar"><span class="batang-dalam" style="display:block;width:${x.nilai}%"></span></span>
     <strong>${x.nilai}</strong></div>`).join("");

  $("topik-hasil").innerHTML = "<h3>🎯 Nilai per Bab</h3>" + perTopik.map(t =>
    `<div class="batang-baris"><span class="batang-label">${t.topik}</span>
     <span class="batang-luar"><span class="batang-dalam" style="width:${t.persen}%"></span></span>
     <strong>${t.persen}%</strong></div>`).join("");
  $("pembahasan").innerHTML = soalUjian.map((q, i) => {
    const status = jawaban[i] < 0 ? ["kosong-s", "Kosong"] : jawaban[i] === q.kunci ? ["benar", "Benar ✓"] : ["salah", "Salah ✗"];
    const jawabanku = jawaban[i] < 0 ? "—" : `${HURUF[jawaban[i]]}. ${q.opsiAcak[jawaban[i]].teks}`;
    const escHtml = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    return `<div class="bahas-item ${status[0]}">
      ${q.teks ? `<div class="bacaan bahas-bacaan">${String(q.teks).split(/\n{2,}/).map(par => `<p>${escHtml(par)}</p>`).join("")}</div>` : ""}
      ${q.dengar ? `<div class="bacaan bahas-bacaan"><p><strong>Transkrip percakapan:</strong></p>${q.dengar.percakapan.map(g => `<p><strong>${escHtml(g.pembicara)}:</strong> ${escHtml(g.teks)}</p>`).join("")}</div>` : ""}
      <p><strong>${i + 1}. ${escHtml(q.soal)}</strong></p>
      ${q.gambar ? `<div class="soal-gambar">${window.DiagramSoal.render(q.gambar)}</div>` : ""}
      <p class="status ${status[0]}">${status[1]}</p>
      <p>Jawabanmu: ${jawabanku}</p>
      <p>Jawaban benar: <strong>${HURUF[q.kunci]}. ${q.opsiAcak[q.kunci].teks}</strong></p>
      <p>${q.pembahasan}</p></div>`;
  }).join("");
  tampil("layar-hasil");
  renderBannerSesi();
  renderPilihanMapel();
  siapkanKartu();
}

/* ---------- Soal listening (Web Speech API) ---------- */
function gambarDengar(q) {
  const kotak = $("soal-dengar");
  if (!q.dengar) { kotak.classList.add("hidden"); return; }
  kotak.classList.remove("hidden");
  const btn = $("btn-dengar"), status = $("dengar-status"), fb = $("dengar-fallback");
  const sisa = MAKS_PUTAR - (putaranDengar[posisi] || 0);
  if (!q.dengar.audio && !("speechSynthesis" in window)) {
    btn.classList.add("hidden");
    status.textContent = "";
    fb.classList.remove("hidden");
    fb.innerHTML = "<strong>Browser ini tidak mendukung suara.</strong> Baca transkripnya:<br>" +
      q.dengar.percakapan.map(g => {
        const d = document.createElement("div");
        d.textContent = `${g.pembicara}: ${g.teks}`;
        return d.outerHTML;
      }).join("");
    return;
  }
  fb.classList.add("hidden");
  btn.classList.remove("hidden");
  btn.disabled = sisa <= 0;
  btn.textContent = "🔊 Putar Percakapan";
  status.textContent = sisa > 0 ? `Sisa putaran: ${sisa}×` : "Putaran habis";
}
function putarPercakapan() {
  const q = soalUjian[posisi];
  if (!q || !q.dengar) return;
  if ((putaranDengar[posisi] || 0) >= MAKS_PUTAR) return;
  const btn = $("btn-dengar"), status = $("dengar-status");
  hentikanSuara();
  if (q.dengar.audio) {
    putaranDengar[posisi] = (putaranDengar[posisi] || 0) + 1; simpanSesi();
    btn.disabled = true;
    btn.textContent = "🔊 Memutar…";
    status.textContent = "Dengarkan baik-baik…";
    audioDengar = new Audio((window.AUDIO_LISTENING && window.AUDIO_LISTENING[q.dengar.audio]) || q.dengar.audio);
    audioDengar.preload = "auto";
    audioDengar.onended = () => { audioDengar = null; gambarDengar(q); };
    audioDengar.onerror = () => {
      audioDengar = null;
      putaranDengar[posisi]--; simpanSesi(); // file gagal: putaran tidak hangus, coba suara browser
      status.textContent = "File audio gagal dimuat, memakai suara browser…";
      putarSuaraBrowser(q);
    };
    audioDengar.play().catch(() => {
      audioDengar = null;
      putaranDengar[posisi]--; simpanSesi();
      putarSuaraBrowser(q);
    });
    return;
  }
  putarSuaraBrowser(q);
}
function putarSuaraBrowser(q) {
  if (!("speechSynthesis" in window)) { gambarDengar(q); return; }
  if ((putaranDengar[posisi] || 0) >= MAKS_PUTAR) return;
  putaranDengar[posisi] = (putaranDengar[posisi] || 0) + 1; simpanSesi();
  const btn = $("btn-dengar"), status = $("dengar-status");
  hentikanSuara();
  const bahasa = q.dengar.bahasa || "id-ID";
  const awalan = bahasa.slice(0, 2).toLowerCase();
  let suara = [];
  try { suara = speechSynthesis.getVoices().filter(v => v.lang && v.lang.toLowerCase().startsWith(awalan)); } catch (e) {}
  const pembicaraUnik = [...new Set(q.dengar.percakapan.map(g => g.pembicara))];
  btn.disabled = true;
  btn.textContent = "🔊 Memutar…";
  status.textContent = "Dengarkan baik-baik…";
  let selesaiGiliran = 0;
  const total = q.dengar.percakapan.length;
  const beres = () => {
    selesaiGiliran++;
    if (selesaiGiliran >= total) gambarDengar(q);
  };
  q.dengar.percakapan.forEach(g => {
    const u = new SpeechSynthesisUtterance(g.teks);
    u.lang = bahasa;
    const idx = pembicaraUnik.indexOf(g.pembicara);
    if (suara.length >= 2 && pembicaraUnik.length >= 2) u.voice = suara[idx % suara.length];
    else if (suara.length === 1) u.voice = suara[0];
    u.pitch = idx % 2 === 0 ? 1.0 : 1.3;
    u.rate = awalan === "en" ? 0.92 : 0.98;
    u.onend = beres;
    u.onerror = beres;
    speechSynthesis.speak(u);
  });
  // Jaga-jaga: kalau onend tidak terpanggil (sebagian browser), pulihkan tombol
  setTimeout(() => { if (btn.disabled && !speechSynthesis.speaking && !speechSynthesis.pending) gambarDengar(q); }, 1200);
}

/* ---------- Kartu hasil gambar (share WhatsApp) ---------- */
function namaSiswa() {
  return ($("input-nama").value || "").trim().slice(0, 40);
}
function teksPendamping() {
  const h = hasilTerakhir;
  const nama = namaSiswa();
  return `${nama ? nama + " dapat" : "Gw dapat"} nilai ${h.nilai} (benar ${h.benar} dari ${h.total}) ` +
    `di Tryout ${MAPEL[h.mapel].nama} Kelas 9. Coba kalahin: https://${LINK_APLIKASI}`;
}
function predikatNilai(nilai) {
  const p = MAPEL[hasilTerakhir.mapel].predikat;
  if (nilai >= 90) return p[0];
  if (nilai >= 75) return p[1];
  if (nilai >= 60) return p[2];
  if (nilai >= 40) return p[3];
  return p[4];
}
function gambarKartu() {
  const h = hasilTerakhir;
  const W = 1080, H = 1350;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const x = c.getContext("2d");
  const F = (berat, ukuran) => `${berat} ${ukuran}px system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`;
  const NAVY = "#17263b";
  const rr = (px, py, w, hgt, r) => {
    x.beginPath();
    x.moveTo(px + r, py);
    x.arcTo(px + w, py, px + w, py + hgt, r);
    x.arcTo(px + w, py + hgt, px, py + hgt, r);
    x.arcTo(px, py + hgt, px, py, r);
    x.arcTo(px, py, px + w, py, r);
    x.closePath();
  };
  const lingkaran = (cx, cy, r, warna) => {
    x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2);
    x.fillStyle = warna; x.fill();
  };
  const bintang = (cx, cy, r, warna, putar) => {
    x.save(); x.translate(cx, cy); x.rotate(putar || 0);
    x.beginPath();
    for (let i = 0; i < 10; i++) {
      const rad = i % 2 === 0 ? r : r * 0.45;
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const px = Math.cos(a) * rad, py = Math.sin(a) * rad;
      if (i === 0) x.moveTo(px, py); else x.lineTo(px, py);
    }
    x.closePath(); x.fillStyle = warna; x.fill(); x.restore();
  };
  const pill = (cx, cy, w, hgt, warna, putar) => {
    x.save(); x.translate(cx, cy); x.rotate(putar || 0);
    x.fillStyle = warna; rr(-w / 2, -hgt / 2, w, hgt, hgt / 2); x.fill();
    x.restore();
  };

  // Latar krem + blob warna-warni ala poster ceria
  x.fillStyle = "#fdf0bd";
  x.fillRect(0, 0, W, H);
  lingkaran(-40, -30, 230, "#f7a8b8");
  lingkaran(1090, 90, 260, "#7cc7f2");
  lingkaran(120, 620, 105, "#bfe3d8");
  lingkaran(945, 565, 130, "#f6c6c6");
  lingkaran(-30, 1240, 210, "#f7c948");
  lingkaran(1110, 1210, 250, "#7fe0a8");
  const titik = [[120,120,"#8fd0a0",13],[180,150,"#f2a7bb",12],[880,110,"#c3a6e8",10],
    [935,140,"#8fd0a0",12],[760,185,"#7cc7f2",10],[815,215,"#f7b267",10],[105,300,"#7cc7f2",8],
    [180,355,"#8fd0a0",7],[700,330,"#c3a6e8",9],[255,690,"#8fd0a0",12],[300,715,"#f2a7bb",10],
    [345,775,"#7cc7f2",14],[895,845,"#7cc7f2",12],[955,790,"#c3a6e8",9],[170,915,"#f7b267",11],
    [215,955,"#f2a7bb",9],[880,930,"#8fd0a0",10],[60,565,"#f7b267",9],[1035,760,"#f7b267",13]];
  titik.forEach(([px, py, warna, r]) => lingkaran(px, py, r, warna));
  bintang(140, 215, 34, "#f59e0b", 0.15);
  bintang(945, 250, 36, "#ec4899", -0.1);
  bintang(185, 745, 28, "#16a34a", 0.2);
  bintang(905, 705, 28, "#0284c7", -0.15);

  x.textAlign = "center";
  x.textBaseline = "middle";

  // Stiker miring judul
  const judulKartu = `TRYOUT ${MAPEL[h.mapel].nama.toUpperCase()}`;
  x.font = F(900, 43);
  const lebarJudul = Math.max(420, x.measureText(judulKartu).width + 110);
  pill(W / 2, 82, lebarJudul, 78, "#2456e6", -0.035);
  x.save(); x.translate(W / 2, 82); x.rotate(-0.035);
  x.strokeStyle = "#ffffff"; x.lineWidth = 5;
  rr(-lebarJudul / 2, -39, lebarJudul, 78, 39); x.stroke();
  x.fillStyle = "#ffffff";
  x.fillText(judulKartu, 0, 3);
  x.restore();

  x.fillStyle = NAVY; x.font = F(900, 86);
  x.fillText("KELAS 9", W / 2, 178);
  x.fillStyle = "#e11d74"; x.font = F(900, 60);
  x.fillText("Siapa Berani Kalahin?", W / 2, 248);

  const nama = namaSiswa();
  let yTanggal = 352;
  if (nama) {
    x.fillStyle = NAVY; x.font = F(800, 54);
    let tampilNama = nama;
    while (x.measureText(tampilNama).width > W - 240 && tampilNama.length > 3) {
      tampilNama = tampilNama.slice(0, -2).trim() + "…";
    }
    x.fillText(tampilNama, W / 2, 312);
  } else {
    yTanggal = 318;
  }
  x.fillStyle = "#64748b"; x.font = F(600, 31);
  const tanggal = h.tanggal.toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
  x.fillText(tanggal, W / 2, yTanggal);

  // Lingkaran nilai gradien pink-oranye, garis putus-putus
  const cy = nama ? 592 : 562, rad = 172;
  lingkaran(W / 2, cy, rad + 9, "#ffffff");
  const gradNilai = x.createLinearGradient(W / 2 - rad, cy - rad, W / 2 + rad, cy + rad);
  gradNilai.addColorStop(0, "#f472b6");
  gradNilai.addColorStop(0.55, "#fb7185");
  gradNilai.addColorStop(1, "#f97316");
  lingkaran(W / 2, cy, rad, gradNilai);
  x.beginPath(); x.arc(W / 2, cy, rad - 22, 0, Math.PI * 2);
  x.strokeStyle = "rgba(255,255,255,0.9)"; x.lineWidth = 5;
  x.setLineDash([14, 12]); x.stroke(); x.setLineDash([]);
  bintang(W / 2, cy - 108, 27, "#fde047", 0.1);
  x.fillStyle = "#ffffff";
  x.font = F(900, h.nilai >= 100 ? 150 : 185);
  x.fillText(String(h.nilai), W / 2, cy + 18);
  x.font = F(700, 34);
  x.fillText("dari 100", W / 2, cy + 112);

  // Stiker predikat hijau
  const predikat = predikatNilai(h.nilai);
  x.font = F(900, 40);
  const lebarPredikat = Math.min(640, x.measureText(`★ ${predikat} ★`).width + 90);
  pill(W / 2, cy + rad + 62, lebarPredikat, 72, "#16a34a", -0.02);
  x.save(); x.translate(W / 2, cy + rad + 62); x.rotate(-0.02);
  x.strokeStyle = "#ffffff"; x.lineWidth = 5;
  rr(-lebarPredikat / 2, -36, lebarPredikat, 72, 36); x.stroke();
  x.fillStyle = "#ffffff";
  x.fillText(`★ ${predikat} ★`, 0, 3);
  x.restore();

  const yBenar = cy + rad + 142;
  x.fillStyle = NAVY; x.font = F(800, 42);
  x.fillText(`Benar ${h.benar} dari ${h.total} soal`, W / 2, yBenar);
  x.fillStyle = "#64748b"; x.font = F(600, 30);
  x.fillText(`Salah ${h.salah} · Kosong ${h.kosong}`, W / 2, yBenar + 44);

  // Panel indikator per bab, dua kolom
  const panelY = 972, panelH = 226;
  x.fillStyle = "rgba(255,255,255,0.96)";
  rr(44, panelY, W - 88, panelH, 34); x.fill();
  const terkuat = h.perTopik.reduce((a, t) => (t.persen > (a ? a.persen : -1) ? t : a), null);
  x.textAlign = "left";
  x.fillStyle = "#065f46"; x.font = F(900, 31);
  x.fillText("INDIKATOR PER BAB", 82, panelY + 36);
  if (terkuat) {
    x.textAlign = "right";
    x.fillStyle = "#b45309"; x.font = F(800, 29);
    x.fillText(`★ Terkuat: ${terkuat.topik} ${terkuat.persen}%`, W - 82, panelY + 36);
  }
  const kolom = [
    { labelX: 82, barX: 292 },
    { labelX: 548, barX: 758 }
  ];
  const barW = 148, barisH = 27;
  h.perTopik.forEach((t, i) => {
    const k = kolom[Math.floor(i / 6) % 2];
    const tengah = panelY + 76 + (i % 6) * barisH;
    x.textAlign = "left";
    x.fillStyle = NAVY;
    const labelTopik = (terkuat && t === terkuat ? "★ " : "") + t.topik;
    let ukuranLabel = 23;
    x.font = F(700, ukuranLabel);
    while (x.measureText(labelTopik).width > 202 && ukuranLabel > 16) {
      ukuranLabel -= 1;
      x.font = F(700, ukuranLabel);
    }
    x.fillText(labelTopik, k.labelX, tengah);
    x.fillStyle = "#e5edf5";
    rr(k.barX, tengah - 9, barW, 18, 9); x.fill();
    if (t.persen > 0) {
      x.fillStyle = t.persen >= 70 ? "#16a34a" : t.persen >= 40 ? "#f59e0b" : "#dc2626";
      rr(k.barX, tengah - 9, Math.max(18, barW * t.persen / 100), 18, 9); x.fill();
    }
    x.fillStyle = "#475569"; x.font = F(800, 23);
    x.fillText(`${t.persen}%`, k.barX + barW + 10, tengah);
  });

  x.textAlign = "center";
  x.fillStyle = NAVY; x.font = F(900, 31);
  x.fillText("GRATIS  •  TANPA LOGIN  •  40 SOAL", W / 2, 1232);
  pill(W / 2, 1292, 900, 72, NAVY, 0);
  x.fillStyle = "#ffffff"; x.font = F(900, 40);
  x.fillText(LINK_APLIKASI, W / 2, 1295);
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
  const namaBerkas = `kartu-hasil-tryout-${hasilTerakhir.mapel}.png`;
  const berkas = new File([blob], namaBerkas, { type: "image/png" });
  if (navigator.canShare && navigator.canShare({ files: [berkas] })) {
    try {
      await navigator.share({ files: [berkas], title: `Hasil Tryout ${MAPEL[hasilTerakhir.mapel].nama} Kelas 9`, text: teks });
      status.textContent = "Kartu hasil terkirim. Mantap!";
      return;
    } catch (e) {
      if (e && e.name === "AbortError") { status.textContent = ""; return; }
    }
  }
  // Fallback: unduh gambar + teks siap kirim via WhatsApp
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = namaBerkas;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  status.innerHTML = "Gambar kartu hasil terunduh. Lampirkan gambar itu di WhatsApp, atau " +
    `<a href="https://wa.me/?text=${encodeURIComponent(teks)}" target="_blank" rel="noopener">kirim teksnya via WhatsApp</a>.`;
}
$("btn-lagi").onclick = () => mulai(mapelAktif);
$("btn-ganti-mapel").onclick = () => {
  $("brand").textContent = "🎓 Tryout Kelas 9";
  renderBannerSesi();
  renderPilihanMapel();
  tampil("layar-awal");
};
$("btn-sebelum").onclick = () => { if (posisi > 0) { posisi--; simpanSesi(); gambarSoal(); gambarNav(); } };
$("btn-sesudah").onclick = () => { if (posisi < soalUjian.length - 1) { posisi++; simpanSesi(); gambarSoal(); gambarNav(); } };
$("cek-ragu").onchange = (e) => { ragu[posisi] = e.target.checked; simpanSesi(); gambarNav(); };
$("btn-kumpul").onclick = kumpulkan;
$("btn-dengar").onclick = putarPercakapan;
$("btn-bagikan").onclick = bagikanHasil;
$("input-nama").addEventListener("input", (e) => {
  localStorage.setItem("tryout-nama-siswa", e.target.value.trim().slice(0, 40));
  clearTimeout(pratinjauTimer);
  pratinjauTimer = setTimeout(perbaruiPratinjau, 350);
});
window.addEventListener("pagehide", simpanSesi);
document.addEventListener("visibilitychange", () => { if (document.hidden) simpanSesi(); });
setInterval(simpanSesi, 15000);
renderPilihanMapel();
(function initSesi() {
  const sesi = bacaSesi();
  if (!sesi) return;
  if (sisaDariSesi(sesi) <= 0) { lanjutkanSesi(sesi); return; } // kedaluwarsa: auto-kumpulkan ke hasil
  let tabSama = false;
  try { tabSama = sessionStorage.getItem(KUNCI_TAB) === "1"; } catch (e) {}
  if (tabSama) lanjutkanSesi(sesi); // refresh di tengah ujian: langsung balik ke soal terakhir
  else renderBannerSesi(); // buka lagi dari awal: tawarkan Lanjutkan / Mulai Baru
})();
