/*
 * MotoLog şematik motosiklet çizimi (2. sürüm).
 * Servis el kitaplarındaki yan görünüş illüstrasyonlarından esinlenen, tamamen özgün ve parametrik bir SVG üretir.
 * Görünüm motosikletin sol tarafıdır (zincir ve dişliler bu taraftadır). Hiçbir üreticinin gerçek modelini kopyalamaz;
 * çizim yalnızca gövde tipini (spor, naked, adventure, enduro, klasik) temsil eder.
 */

/* ---------- geometri yardımcıları ---------- */
const P = (x, y) => ({ x, y });
const add = (a, b) => P(a.x + b.x, a.y + b.y);
const sub = (a, b) => P(a.x - b.x, a.y - b.y);
const mul = (a, k) => P(a.x * k, a.y * k);
const len = (a) => Math.hypot(a.x, a.y);
const unit = (a) => mul(a, 1 / len(a));
const normal = (a) => P(-a.y, a.x);
const lerp = (a, b, t) => P(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t);
const polar = (c, r, deg) => P(c.x + r * Math.cos(deg * Math.PI / 180), c.y + r * Math.sin(deg * Math.PI / 180));
const f = (n) => Math.round(n * 10) / 10;
const pts = (list) => list.map((p) => `${f(p.x)},${f(p.y)}`).join(" ");

/** p1-p2 doğrultusunda w genişliğinde dikdörtgen (boru, çatal, silindir). */
function band(p1, p2, w1, w2 = w1) {
    const n = unit(normal(sub(p2, p1)));
    return [add(p1, mul(n, w1 / 2)), add(p2, mul(n, w2 / 2)), sub(p2, mul(n, w2 / 2)), sub(p1, mul(n, w1 / 2))];
}

function el(tag, cls, attrs) {
    const a = Object.entries(attrs).map(([k, v]) => `${k}="${typeof v === "number" ? f(v) : v}"`).join(" ");
    return `<${tag} class="${cls}" ${a}/>`;
}
const poly = (cls, list) => el("polygon", cls, { points: pts(list) });
const line = (cls, a, b) => el("line", cls, { x1: a.x, y1: a.y, x2: b.x, y2: b.y });
const circle = (cls, c, r) => el("circle", cls, { cx: c.x, cy: c.y, r });
const path = (cls, d) => el("path", cls, { d });

/* ---------- gövde tipleri ---------- */
const BIKE_TYPES = {
    sport: {
        rear: [150, 232, 58], front: [482, 232, 58], head: [420, 120], pivot: [290, 210],
        frame: "beam", fork: "usd", wheel: "cast", disc: "drilled", engine: { kind: "inline", c: [336, 210], angle: -56 },
        shock: "mono", bars: "clip", radiator: false
    },
    naked: {
        rear: [150, 232, 58], front: [476, 232, 58], head: [410, 112], pivot: [288, 208],
        frame: "trellis", fork: "usd", wheel: "cast", disc: "drilled", engine: { kind: "twin", c: [334, 208], angle: -62 },
        shock: "mono", bars: "tall", radiator: true
    },
    adventure: {
        rear: [150, 230, 60], front: [494, 224, 66], head: [420, 100], pivot: [292, 202],
        frame: "trellis", fork: "usd", wheel: "wire", disc: "drilled", tread: "block", engine: { kind: "boxer", c: [330, 204], angle: 0 },
        shock: "mono", bars: "wide", radiator: false
    },
    enduro: {
        rear: [150, 224, 66], front: [494, 224, 66], head: [424, 94], pivot: [292, 192],
        frame: "cradle", fork: "usd", wheel: "wire", disc: "petal", tread: "knobby", engine: { kind: "single", c: [350, 192], angle: -68 },
        shock: "mono", bars: "wide", radiator: false
    },
    classic: {
        rear: [150, 230, 60], front: [478, 230, 60], head: [406, 114], pivot: [282, 206],
        frame: "cradle", fork: "conventional", wheel: "wire", disc: "plain", engine: { kind: "vtwin-classic", c: [326, 208], angle: -82 },
        shock: "twin", bars: "flat", radiator: false
    }
};

/* ---------- parçalar ---------- */

