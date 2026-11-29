/*
 * MotoLog arayüz mantığı (Vanilla JavaScript).
 * Arayüz, REST API ile aynı veri kaynağını kullanır: tüm işlemler /api/... uç noktalarına gider.
 */
const API = "/api";
const STORAGE_KEY = "motolog.activeMotorcycleId";

const fmtNumber = new Intl.NumberFormat("tr-TR");
const fmtMoney = new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY" });
const fmtDate = new Intl.DateTimeFormat("tr-TR", { day: "2-digit", month: "long", year: "numeric" });

const state = {
    motorcycles: [],
    activeId: null,
    records: [],
    editingRecordId: null,
    categories: []
};

const $ = (id) => document.getElementById(id);

/* ---------- Yardımcılar ---------- */

async function request(path, options = {}) {
    const response = await fetch(API + path, {
        headers: { "Content-Type": "application/json" },
        ...options
    });
    if (response.status === 204) return null;
    const data = await response.json().catch(() => null);
    if (!response.ok) {
        const error = new Error((data && data.message) || "Sunucuya ulaşılamadı.");
        error.fieldErrors = (data && data.fieldErrors) || {};
        throw error;
    }
    return data;
}

function readStoredId() {
    try {
        const value = localStorage.getItem(STORAGE_KEY);
        return value ? Number(value) : null;
    } catch (e) {
        return null;
    }
}

function storeId(id) {
    try {
        if (id == null) localStorage.removeItem(STORAGE_KEY);
        else localStorage.setItem(STORAGE_KEY, String(id));
    } catch (e) {
        /* tarayıcı depolaması kapalıysa seçim yalnızca bu oturumda kalır */
    }
}

function formatDate(iso) {
    if (!iso) return "—";
    const [y, m, d] = iso.split("-").map(Number);
    return fmtDate.format(new Date(y, m - 1, d));
}

function todayIso() {
    const now = new Date();
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 10);
}

