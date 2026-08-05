/* =============================================
   ARCADE TRACK 2026 — app.js
   Full featured: login, fetch, auto-sync,
   milestone bonus, dark/light, todo, leaderboard
   ============================================= */

// ===== PROXY CONFIG =====
const USE_OWN_PROXY = window.location.protocol !== 'file:' &&
    !['localhost', '127.0.0.1'].includes(window.location.hostname);

const PUBLIC_PROXIES = [
    url => `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(url)}`,
    url => `https://corsproxy.io/?${encodeURIComponent(url)}`,
    url => `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`,
];

// ===== MILESTONE CONFIG (Eksak sesuai arcpoin.my.id & program Arcade 2026) =====
const MILESTONES = [
    {
        name: 'Milestone 1', games: 6, skills: 14, bonusPts: 7, requiredPts: 20,
        swag: '🥉 Milestone 1 (6 Games & 14 Skills)',
        color: '#06b6d4'
    },
    {
        name: 'Milestone 2', games: 8, skills: 28, bonusPts: 18, requiredPts: 40,
        swag: '🥈 Milestone 2 (8 Games & 28 Skills)',
        color: '#8b5cf6'
    },
    {
        name: 'Milestone 3', games: 10, skills: 42, bonusPts: 29, requiredPts: 60,
        swag: '🥇 Milestone 3 (10 Games & 42 Skills)',
        color: '#ec4899'
    },
    {
        name: 'Ultimate', games: 12, skills: 56, bonusPts: 40, requiredPts: 80,
        swag: '🏆 Ultimate (12 Games & 56 Skills)',
        color: '#f59e0b'
    },
];

// ===== ARCADE KEYWORDS — sama persis dgn versi lama yg terbukti benar =====
const ARCADE_KEYWORDS = [
    'arcade adventure', 'arcade voyage', 'arcade trail', 'arcade base camp',
    'arcade simulator', 'safe spaces', 'spans and plans', 'data vault',
    'data mesh architect', 'network security engineer',
    'developer essentials', 'core infrastructure',
    'level 1:', 'level 2:', 'level 3:', 'level 4:', 'level 5:'
];

// ===== ARCADE GAME → CATEGORY MAPPING (untuk auto-sync lab checkbox) =====
const ARCADE_CATEGORY_MAP = {
    'network security engineer': 'ARCADE SIMULATOR',
    'arcade simulator': 'ARCADE SIMULATOR',
    'spans and plans': 'SPANS AND PLANS',
    'spans & plans': 'SPANS AND PLANS',
    'arcade base camp': 'ARCADE BASE CAMP',
    'base camp': 'ARCADE BASE CAMP',
    'arcade voyage': 'ARCADE VOYAGE',
    'google sheets': 'ARCADE VOYAGE',
    'arcade adventure': 'ARCADE ADVENTURE',
    'data vault': 'ARCADE ADVENTURE',
    'arcade trail': 'ARCADE TRAIL',
    'cloud delivery systems': 'ARCADE TRAIL',
    'safe spaces': 'ARCADE SAFE SPACES'
};

// ===== ARCADE GAMES AKTIF (AGUSTUS 2026) =====
const ACTIVE_ARCADE_GAMES = [
    {
        name: "Arcade Simulator: Network Security Engineer",
        pts: "1.0 Poin",
        code: "1q-network-51470",
        url: "https://www.skills.google/games/7397?utm_source=googleskills&utm_medium=lp&utm_campaign=specgame-Aug-arcade26",
        category: "ARCADE SIMULATOR"
    },
    {
        name: "Spans And Plans",
        pts: "1.0 Poin",
        code: "1q-schema-27083",
        url: "https://www.skills.google/games/7399?utm_source=googleskills&utm_medium=lp&utm_campaign=Special-Aug-arcade26",
        category: "SPANS AND PLANS"
    },
    {
        name: "Arcade Base Camp August 2026",
        pts: "1.0 Poin",
        code: "1q-basecamp-10219",
        url: "https://www.skills.google/games/7394?utm_source=googleskills&utm_medium=lp&utm_campaign=basecamp-Aug-arcade26",
        category: "ARCADE BASE CAMP"
    },
    {
        name: "Arcade Voyage: Google Sheets",
        pts: "1.0 Poin",
        code: "1q-sheets-29185",
        url: "https://www.skills.google/games/7398?utm_source=googleskills&utm_medium=lp&utm_campaign=voyage-Aug-arcade26",
        category: "ARCADE VOYAGE"
    },
    {
        name: "Arcade Adventure: Data Vault",
        pts: "1.0 Poin",
        code: "1q-datamgt-92372",
        url: "https://www.skills.google/games/7395?utm_source=googleskills&utm_medium=lp&utm_campaign=adv-Aug-arcade26",
        category: "ARCADE ADVENTURE"
    },
    {
        name: "Arcade Trail: Cloud Delivery Systems",
        pts: "1.0 Poin",
        code: "1q-delivery-31058",
        url: "https://www.skills.google/games/7396?utm_source=googleskills&utm_medium=lp&utm_campaign=trail-Aug-arcade26",
        category: "ARCADE TRAIL"
    }
];

