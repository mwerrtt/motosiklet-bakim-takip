/*
 * MotoLog merkezi tema tanımı.
 * Her marka için renkler, livery şeritleri, başlık yazısı ayarı ve şematik çizim tipi burada tutulur.
 * Renkler markalardan esinlenilmiş paletlerdir; resmî kurumsal renk kodu değildir.
 *
 * accent      : bant ve vurgu dolgusu
 * onAccent    : accent üzerindeki yazı rengi
 * accentText  : açık zemin üzerinde küçük yazılar için okunur (≥ 4.5:1) vurgu rengi
 * stripes     : livery bandındaki şeritler [renk, göreli genişlik]
 * tracking    : marka adının harf aralığı
 * drawing     : şematik çizim tipi (sport, naked, adventure, enduro, classic)
 */
const MOTOLOG_THEMES = {
    KTM: {
        label: "KTM", accent: "#F36F21", onAccent: "#111111", accentText: "#A84300",
        stripes: [["#F36F21", 7], ["#111111", 3]],
        tracking: "0.02em", italic: true, drawing: "naked"
    },
    YAMAHA: {
        label: "Yamaha", accent: "#1F4FC4", onAccent: "#FFFFFF", accentText: "#1F4FC4",
        stripes: [["#1F4FC4", 6], ["#FFFFFF", 0.6], ["#0C1D48", 2]],
        tracking: "0.08em", italic: false, drawing: "sport"
    },
    HONDA: {
        label: "Honda", accent: "#C8202F", onAccent: "#FFFFFF", accentText: "#B01B29",
        stripes: [["#C8202F", 5], ["#FFFFFF", 1.2], ["#1B2B66", 2.5]],
        tracking: "0.1em", italic: false, drawing: "sport"
    },
    KAWASAKI: {
        label: "Kawasaki", accent: "#5BBF3A", onAccent: "#0E0E0E", accentText: "#2D6E1A",
        stripes: [["#5BBF3A", 5], ["#0E0E0E", 1], ["#5BBF3A", 1.5], ["#0E0E0E", 2]],
        tracking: "0.04em", italic: true, drawing: "naked"
    },
    DUCATI: {
        label: "Ducati", accent: "#B4141E", onAccent: "#FFFFFF", accentText: "#A3121B",
        stripes: [["#B4141E", 6], ["#F4EFE4", 0.8], ["#B4141E", 1.2], ["#262626", 2]],
        tracking: "0.06em", italic: false, drawing: "sport"
    },
    BMW_MOTORRAD: {
        label: "BMW Motorrad", accent: "#1C69D4", onAccent: "#FFFFFF", accentText: "#1757B0",
        stripes: [["#81B4E6", 2.5], ["#1C69D4", 2.5], ["#C8102E", 2.5], ["#14213D", 2.5]],
        tracking: "0.03em", italic: false, drawing: "adventure"
    },
    SUZUKI: {
        label: "Suzuki", accent: "#103F8F", onAccent: "#FFFFFF", accentText: "#103F8F",
        stripes: [["#103F8F", 7], ["#F2C300", 1], ["#103F8F", 2]],
        tracking: "0.12em", italic: true, drawing: "sport"
    },
    HUSQVARNA: {
        label: "Husqvarna", accent: "#1C2B4F", onAccent: "#FFFFFF", accentText: "#1C2B4F",
        stripes: [["#FFFFFF", 2], ["#1C2B4F", 5], ["#F3C318", 1.6], ["#1C2B4F", 1.4]],
        tracking: "0.05em", italic: false, drawing: "enduro"
    },
    TRIUMPH: {
        label: "Triumph", accent: "#2B2B2B", onAccent: "#F2EDE3", accentText: "#2B2B2B",
        stripes: [["#2B2B2B", 6], ["#B08D3C", 0.5], ["#2B2B2B", 0.6], ["#B08D3C", 0.5], ["#2B2B2B", 2.4]],
        tracking: "0.16em", italic: false, drawing: "classic"
    },
    OTHER: {
        label: "Diğer", accent: "#56616D", onAccent: "#FFFFFF", accentText: "#4A545F",
        stripes: [["#56616D", 7], ["#E0A100", 1], ["#56616D", 2]],
        tracking: "0.04em", italic: false, drawing: "naked"
    }
};

const DRAWING_NAMES = {
    sport: "Tam kaportalı spor",
    naked: "Naked",
    adventure: "Adventure / tur",
    enduro: "Enduro",
    classic: "Klasik"
};

/** Seçilen markanın temasını CSS değişkenlerine uygular. */
function applyTheme(brandKey) {
    const theme = MOTOLOG_THEMES[brandKey] || MOTOLOG_THEMES.OTHER;
    const root = document.documentElement;
    root.dataset.brand = brandKey in MOTOLOG_THEMES ? brandKey : "OTHER";
    root.style.setProperty("--accent", theme.accent);
    root.style.setProperty("--on-accent", theme.onAccent);
    root.style.setProperty("--accent-text", theme.accentText);
    root.style.setProperty("--brand-tracking", theme.tracking);
    root.style.setProperty("--brand-style", theme.italic ? "italic" : "normal");
    renderLivery(theme.stripes);
    return theme;
}

/** Üst kısımdaki eğimli şerit bandını tema şeritlerinden çizer. */
function renderLivery(stripes) {
    const el = document.getElementById("livery");
    if (!el) return;
    const total = stripes.reduce((sum, s) => sum + s[1], 0);
    const width = 1000, height = 14, slant = 10;
    let x = 0;
    const parts = stripes.map(([color, w]) => {
        const sw = (w / total) * width;
        const p = `<polygon points="${x},${height} ${x + slant},0 ${x + sw + slant},0 ${x + sw},${height}" fill="${color}"/>`;
        x += sw;
        return p;
    }).join("");
    el.innerHTML = `<svg viewBox="0 0 ${width + slant} ${height}" preserveAspectRatio="none" role="presentation">${parts}</svg>`;
}
