document.addEventListener("DOMContentLoaded", () => {
    // Tambahkan ?t=... untuk mengatasi cache agar data selalu update
    fetch('data.json?t=' + new Date().getTime())
        .then(response => response.json())
        .then(data => {
            renderIdentitas(data.identitas);
            renderAdminProfile(data.identitas);
            renderPengumuman(data.pengumuman);
            renderJadwal(data.jadwal);
            renderTugasPreview(data.tugas);
            renderAllTugas(data.tugas);
            renderProfilKelas(data.identitas);
            renderDaftarMatkul(data.jadwal);
            if (data.skripsi) renderSkripsiPortal(data.skripsi);
            hitungStatistikTugas(data.tugas);
            startQuoteRotation();
            setTimeout(() => { jalankanAnimasiGSAP(); }, 100);
        })
        .catch(error => console.error('Gagal mengambil data:', error));

    const hamburger = document.querySelector(".hamburger");
    const navLinks = document.querySelector(".nav-links");
    if(hamburger) {
        hamburger.addEventListener("click", () => {
            navLinks.classList.toggle("active");
            hamburger.classList.toggle("toggle");
        });
    }

    // Jalankan jam real-time segera setelah halaman dimuat
    updateClock();
    setInterval(updateClock, 1000);
});

// --- FUNGSI WAKTU REAL-TIME ---
function updateClock() {
    const clockElement = document.getElementById('realtime-clock');
    if (!clockElement) return;

    const now = new Date();
    const optionsDate = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const dateString = now.toLocaleDateString('id-ID', optionsDate);
    const timeString = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    
    clockElement.innerText = `📅 ${dateString} | ⏰ ${timeString}`;
}

// --- HELPER: Deteksi Link & Format List ---
function formatContent(content) {
    if (Array.isArray(content)) {
        let listHtml = content.map(item => `<li>${textToLink(item)}</li>`).join("");
        return `<ul style="padding-left: 20px; margin-top: 5px;">${listHtml}</ul>`;
    }
    return `<p>${textToLink(content)}</p>`;
}

function textToLink(text) {
    if (!text) return ""; 
    const urlPattern = /(https?:\/\/[^\s]+)/g;
    return text.replace(urlPattern, (url) => {
        let displayUrl = url.length > 30 ? url.substring(0, 30) + "..." : url;
        return `<a href="${url}" target="_blank" style="color: var(--accent-color); text-decoration: underline; word-break: break-all;">${displayUrl}</a>`;
    });
}

// --- FUNGSI RENDER DATA ---
function renderIdentitas(identitas) {
    if(document.getElementById("nama-kelas-display")) document.getElementById("nama-kelas-display").innerText = identitas.nama_kelas;
    if(document.getElementById("footer-year")) document.getElementById("footer-year").innerText = new Date().getFullYear();
    const devNameElements = document.querySelectorAll("#dev-name, #dev-name-profile");
    devNameElements.forEach(el => el.innerText = identitas.pembuat);
}

function renderPengumuman(listPengumuman) {
    const container = document.getElementById("pengumuman-list");
    if (!container) return; 
    container.innerHTML = "";
    listPengumuman.forEach(item => {
        const div = document.createElement("div");
        div.className = `card pengumuman-card ${item.penting ? 'penting' : ''}`;
        div.innerHTML = `
            <div class="card-header">
                <span class="date">${item.tanggal}</span>
                ${item.penting ? '<span class="badge">PENTING</span>' : ''}
            </div>
            ${formatContent(item.text)}
        `;
        container.appendChild(div);
    });
}