function wheel(c, R, style, isFront, discStyle, tread) {
    const s = [];
    s.push(circle("d-tire", c, R));
    if (tread) {
        // arazi lastiği diş izleri (enduro: iri, adventure: ince)
        const n = tread === "knobby" ? 28 : 40, h = tread === "knobby" ? 2.8 : 1.6, w = tread === "knobby" ? 4.4 : 3;
        for (let i = 0; i < n; i++) {
            const a = i * (360 / n) + (isFront ? 4 : 0);
            s.push(poly("d-ink", band(polar(c, R - 1, a), polar(c, R + h, a), w, w * 0.75)));
        }
    }
    const rimOuter = R * 0.86, rimInner = R * 0.8;
    s.push(circle("d-rim-face", c, rimOuter));
    s.push(circle("d-rim", c, rimOuter));
    s.push(circle("d-rim-lip", c, rimInner));

    if (style === "cast") {
        // beş adet Y kollu döküm jant
        for (let i = 0; i < 5; i++) {
            const a = i * 72 - 90;
            const root = polar(c, R * 0.17, a);
            const fork = polar(c, R * 0.5, a);
            s.push(path("d-spoke-cast", `M${f(root.x)} ${f(root.y)} L${f(fork.x)} ${f(fork.y)} L${f(polar(c, rimInner, a - 12).x)} ${f(polar(c, rimInner, a - 12).y)} M${f(fork.x)} ${f(fork.y)} L${f(polar(c, rimInner, a + 12).x)} ${f(polar(c, rimInner, a + 12).y)}`));
        }
    } else {
        // tel jant: teğet örgü
        for (let i = 0; i < 36; i++) {
            const a = i * 10;
            const dir = i % 2 === 0 ? 1 : -1;
            s.push(line("d-spoke", polar(c, R * 0.13, a), polar(c, rimInner, a + dir * 24)));
        }
    }

    if (isFront) {
        // fren diski
        const dr = R * 0.52;
        if (discStyle === "petal") {
            const lobes = [];
            for (let i = 0; i < 48; i++) lobes.push(polar(c, i % 2 === 0 ? dr : dr - 3.4, i * 7.5));
            s.push(poly("d-disc", lobes));
        } else {
            s.push(circle("d-disc", c, dr));
        }
        s.push(circle("d-disc-track", c, dr - 6));
        if (discStyle === "drilled") {
            for (let i = 0; i < 18; i++) s.push(circle("d-disc-hole", polar(c, dr - 3.2, i * 20), 1.15));
        }
        s.push(circle("d-carrier", c, R * 0.32));
        for (let i = 0; i < 6; i++) s.push(circle("d-bolt", polar(c, R * 0.32, i * 60 + 30), 1.6));
        // kaliper: çatal bacağının arkasında, diskin üst-arka kenarında
        const cp = polar(c, dr - 3, 205);
        s.push(poly("d-caliper", band(polar(c, dr - 3, 186), polar(c, dr - 3, 226), 13, 11)));
        s.push(circle("d-bolt", cp, 1.8));
    } else {
        // arka dişli (zincir tarafı)
        const sr = R * 0.34, teeth = [];
        for (let i = 0; i < 84; i++) teeth.push(polar(c, i % 2 === 0 ? sr : sr + 2.6, i * (360 / 84)));
        s.push(poly("d-sprocket", teeth));
        s.push(circle("d-carrier", c, sr * 0.62));
        for (let i = 0; i < 5; i++) s.push(circle("d-hole", polar(c, sr * 0.78, i * 72), 2.4));
    }
    s.push(circle("d-hub", c, R * 0.12));
    s.push(circle("d-axle", c, 3.2));
    return s.join("");
}

function frontEnd(g, H, F, R) {
    const s = [];
    const axis = unit(sub(F, H));
    const n = unit(normal(axis));
    const headBottom = add(H, mul(axis, 30));
    // gidon borusu ve maşalar
    s.push(poly("d-head", band(sub(H, mul(axis, 4)), headBottom, 14)));
    const top = sub(H, mul(axis, 2)), low = add(H, mul(axis, 30));
    s.push(poly("d-clamp", band(sub(top, mul(n, 4)), add(top, mul(n, 22)), 7)));
    s.push(poly("d-clamp", band(sub(low, mul(n, 4)), add(low, mul(n, 24)), 9)));
    // çatal: maşaların önünde, eksene paralel
    const off = mul(n, 13);
    const fTop = add(sub(H, mul(axis, 8)), off);
    const fEnd = add(F, mul(n, 0));
    const split = lerp(fTop, fEnd, g.fork === "usd" ? 0.56 : 0.42);
    if (g.fork === "usd") {
        s.push(poly("d-fork-outer", band(fTop, split, 13)));
        s.push(poly("d-fork-inner", band(split, fEnd, 9)));
        s.push(line("d-hair", add(split, mul(axis, 3)), add(fEnd, mul(axis, -14))));
    } else {
        s.push(poly("d-fork-inner", band(fTop, split, 8)));
        s.push(poly("d-fork-slider", band(split, fEnd, 12.5)));
        for (let i = 1; i < 4; i++) s.push(line("d-hair", lerp(split, fEnd, i * 0.08), add(lerp(split, fEnd, i * 0.08), mul(n, 6))));
    }
    s.push(poly("d-axle-lug", band(sub(fEnd, mul(axis, 12)), add(fEnd, mul(axis, 6)), 16)));
    return { svg: s.join(""), headBottom, n, axis };
}

