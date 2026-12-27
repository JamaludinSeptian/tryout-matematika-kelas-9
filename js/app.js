"use strict";
const JUMLAH_SOAL = 40;
const DURASI_DETIK = 120 * 60;
const HURUF = ["A", "B", "C", "D"];
let soalUjian = [], jawaban = [], ragu = [], posisi = 0, sisaDetik = DURASI_DETIK, timerId = null;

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
}
$("btn-mulai").onclick = mulai;
$("btn-lagi").onclick = mulai;
$("btn-sebelum").onclick = () => { if (posisi > 0) { posisi--; gambarSoal(); gambarNav(); } };
$("btn-sesudah").onclick = () => { if (posisi < soalUjian.length - 1) { posisi++; gambarSoal(); gambarNav(); } };
$("cek-ragu").onchange = (e) => { ragu[posisi] = e.target.checked; gambarNav(); };
$("btn-kumpul").onclick = kumpulkan;
renderRiwayatAwal();