// ===== STATE =====
let currentProfile = null;
let completedLabs = JSON.parse(localStorage.getItem('arcade_completed_v2') || '{}');
let currentTab = 'arcade';
let currentStatus = 'all';
let currentCategory = 'all';
let currentPage = 1;
const PER_PAGE = 21;

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initCursor();
    initRocket();
    initBg();
    initModals();

    // Check saved profile → auto-load
    const savedUrl = localStorage.getItem('arcade_last_profile');
    if (savedUrl) {
        document.getElementById('loginInput').value = savedUrl;
        // Auto fetch with cached data
        doLogin(true);
    }
});

// ===== THEME =====
function initTheme() {
    const saved = localStorage.getItem('arcade_theme') || 'dark';
    setTheme(saved);
}
function setTheme(theme) {
    const isDark = theme === 'dark';
    document.body.classList.toggle('dark-mode', isDark);
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('arcade_theme', theme);
    // Update all theme toggle buttons
    const icon = isDark ? '☀️ Mode' : '🌙 Mode';
    const el1 = document.getElementById('themeToggle');
    const el2 = document.getElementById('loginThemeToggle');
    if (el1) el1.textContent = icon;
    if (el2) el2.textContent = isDark ? '☀️' : '🌙';
}
function toggleTheme() {
    const isDark = document.body.classList.contains('dark-mode');
    setTheme(isDark ? 'light' : 'dark');
}

// ===== CURSOR =====
function initCursor() {
    const dot = document.getElementById('cursorDot');
    const box = document.getElementById('cursorBox');
    if (!dot || !box) return;
    let mx = 0, my = 0, bx = 0, by = 0;
    document.addEventListener('mousemove', e => {
        mx = e.clientX; my = e.clientY;
        dot.style.transform = `translate(${mx - 3}px, ${my - 3}px)`;
    });
    function animBox() {
        bx += (mx - bx) * 0.14; by += (my - by) * 0.14;
        box.style.transform = `translate(${bx - 12}px, ${by - 12}px)`;
        requestAnimationFrame(animBox);
    }
    animBox();
    document.addEventListener('mouseover', e => {
        if (e.target.closest('a, button, input, label, select')) box.classList.add('hover');
        else box.classList.remove('hover');
    });
}

// ===== BACKGROUND PARALLAX (Cursor Glow) =====
function initBg() {
    const bg = document.getElementById('arcadeBg');
    if (!bg) return;
    let mx = window.innerWidth / 2, my = window.innerHeight / 2, cx = mx, cy = my;
    document.addEventListener('mousemove', e => {
        mx = e.clientX;
        my = e.clientY;
    });
    function loop() {
        cx += (mx - cx) * 0.08;
        cy += (my - cy) * 0.08;
        bg.style.setProperty('--mx', cx + 'px');
        bg.style.setProperty('--my', cy + 'px');
        requestAnimationFrame(loop);
    }
    loop();
}

// ===== ROCKET =====
function initRocket() {
    const wrap = document.getElementById('rocket-wrapper');
    if (!wrap) return;
    setTimeout(() => wrap.classList.add('idle'), 3000);
    document.addEventListener('scroll', () => {
        if (window.scrollY > 200 && !wrap.classList.contains('takeoff')) {
            wrap.classList.remove('idle', 'landing');
            wrap.classList.add('takeoff');
        } else if (window.scrollY <= 200 && !wrap.classList.contains('idle')) {
            wrap.classList.remove('takeoff');
            wrap.classList.add('landing');
            setTimeout(() => { wrap.classList.remove('landing'); wrap.classList.add('idle'); }, 2000);
        }
    });
}

// ===== TOAST =====
function showToast(msg, duration = 3000) {
    const t = document.getElementById('toast');
    t.textContent = msg; t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), duration);
}

// ===== MODALS =====
let donateTimer = null;
let noticeTimer = null;