function swingarm(g, piv, rear) {
    const s = [];
    const pts4 = band(piv, rear, 20, 12);
    s.push(poly("d-swingarm", pts4));
    s.push(line("d-hair", lerp(pts4[0], pts4[1], 0.08), lerp(pts4[0], pts4[1], 0.86)));
    s.push(poly("d-adjuster", band(sub(rear, mul(unit(sub(rear, piv)), 18)), sub(rear, mul(unit(sub(rear, piv)), 6)), 9)));
    s.push(circle("d-cover", piv, 7));
    s.push(circle("d-bolt", piv, 2.4));
    return s.join("");
}

function chain(rear, Rr, piv) {
    const front = P(piv.x + 14, piv.y + 4), fr = 8;
    const sr = Rr * 0.34 + 1.3;
    const s = [];
    s.push(path("d-chain", `M${f(rear.x)} ${f(rear.y - sr)} L${f(front.x)} ${f(front.y - fr)}`));
    s.push(path("d-chain", `M${f(rear.x)} ${f(rear.y + sr)} L${f(front.x)} ${f(front.y + fr)}`));
    s.push(circle("d-sprocket", front, fr));
    return s.join("");
}

function spring(a, b, coils, width) {
    const d = sub(b, a), n = unit(normal(d));
    let dpath = `M${f(a.x)} ${f(a.y)}`;
    for (let i = 1; i <= coils * 2; i++) {
        const p = add(lerp(a, b, i / (coils * 2 + 1)), mul(n, (i % 2 ? 1 : -1) * width / 2));
        dpath += ` L${f(p.x)} ${f(p.y)}`;
    }
    dpath += ` L${f(b.x)} ${f(b.y)}`;
    return path("d-spring", dpath);
}

function shock(g, piv, rear) {
    const s = [];
    if (g.shock === "twin") {
        const lo = add(rear, P(22, -10)), hi = add(rear, P(44, -76));
        s.push(poly("d-shock-body", band(lo, lerp(lo, hi, 0.35), 8)));
        s.push(spring(lerp(lo, hi, 0.3), lerp(lo, hi, 0.92), 7, 12));
        s.push(circle("d-bolt", lo, 2.4), circle("d-bolt", hi, 2.4));
    } else {
        const lo = add(piv, P(-22, 2)), hi = add(piv, P(-6, -52));
        s.push(poly("d-shock-body", band(lo, hi, 7)));
        s.push(spring(lerp(lo, hi, 0.25), lerp(lo, hi, 0.85), 6, 15));
        s.push(circle("d-bolt", hi, 2.2));
    }
    return s.join("");
}

