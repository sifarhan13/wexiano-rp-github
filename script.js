/**
 * MDT WEXIANO - System Logic
 * Version: 1.0.0 (Smooth Neon Edition)
 */

const PASS = "WEXIANO123";
let DATA_OFFICER = JSON.parse(localStorage.getItem('mdt_off_smooth')) || null;
let selected = [];

// Database Pasal/Hukum
const LAWS = {
    "A: LALU LINTAS": [
        { id: 'A1', n: 'Ugal-ugalan', f: 5000, t: 5 },
        { id: 'A2', n: 'Lampu Merah', f: 2000, t: 0 }
    ],
    "B: TINDAK KRIMINAL": [
        { id: 'B1', n: 'Pencurian', f: 15000, t: 10 },
        { id: 'B2', n: 'Penyerangan', f: 25000, t: 15 }
    ],
    "C: NARKOBA & SENPI": [
        { id: 'C1', n: 'Senpi Ilegal', f: 100000, t: 45 },
        { id: 'C2', n: 'Narkotika', f: 150000, t: 60 }
    ],
    "D: KEJAHATAN BERAT": [
        { id: 'D1', n: 'Perampokan', f: 200000, t: 90 },
        { id: 'D2', n: 'Pembunuhan', f: 500000, t: 300 }
    ]
};

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
    if (DATA_OFFICER) {
        document.getElementById('loginOverlay').style.display = 'none';
        document.getElementById('mainApp').style.display = 'block';
        initSystem();
    }
});

function initSystem() {
    // Update UI dengan data petugas
    document.getElementById('displayOff').innerText = DATA_OFFICER.name;
    document.getElementById('displayRank').innerText = DATA_OFFICER.rank;
    document.getElementById('displayDiv').innerText = DATA_OFFICER.div;
    document.getElementById('userBadge').innerText = "UNIT: " + DATA_OFFICER.name;
    
    // Load Webhook yang tersimpan
    document.getElementById('webUrl').value = localStorage.getItem('mdt_web_smooth') || "";
    
    renderLaws();
    renderLogs();
}

// --- AUTHENTICATION ---
function doLogin() {
    const n = document.getElementById('offName').value;
    const r = document.getElementById('offRank').value;
    const d = document.getElementById('offDiv').value;
    const p = document.getElementById('passCode').value;

    if (n && r && d && p === PASS) {
        localStorage.setItem('mdt_off_smooth', JSON.stringify({ name: n, rank: r, div: d }));
        location.reload();
    } else {
        alert("Akses Ditolak! Pastikan data lengkap dan Passcode benar.");
    }
}

function doLogout() {
    if (confirm("Apakah Anda ingin mengakhiri tugas (Off Duty)?")) {
        localStorage.removeItem('mdt_off_smooth');
        location.reload();
    }
}

// --- NAVIGATION ---
function nav(id, el) {
    // Sembunyikan semua halaman
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    // Tampilkan halaman yang dipilih
    document.getElementById(id).classList.add('active');
    
    // Update styling tombol sidebar
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
    el.classList.add('active');
}

// --- LAW CALCULATOR LOGIC ---
function renderLaws() {
    const cont = document.getElementById('lawAcc');
    if (!cont) return;
    
    cont.innerHTML = "";
    for (let cat in LAWS) {
        const div = document.createElement('div');
        div.className = "acc-item";
        div.innerHTML = `
            <div class="acc-head" onclick="this.parentElement.classList.toggle('open')">
                ${cat} <span>▼</span>
            </div>
            <div class="acc-body">
                ${LAWS[cat].map(l => `
                    <div class="law-item" onclick="toggleLaw(this, '${l.id}', '${l.n}', ${l.f}, ${l.t})">
                        <span><b>${l.id}</b> ${l.n}</span>
                        <span>$${l.f.toLocaleString()} | ${l.t} Bln</span>
                    </div>
                `).join('')}
            </div>`;
        cont.appendChild(div);
    }
}