function initModals() {
    document.querySelectorAll('.modal-overlay').forEach(modal => {
        modal.addEventListener('click', e => {
            if (e.target === modal) closeModal(modal.id);
        });
    });
}
function openModal(id) {
    if (id === 'donate-modal') {
        openDonateModal(false);
    } else if (id === 'notice-modal') {
        openNoticeModal(false);
    } else {
        document.getElementById(id)?.classList.remove('hidden');
    }
}
function closeModal(id) {
    if (id === 'donate-modal' && donateTimer) {
        clearTimeout(donateTimer);
        donateTimer = null;
    }
    if (id === 'notice-modal' && noticeTimer) {
        clearTimeout(noticeTimer);
        noticeTimer = null;
    }

    const modal = document.getElementById(id);
    if (modal) modal.classList.add('hidden');

    // Jika yang baru saja ditutup adalah donate-modal, buka notice-modal (meme)
    if (id === 'donate-modal') {
        setTimeout(() => {
            openNoticeModal(true);
        }, 300);
    }
}

function openDonateModal(autoClose = true) {
    const modal = document.getElementById('donate-modal');
    if (!modal) return;
    modal.classList.remove('hidden');

    if (donateTimer) clearTimeout(donateTimer);
    if (autoClose) {
        donateTimer = setTimeout(() => {
            closeModal('donate-modal');
        }, 10000); // Auto close 10 detik
    }

    // Klik di mana saja di layar untuk menutup donate modal
    const closeAnywhere = (e) => {
        if (e.target.closest('#donate-btn')) return;
        closeModal('donate-modal');
        window.removeEventListener('click', closeAnywhere);
    };
    setTimeout(() => {
        window.addEventListener('click', closeAnywhere, { once: true });
    }, 150);
}

function openNoticeModal(autoClose = true) {
    const modal = document.getElementById('notice-modal');
    if (!modal) return;
    modal.classList.remove('hidden');

    if (noticeTimer) clearTimeout(noticeTimer);
    if (autoClose) {
        noticeTimer = setTimeout(() => {
            closeModal('notice-modal');
        }, 10000); // Auto close 10 detik
    }

    // Klik di mana saja di layar untuk menutup notice modal
    const closeAnywhere = () => {
        closeModal('notice-modal');
        window.removeEventListener('click', closeAnywhere);
    };
    setTimeout(() => {
        window.addEventListener('click', closeAnywhere, { once: true });
    }, 150);
}