function engine(e) {
    const c = P(e.c[0], e.c[1]);
    const s = [];
    const k = e.kind === "single" ? 0.82 : 1;
    const rel = (x, y) => P(c.x + x * k, c.y + y * k);
    // karter
    s.push(poly("d-engine", [rel(-50, -12), rel(-12, -24), rel(42, -22), rel(56, 2), rel(46, 28), rel(-28, 34), rel(-52, 14)]));
    s.push(poly("d-engine-dark", [rel(-24, 32), rel(34, 28), rel(28, 40), rel(-18, 42)]));
    // silindir ve kapak
    if (e.kind === "boxer") {
        const base = rel(40, 6), tip = rel(86, 12);
        s.push(poly("d-cylinder", band(base, tip, 30, 28)));
        for (let i = 1; i < 8; i++) s.push(line("d-fin", lerp(add(base, P(0, -15)), add(tip, P(0, -14)), i / 8), lerp(add(base, P(0, 15)), add(tip, P(0, 14)), i / 8)));
        s.push(poly("d-cam", band(tip, add(tip, P(14, 1)), 30)));
        s.push(circle("d-bolt", add(tip, P(7, -8)), 1.6), circle("d-bolt", add(tip, P(7, 8)), 1.6));
        e.port = add(tip, P(2, 14));
    } else {
        const a = e.angle;
        const base = rel(14, -18);
        const L = e.kind === "single" ? 44 : 50;
        const W = e.kind === "single" ? 30 : (e.kind === "inline" ? 46 : 40);
        const tip = polar(base, L * k, a);
        s.push(poly("d-cylinder", band(base, tip, W * k, (W - 4) * k)));
        const airCooled = e.kind === "vtwin-classic";
        const fins = airCooled ? 9 : 3;
        const nrm = unit(normal(sub(tip, base)));
        for (let i = 1; i <= fins; i++) {
            const m = lerp(base, tip, i / (fins + 1));
            const half = (airCooled ? W / 2 + 4 : W / 2 - 2) * k;
            s.push(line("d-fin", add(m, mul(nrm, half)), sub(m, mul(nrm, half))));
        }
        const head2 = polar(tip, 14 * k, a);
        s.push(poly("d-head-cover", band(tip, head2, (W + 4) * k)));
        const cam = polar(head2, 9 * k, a);
        s.push(poly("d-cam", band(head2, cam, (W - 2) * k)));
        s.push(circle("d-bolt", add(lerp(head2, cam, 0.5), mul(nrm, (W / 2 - 6) * k)), 1.5));
        s.push(circle("d-bolt", sub(lerp(head2, cam, 0.5), mul(nrm, (W / 2 - 6) * k)), 1.5));
        // egzoz çıkışı: kapağın ön-alt köşesi
        e.port = sub(lerp(tip, head2, 0.5), mul(nrm, (W / 2 + 1) * k));
    }
    // sol yan kapaklar: jeneratör kapağı (oval), ön dişli kapağı; debriyaj kapağı sağ taraftadır, çizilmez
    const stator = rel(-6, 8);
    s.push(el("ellipse", "d-cover", { cx: stator.x, cy: stator.y, rx: 21 * k, ry: 15 * k }));
    s.push(el("ellipse", "d-cover-inner", { cx: stator.x + 2, cy: stator.y, rx: 15 * k, ry: 10 * k }));
    for (let i = 0; i < 8; i++) {
        const a = i * 45 + 20;
        s.push(circle("d-bolt", P(stator.x + Math.cos(a * Math.PI / 180) * 18.5 * k, stator.y + Math.sin(a * Math.PI / 180) * 12.8 * k), 1.1));
    }
    s.push(poly("d-cover", [rel(-50, -6), rel(-32, -12), rel(-28, 10), rel(-46, 14)]));
    s.push(circle("d-bolt", rel(-40, 0), 1.2), circle("d-bolt", rel(-36, 8), 1.2));
    s.push(path("d-hair", `M${f(rel(30, -6).x)} ${f(rel(30, -6).y)} L${f(rel(44, -4).x)} ${f(rel(44, -4).y)} L${f(rel(48, 18).x)} ${f(rel(48, 18).y)}`));
    return s.join("");
}