function renderJadwal(listJadwal) {
    const tbody = document.getElementById("jadwal-list");
    if (!tbody) return;
    tbody.innerHTML = "";
    listJadwal.forEach(jadwal => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${jadwal.hari}</td>
            <td class="fw-bold">${jadwal.matkul}</td>
            <td>${jadwal.dosen}</td>
            <td>${jadwal.jam}</td>
            <td><span class="status ${jadwal.tipe.toLowerCase()}">${jadwal.tipe}</span></td>
        `;
        tbody.appendChild(tr);
    });
}

function renderTugasPreview(listTugas) {
    const container = document.getElementById("tugas-preview-list");
    if (!container) return;
    container.innerHTML = "";

    // 1. Parsing Tanggal & Pengecekan Status (Sama seperti halaman Tugas)
    const bulanIndo = { "januari":0, "februari":1, "maret":2, "april":3, "mei":4, "juni":5, "juli":6, "agustus":7, "september":8, "oktober":9, "november":10, "desember":11 };
    
    const now = new Date();
    now.setHours(0, 0, 0, 0); // Reset jam ke 00:00 hari ini

    let tugasProcessed = listTugas.map(tugas => {
        let parseDate = null;
        let parts = tugas.deadline.toLowerCase().split(" ");
        if (parts.length >= 3) {
            let d = parseInt(parts[0]);
            let m = bulanIndo[parts[1]];
            let y = parseInt(parts[2]);
            if (!isNaN(d) && m !== undefined && !isNaN(y)) {
                parseDate = new Date(y, m, d);
            }
        }
        
        let isSelesai = false;
        if (parseDate) {
            let selisihWaktu = parseDate.getTime() - now.getTime();
            let selisihHari = Math.ceil(selisihWaktu / (1000 * 3600 * 24));
            if (selisihHari < 0) isSelesai = true;
        }

        return {
            ...tugas,
            parseDate: parseDate || new Date(9999, 11, 31),
            isSelesai: isSelesai
        };
    });

    // 2. Filter HANYA tugas yang belum selesai, lalu urutkan deadline terdekat
    let tugasAktif = tugasProcessed.filter(t => !t.isSelesai);
    tugasAktif.sort((a, b) => a.parseDate - b.parseDate);

    // 3. Ambil 2 tugas teratas (paling mepet deadline)
    const previewTugas = tugasAktif.slice(0, 2); 

    // Jika kebetulan semua tugas sudah selesai, tampilkan pesan ini
    if (previewTugas.length === 0) {
        container.innerHTML = `
            <div style="grid-column: 1 / -1; text-align: center; padding: 30px; background: #e8f5e9; border-radius: 8px; border: 1px dashed #81c784;">
                <p style="color: #2e7d32; font-size: 1.2rem; font-weight: bold; margin-bottom: 5px;">🎉 Yey! Semua Tugas Selesai.</p>
                <p style="color: #666; font-size: 0.9rem;">Saat ini tidak ada tugas aktif yang mendekati deadline.</p>
            </div>
        `;
        return;
    }

    // 4. Render HTML untuk 2 Tugas Upcoming
    previewTugas.forEach(tugas => {
        const div = document.createElement("div");
        div.className = "card tugas-card";
        let shortDesc = Array.isArray(tugas.deskripsi) ? tugas.deskripsi[0] + "..." : tugas.deskripsi;
        
        // Sedikit tambahan label "Proses" agar seragam dengan halaman Tugas
        div.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                <h3 style="margin: 0; color: var(--primary-color);">${tugas.matkul}</h3>
                <span style="background: #ffedd5; color: #c2410c; padding: 2px 10px; border-radius: 5px; font-size: 0.75rem; font-weight: bold; border: 1px solid #fdba74;">⏳ Proses</span>
            </div>
            <h4 style="margin: 8px 0;">${tugas.judul}</h4>
            <p style="margin: 0;">Deadline: <span class="deadline">${tugas.deadline}</span></p>
            <hr style="margin: 12px 0; border: 0; border-top: 1px dashed #ccc;">
            <p class="desc-short" style="margin: 0; color: #555; font-size: 0.9rem;">${shortDesc}</p>
        `;
        container.appendChild(div);
    });
}