// ===== ANIMATED COUNTER =====
function animateCounter(el, target, decimals = 0, duration = 800) {
    const start = parseFloat(el.textContent) || 0;
    const diff = target - start;
    const startTime = performance.now();
    function update(now) {
        const p = Math.min((now - startTime) / duration, 1);
        const ease = 1 - Math.pow(1 - p, 3);
        const cur = start + diff * ease;
        el.textContent = decimals > 0 ? cur.toFixed(decimals) : Math.round(cur).toString();
        if (p < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
}

// ===== LOGIN FLOW =====
async function doLogin(silent = false) {
    const input = document.getElementById('loginInput');
    const rawUrl = input.value.trim();
    if (!rawUrl) {
        if (!silent) showToast('❌ Masukkan URL profil Skills Boost dulu!');
        return;
    }

    const btn = document.getElementById('btnLogin');
    const btnText = document.getElementById('loginBtnText');
    btn.disabled = true;
    btnText.textContent = '⏳ Mengambil data...';

    try {
        const data = await fetchProfileData(rawUrl, silent);
        if (!data) return;

        // Transition: hide login, show dashboard
        transitionToDashboard();
        renderProfile(data, rawUrl);
        initTodo();

        // Tampilkan modal Donate QRIS otomatis setelah login (auto-close 10s atau klik di mana saja)
        setTimeout(() => {
            openDonateModal(true);
        }, 600);

    } catch (err) {
        if (!silent) showToast('❌ ' + (err.message || 'Gagal mengambil data. Coba lagi.'));
    } finally {
        btn.disabled = false;
        btnText.textContent = '🚀 Mulai Tracking';
    }
}

function transitionToDashboard() {
    const loginScreen = document.getElementById('login-screen');
    const dashboard = document.getElementById('dashboard');
    loginScreen.classList.add('fade-out');
    setTimeout(() => {
        loginScreen.classList.add('hidden');
        dashboard.classList.remove('hidden');
        setTimeout(() => dashboard.classList.add('visible'), 50);
    }, 400);
}

function changeProfile() {
    const loginScreen = document.getElementById('login-screen');
    const dashboard = document.getElementById('dashboard');
    dashboard.classList.remove('visible');
    setTimeout(() => {
        dashboard.classList.add('hidden');
        loginScreen.classList.remove('hidden', 'fade-out');
    }, 300);
}

// ===== FETCH PROFILE DATA =====
async function fetchProfileData(rawUrl, useCache = true) {
    let url = rawUrl.trim();
    if (!url.startsWith('http')) {
        url = `https://www.skills.google/public_profiles/${url}`;
    }

    // Check cache (10 min)
    const cacheKey = 'ap_cache_' + btoa(encodeURIComponent(url)).replace(/[^a-z0-9]/gi, '').slice(0, 40);
    if (useCache) {
        try {
            const cached = JSON.parse(localStorage.getItem(cacheKey) || 'null');
            if (cached && Date.now() - cached._ts < 10 * 60 * 1000) {
                return cached;
            }
        } catch (e) {}
    }

    let html = null;

    // 1️⃣ Own Vercel proxy (most reliable when deployed)
    if (USE_OWN_PROXY) {
        try {
            const res = await fetch(`/api/proxy?url=${encodeURIComponent(url)}`);
            if (res.ok) {
                const json = await res.json();
                if (json?.html && json.html.length > 1000) html = json.html;
            }
        } catch (e) { /* fallthrough */ }
    }

    // 2️⃣ Public CORS proxies (fallback)
    if (!html) {
        for (const proxyFn of PUBLIC_PROXIES) {
            try {
                const res = await fetch(proxyFn(url), {
                    headers: { 'Accept': 'application/json, text/plain, */*' }
                });
                if (!res.ok) continue;
                const json = await res.json().catch(() => null);
                if (json?.contents && json.contents.length > 1000) { html = json.contents; break; }
                if (json?.html && json.html.length > 1000) { html = json.html; break; }
                const text = await res.text().catch(() => '');
                if (text?.includes('skills.google') && text.length > 1000) { html = text; break; }
            } catch (e) { continue; }
        }
    }

    if (!html || html.length < 500) {
        throw new Error('Gagal ambil data profil. Pastikan URL benar & profil publik, lalu coba lagi.');
    }

    const parsed = parseProfileHtml(html, url);
    parsed._ts = Date.now();
    localStorage.setItem(cacheKey, JSON.stringify(parsed));
    localStorage.setItem('arcade_last_profile', rawUrl);
    return parsed;
}

// ===== PARSE PROFILE HTML =====
function parseProfileHtml(html, url) {
    // Name
    const nameMatch =
        html.match(/<h1[^>]*class="[^"]*ql-display-small[^"]*"[^>]*>\s*([\s\S]+?)\s*<\/h1>/i) ||
        html.match(/<ql-headline[^>]*>([\s\S]+?)<\/ql-headline>/i) ||
        html.match(/<title>([^<|]+)/i);
    const name = nameMatch ? nameMatch[1].replace(/<[^>]+>/g, '').trim().split('|')[0].trim() : 'Peserta';

    // Avatar
    const avatarMatch =
        html.match(/class="avatar"[^>]*style="[^"]*background:[^"]*url\(["']?(https?:\/\/[^"')]+)/i) ||
        html.match(/src="(https:\/\/lh3\.googleusercontent\.com\/[^"]+)"/i) ||
        html.match(/<ql-avatar[^>]*src=['"]([^'"]+)['"]/i);
    const avatarUrl = avatarMatch ? avatarMatch[1] : null;

    // Dialog map for badge type classification
    const dialogMap = new Map();
    const dialogRegex = /<ql-dialog[^>]*headline=['"]([^'"]+)['"][^>]*>([\s\S]+?)<\/ql-dialog>/gi;
    let dm;
    while ((dm = dialogRegex.exec(html)) !== null) {
        const headline = dm[1].trim().replace(/\s+/g, ' ').toLowerCase();
        const pMatch = dm[2].match(/<p[^>]*>([\s\S]+?)<\/p>/i);
        dialogMap.set(headline, pMatch ? pMatch[1].trim().toLowerCase() : '');
    }

    // Extract all badges
    const badges = [];
    const badgeRegex = /<div[^>]*class=['"][^'"]*profile-badge[^'"]*['"][^>]*>([\s\S]+?)(?=<div[^>]*class=['"][^'"]*profile-badge|$)/gi;
    let bm;
    while ((bm = badgeRegex.exec(html)) !== null) {
        const content = bm[1];
        const titleMatch =
            content.match(/<span[^>]*class=['"][^'"]*ql-title-medium[^'"]*['"][^>]*>\s*([\s\S]+?)\s*<\/span>/i) ||
            content.match(/<h3[^>]*>([\s\S]+?)<\/h3>/i);
        const dateMatch = content.match(/<span[^>]*class=['"][^'"]*ql-body-medium[^'"]*['"][^>]*>\s*([\s\S]+?)\s*<\/span>/i);
        if (titleMatch) {
            badges.push({
                title: titleMatch[1].replace(/<[^>]+>/g, '').trim().replace(/\s+/g, ' '),
                date: dateMatch ? dateMatch[1].trim() : '',
            });
        }
    }

    // Klasifikasi badge — SAMA PERSIS dengan versi lama yang sudah terbukti berfungsi
    // BUG LAMA: 'else skillCount++' salah karena menghitung badge tak dikenal sebagai skill
    // BENAR: hanya hitung skill jika dialog berisi 'skill badge' ATAU judul ada 'challenge lab'
    let arcadeCount = 0, skillCount = 0;
    badges.forEach(b => {
        const titleLower = b.title.toLowerCase();
        const pTextLower = (dialogMap.get(titleLower) || '').toLowerCase();
        const isArcade = ARCADE_KEYWORDS.some(kw => titleLower.includes(kw)) ||
            (pTextLower.includes('arcade') && !titleLower.includes('trivia') && !titleLower.includes('ai boost'));
        if (isArcade) {
            arcadeCount++;
        } else if (pTextLower.includes('skill badge') || titleLower.includes('challenge lab')) {
            skillCount++;
        }
        // else: badge tidak dikenal → diabaikan, jangan tambah ke mana pun
    });

    const basePts = arcadeCount * 1.0 + skillCount * 0.5;
    const bonusPts = calcMilestoneBonus(arcadeCount, skillCount);
    const totalPoints = basePts + bonusPts;

    return { name, avatarUrl, arcadeCount, skillCount, basePts, bonusPts, totalPoints, totalBadges: badges.length, badges, url };
}

// ===== MILESTONE BONUS CALC (Bonus Milestone TERTIANGGI dari arcpoin.my.id) =====
function getHighestMilestone(arcadeCount, skillCount) {
    if (arcadeCount >= 12 && skillCount >= 56) return MILESTONES[3]; // Ultimate (40 bonus)
    if (arcadeCount >= 10 && skillCount >= 42) return MILESTONES[2]; // Milestone 3 (29 bonus)
    if (arcadeCount >= 8  && skillCount >= 28) return MILESTONES[1]; // Milestone 2 (18 bonus)
    if (arcadeCount >= 6  && skillCount >= 14) return MILESTONES[0]; // Milestone 1 (7 bonus)
    return null;
}

function calcMilestoneBonus(arcadeCount, skillCount) {
    const highest = getHighestMilestone(arcadeCount, skillCount);
    return highest ? highest.bonusPts : 0;
}

// ===== AUTO SYNC FROM PROFILE BADGES =====
function autoSyncFromProfile(badges) {
    let synced = 0;
    const normalizeStr = s => s.toLowerCase().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, ' ').trim();

    badges.forEach(badge => {
        const titleNorm = normalizeStr(badge.title);

        // 1. Arcade game match → mark entire category
        for (const [keyword, category] of Object.entries(ARCADE_CATEGORY_MAP)) {
            if (titleNorm.includes(keyword)) {
                BADGES_DATABASE.forEach(lab => {
                    if (lab.category === category && !completedLabs[lab.no]) {
                        completedLabs[lab.no] = 'sync';
                        synced++;
                    }
                });
                return;
            }
        }

        // 2. Skill badge → fuzzy name match
        BADGES_DATABASE.forEach(lab => {
            if (completedLabs[lab.no]) return;
            const labNorm = normalizeStr(lab.name);
            const shorter = titleNorm.length < labNorm.length ? titleNorm : labNorm;
            const longer = titleNorm.length >= labNorm.length ? titleNorm : labNorm;
            // Substring match OR word overlap
            if (longer.includes(shorter) && shorter.length > 15) {
                completedLabs[lab.no] = 'sync';
                synced++;
            } else {
                // Word overlap (70%)
                const wa = new Set(shorter.split(' ').filter(w => w.length > 3));
                const wb = new Set(longer.split(' ').filter(w => w.length > 3));
                if (wa.size === 0) return;
                let common = 0;
                wa.forEach(w => { if (wb.has(w)) common++; });
                if (common / wa.size >= 0.75) {
                    completedLabs[lab.no] = 'sync';
                    synced++;
                }
            }
        });
    });

    localStorage.setItem('arcade_completed_v2', JSON.stringify(completedLabs));
    return synced;
}

// ===== RENDER PROFILE =====
function renderProfile(data, rawUrl) {
    currentProfile = data;

    // Avatar
    const avatarWrap = document.getElementById('avatarWrap');
    const initial = (data.name || '?').charAt(0).toUpperCase();
    if (data.avatarUrl) {
        avatarWrap.innerHTML = `<img class="avatar-img" src="${data.avatarUrl}" alt="Avatar"
            onerror="this.parentElement.innerHTML='<div class=\\'avatar-placeholder\\'>${initial}</div>'">`;
    } else {
        avatarWrap.innerHTML = `<div class="avatar-placeholder">${initial}</div>`;
    }

    // Name + URL
    document.getElementById('profileName').textContent = data.name;
    const profileUrl = data.url || `https://www.skills.google/public_profiles/${rawUrl}`;
    const urlEl = document.getElementById('profileUrl');
    urlEl.href = profileUrl;
    urlEl.textContent = '🔗 Lihat Profil Publik';
    document.getElementById('syncMeta').textContent = `🕒 Sync: ${new Date().toLocaleString('id-ID')}`;

    // Stats
    animateCounter(document.getElementById('statTotal'), data.totalPoints, 1);
    animateCounter(document.getElementById('statArcade'), data.arcadeCount);
    animateCounter(document.getElementById('statSkill'), data.skillCount);
    animateCounter(document.getElementById('statBadgeTotal'), data.totalBadges);

    if (data.bonusPts > 0) {
        document.getElementById('statBreakdown').textContent =
            `Base ${data.basePts.toFixed(1)} + Bonus Milestone ${data.bonusPts.toFixed(1)}`;
    } else {
        document.getElementById('statBreakdown').textContent = `Base ${data.basePts.toFixed(1)} pts`;
    }

    // Milestones
    renderMilestones(data.arcadeCount, data.skillCount);

    // Auto sync
    if (data.badges && data.badges.length > 0) {
        const synced = autoSyncFromProfile(data.badges);
        if (synced > 0) {
            showToast(`🔄 ${synced} lab/game otomatis tersinkron dari profil!`, 4000);
            confetti({ particleCount: 50, spread: 60, origin: { y: 0.4 }, colors: ['#06b6d4', '#ec4899'] });
        }
    }

    // Confetti for high score
    if (data.totalPoints >= 10) {
        setTimeout(() => {
            confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 }, colors: ['#06b6d4', '#ec4899', '#10b981'] });
        }, 500);
    }
}