function exhaust(type, e, piv) {
    const c = P(e.c[0], e.c[1]);
    const port = e.port;
    const s = [];
    const pipe = (d) => path("d-pipe-outer", d) + path("d-pipe-inner", d);
    if (type === "classic") {
        s.push(pipe(`M${f(port.x)} ${f(port.y)} C${f(port.x + 24)} ${f(port.y + 10)} ${f(c.x + 46)} ${f(c.y + 40)} ${f(c.x + 10)} ${f(c.y + 44)} L${f(c.x - 14)} ${f(c.y + 46)}`));
        s.push(poly("d-muffler", band(P(c.x - 14, c.y + 46), P(186, c.y + 40), 8, 13)));
        s.push(poly("d-endcap", band(P(190, c.y + 40.2), P(182, c.y + 39.8), 13)));
        return s.join("");
    }
    if (type === "boxer" || type === "adventure") {
        s.push(pipe(`M${f(port.x)} ${f(port.y)} C${f(port.x + 6)} ${f(port.y + 22)} ${f(c.x + 20)} ${f(c.y + 46)} ${f(c.x - 20)} ${f(c.y + 44)} L${f(piv.x - 40)} ${f(piv.y + 14)} L232 186`));
        s.push(poly("d-muffler", band(P(250, 182), P(188, 166), 20, 24)));
        s.push(poly("d-endcap", band(P(192, 167), P(184, 165), 22)));
        return s.join("");
    }
    if (type === "enduro") {
        s.push(pipe(`M${f(port.x)} ${f(port.y)} C${f(port.x + 30)} ${f(port.y + 10)} ${f(port.x + 16)} ${f(port.y + 46)} ${f(c.x)} ${f(c.y + 30)} C${f(piv.x)} ${f(piv.y + 4)} ${f(piv.x - 10)} ${f(piv.y - 40)} 262 136`));
        s.push(poly("d-muffler", band(P(268, 132), P(190, 120), 16, 18)));
        s.push(poly("d-endcap", band(P(194, 121), P(186, 120), 16)));
        return s.join("");
    }
    if (type === "naked") {
        s.push(pipe(`M${f(port.x)} ${f(port.y)} C${f(port.x + 26)} ${f(port.y + 16)} ${f(c.x + 54)} ${f(c.y + 44)} ${f(c.x + 20)} ${f(c.y + 46)}`));
        s.push(poly("d-muffler", [P(c.x + 22, c.y + 40), P(c.x - 34, c.y + 44), P(c.x - 38, c.y + 56), P(c.x + 18, c.y + 54)]));
        s.push(poly("d-endcap", [P(c.x - 34, c.y + 44), P(c.x - 42, c.y + 46), P(c.x - 44, c.y + 54), P(c.x - 38, c.y + 56)]));
        return s.join("");
    }
    // spor: kısa yan susturucu
    s.push(pipe(`M${f(port.x)} ${f(port.y)} C${f(port.x + 22)} ${f(port.y + 18)} ${f(c.x + 50)} ${f(c.y + 46)} ${f(c.x + 10)} ${f(c.y + 46)} L${f(piv.x - 2)} ${f(piv.y + 36)}`));
    s.push(poly("d-muffler", band(P(piv.x + 2, piv.y + 37), P(piv.x - 58, piv.y + 30), 15, 19)));
    s.push(poly("d-endcap", band(P(piv.x - 55, piv.y + 30.4), P(piv.x - 63, piv.y + 29.4), 18)));
    return s.join("");
}

function frame(g, H, headBottom, piv, e) {
    const c = P(e.c[0], e.c[1]);
    const s = [];
    const tube = (a, b) => line("d-tube", a, b);
    if (g.frame === "beam") {
        s.push(poly("d-beam", [P(H.x - 2, H.y + 2), P(headBottom.x + 6, headBottom.y + 2), P(piv.x + 26, piv.y - 2), P(piv.x + 8, piv.y + 14), P(piv.x - 12, piv.y - 2), P(piv.x - 4, piv.y - 30), P(H.x - 22, H.y + 18)]));
        s.push(path("d-hair", `M${f(H.x - 8)} ${f(H.y + 12)} L${f(piv.x + 2)} ${f(piv.y - 20)}`));
        s.push(path("d-hair", `M${f(headBottom.x - 2)} ${f(headBottom.y)} L${f(piv.x + 14)} ${f(piv.y - 4)}`));
    } else if (g.frame === "trellis") {
        const A = P(H.x - 4, H.y + 2), B = P(headBottom.x - 2, headBottom.y + 2);
        const P1 = P(piv.x + 6, piv.y - 34), P2 = P(piv.x + 8, piv.y + 6);
        const M1 = lerp(A, P1, 0.5), M2 = lerp(B, P2, 0.48);
        [[A, M1], [M1, P1], [B, M2], [M2, P2], [B, M1], [M1, M2], [M2, P1], [A, B]].forEach(([a, b]) => s.push(tube(a, b)));
        [A, B, M1, M2, P1, P2].forEach((p) => s.push(circle("d-node", p, 2.4)));
        s.push(poly("d-plate", [P(piv.x - 12, piv.y - 38), P(piv.x + 16, piv.y - 40), P(piv.x + 18, piv.y + 12), P(piv.x - 10, piv.y + 16)]));
    } else {
        // çift beşik şasi: üst boru, motorun önünden ve altından dolanan alt boru
        const A = P(H.x - 4, H.y + 2), B = P(headBottom.x - 2, headBottom.y + 2);
        const T = P(piv.x + 6, piv.y - 36);
        const D1 = P(c.x + 62, c.y + 18), D2 = P(c.x + 34, c.y + 46), D3 = P(c.x - 30, c.y + 48);
        s.push(tube(A, T));
        s.push(path("d-tube-path", `M${f(B.x)} ${f(B.y)} L${f(D1.x)} ${f(D1.y)} Q${f(D2.x + 20)} ${f(D2.y)} ${f(D2.x)} ${f(D2.y)} L${f(D3.x)} ${f(D3.y)} Q${f(piv.x)} ${f(piv.y + 30)} ${f(piv.x + 4)} ${f(piv.y + 8)}`));
        s.push(tube(T, P(piv.x + 4, piv.y + 8)));
        s.push(poly("d-plate", [P(piv.x - 10, piv.y - 40), P(piv.x + 14, piv.y - 42), P(piv.x + 16, piv.y + 12), P(piv.x - 8, piv.y + 14)]));
    }
    return s.join("");
}