function renderAllTugas(listTugas) {
    const container = document.getElementById("tugas-list-full");
    if (!container) return; 
    container.innerHTML = "";
    
    if (listTugas.length === 0) {
        container.innerHTML = "<p class='text-center text-gray-500'>Tidak ada tugas saat ini.</p>";
        return;
    }

    // 1. Parsing Tanggal untuk Logika Status & Sorting
    const bulanIndo = { "januari":0, "februari":1, "maret":2, "april":3, "mei":4, "juni":5, "juli":6, "agustus":7, "september":8, "oktober":9, "november":10, "desember":11 };
    
    const now = new Date();
    now.setHours(0, 0, 0, 0); // Reset jam ke 00:00 hari ini

    let tugasProcessed = listTugas.map(tugas => {
        let parseDate = null;
        let parts = tugas.deadline.toLowerCase().split(" ");
        if (parts.length >= 3) {
            let d = parseInt(parts[0]);
            let m = bulanIndo[parts[1]];
            let y = parseInt(parts[2]);
            if (!isNaN(d) && m !== undefined && !isNaN(y)) {
                parseDate = new Date(y, m, d);
            }
        }
        
        let isSelesai = false;
        if (parseDate) {
            let selisihWaktu = parseDate.getTime() - now.getTime();
            let selisihHari = Math.ceil(selisihWaktu / (1000 * 3600 * 24));
            if (selisihHari < 0) isSelesai = true; // Jika hari sudah lewat dari hari ini
        }

        return {
            ...tugas,
            parseDate: parseDate || new Date(9999, 11, 31), // Fallback jika format salah
            isSelesai: isSelesai
        };
    });

    // 2. Pisahkan dan Urutkan (Aktif di atas, Selesai di bawah)
    let tugasAktif = tugasProcessed.filter(t => !t.isSelesai);
    let tugasSelesai = tugasProcessed.filter(t => t.isSelesai);

    tugasAktif.sort((a, b) => a.parseDate - b.parseDate); // Urutkan aktif: Deadline terdekat di atas
    tugasSelesai.sort((a, b) => b.parseDate - a.parseDate); // Urutkan selesai: Yang paling baru lewat di atas

    let tugasSorted = [...tugasAktif, ...tugasSelesai]; // Gabungkan

    // 3. Render HTML dengan fitur Buka-Tutup
    tugasSorted.forEach(tugas => {
        const div = document.createElement("div");
        // FIX: Hapus transition-all duration-300 agar tidak bentrok dengan GSAP
        div.className = `card tugas-card ${tugas.isSelesai ? 'opacity-60' : ''}`;
        
        let linkHtml = "";
        if (!tugas.link_pengumpulan) {
            linkHtml = `<span class="text-gray-500 italic">(Offline)</span>`;
        } else if (tugas.link_pengumpulan.startsWith("http")) {
            linkHtml = `<a href="${tugas.link_pengumpulan}" target="_blank" class="btn-more inline-block mt-3 text-primary hover:text-accent font-bold">📂 Kumpulkan Tugas</a>`;
        } else {
            // FIX: Kembalikan tampilan info teks biasa
            linkHtml = `<div class="mt-3 p-3 bg-blue-50 text-blue-800 rounded-md text-sm border border-blue-100">ℹ️ ${tugas.link_pengumpulan}</div>`;
        }

        // Tampilan Badge Status
        let badgeHtml = tugas.isSelesai 
            ? `<span class="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold border border-green-300">✅ Selesai</span>`
            : `<span class="bg-orange-100 text-orange-700 px-3 py-1 rounded-full text-xs font-bold border border-orange-300 shadow-sm">⏳ Proses</span>`;

        div.innerHTML = `
            <!-- Area Header (Klik untuk Buka/Tutup) -->
            <div class="cursor-pointer flex justify-between items-center" onclick="toggleTugas(this)">
                <div class="flex-1 pr-4">
                    <h3 class="text-primary font-bold text-[1.1rem] m-0">${tugas.matkul}</h3>
                    <h2 class="text-lg font-semibold my-1 text-gray-800">${tugas.judul}</h2>
                    <p class="text-sm m-0">Deadline: <span class="font-bold ${tugas.isSelesai ? 'text-gray-500' : 'text-red-600'}">${tugas.deadline}</span></p>
                </div>
                <div class="flex flex-col items-end justify-between space-y-3">
                    ${badgeHtml}
                    <div class="toggle-icon w-8 h-8 flex items-center justify-center bg-gray-100 hover:bg-gray-200 rounded-full text-xl text-gray-600 transition-transform duration-300 shadow-sm">+</div>
                </div>
            </div>

            <!-- Area Detail (Disembunyikan by default via class 'hidden') -->
            <div class="tugas-detail hidden mt-4 pt-4 border-t border-dashed border-gray-300">
                <div class="text-gray-700 text-sm leading-relaxed">
                    ${formatContent(tugas.deskripsi)}
                </div>
                ${linkHtml}
            </div>
        `;
        container.appendChild(div);
    });
}

// Fungsi global untuk logika Klik Buka-Tutup
window.toggleTugas = function(headerElement) {
    const detail = headerElement.nextElementSibling;
    const icon = headerElement.querySelector('.toggle-icon');
    
    if (detail.classList.contains('hidden')) {
        // Aksi Buka
        detail.classList.remove('hidden');
        icon.innerHTML = "−";
        icon.classList.add('rotate-180', 'bg-blue-100', 'text-blue-600');
        
        // Meminjam GSAP milikmu untuk animasi mulus jika tersedia
        if(typeof gsap !== 'undefined') {
            gsap.fromTo(detail, {opacity: 0, y: -10}, {opacity: 1, y: 0, duration: 0.3, ease: "power2.out"});
        }
    } else {
        // Aksi Tutup
        detail.classList.add('hidden');
        icon.innerHTML = "+";
        icon.classList.remove('rotate-180', 'bg-blue-100', 'text-blue-600');
    }
};