// ===== FETCH PROFILE (called from Refresh button) =====
async function fetchProfile(forceRefresh = false) {
    const savedUrl = localStorage.getItem('arcade_last_profile');
    if (!savedUrl) { showToast('❌ Belum ada profil.'); return; }

    const btn = document.querySelector('.btn-refresh');
    if (btn) { btn.disabled = true; btn.textContent = '⏳ Sync...'; }

    try {
        const data = await fetchProfileData(savedUrl, !forceRefresh);
        renderProfile(data, savedUrl);
        updateTabCounts();
        renderCards();
        showToast('✅ Data berhasil diperbarui!');
    } catch (err) {
        showToast('❌ ' + (err.message || 'Gagal refresh.'));
    } finally {
        if (btn) { btn.disabled = false; btn.textContent = '🔄 Sync Ulang'; }
    }
}

// ===== RENDER MILESTONES =====
function renderMilestones(arcadeCount, skillCount) {
    const grid = document.getElementById('milestoneGrid');
    if (!grid) return;

    const highest = getHighestMilestone(arcadeCount, skillCount);

    grid.innerHTML = MILESTONES.map((m, i) => {
        const achieved = arcadeCount >= m.games && skillCount >= m.skills;
        const isCurrent = !achieved && (i === 0 || (arcadeCount >= MILESTONES[i - 1].games && skillCount >= MILESTONES[i - 1].skills));

        const gamePct = Math.min(100, (arcadeCount / m.games) * 100);
        const skillPct = Math.min(100, (skillCount / m.skills) * 100);
        const overallPct = achieved ? 100 : Math.round((gamePct + skillPct) / 2);

        const isHighest = highest && highest.name === m.name;

        return `
        <div class="milestone-item ${achieved ? 'achieved' : ''} ${isCurrent ? 'current-tier' : ''}">
            ${achieved ? `<div class="ms-achieved-badge">${isHighest ? '★ Bonus Aktif (+ ' + m.bonusPts + ')' : '✓ Achieved'}</div>` : ''}
            <div class="ms-tier">${m.name}</div>
            <div class="ms-swag" style="color:${m.color}">${m.swag}</div>
            <div class="ms-info">Target: <strong>${m.games} Games & ${m.skills} Skills</strong></div>
            <div class="ms-info">Progres: ${arcadeCount}/${m.games} Games · ${skillCount}/${m.skills} Skills</div>
            <div class="ms-bonus ${achieved ? 'earned' : 'pending'}">
                ${achieved ? `+${m.bonusPts} bonus poin ${isHighest ? '🏆 (Tertinggi)' : '✓'}` : `+${m.bonusPts} bonus poin (terkunci)`}
            </div>
            <div class="ms-bar-wrap">
                <div class="ms-bar" style="width:${overallPct}%; background:${m.color}"></div>
            </div>
        </div>`;
    }).join('');
}

