import { generateBooster, generateBoosters, simulateBoosters } from "../../scripts/booster-generator.mjs";
import { createA4CardSheetLayout } from "../../scripts/print-sheet-layout.mjs";

const $ = (id) => document.getElementById(id);
const state = { cards: null, config: null, sparkha: null, images: new Map(), sparkImage: null, backImage: null, batch: null };
const rarities = ["Comum", "Incomum", "Rara", "Épica", "Lendária"];

function setStatus(message, type = "") {
  $("status").textContent = message;
  $("status").className = "status" + (type ? " " + type : "");
}
function readJson(file) {
  return new Promise((resolve, reject) => {
    if (!file) return reject(new Error("Selecione o arquivo solicitado."));
    const reader = new FileReader();
    reader.onload = () => {
      try { resolve(JSON.parse(String(reader.result))); }
      catch { reject(new Error(`O arquivo "${file.name}" não contém JSON válido.`)); }
    };
    reader.onerror = () => reject(new Error(`Não foi possível ler "${file.name}".`));
    reader.readAsText(file);
  });
}
function keyify(value) {
  return String(value ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
}
function imageFor(card, treatment = "none") {
  const variant = card.visual_variants?.find(item => item.treatment === treatment);
  const source = variant?.image_url || variant?.asset || state.images.get(keyify(card.id)) || state.images.get(keyify(card.collector_number)) || state.images.get(keyify(card.name)) || card.image_url || card.asset || null;
  if (typeof source === "string" && source.startsWith("CARTAS/")) return new URL("../../" + source, import.meta.url).href;
  return source;
}
const GLOBAL_TREATMENTS = ["foil", "full-art", "alternate-art", "secret-art", "reverse-holo"];
function syncTreatmentControls() {
  const disabled = new Set(state.config?.disabledTreatments ?? []);
  document.querySelectorAll("[data-global-treatment]").forEach(input => { input.checked = !disabled.has(input.value); });
}
function readTreatmentControls() {
  if (!state.config) return;
  state.config.disabledTreatments = [...document.querySelectorAll("[data-global-treatment]")].filter(input => !input.checked).map(input => input.value);
}
function validateConfig(config) {
  if (!config || !Array.isArray(config.slots) || config.slots.length !== 7) {
    throw new Error("A configuração precisa conter exatamente sete slots.");
  }
  config.slots.forEach((slot, i) => {
    if (!slot.rarityWeights || !Object.values(slot.rarityWeights).some(v => Number(v) > 0)) {
      throw new Error(`Preencha os pesos de raridade do slot ${i + 1}. Nenhuma probabilidade foi presumida.`);
    }
    for (const [rarity, weight] of Object.entries(slot.rarityWeights)) {
      if (!Number.isFinite(Number(weight)) || Number(weight) < 0) throw new Error(`Peso inválido para ${rarity} no slot ${i + 1}.`);
      slot.rarityWeights[rarity] = Number(weight);
    }
    if (slot.treatmentWeights) {
      for (const [treatment, weight] of Object.entries(slot.treatmentWeights)) {
        if (!Number.isFinite(Number(weight)) || Number(weight) < 0) throw new Error(`Peso de tratamento inválido (${treatment}) no slot ${i + 1}.`);
        slot.treatmentWeights[treatment] = Number(weight);
      }
    }
  });
}
async function loadInputs() {
  try {
    const [catalog, config, sparkha] = await Promise.all([
      readJson($("catalogFile").files[0]),
      readJson($("configFile").files[0]),
      readJson($("sparkFile").files[0])
    ]);
    state.cards = Array.isArray(catalog) ? catalog : catalog.cards;
    if (!Array.isArray(state.cards)) throw new Error("O catálogo precisa ser um array ou conter a propriedade cards.");
    state.config = config;
    state.config.disabledTreatments = Array.isArray(config.disabledTreatments) ? config.disabledTreatments.filter(value => GLOBAL_TREATMENTS.includes(value)) : [];
    validateConfig(state.config);
    syncTreatmentControls();
    state.sparkha = sparkha;
    if (!sparkha || typeof sparkha.id !== "string" || typeof sparkha.name !== "string") {
      throw new Error("O registro da Fagulha precisa conter id e name.");
    }
    const files = [...$("artFiles").files];
    state.images.clear();
    for (const file of files) {
      const data = await new Promise((resolve, reject) => {
        const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = reject; reader.readAsDataURL(file);
      });
      const filename = file.name.replace(/\.[^.]+$/, "");
      state.images.set(keyify(filename), data);
    }
    state.sparkImage = await fileAsDataUrl($("sparkArt").files[0]);
    state.backImage = await fileAsDataUrl($("backArt").files[0]);
    $("generateBtn").disabled = false;
    $("simulateBtn").disabled = false;
    setStatus(`Dados carregados: ${state.cards.length} registros no catálogo, ${files.length} artes vinculadas por nome. Se houver menos de sete cartas elegíveis distintas, a geração será interrompida sem substituições silenciosas.`, "ok");
  } catch (error) {
    $("generateBtn").disabled = true; $("simulateBtn").disabled = true;
    setStatus(error.message, "error");
  }
}
function fileAsDataUrl(file) {
  if (!file) return Promise.resolve(null);
  return new Promise((resolve, reject) => {
    const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = reject; reader.readAsDataURL(file);
  });
}
function renderStats(batch) {
  const rarityCounts = {};
  const treatmentCounts = {};
  for (const booster of batch.boosters) for (const pull of booster.pulls) {
    rarityCounts[pull.rarity] = (rarityCounts[pull.rarity] || 0) + 1;
    treatmentCounts[pull.treatment] = (treatmentCounts[pull.treatment] || 0) + 1;
  }
  const stats = [
    ["Boosters", batch.boostersGenerated],
    ["Cartas totais", batch.totalCards],
    ["Colecionáveis", batch.totalCollectibleCards],
    ["Fagulhas", batch.totalGuaranteedSparkhas]
  ];
  $("stats").innerHTML = stats.map(([label, value]) => `<div class="stat"><span class="note">${label}</span><strong>${value}</strong></div>`).join("");
  const summary = document.createElement("p");
  summary.className = "note";
  summary.textContent = "Raridades: " + Object.entries(rarityCounts).map(([k,v]) => `${k}: ${v}`).join(" · ") + " | Tratamentos: " + Object.entries(treatmentCounts).map(([k,v]) => `${k}: ${v}`).join(" · ");
  $("stats").append(summary);
}
function renderBoosters(batch) {
  $("boosterResults").innerHTML = "";
  batch.boosters.forEach((booster, index) => {
    const card = document.createElement("article"); card.className = "booster";
    const title = document.createElement("h3"); title.innerHTML = `<span>Booster ${index + 1}</span><span class="pill">7 + 1</span>`; card.append(title);
    booster.pulls.forEach(pull => {
      const source = state.cards.find(item => item.id === pull.cardId);
      const row = document.createElement("div"); row.className = "pull";
      const src = source ? imageFor(source, pull.treatment) : null;
      if (src) { const img = document.createElement("img"); img.className = "thumb"; img.src = src; img.alt = pull.name; row.append(img); }
      const detail = document.createElement("div"); detail.innerHTML = `<strong>${escapeHtml(pull.name)}</strong><br><span class="note">${escapeHtml(pull.rarity)} · ${escapeHtml(pull.treatment)} · ${escapeHtml(pull.collectorNumber || "")}</span>`; row.append(detail); card.append(row);
    });
    const spark = document.createElement("div"); spark.className = "pull";
    if (state.sparkImage) { const img = document.createElement("img"); img.className = "thumb"; img.src = state.sparkImage; img.alt = booster.guaranteed.card.name; spark.append(img); }
    const sparkName = document.createElement("strong"); sparkName.textContent = booster.guaranteed.card.name + " · Fagulha garantida"; spark.append(sparkName); card.append(spark);
    $("boosterResults").append(card);
  });
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}
function generate(amount) {
  try {
    const collection = $("collection").value.trim() || undefined;
    readTreatmentControls();
    const options = { cards: state.cards, config: state.config, sparkha: state.sparkha, collection };
    const batch = generateBoosters(options, amount);
    state.batch = batch;
    renderStats(batch); renderBoosters(batch);
    $("results").classList.remove("hidden");
    $("printBtn").disabled = false;
    const missingArtwork = new Map();
    for (const booster of batch.boosters) {
      for (const pull of booster.pulls) {
        const source = state.cards.find(item => item.id === pull.cardId);
        if (source && !imageFor(source, pull.treatment)) {
          missingArtwork.set(source.id, source.collector_number || source.name || source.id);
        }
      }
    }
    const baseMessage = `Lote gerado: ${batch.boostersGenerated} boosters completos. Nenhuma carta se repete dentro de cada booster.`;
    if (missingArtwork.size) {
      const labels = [...missingArtwork.values()];
      const preview = labels.slice(0, 8).join(", ");
      const remainder = labels.length > 8 ? ` e mais ${labels.length - 8}` : "";
      setStatus(`${baseMessage}\nAtenção: ${missingArtwork.size} carta(s) sorteada(s) não possuem arte disponível para o tratamento selecionado: ${preview}${remainder}. Na impressão, elas aparecerão como espaços reservados.`, "warning");
    } else {
      setStatus(baseMessage, "ok");
    }
  } catch (error) {
    state.batch = null; $("printBtn").disabled = true;
    setStatus(error.message, "error");
  }
}
function preparePrint() {
  if (!state.batch) return;
  const layout = createA4CardSheetLayout();
  $("sheets").innerHTML = "";
  state.batch.boosters.forEach((booster, index) => {
    const front = document.createElement("div"); front.className = "sheet";
    const pulls = [...booster.pulls, { name: booster.guaranteed.card.name, cardId: null, isSparkha: true }];
    pulls.forEach((pull, i) => {
      const cell = document.createElement("div"); cell.className = "print-card";
      let src = pull.isSparkha ? state.sparkImage : imageFor(state.cards.find(card => card.id === pull.cardId) || {}, pull.treatment);
      if (src) { const img = document.createElement("img"); img.src = src; img.alt = pull.name; cell.append(img); }
      else { const placeholder = document.createElement("div"); placeholder.className = "placeholder"; placeholder.textContent = pull.name + (pull.isSparkha ? " · Fagulha" : ""); cell.append(placeholder); }
      const label = document.createElement("span"); label.className = "print-label"; label.textContent = `Booster ${index + 1} · ${i + 1}/8`; cell.append(label);
      front.append(cell);
    });
    const back = document.createElement("div"); back.className = "sheet";
    for (let i = 0; i < layout.cards.length; i++) {
      const cell = document.createElement("div"); cell.className = "print-card";
      if (state.backImage) { const img = document.createElement("img"); img.src = state.backImage; img.alt = "Dorso do TCG"; cell.append(img); }
      else { const placeholder = document.createElement("div"); placeholder.className = "placeholder"; placeholder.textContent = "Dorso não carregado"; cell.append(placeholder); }
      back.append(cell);
    }
    $("sheets").append(front, back);
  });
  $("printArea").classList.remove("hidden");
  $("printArea").scrollIntoView({ behavior: "smooth", block: "start" });
}
function templateConfig() {
  const rarityWeights = [
    { "Comum":70, "Incomum":25, "Rara":5, "Épica":0, "Lendária":0 },
    { "Comum":70, "Incomum":25, "Rara":5, "Épica":0, "Lendária":0 },
    { "Comum":70, "Incomum":25, "Rara":5, "Épica":0, "Lendária":0 },
    { "Comum":45, "Incomum":40, "Rara":13, "Épica":1.8, "Lendária":0.2 },
    { "Comum":45, "Incomum":40, "Rara":13, "Épica":1.8, "Lendária":0.2 },
    { "Comum":30, "Incomum":45, "Rara":20, "Épica":4, "Lendária":1 },
    { "Comum":5, "Incomum":30, "Rara":50, "Épica":13, "Lendária":2 }
  ];
  const treatmentWeights = [
    { none:100 }, { none:100 }, { none:100 }, { none:100 }, { none:100 },
    { none:50, foil:25, "reverse-holo":25 },
    { foil:50, "reverse-holo":50 }
  ];
  return {
    status: "PROPOSTA / distribuição padrão crescente para protótipo",
    slots: rarityWeights.map((rarity, index) => ({
      rarityWeights: { ...rarity },
      treatmentWeights: { ...treatmentWeights[index] }
    }))
  };
}
function downloadJson(data, filename) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = filename; a.click(); URL.revokeObjectURL(url);
}
$("loadBtn").addEventListener("click", loadInputs);
$("generateBtn").addEventListener("click", () => generate(Number($("amount").value)));
$("simulateBtn").addEventListener("click", () => {
  try {
    const result = simulateBoosters({ cards: state.cards, config: state.config, sparkha: state.sparkha, collection: $("collection").value.trim() || undefined }, 1000);
    setStatus("Simulação de 1.000 boosters concluída. Cartas colecionáveis: " + result.totalCollectibleCards + ". Fagulhas garantidas: " + result.totalGuaranteedSparkhas + ". Distribuição de raridade: " + JSON.stringify(result.rarityCounts) + ". Tratamentos: " + JSON.stringify(result.treatmentCounts), "ok");
  } catch (error) { setStatus(error.message, "error"); }
});
$("preparePrint").addEventListener("click", preparePrint);
$("printBtn").addEventListener("click", () => window.print());
$("downloadTemplate").addEventListener("click", () => downloadJson(templateConfig(), "configuracao-booster-7-slots.json"));
$("downloadSpark").addEventListener("click", () => downloadJson({ id: "FAGULHA-EXEMPLO", name: "Fagulha" }, "fagulha-template.json"));
$("amount").addEventListener("change", () => { const value = Number($("amount").value); if (!Number.isInteger(value) || value < 1 || value > 500) $("amount").value = 1; });
$("backArt").addEventListener("change", async () => { state.backImage = await fileAsDataUrl($("backArt").files[0]); });
$("sparkArt").addEventListener("change", async () => { state.sparkImage = await fileAsDataUrl($("sparkArt").files[0]); });
$("artFiles").addEventListener("change", async () => {
  state.images.clear();
  for (const file of $("artFiles").files) {
    const data = await fileAsDataUrl(file); state.images.set(keyify(file.name.replace(/\.[^.]+$/, "")), data);
  }
});

document.addEventListener("booster-editor-data", event => {
  try {
    state.cards = event.detail.cards;
    state.config = event.detail.config;
    state.config.disabledTreatments = Array.isArray(state.config.disabledTreatments) ? state.config.disabledTreatments : [];
    state.sparkha = event.detail.sparkha;
    syncTreatmentControls();
    validateConfig(state.config);
    $("generateBtn").disabled = false;
    $("simulateBtn").disabled = false;
    setStatus(`Editor carregado: ${state.cards.length} cartas cadastradas. Fagulha: ${state.sparkha.name}. Confira a elegibilidade e a disponibilidade de cartas distintas antes de gerar.`, "ok");
  } catch (error) {
    $("generateBtn").disabled = true;
    $("simulateBtn").disabled = true;
    setStatus(error.message, "error");
  }
});

document.querySelectorAll("[data-global-treatment]").forEach(input => input.addEventListener("change", readTreatmentControls));