function renderProfilKelas(identitas) {
    const container = document.getElementById("profil-kelas-card");
    if (!container) return;
    container.innerHTML = `
        <table style="width:100%">
            <tr><td><strong>Fakultas</strong></td><td>: ${identitas.kampus}</td></tr>
            <tr><td><strong>Jurusan</strong></td><td>: ${identitas.nama_kelas}</td></tr>
            <tr><td><strong>Semester</strong></td><td>: ${identitas.semester}</td></tr>
        </table>
    `;
}

function renderDaftarMatkul(listJadwal) {
    const ul = document.getElementById("daftar-matkul-list");
    if (!ul) return;
    ul.innerHTML = "";
    const uniqueMatkul = [...new Set(listJadwal.map(item => item.matkul))];
    uniqueMatkul.forEach(matkul => {
        const li = document.createElement("li");
        li.innerText = matkul;
        li.style.padding = "10px";
        li.style.borderBottom = "1px solid #eee";
        ul.appendChild(li);
    });
}
// --- FUNGSI BARU UNTUK RENDER PROFIL ADMIN ---
function renderAdminProfile(identitas) {
    const adminImageElement = document.getElementById("admin-image");
    const adminNameElement = document.getElementById("admin-name");
    
    if (adminImageElement) {
        // Gunakan foto profil dari JSON, kalau kosong pakai default
        adminImageElement.src = identitas.id_profile_img || "img/default_profile.png";
    }
    
    if (adminNameElement) {
        // Gunakan nama profil, kalau kosong pakai nama pembuat
        adminNameElement.innerText = identitas.nama_profil || identitas.pembuat;
    }
}
// ==========================================
// FITUR 1: ROTASI KATA MUTIARA HERO BANNER
// ==========================================
const quotes = [
    "\"The Blueprint is drawn, the Seal is set. When the Clock striketh the Thirteenth Hour, the Unseen shall become the Only Truth.\"",
    "\"Seperti Neural Network, pemahaman kita dibangun dengan terus belajar dan beradaptasi dari setiap error.\"",
    "\"Di lautan Big Data yang acak, pola yang tepat akan memandu kita pada inovasi.\"",
    "\"Melihat dunia tidak hanya dengan mata, tetapi melalui matriks, piksel, dan algoritma.\"",
    "\"Sistem yang tangguh selalu berawal dari koneksi dan arsitektur yang tak terputus.\""
];

let quoteIndex = 0;

function startQuoteRotation() {
    const quoteEl = document.getElementById("hero-quote");
    if (!quoteEl) return; // Hanya jalankan jika ada elemennya (di halaman index)

    // Set teks awal
    quoteEl.innerText = quotes[quoteIndex];

    setInterval(() => {
        // Beri efek fade-out
        quoteEl.classList.add("fade-out");
        
        setTimeout(() => {
            // Ganti teks saat tulisan sedang menghilang
            quoteIndex = (quoteIndex + 1) % quotes.length;
            quoteEl.innerText = quotes[quoteIndex];
            
            // Beri efek fade-in
            quoteEl.classList.remove("fade-out");
        }, 500); // Sinkronkan dengan 0.5s durasi transisi di CSS
        
    }, 6000); // Ganti kalimat setiap 6 detik
}