function toggleLaw(el, id, n, f, t) {
    const idx = selected.findIndex(s => s.id === id);
    
    if (idx > -1) {
        selected.splice(idx, 1);
        el.classList.remove('selected');
    } else {
        selected.push({ id, n, f, t });
        el.classList.add('selected');
    }
    
    // Hitung Total
    let tf = 0, tt = 0;
    selected.forEach(s => {
        tf += s.f;
        tt += s.t;
    });
    
    document.getElementById('vFine').innerText = "$" + tf.toLocaleString();
    document.getElementById('vTime').innerHTML = `${tt} <small>Bulan</small>`;
}

// --- DATABASE & DISCORD ---
async function submitReport() {
    const url = document.getElementById('webUrl').value;
    const lokasi = document.getElementById('fLokasi').value;
    const nama = document.getElementById('fNama').value;

    if (!url) return alert("Webhook URL belum diatur di menu Settings!");
    if (!nama || selected.length === 0) return alert("Lengkapi nama tersangka dan pilih pasal!");
    
    const data = {
        noLap: "LPR-" + Math.floor(1000 + Math.random() * 9000),
        tgl: new Date().toLocaleString('id-ID'),
        lokasi: lokasi || "Tidak Diketahui",
        kejahatan: document.getElementById('fKejahatan').value || "Tindak Kriminal",
        nama: nama,
        pid: document.getElementById('fPid').value || "-",
        kronologi: document.getElementById('fKronologi').value || "Tidak ada keterangan tambahan.",
        pasal: selected.map(s => `[${s.id}] ${s.n}`).join(", "),
        denda: document.getElementById('vFine').innerText,
        tahanan: document.getElementById('vTime').innerText
    };

    const logs = JSON.parse(localStorage.getItem('mdt_logs_smooth') || "[]");
    const totalLap = logs.length + 1;

    // Format Pesan Discord
    const discordPayload = {
        username: "WEXIANO MDT MONITOR",
        avatar_url: "https://i.imgur.com/8n9X6fR.png",
        content: `# 🛡️ LAPORAN PENANGKAPAN BARU\n\n**I. INFORMASI DASAR**\n> **No. Laporan:** ${data.noLap}\n> **Tanggal:** ${data.tgl}\n> **Lokasi:** ${data.lokasi}\n> **Kejahatan:** ${data.kejahatan}\n\n**II. DATA TERSANGKA**\n> **Nama:** ${data.nama}\n> **PID:** ${data.pid}\n\n**III. KRONOLOGI**\n\`\`\`${data.kronologi}\`\`\`\n**IV. PUTUSAN HUKUM**\n> **Pasal:** ${data.pasal}\n> **Total Tahanan:** ${data.tahanan}\n> **Total Denda:** ${data.denda}\n\n**V. DATA PETUGAS**\n> **Petugas:** ${DATA_OFFICER.name}\n> **Pangkat:** ${DATA_OFFICER.rank}\n> **Total Laporan User:** ${totalLap}\n\n---`
    };

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(discordPayload)
        });

        if (response.ok) {
            logs.push({ 
                no: data.noLap,
                name: data.nama, 
                f: data.denda, 
                t: data.tahanan,
                date: data.tgl 
            });
            localStorage.setItem('mdt_logs_smooth', JSON.stringify(logs));
            
            alert("Laporan Berhasil Terkirim ke Discord!");
            location.reload();
        } else {
            alert("Gagal mengirim ke Discord. Cek Webhook URL Anda.");
        }
    } catch (err) {
        alert("Terjadi kesalahan koneksi!");
    }
}

function renderLogs() {
    const logTable = document.getElementById('logTable');
    const logs = JSON.parse(localStorage.getItem('mdt_logs_smooth') || "[]");
    
    if (logs.length === 0) return;

    logTable.innerHTML = logs.reverse().map(l => `
        <div style="padding:10px; border-bottom:1px solid var(--border); font-size:13px;">
            <div style="display:flex; justify-content:space-between">
                <b style="color:var(--accent)">${l.no || 'LPR-????'}</b>
                <span style="color:#64748b">${l.date}</span>
            </div>
            <div style="margin-top:5px;">Subjek: ${l.name} | Tahanan: ${l.t} | Denda: ${l.f}</div>
        </div>
    `).join('');
}

function saveSet() {
    const url = document.getElementById('webUrl').value;
    localStorage.setItem('mdt_web_smooth', url);
    alert("System Webhook Updated!");
}