// api/proxy.js — Vercel Serverless Function
// Proxy untuk fetch profil Google Skills Boost
// Menghindari CORS block di browser

module.exports = async function handler(req, res) {
    // Handle preflight OPTIONS
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    if (req.method !== 'GET') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const { url } = req.query;

    if (!url) {
        return res.status(400).json({ error: 'Parameter "url" diperlukan.' });
    }

    // Build target URL
    let targetUrl = decodeURIComponent(url).trim();
    if (!targetUrl.startsWith('http')) {
        targetUrl = `https://www.skills.google/public_profiles/${targetUrl}`;
    }

    // Validasi domain
    try {
        const parsed = new URL(targetUrl);
        if (!['skills.google', 'www.skills.google'].includes(parsed.hostname)) {
            return res.status(403).json({ error: 'Domain tidak diizinkan.' });
        }
    } catch {
        return res.status(400).json({ error: 'URL tidak valid.' });
    }

    try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 15000); // 15s timeout

        const response = await fetch(targetUrl, {
            signal: controller.signal,
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
                'Accept-Language': 'en-US,en;q=0.9',
                'Accept-Encoding': 'gzip, deflate, br',
                'Cache-Control': 'no-cache',
                'Pragma': 'no-cache',
                'Sec-Fetch-Dest': 'document',
                'Sec-Fetch-Mode': 'navigate',
                'Sec-Fetch-Site': 'none',
                'Sec-Fetch-User': '?1',
                'Upgrade-Insecure-Requests': '1',
                'Connection': 'keep-alive',
            },
            redirect: 'follow',
        });

        clearTimeout(timeout);

        if (!response.ok) {
            return res.status(response.status).json({
                error: `Gagal fetch profil. HTTP Status: ${response.status}`,
                hint: response.status === 404
                    ? 'Profil tidak ditemukan. Pastikan UUID benar dan profil bersifat publik.'
                    : 'Coba lagi beberapa saat.'
            });
        }

        const html = await response.text();

        if (!html || html.length < 500) {
            return res.status(502).json({
                error: 'Response terlalu pendek, kemungkinan halaman kosong.',
                hint: 'Pastikan profil bersifat publik di Google Skills Boost.'
            });
        }

        // Cache 5 menit di Vercel Edge
        res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
        res.setHeader('Content-Type', 'application/json; charset=utf-8');

        return res.status(200).json({
            html,
            url: targetUrl,
            length: html.length
        });

    } catch (err) {
        if (err.name === 'AbortError') {
            return res.status(504).json({
                error: 'Timeout: Google Skills Boost tidak merespons dalam 15 detik.',
                hint: 'Coba lagi beberapa saat.'
            });
        }
        return res.status(500).json({
            error: 'Proxy error: ' + err.message,
            hint: 'Coba refresh atau cek URL profil kamu.'
        });
    }
};