// ==========================================
// FITUR 2: KALKULASI DASHBOARD STATISTIK
// ==========================================
function hitungStatistikTugas(listTugas) {
    const elTotal = document.getElementById("stat-total");
    if (!elTotal) return; // Hentikan fungsi jika bukan di halaman index

    const elSelesai = document.getElementById("stat-selesai");
    const elSisa = document.getElementById("stat-sisa");
    const elDeadline = document.getElementById("stat-deadline");
    const elProgressText = document.getElementById("progress-text");
    const elProgressBar = document.getElementById("progress-bar-fill");

    if (!listTugas || listTugas.length === 0) return;

    let total = listTugas.length;
    let selesai = 0;
    let sisa = 0;
    
    let terdekatTeks = null;
    let jarakTerdekat = Infinity;

    // Reset waktu ke jam 00:00:00 hari ini untuk kalkulasi jarak hari yang akurat
    const now = new Date();
    now.setHours(0, 0, 0, 0);

    const bulanIndo = { "januari":0, "februari":1, "maret":2, "april":3, "mei":4, "juni":5, "juli":6, "agustus":7, "september":8, "oktober":9, "november":10, "desember":11 };
    
    listTugas.forEach(tugas => {
        let parseDate = null;
        // Membaca string format "12 Juni 2026" dari JSON
        let parts = tugas.deadline.toLowerCase().split(" ");
        if (parts.length >= 3) {
            let d = parseInt(parts[0]);
            let m = bulanIndo[parts[1]];
            let y = parseInt(parts[2]);
            if (!isNaN(d) && m !== undefined && !isNaN(y)) {
                parseDate = new Date(y, m, d);
            }
        }

        if (parseDate) {
            let selisihWaktu = parseDate.getTime() - now.getTime();
            let selisihHari = Math.ceil(selisihWaktu / (1000 * 3600 * 24));

            if (selisihHari < 0) {
                // Jika deadline sudah terlewat dari hari ini
                selesai++;
            } else {
                // Jika deadline hari ini (0) atau di masa depan (>0)
                sisa++;
                if (selisihHari < jarakTerdekat) {
                    jarakTerdekat = selisihHari;
                    terdekatTeks = `${tugas.matkul}<br><span style="font-size:0.85rem; color:#666; font-weight:normal;">${selisihHari === 0 ? 'HARI INI!' : selisihHari + ' hari lagi'}</span>`;
                }
            }
        } else {
            // Jika penulisan JSON tidak standar, anggap saja tugas belum selesai
            sisa++; 
        }
    });

    // Injeksi angka ke HTML
    elTotal.innerText = total;
    elSelesai.innerText = selesai;
    elSisa.innerText = sisa;
    elDeadline.innerHTML = terdekatTeks ? terdekatTeks : "Semua Selesai";

    // Hitung persentase untuk Progress Bar
    let persentase = total === 0 ? 0 : Math.round((selesai / total) * 100);
    elProgressText.innerText = persentase + "%";
    
    // Beri sedikit jeda 0.3 detik agar bar teranimasi dari 0 ke persentase aslinya saat halaman dimuat
    setTimeout(() => {
        elProgressBar.style.width = persentase + "%";
    }, 300);
}
// ==========================================
// FITUR 3: ANIMASI UI LANJUTAN DENGAN GSAP
// ==========================================
function jalankanAnimasiGSAP() {
    // Pastikan GSAP sudah ter-load
    if (typeof gsap === 'undefined') return;

    // 1. Animasi Navbar (Turun dari atas)
    gsap.from(".navbar", { y: -50, opacity: 0, duration: 0.8, ease: "power3.out" });

    // 2. Animasi Hero Banner (Muncul perlahan)
    gsap.from(".hero-content", { y: 30, opacity: 0, duration: 1, delay: 0.2, ease: "power3.out" });

    // 3. Animasi Staggered untuk Card Statistik (Muncul berurutan bergelombang)
    gsap.from(".stat-card", {
        opacity: 0,
        y: 40,
        duration: 0.8,
        stagger: 0.15, // Jeda antar card
        ease: "back.out(1.2)", // Efek pantulan elastis
        delay: 0.5
    });

    // 4. Animasi Daftar Pengumuman dan Tabel Jadwal
    gsap.from(".card-container > .card, .table-responsive", {
        opacity: 0,
        y: 20,
        duration: 0.6,
        stagger: 0.1,
        ease: "power2.out",
        delay: 0.8
    });
}
// ==========================================
// FITUR PORTAL SKRIPSI & SEMESTER AKHIR
// ==========================================
function renderSkripsiPortal(skripsi) {
    if (!document.getElementById("skripsi-timeline-list")) return;

    renderSkripsiTema(skripsi.tema || []);
    renderSkripsiTimeline(skripsi.timeline || []);
    renderSkripsiDosen(skripsi.dosen || []);
    renderSkripsiBerkas(skripsi.berkas || []);
    initSkripsiTabs();
}

function initSkripsiTabs() {
    const buttons = document.querySelectorAll(".tab-btn");
    const sections = document.querySelectorAll(".skripsi-section");

    buttons.forEach(btn => {
        btn.addEventListener("click", () => {
            buttons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");

            const target = btn.getAttribute("data-target");
            sections.forEach(sec => {
                if (target === "all" || sec.id === target) {
                    sec.style.display = "block";
                } else {
                    sec.style.display = "none";
                }
            });
        });
    });
}