// ===== RENDER ACTIVE ARCADE GAMES =====
function renderActiveArcadeGames() {
    const grid = document.getElementById('activeArcadeGamesGrid');
    if (!grid) return;

    grid.innerHTML = ACTIVE_ARCADE_GAMES.map((g, idx) => `
        <div class="lab-card">
            <div class="card-header">
                <div class="card-title-group">
                    <span class="card-num">#${idx + 1}</span>
                    <span class="card-tag">${g.category}</span>
                    <span class="card-title">${g.name}</span>
                </div>
            </div>
            <div class="code-box">
                <span>Access Code:</span>
                <code>${g.code}</code>
            </div>
            <div class="card-buttons">
                <a href="${g.url}" target="_blank" class="btn-card btn-open">🚀 Join Game (${g.pts})</a>
            </div>
        </div>
    `).join('');
}

// =============================================
// LAB TODO
// =============================================

function initTodo() {
    renderActiveArcadeGames();
    updateTabCounts();
    renderPills();
    renderCards();
}

function switchTab(tab) {
    currentTab = tab;
    currentCategory = 'all';
    currentPage = 1;
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.getElementById('tab-' + tab).classList.add('active');
    renderPills();
    renderCards();
}

function setStatus(btn, status) {
    currentStatus = status;
    currentPage = 1;
    document.querySelectorAll('.status-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderCards();
}

function getBaseData() {
    return BADGES_DATABASE.filter(b =>
        currentTab === 'arcade' ? b.track === 'Arcade Track' : b.track === 'Skills Fastrack'
    );
}

function getFilteredData() {
    return getBaseData().filter(b =>
        currentCategory === 'all' || b.category === currentCategory
    );
}

function updateTabCounts() {
    const arcadeTotal = BADGES_DATABASE.filter(b => b.track === 'Arcade Track').length;
    const skillsTotal = BADGES_DATABASE.filter(b => b.track === 'Skills Fastrack').length;
    const arcadeDone = BADGES_DATABASE.filter(b => b.track === 'Arcade Track' && completedLabs[b.no]).length;
    const skillsDone = BADGES_DATABASE.filter(b => b.track === 'Skills Fastrack' && completedLabs[b.no]).length;
    document.getElementById('badge-count-arcade').textContent = `${arcadeDone}/${arcadeTotal}`;
    document.getElementById('badge-count-skills').textContent = `${skillsDone}/${skillsTotal}`;
}

function renderPills() {
    const bar = document.getElementById('filter-pills-bar');
    const cats = ['all', ...new Set(getBaseData().map(b => b.category))];
    bar.innerHTML = cats.map(cat => `
        <button class="pill ${currentCategory === cat ? 'active' : ''}"
            onclick="setCategory('${cat.replace(/'/g, "\\'")}')">
            ${cat === 'all' ? 'Semua' : cat}
        </button>`).join('');
}

function setCategory(cat) {
    currentCategory = cat;
    currentPage = 1;
    renderPills();
    renderCards();
}

function renderCards() {
    const grid = document.getElementById('cards-grid');
    const empty = document.getElementById('empty-state');
    const paginationPanel = document.getElementById('pagination-panel');
    const search = document.getElementById('search-input')?.value.toLowerCase().trim() || '';

    let data = getFilteredData().filter(b => {
        const done = !!completedLabs[b.no];
        if (currentStatus === 'completed' && !done) return false;
        if (currentStatus === 'uncompleted' && done) return false;
        if (search && !b.name.toLowerCase().includes(search) && !b.idLab.toLowerCase().includes(search)) return false;
        return true;
    });

    // Progress
    const base = getFilteredData();
    const doneCount = base.filter(b => !!completedLabs[b.no]).length;
    const total = base.length;
    const pct = total ? Math.round((doneCount / total) * 100) : 0;
    document.getElementById('progress-label').textContent = `Progress: ${doneCount} / ${total} Selesai`;
    document.getElementById('progress-percent').textContent = pct + '%';
    document.getElementById('progress-bar').style.width = pct + '%';

    if (!data.length) {
        grid.innerHTML = '';
        empty.classList.remove('hidden');
        paginationPanel.classList.add('hidden');
        return;
    }
    empty.classList.add('hidden');

    // Pagination
    const totalPages = Math.ceil(data.length / PER_PAGE);
    currentPage = Math.max(1, Math.min(currentPage, totalPages));
    const paged = data.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);

    if (totalPages > 1) {
        paginationPanel.classList.remove('hidden');
        document.getElementById('page-indicator').textContent = `Page ${currentPage} of ${totalPages}`;
        document.getElementById('btn-prev').disabled = currentPage === 1;
        document.getElementById('btn-next').disabled = currentPage === totalPages;
    } else {
        paginationPanel.classList.add('hidden');
    }

    grid.innerHTML = paged.map(b => {
        const done = !!completedLabs[b.no];
        const isSynced = completedLabs[b.no] === 'sync';
        const yt1 = (b.youtubeUrl && b.youtubeUrl !== '-' && b.youtubeUrl !== '')
            ? `<a href="${b.youtubeUrl}" target="_blank" class="btn-card btn-yt">▶ YT1</a>` : '';
        const yt2 = (b.youtubeUrl2 && b.youtubeUrl2 !== '-' && b.youtubeUrl2 !== '')
            ? `<a href="${b.youtubeUrl2}" target="_blank" class="btn-card btn-yt">▶ YT2</a>` : '';

        return `<div class="lab-card ${done ? 'completed' : ''} ${isSynced ? 'auto-synced' : ''}" id="card-${b.no}">
            <div class="card-header">
                <div class="card-title-group">
                    <span class="card-num">#${b.no}</span>
                    <span class="card-tag">${b.category}</span>
                    <span class="card-title">${b.name}</span>
                </div>
                <label class="custom-checkbox">
                    <input type="checkbox" ${done ? 'checked' : ''} onchange="toggleLab('${b.no}', this.checked)">
                    <span class="checkmark"></span>
                </label>
            </div>
            <div class="card-ids">🔖 ${b.idLab}${isSynced ? ' &nbsp;<span style="color:var(--neon-cyan);font-size:0.65rem">● auto-sync</span>' : ''}</div>
            <div class="card-buttons">
                <a href="${b.labUrl}" target="_blank" class="btn-card btn-open">🚀 Buka Lab</a>
                ${yt1}${yt2}
            </div>
        </div>`;
    }).join('');
}

