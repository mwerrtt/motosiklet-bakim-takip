/*
 * MotoLog şematik motosiklet çizimi.
 * Teknik servis el kitaplarındaki yan görünüş çizimlerinden esinlenilmiş, tamamen özgün ve
 * parametrik bir SVG üretir. Hiçbir üreticinin gerçek modelini kopyalamaz.
 */
const BIKE_GEOMETRY = {
    sport: {
        rear: [150, 222, 56], front: [478, 222, 56], head: [418, 118], pivot: [285, 206],
        engine: "290,170 372,160 392,220 318,240 282,222",
        tank: "300,118 392,108 410,140 320,152",
        seat: "238,128 300,124 306,136 236,142",
        tail: "300,124 196,104 180,108 240,142",
        subframe: "296,156 206,116",
        extra: [
            ["paper", "polygon", "418,110 470,124 496,152 452,200 392,232 330,236 346,172 400,140"],
            ["acc", "polygon", "470,124 496,152 488,160 462,132"],
            ["glass", "polygon", "420,110 444,90 470,124"],
            ["line", "polyline", "410,124 392,120"],
            ["line", "polyline", "330,240 252,234"],
            ["ink", "polygon", "252,226 198,206 192,218 246,240"]
        ],
        frontFender: true
    },
    naked: {
        rear: [150, 222, 56], front: [470, 222, 56], head: [408, 112], pivot: [282, 206],
        engine: "284,160 366,150 388,218 316,240 278,220",
        tank: "290,112 388,100 404,134 304,148",
        seat: "300,118 220,124 196,112 186,115 214,136 304,132",
        tail: "196,112 168,104 166,110 192,120",
        subframe: "292,152 188,118",
        extra: [
            ["line", "polyline", "408,112 402,90"],
            ["line-heavy", "polyline", "386,89 422,86"],
            ["paper", "circle", "426,128,12"],
            ["ink", "rect", "380,150,14,48"],
            ["ink", "polygon", "300,244 362,240 364,252 302,256"]
        ],
        fins: true,
        frontFender: true
    },
    adventure: {
        rear: [150, 218, 60], front: [490, 214, 64], head: [418, 104], pivot: [286, 204],
        engine: "290,164 372,158 392,222 330,244 284,222",
        tank: "290,104 396,92 414,136 300,150",
        seat: "296,112 230,118 180,108 176,120 230,132 300,128",
        tail: "180,108 158,104 156,112 178,118",
        subframe: "292,154 172,116",
        extra: [
            ["dash", "rect", "160,122,74,60"],
            ["ink", "polygon", "356,210 412,214 410,232 356,230"],
            ["glass", "polygon", "418,104 430,56 452,60 442,110"],
            ["paper", "rect", "430,108,20,26"],
            ["acc", "polygon", "432,140 476,146 482,156 440,156"],
            ["line", "polyline", "404,104 400,80"],
            ["line-heavy", "polyline", "384,80 426,77"],
            ["line", "path", "M394 150 Q420 190 396 238"],
            ["ink", "polygon", "196,170 254,156 258,170 200,184"]
        ],
        frontFender: false
    },
    enduro: {
        rear: [150, 214, 64], front: [490, 214, 64], head: [420, 100], pivot: [290, 198],
        engine: "300,162 360,156 374,212 320,228 296,208",
        tank: "300,108 380,98 394,124 310,136",
        seat: "180,96 362,92 366,102 186,108",
        tail: "180,96 122,84 118,91 178,106",
        subframe: "300,146 176,104",
        extra: [
            ["acc", "polygon", "380,104 404,138 372,170 350,140"],
            ["acc", "polygon", "444,138 522,128 526,137 448,150"],
            ["paper", "polygon", "428,90 452,96 446,138 422,132"],
            ["line", "polyline", "406,98 402,74"],
            ["line-heavy", "polyline", "388,74 430,71"],
            ["line", "path", "M368 196 Q390 160 330 146"],
            ["ink", "polygon", "190,128 262,118 264,132 194,142"]
        ],
        frontFender: false
    },
    classic: {
        rear: [150, 218, 60], front: [474, 218, 60], head: [406, 116], pivot: [280, 204],
        engine: "282,162 370,158 380,222 290,232",
        tank: "M292 124 Q340 94 396 112 L402 138 Q350 152 300 148 Z",
        seat: "296,130 176,126 172,138 296,142",
        tail: "",
        subframe: "292,150 178,136",
        extra: [
            ["line-heavy", "polyline", "168,206 196,140"],
            ["paper", "circle", "302,212,16"],
            ["paper", "circle", "422,128,16"],
            ["acc-line", "path", "M312 120 L388 112"],
            ["line", "polyline", "400,116 396,92"],
            ["line-heavy", "polyline", "380,92 418,90"],
            ["line", "path", "M150 154 A64 64 0 0 1 214 166"],
            ["line-heavy", "polyline", "300,236 176,236"],
            ["line-heavy", "polyline", "300,244 176,246"]
        ],
        fins: true,
        spokes: true,
        frontFender: true
    }
};