function renderSkripsiTema(listTema) {
    const container = document.getElementById("skripsi-tema-list");
    if (!container) return;
    container.innerHTML = "";

    listTema.forEach((item, idx) => {
        const div = document.createElement("div");
        div.className = "tema-banner";
        div.style.background = item.warna || "linear-gradient(135deg, #004aad, #0284c7)";
        div.innerHTML = `
            <span class="tema-banner-num">0${idx + 1}</span>
            <div>
                <div class="tema-icon">${item.ikon || "💡"}</div>
                <h3>${item.judul}</h3>
                <p>${item.deskripsi}</p>
            </div>
            <div class="tema-tags">Fokus: ${item.fokus}</div>
        `;
        container.appendChild(div);
    });
}

function renderSkripsiTimeline(listTimeline) {
    const container = document.getElementById("skripsi-timeline-list");
    const livePill = document.getElementById("skripsi-live-status");
    if (!container) return;
    container.innerHTML = "";

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let activeStageText = null;
    let nextStageText = null;

    listTimeline.forEach((item, idx) => {
        const start = item.start_date ? new Date(item.start_date + "T00:00:00") : null;
        const end = item.end_date ? new Date(item.end_date + "T23:59:59") : null;

        let statusClass = "status-upcoming";
        let badgeText = "Akan Datang";

        if (start && end) {
            const diffToStart = Math.ceil((start.getTime() - today.getTime()) / (1000 * 3600 * 24));

            if (today > end) {
                statusClass = "status-done";
                badgeText = "✓ Selesai";
            } else if (today >= start && today <= end) {
                statusClass = "status-active";
                badgeText = "● Sedang Aktif";
                if (!activeStageText) activeStageText = `Tahap Aktif: ${item.tahap} (${item.tanggal_teks})`;
            } else if (diffToStart > 0 && diffToStart <= 14) {
                statusClass = "status-soon";
                badgeText = `⏳ H-${diffToStart} Hari`;
                if (!nextStageText) nextStageText = `Mendekati (H-${diffToStart}): ${item.tahap}`;
            } else if (!nextStageText) {
                nextStageText = `Tahap Berikutnya: ${item.tahap} (${item.tanggal_teks})`;
            }
        }

        const div = document.createElement("div");
        div.className = `tl-item ${statusClass}`;
        div.innerHTML = `
            <div class="tl-node"></div>
            <div class="tl-header">
                <span class="tl-date">📅 ${item.tanggal_teks}</span>
                <span class="tl-badge">${badgeText}</span>
            </div>
            <h4>${idx + 1}. ${item.tahap}</h4>
            <p style="font-size:0.86rem; color:#555; margin-top:4px;">${item.keterangan || ""}</p>
        `;
        container.appendChild(div);
    });

    if (livePill) {
        livePill.innerText = activeStageText || nextStageText || "Seluruh Tahapan Skripsi Selesai";
    }
}

function renderSkripsiDosen(listDosen) {
    const container = document.getElementById("skripsi-dosen-list");
    if (!container) return;
    container.innerHTML = "";

    listDosen.forEach((dosen, idx) => {
        const initials = dosen.nama
            .replace(/^(Pa|Pak|Bu|Ibu|Dr\.|Prof\.)\s+/i, "")
            .substring(0, 2)
            .toUpperCase();

        const div = document.createElement("div");
        div.className = "dosen-card";
        div.innerHTML = `
            <div class="dosen-avatar">${initials || (idx + 1)}</div>
            <div class="dosen-info">
                <h4>${dosen.nama}</h4>
                <p>${dosen.bidang || "Pembimbing / Penguji"}</p>
            </div>
        `;
        container.appendChild(div);
    });
}

function renderSkripsiBerkas(listBerkas) {
    const container = document.getElementById("skripsi-berkas-list");
    if (!container) return;
    container.innerHTML = "";

    listBerkas.forEach(berkas => {
        const a = document.createElement("a");
        a.className = "berkas-card";
        a.href = berkas.link || "#";
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.innerHTML = `
            <div>
                <span class="berkas-tag">${berkas.kategori || "Dokumen"}</span>
                <h4>📄 ${berkas.judul}</h4>
                <p>${berkas.deskripsi || ""}</p>
            </div>
            <span class="berkas-action">Buka / Unduh Berkas →</span>
        `;
        container.appendChild(a);
    });
}