/** Arka alt şasi: koltuk ve kuyruğu şasiye bağlayan borular. */
const SUBFRAME = {
    sport: [[0, -28, 200, 112], [-8, -6, 212, 122]],
    naked: [[6, -34, 192, 112], [-6, -6, 204, 124]],
    adventure: [[4, -32, 176, 108], [-8, -4, 190, 118]],
    enduro: [[4, -34, 150, 94], [-8, -8, 176, 104]],
    classic: [[6, -34, 186, 136], [-6, -4, 190, 140]]
};

function subframe(type, piv) {
    return (SUBFRAME[type] || SUBFRAME.naked)
        .map(([dx, dy, x, y]) => line("d-tube-thin", P(piv.x + dx, piv.y + dy), P(x, y))).join("");
}

/* ---------- gövde tipine özel kaporta ---------- */
const BODY = {
    sport(piv) {
        return [
            path("d-paper", "M316 126 L214 106 L184 108 L192 121 L250 148 Z"),
            path("d-acc-stripe", "M300 124 L222 110 L218 116 L296 132 Z"),
            path("d-tail-light", "M184 108 L192 121 L186 122 L178 111 Z"),
            path("d-seat", "M252 134 L316 130 L320 142 L250 148 Z"),
            path("d-stitch", "M258 139 L314 135"),
            path("d-acc", "M312 120 C340 104, 392 102, 414 118 L416 148 C382 154, 340 156, 318 152 Z"),
            el("ellipse", "d-cap", { cx: 362, cy: 108, rx: 9, ry: 2.6 }),
            path("d-hair-light", "M330 148 Q346 128 376 134"),
            path("d-fairing", "M420 114 C452 114, 488 130, 504 152 L496 162 C472 164, 454 178, 446 206 L402 238 L340 240 L352 198 L404 152 Z"),
            path("d-acc", "M352 222 L446 200 L450 208 L358 232 Z"),
            path("d-hair", "M372 196 L398 186 M378 204 L404 194 M384 212 L410 202"),
            path("d-light", "M478 130 L502 150 L494 154 L472 136 Z"),
            path("d-glass", "M422 114 C436 98, 452 94, 472 106 L478 126 C462 118, 442 114, 422 114 Z"),
            path("d-bar", "M418 126 L396 122"), path("d-grip", "M404 124 L392 122"),
            path("d-line-thin", "M458 116 L462 104"), el("ellipse", "d-mirror", { cx: 464, cy: 101, rx: 9, ry: 4 }),
            path("d-fender", "M436 196 C450 176, 488 168, 516 186"),
            poly("d-peg", band(P(268, 218), P(256, 222), 5)), path("d-line-thin", "M262 220 L248 210")
        ].join("");
    },
    naked() {
        return [
            path("d-paper", "M236 122 L186 106 L180 112 L206 130 Z"),
            path("d-tail-light", "M186 106 L180 112 L176 110 L182 104 Z"),
            path("d-seat", "M238 128 L306 124 L310 136 L236 142 Z"),
            path("d-seat", "M210 118 L240 126 L236 138 L206 128 Z"),
            path("d-stitch", "M244 133 L304 129"),
            path("d-acc", "M300 118 C330 98, 388 94, 404 112 L408 142 C372 152, 330 154, 308 150 Z"),
            el("ellipse", "d-cap", { cx: 352, cy: 102, rx: 9, ry: 2.6 }),
            path("d-hair-light", "M318 146 Q332 128 362 132"),
            path("d-radiator", "M386 148 L402 146 L404 204 L388 206 Z"),
            path("d-hair", "M388 156 L403 154 M388 164 L403 162 M388 172 L403 170 M388 180 L404 178 M388 188 L404 186 M389 196 L404 194"),
            path("d-acc", "M398 132 L424 150 L410 188 L392 160 Z"),
            path("d-glass", "M420 118 L442 110 L446 122 L426 128 Z"),
            circle("d-light", P(432, 136), 12), circle("d-light-ring", P(432, 136), 8),
            path("d-bar", "M404 110 L400 94 M384 92 L420 88"), path("d-grip", "M384 92 L394 91"),
            path("d-line-thin", "M412 90 L408 76"), el("ellipse", "d-mirror", { cx: 407, cy: 73, rx: 9, ry: 4 }),
            path("d-fender", "M430 196 C444 180, 480 172, 506 186"),
            poly("d-peg", band(P(276, 222), P(262, 224), 5)), path("d-line-thin", "M268 223 L254 212")
        ].join("");
    },
    adventure() {
        return [
            path("d-line-heavy", "M168 104 L232 112 M176 105 L178 122"),
            path("d-paper", "M232 118 L184 106 L178 114 L210 132 Z"),
            path("d-tail-light", "M184 106 L178 114 L174 112 L180 104 Z"),
            path("d-seat", "M232 124 L302 118 L306 132 L232 138 Z"),
            path("d-seat", "M190 112 L234 120 L232 134 L186 124 Z"),
            path("d-stitch", "M238 129 L300 124"),
            path("d-acc", "M296 108 C330 86, 398 82, 416 102 L422 148 C392 158, 336 160, 304 154 Z"),
            path("d-paper", "M318 128 L404 120 L406 146 L320 152 Z"),
            el("ellipse", "d-cap", { cx: 356, cy: 92, rx: 10, ry: 2.8 }),
            path("d-acc", "M434 142 L488 150 L492 162 L442 162 Z"),
            path("d-glass", "M420 100 L432 54 L458 58 L446 106 Z"),
            path("d-paper", "M430 104 L456 110 L452 140 L428 134 Z"),
            path("d-light", "M434 112 L452 116 L450 126 L432 122 Z"),
            path("d-light", "M432 126 L450 130 L449 136 L431 132 Z"),
            path("d-bar", "M404 100 L400 80 M380 80 L424 76"), path("d-guard", "M424 76 C436 74, 440 84, 432 90"),
            path("d-crashbar", "M392 168 Q426 196 410 236"),
            poly("d-peg", band(P(278, 220), P(262, 222), 6)), path("d-line-thin", "M270 221 L256 210")
        ].join("");
    },
    enduro() {
        return [
            path("d-paper", "M180 98 L110 84 L106 92 L180 110 Z"),
            path("d-paper", "M204 110 L262 106 L270 142 L214 148 Z"),
            path("d-acc-line", "M210 116 L262 112"),
            path("d-seat", "M178 98 L372 92 L376 104 L184 110 Z"),
            path("d-stitch", "M190 102 L368 97"),
            path("d-acc", "M304 110 L384 98 L414 120 L394 172 L362 152 L314 138 Z"),
            path("d-hair-light", "M360 106 L386 152"),
            el("ellipse", "d-cap", { cx: 346, cy: 101, rx: 7, ry: 2.2 }),
            path("d-paper", "M446 138 L528 128 L534 138 L452 152 Z"),
            path("d-paper", "M430 86 L460 92 L454 140 L426 134 Z"),
            circle("d-light", P(444, 112), 8),
            path("d-ink-fill", "M300 244 L362 240 L374 224 L296 228 Z"),
            path("d-bar", "M408 92 L404 72 M386 72 L430 68"), path("d-guard", "M430 68 C442 66, 446 76, 438 82"),
            poly("d-peg", band(P(284, 214), P(268, 216), 6)), path("d-line-thin", "M276 215 L262 204")
        ].join("");
    },
    classic() {
        return [
            path("d-fender-band", "M108 214 A70 70 0 0 1 214 172"),
            path("d-seat", "M182 128 L302 128 L302 142 L180 142 Z"),
            path("d-stitch", "M186 135 L298 135"),
            path("d-tail-light", "M176 150 L188 150 L188 158 L176 158 Z"),
            path("d-acc", "M296 126 C320 100, 384 96, 400 114 L404 140 C370 152, 330 154, 302 150 Z"),
            path("d-acc-line", "M308 124 C330 108, 378 104, 394 116"),
            el("rect", "d-ink-fill", { x: 330, y: 130, width: 30, height: 11, rx: 3 }),
            circle("d-badge", P(372, 120), 5),
            el("ellipse", "d-cap", { cx: 350, cy: 104, rx: 8, ry: 2.4 }),
            path("d-fender-band", "M432 200 A62 62 0 0 1 520 210"),
            circle("d-light-ring", P(426, 132), 19), circle("d-light", P(426, 132), 15),
            path("d-bar", "M400 112 L396 94 M380 94 L418 92"), path("d-grip", "M380 94 L390 94"),
            poly("d-peg", band(P(270, 224), P(256, 226), 5)), path("d-line-thin", "M262 225 L248 214")
        ].join("");
    }
};