function toggleLab(no, checked) {
    if (checked) completedLabs[no] = true;
    else delete completedLabs[no];
    localStorage.setItem('arcade_completed_v2', JSON.stringify(completedLabs));
    updateTabCounts();
    const card = document.getElementById('card-' + no);
    if (card) { card.classList.toggle('completed', checked); card.classList.remove('auto-synced'); }
    const total = Object.keys(completedLabs).length;
    if (checked && total % 10 === 0) {
        confetti({ particleCount: 60, spread: 55, colors: ['#06b6d4', '#ec4899', '#10b981'] });
        showToast(`🎉 ${total} lab selesai! Mantap!`);
    }
    renderCards();
}

function changePage(dir) {
    currentPage += dir;
    renderCards();
    window.scrollTo({ top: document.getElementById('cards-grid').offsetTop - 100, behavior: 'smooth' });
}

// ===== EXPORT / IMPORT =====
function exportProgress() {
    const data = { completedLabs, exportedAt: new Date().toISOString(), version: '2.1' };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'arcade-progress.json'; a.click();
    URL.revokeObjectURL(url);
    showToast('✅ Progress di-export!');
}
function importProgress() { document.getElementById('importFile').click(); }
function handleImport(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const data = JSON.parse(e.target.result);
            if (data.completedLabs) {
                completedLabs = data.completedLabs;
                localStorage.setItem('arcade_completed_v2', JSON.stringify(completedLabs));
                updateTabCounts(); renderCards();
                showToast('✅ Progress di-import!');
            } else { showToast('❌ Format file tidak valid.'); }
        } catch { showToast('❌ File JSON tidak valid.'); }
    };
    reader.readAsText(file);
    event.target.value = '';
}