function escapeHtml(text) {
    return String(text ?? "").replace(/[&<>"']/g, (c) => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
}

function clearErrors(form) {
    form.querySelectorAll(".field-error").forEach((el) => (el.textContent = ""));
    form.querySelectorAll(".is-invalid").forEach((el) => el.classList.remove("is-invalid"));
}

function showErrors(form, messageEl, error) {
    clearErrors(form);
    Object.entries(error.fieldErrors || {}).forEach(([field, message]) => {
        const slot = form.querySelector(`.field-error[data-field="${field}"]`);
        if (slot) slot.textContent = message;
        const input = form.querySelector(`[name="${field}"]`);
        if (input) input.classList.add("is-invalid");
    });
    setMessage(messageEl, error.message, true);
}

function setMessage(el, text, isError = false) {
    el.textContent = text || "";
    el.classList.toggle("is-error", Boolean(isError));
}

function formToObject(form) {
    const data = {};
    new FormData(form).forEach((value, key) => {
        data[key] = typeof value === "string" ? value.trim() : value;
    });
    return data;
}

/* ---------- Seçenekler ---------- */

async function loadOptions() {
    const [brands, categories] = await Promise.all([request("/meta/brands"), request("/meta/categories")]);
    $("m-brand").innerHTML = `<option value="">Marka seçin</option>` +
        brands.map((b) => `<option value="${b.value}">${escapeHtml(b.label)}</option>`).join("");
    state.categories = categories;
    $("r-category").innerHTML = `<option value="">Kategori seçin</option>` +
        categories.map((c) => `<option value="${c.value}">${escapeHtml(c.label)}</option>`).join("");
}

/* ---------- Garaj ---------- */

async function loadMotorcycles() {
    state.motorcycles = await request("/motorcycles");
    $("garage-count").textContent = state.motorcycles.length;
    // Adres çubuğundan doğrudan seçim: /?motosiklet=3
    const linked = Number(new URLSearchParams(location.search).get("motosiklet"));
    const stored = linked || readStoredId();
    const exists = (id) => state.motorcycles.some((m) => m.id === id);
    if (linked && exists(linked)) {
        state.activeId = linked;
    } else if (!exists(state.activeId)) {
        state.activeId = exists(stored) ? stored : (state.motorcycles[0] ? state.motorcycles[0].id : null);
    }
    renderGarage();
    await selectMotorcycle(state.activeId);
}

function renderGarage() {
    const list = $("garage-list");
    $("garage-empty").hidden = state.motorcycles.length > 0;
    list.innerHTML = state.motorcycles.map((m) => {
        const theme = MOTOLOG_THEMES[m.brand] || MOTOLOG_THEMES.OTHER;
        const active = m.id === state.activeId;
        return `<tr class="${active ? "is-active" : ""}" data-id="${m.id}" tabindex="0" aria-selected="${active}">
            <td class="nowrap"><span class="swatch" style="background:${theme.accent}"></span>${escapeHtml(m.brandLabel)}</td>
            <td>${escapeHtml(m.model)}<span class="muted year">${m.modelYear}</span></td>
            <td class="num">${fmtNumber.format(m.currentKm)}</td>
        </tr>`;
    }).join("");
}

async function selectMotorcycle(id) {
    state.activeId = id;
    storeId(id);
    resetRecordForm();
    const bike = state.motorcycles.find((m) => m.id === id);
    $("no-bike").hidden = Boolean(bike);
    $("bike-area").hidden = !bike;
    if (!bike) {
        applyTheme("OTHER");
        return;
    }
    renderGarage();
    const theme = applyTheme(bike.brand);
    $("bike-brand").textContent = bike.brandLabel;
    // Marka adları özgün yazımıyla büyütülür (Türkçe kural "Triumph"ı "TRİUMPH" yapardı); "Diğer" Türkçe kalır.
    $("bike-brand").lang = bike.brand === "OTHER" ? "tr" : "en";
    $("bike-model").textContent = `${bike.model} · ${bike.modelYear}`;
    $("spec-year").textContent = bike.modelYear;
    $("spec-cc").textContent = `${fmtNumber.format(bike.engineCc)} cc`;
    $("spec-km").textContent = `${fmtNumber.format(bike.currentKm)} km`;
    $("drawing-type").textContent = DRAWING_NAMES[theme.drawing];
    $("bike-drawing").innerHTML = renderBikeDrawing(theme.drawing, fmtNumber.format(bike.engineCc),
        `${fmtNumber.format(bike.currentKm)} KM`);
    await Promise.all([loadRecords(), loadSummary()]);
}

async function addMotorcycle(event) {
    event.preventDefault();
    const form = event.target;
    const data = formToObject(form);
    const payload = {
        brand: data.brand || null,
        model: data.model,
        modelYear: data.modelYear === "" ? null : Number(data.modelYear),
        engineCc: data.engineCc === "" ? null : Number(data.engineCc),
        currentKm: data.currentKm === "" ? null : Number(data.currentKm)
    };
    try {
        const created = await request("/motorcycles", { method: "POST", body: JSON.stringify(payload) });
        clearErrors(form);
        form.reset();
        setMessage($("motorcycle-message"), `${created.brandLabel} ${created.model} garaja eklendi.`);
        state.activeId = created.id;
        storeId(created.id);
        await loadMotorcycles();
    } catch (error) {
        showErrors(form, $("motorcycle-message"), error);
    }
}

async function deleteMotorcycle() {
    const bike = state.motorcycles.find((m) => m.id === state.activeId);
    if (!bike) return;
    if (!confirm(`${bike.brandLabel} ${bike.model} ve tüm bakım kayıtları silinsin mi? Bu işlem geri alınamaz.`)) return;
    await request(`/motorcycles/${bike.id}`, { method: "DELETE" });
    state.activeId = null;
    storeId(null);
    await loadMotorcycles();
}

/* ---------- Bakım kayıtları ---------- */

async function loadRecords() {
    state.records = await request(`/motorcycles/${state.activeId}/maintenance`);
    renderRecords();
}

async function loadSummary() {
    const s = await request(`/motorcycles/${state.activeId}/summary`);
    $("sum-count").textContent = fmtNumber.format(s.maintenanceCount);
    $("sum-total").textContent = fmtMoney.format(Number(s.totalCost));
    $("sum-last").textContent = s.lastServiceDate
        ? `${formatDate(s.lastServiceDate)}` : "Kayıt yok";
    $("sum-last-km").textContent = s.lastServiceKm != null ? `${fmtNumber.format(s.lastServiceKm)} km` : "—";
}

function renderRecords() {
    $("record-empty").hidden = state.records.length > 0;
    $("record-list").innerHTML = state.records.map((r) => `
        <tr class="${r.id === state.editingRecordId ? "is-editing" : ""}">
            <td class="nowrap">${formatDate(r.serviceDate)}</td>
            <td class="num">${fmtNumber.format(r.km)}</td>
            <td><span class="tag">${escapeHtml(r.categoryLabel)}</span></td>
            <td class="desc">${escapeHtml(r.description || "—")}</td>
            <td class="num nowrap">${fmtMoney.format(Number(r.cost))}</td>
            <td class="actions nowrap">
                <button type="button" class="link-btn" data-edit="${r.id}">Düzenle</button>
                <button type="button" class="link-btn danger" data-delete="${r.id}">Sil</button>
            </td>
        </tr>`).join("");
}

function resetRecordForm() {
    const form = $("record-form");
    form.reset();
    clearErrors(form);
    state.editingRecordId = null;
    $("r-date").value = todayIso();
    $("r-date").max = todayIso();
    $("record-form-title").textContent = "Bakım kaydı ekle";
    $("record-submit").textContent = "Kaydı ekle";
    $("record-cancel").hidden = true;
    setMessage($("record-message"), "");
}

function startEdit(id) {
    const r = state.records.find((x) => x.id === id);
    if (!r) return;
    state.editingRecordId = id;
    $("r-date").value = r.serviceDate;
    $("r-km").value = r.km;
    $("r-category").value = r.category;
    $("r-cost").value = Number(r.cost).toFixed(2);
    $("r-desc").value = r.description || "";
    $("record-form-title").textContent = "Bakım kaydını düzenle";
    $("record-submit").textContent = "Kaydı güncelle";
    $("record-cancel").hidden = false;
    setMessage($("record-message"), "");
    renderRecords();
    $("record-form").scrollIntoView({ behavior: "smooth", block: "center" });
}

async function saveRecord(event) {
    event.preventDefault();
    const form = event.target;
    const data = formToObject(form);
    const payload = {
        serviceDate: data.serviceDate || null,
        km: data.km === "" ? null : Number(data.km),
        category: data.category || null,
        cost: data.cost === "" ? null : data.cost,
        description: data.description
    };
    const editing = state.editingRecordId;
    try {
        if (editing) {
            await request(`/maintenance/${editing}`, { method: "PUT", body: JSON.stringify(payload) });
        } else {
            await request(`/motorcycles/${state.activeId}/maintenance`, { method: "POST", body: JSON.stringify(payload) });
        }
        resetRecordForm();
        setMessage($("record-message"), editing ? "Bakım kaydı güncellendi." : "Bakım kaydı eklendi.");
        await refreshAfterRecordChange();
    } catch (error) {
        showErrors(form, $("record-message"), error);
    }
}

async function deleteRecord(id) {
    const r = state.records.find((x) => x.id === id);
    if (!r || !confirm(`${formatDate(r.serviceDate)} tarihli "${r.categoryLabel}" kaydı silinsin mi?`)) return;
    await request(`/maintenance/${id}`, { method: "DELETE" });
    if (state.editingRecordId === id) resetRecordForm();
    setMessage($("record-message"), "Bakım kaydı silindi.");
    await refreshAfterRecordChange();
}

/** Bakım kilometresi motosikletin kilometresini değiştirebildiği için garaj da yenilenir. */
async function refreshAfterRecordChange() {
    const keepMessage = $("record-message").textContent;
    state.motorcycles = await request("/motorcycles");
    renderGarage();
    const bike = state.motorcycles.find((m) => m.id === state.activeId);
    if (bike) {
        $("spec-km").textContent = `${fmtNumber.format(bike.currentKm)} km`;
        const theme = MOTOLOG_THEMES[bike.brand] || MOTOLOG_THEMES.OTHER;
        $("bike-drawing").innerHTML = renderBikeDrawing(theme.drawing, fmtNumber.format(bike.engineCc),
            `${fmtNumber.format(bike.currentKm)} KM`);
    }
    await Promise.all([loadRecords(), loadSummary()]);
    setMessage($("record-message"), keepMessage);
}

/* ---------- Olaylar ---------- */

function bindEvents() {
    $("motorcycle-form").addEventListener("submit", addMotorcycle);
    $("record-form").addEventListener("submit", saveRecord);
    $("record-cancel").addEventListener("click", resetRecordForm);
    $("delete-bike").addEventListener("click", deleteMotorcycle);

    $("garage-list").addEventListener("click", (e) => {
        const row = e.target.closest("tr[data-id]");
        if (row) selectMotorcycle(Number(row.dataset.id));
    });
    $("garage-list").addEventListener("keydown", (e) => {
        const row = e.target.closest("tr[data-id]");
        if (row && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            selectMotorcycle(Number(row.dataset.id));
        }
    });
    $("record-list").addEventListener("click", (e) => {
        const edit = e.target.closest("[data-edit]");
        const del = e.target.closest("[data-delete]");
        if (edit) startEdit(Number(edit.dataset.edit));
        if (del) deleteRecord(Number(del.dataset.delete));
    });
}

async function init() {
    bindEvents();
    applyTheme("OTHER");
    try {
        await loadOptions();
        await loadMotorcycles();
        // İçerik yüklendikten sonra adresteki bölüme (#ozet, #servis-gecmisi) kaydır
        if (location.hash.length > 1) {
            const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
            if (target) target.scrollIntoView();
        }
    } catch (error) {
        setMessage($("motorcycle-message"), "Sunucuya bağlanılamadı. Uygulamanın çalıştığından emin olun.", true);
    }
}

document.addEventListener("DOMContentLoaded", init);