/**
 * Çizim tipine göre SVG üretir. cc ve km değerleri teknik çizim açıklamalarına yazılır.
 */
function renderBikeDrawing(type, cc, kmText) {
    const g = BIKE_TYPES[type] || BIKE_TYPES.naked;
    const rear = P(g.rear[0], g.rear[1]), Rr = g.rear[2];
    const front = P(g.front[0], g.front[1]), Rf = g.front[2];
    const H = P(g.head[0], g.head[1]);
    const piv = P(g.pivot[0], g.pivot[1]);
    const e = { ...g.engine };
    const ground = Math.max(rear.y + Rr, front.y + Rf);
    const dimY = ground + 20;

    const parts = [];
    parts.push(line("d-axis", P(rear.x - 78, rear.y), P(front.x + 78, front.y)));
    parts.push(line("d-axis", P(rear.x, rear.y - 84), P(rear.x, dimY + 6)));
    parts.push(line("d-axis", P(front.x, front.y - 84), P(front.x, dimY + 6)));
    parts.push(line("d-ground", P(44, ground), P(604, ground)));

    const fe = frontEnd(g, H, front, Rf);
    // arkadan öne katman sırası
    parts.push(wheel(rear, Rr, g.wheel, false, g.disc, g.tread));
    parts.push(chain(rear, Rr, piv));
    parts.push(swingarm(g, piv, rear));
    parts.push(shock(g, piv, rear));
    parts.push(subframe(type, piv));
    parts.push(frame(g, H, fe.headBottom, piv, e));
    parts.push(engine(e));
    parts.push(exhaust(type === "adventure" ? "adventure" : type, e, piv));
    parts.push((BODY[type] || BODY.naked)(piv));
    parts.push(wheel(front, Rf, g.wheel, true, g.disc, g.tread));
    parts.push(fe.svg);

    // ölçü çizgisi ve açıklamalar
    parts.push(`<line class="d-dim" x1="${rear.x}" y1="${dimY}" x2="${front.x}" y2="${dimY}" marker-start="url(#arrow)" marker-end="url(#arrow)"/>`);
    parts.push(`<text class="d-label" x="${(rear.x + front.x) / 2}" y="${dimY - 6}" text-anchor="middle">AKS MESAFESİ — ŞEMATİK</text>`);
    const ec = P(e.c[0] - 20, e.c[1] + 8);
    const noteY = dimY + 24;
    parts.push(`<polyline class="d-leader" points="${f(ec.x)},${f(ec.y)} ${f(ec.x)},${noteY} 566,${noteY}"/>`);
    parts.push(circle("d-callout", ec, 3));
    parts.push(`<text class="d-note" x="566" y="${noteY - 5}" text-anchor="end">① MOTOR ${cc} cc</text>`);
    const kmP = P(rear.x, rear.y - Rr);
    parts.push(`<polyline class="d-leader" points="${kmP.x},${kmP.y} ${kmP.x},40 300,40"/>`);
    parts.push(circle("d-callout", kmP, 3));
    parts.push(`<text class="d-note" x="306" y="44">② ${kmText}</text>`);

    return `<svg class="bike-svg" viewBox="44 26 566 ${noteY - 14}" role="img" aria-label="Şematik motosiklet yan görünüş çizimi">
        <defs><marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0 0 L10 5 L0 10 z" class="d-arrow"/></marker></defs>
        ${parts.join("")}
    </svg>`;
}