function svgShape(kind, tag, data) {
    const cls = `d-${kind}`;
    if (tag === "polygon") return `<polygon class="${cls}" points="${data}"/>`;
    if (tag === "polyline") return `<polyline class="${cls}" points="${data}"/>`;
    if (tag === "path") return `<path class="${cls}" d="${data}"/>`;
    if (tag === "circle") {
        const [cx, cy, r] = data.split(",");
        return `<circle class="${cls}" cx="${cx}" cy="${cy}" r="${r}"/>`;
    }
    if (tag === "rect") {
        const [x, y, w, h] = data.split(",");
        return `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
    }
    return "";
}

function wheel([cx, cy, r], spokes, disc) {
    let s = `<circle class="d-tire" cx="${cx}" cy="${cy}" r="${r}"/>`;
    s += `<circle class="d-rim" cx="${cx}" cy="${cy}" r="${r - 12}"/>`;
    if (spokes) {
        for (let i = 0; i < 12; i++) {
            const a = (i * Math.PI) / 6;
            s += `<line class="d-spoke" x1="${cx}" y1="${cy}" x2="${(cx + Math.cos(a) * (r - 13)).toFixed(1)}" y2="${(cy + Math.sin(a) * (r - 13)).toFixed(1)}"/>`;
        }
    }
    if (disc) s += `<circle class="d-disc" cx="${cx}" cy="${cy}" r="${Math.round(r * 0.45)}"/>`;
    s += `<circle class="d-hub" cx="${cx}" cy="${cy}" r="6"/>`;
    return s;
}

/**
 * Çizim tipine göre SVG üretir. cc ve km değerleri teknik çizim açıklamalarına yazılır.
 */
function renderBikeDrawing(type, cc, kmText) {
    const g = BIKE_GEOMETRY[type] || BIKE_GEOMETRY.naked;
    const [rx, ry] = g.rear;
    const [fx, fy, fr] = g.front;
    const [hx, hy] = g.head;
    const [px, py] = g.pivot;
    const ground = Math.max(ry + g.rear[2], fy + fr);
    const dimY = ground + 22;

    const parts = [];
    // Eksen çizgileri (teknik çizim alışkanlığı)
    parts.push(`<line class="d-axis" x1="${rx - 80}" y1="${ry}" x2="${fx + 80}" y2="${fy}"/>`);
    parts.push(`<line class="d-axis" x1="${rx}" y1="${ry - 80}" x2="${rx}" y2="${dimY + 6}"/>`);
    parts.push(`<line class="d-axis" x1="${fx}" y1="${fy - 80}" x2="${fx}" y2="${dimY + 6}"/>`);
    parts.push(`<line class="d-ground" x1="40" y1="${ground}" x2="600" y2="${ground}"/>`);

    parts.push(wheel(g.rear, g.spokes, false));
    parts.push(wheel(g.front, g.spokes, true));

    if (g.frontFender) {
        parts.push(`<path class="d-line" d="M${fx - fr + 6} ${fy - 18} A${fr + 6} ${fr + 6} 0 0 1 ${fx + 20} ${fy - fr - 4}"/>`);
    }

    // Salıncak, şasi ve ön amortisör
    parts.push(`<polygon class="d-ink" points="${rx},${ry - 5} ${px},${py - 6} ${px},${py + 6} ${rx},${ry + 5}"/>`);
    parts.push(`<line class="d-frame" x1="${hx}" y1="${hy}" x2="${px}" y2="${py}"/>`);
    const dx = fx - hx, dy = fy - hy, len = Math.hypot(dx, dy);
    const ox = (-dy / len) * 4, oy = (dx / len) * 4;
    parts.push(`<line class="d-fork" x1="${hx + ox}" y1="${hy + oy}" x2="${fx + ox}" y2="${fy + oy}"/>`);
    parts.push(`<line class="d-fork" x1="${hx - ox}" y1="${hy - oy}" x2="${fx - ox}" y2="${fy - oy}"/>`);

    // Motor bloğu
    parts.push(`<polygon class="d-engine" points="${g.engine}"/>`);
    if (g.fins) {
        for (let i = 0; i < 4; i++) {
            const y = 172 + i * 9;
            parts.push(`<line class="d-hair" x1="${300 + i * 2}" y1="${y}" x2="${356 + i * 3}" y2="${y - 4}"/>`);
        }
    }

    if (g.subframe) parts.push(`<polyline class="d-line" points="${g.subframe}"/>`);
    if (g.tail) parts.push(`<polygon class="d-paper" points="${g.tail}"/>`);
    parts.push(`<polygon class="d-ink" points="${g.seat}"/>`);
    parts.push(g.tank.startsWith("M")
        ? `<path class="d-acc" d="${g.tank}"/>`
        : `<polygon class="d-acc" points="${g.tank}"/>`);

    g.extra.forEach(([kind, tag, data]) => parts.push(svgShape(kind, tag, data)));

    // Ölçü çizgisi
    parts.push(`<line class="d-dim" x1="${rx}" y1="${dimY}" x2="${fx}" y2="${dimY}" marker-start="url(#arrow)" marker-end="url(#arrow)"/>`);
    parts.push(`<text class="d-label" x="${(rx + fx) / 2}" y="${dimY - 6}" text-anchor="middle">AKS MESAFESİ — ŞEMATİK</text>`);

    // Açıklama okları
    const noteY = dimY + 26;
    parts.push(`<polyline class="d-leader" points="336,200 336,${noteY} 560,${noteY}"/>`);
    parts.push(`<circle class="d-callout" cx="336" cy="200" r="3"/>`);
    parts.push(`<text class="d-note" x="560" y="${noteY - 5}" text-anchor="end">① MOTOR ${cc} cc</text>`);
    parts.push(`<polyline class="d-leader" points="${rx},${ry - g.rear[2]} ${rx},40 300,40"/>`);
    parts.push(`<circle class="d-callout" cx="${rx}" cy="${ry - g.rear[2]}" r="3"/>`);
    parts.push(`<text class="d-note" x="306" y="44">② ${kmText}</text>`);

    return `<svg class="bike-svg" viewBox="40 24 580 ${dimY + 12}" role="img" aria-label="Şematik motosiklet yan görünüş çizimi">
        <defs><marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0 0 L10 5 L0 10 z" class="d-arrow"/></marker></defs>
        ${parts.join("")}
    </svg>`;
}
