import { setupCalibration } from "./calibracao.js?v=centro100b";
import { generatePrintProof, isBoosterEnabled, generateBooster, generateBoosters, simulateBoosters } from "../../scripts/booster-generator.mjs?v=eligible3";
import { createA4CardSheetLayout, paginateCards, PRINT_SCALE } from "../../scripts/print-sheet-layout.mjs";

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
  const source = variant?.asset || variant?.image_url || state.images.get(keyify(card.id)) || state.images.get(keyify(card.collector_number)) || state.images.get(keyify(card.name)) || card.asset || card.image_url || null;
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
  if (Array.isArray(config?.slots) && config.slots.length === 7) config.slots.unshift(templateConfig().slots[0]);
  if (!config || !Array.isArray(config.slots) || config.slots.length !== 8) {
    throw new Error("A configuração precisa conter exatamente oito slots.");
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
const INPUT_DB_NAME = "tcg-promo-print-runs";
const INPUT_DB_VERSION = 1;
const INPUT_STORE = "runs";

function openInputDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(INPUT_DB_NAME, INPUT_DB_VERSION);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(INPUT_STORE)) request.result.createObjectStore(INPUT_STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Não foi possível abrir o armazenamento local."));
  });
}
async function readInputValue(key) {
  const db = await openInputDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const request = db.transaction(INPUT_STORE, "readonly").objectStore(INPUT_STORE).get(key);
      request.onsuccess = () => resolve(request.result ?? null);
      request.onerror = () => reject(request.error || new Error("Falha ao ler os dados salvos."));
    });
  } finally { db.close(); }
}
async function saveInputValue(key, value) {
  const db = await openInputDatabase();
  try {
    await new Promise((resolve, reject) => {
      const tx = db.transaction(INPUT_STORE, "readwrite");
      tx.objectStore(INPUT_STORE).put(value, key);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error || new Error("Falha ao salvar os dados."));
      tx.onabort = () => reject(tx.error || new Error("Salvamento cancelado."));
    });
  } finally { db.close(); }
}
function invalidateBatch() {
  state.batch = null;
  $("results").classList.add("hidden");
  $("printArea").classList.add("hidden");
  $("sheets").replaceChildren();
  $("printBtn").disabled = true;
}
function updateActionButtons() {
  const ready = Array.isArray(state.cards) && state.config && state.sparkha &&
    typeof state.sparkha.id === "string" && state.sparkha.id.trim() &&
    typeof state.sparkha.name === "string" && state.sparkha.name.trim();
  $("generateBtn").disabled = !ready;
  $("simulateBtn").disabled = !ready;
}
function refreshCollectionOptions() {
  const select = $("collection");
  const selected = select.value;
  const collections = [...new Set((state.cards || [])
    .filter(isBoosterEnabled)
    .map(card => String(card.booster?.collection || card.collection || "").trim())
    .filter(Boolean))].sort((a, b) => a.localeCompare(b, "pt-BR"));
  select.replaceChildren(new Option("Todas as coleções habilitadas", ""));
  collections.forEach(value => select.add(new Option(value, value)));
  if (collections.includes(selected)) select.value = selected;
}
async function loadOfficialInputs() {
  try {
    setStatus("Buscando catálogo e artes do repositório…");
    const response = await fetch(new URL("../../CARTAS/cartas.json", import.meta.url), { cache: "no-store" });
    if (!response.ok) throw new Error("Não foi possível carregar CARTAS/cartas.json (" + response.status + ").");
    const catalog = await response.json();
    invalidateBatch();
    state.cards = Array.isArray(catalog) ? catalog : catalog.cards;
    if (!Array.isArray(state.cards)) throw new Error("O catálogo oficial não contém uma lista válida de cartas.");
    state.config = templateConfig();
    $("availableOnly").checked = true;
    state.config.disabledTreatments = [];
    validateConfig(state.config);
    state.sparkha = await readInputValue("booster-sparkha") || {id:"Fagulha",name:"Fagulha"};
    state.sparkImage = await readInputValue("booster-spark-art");
    state.backImage = await readInputValue("back-image");
    state.images.clear();
    const artCount = state.cards.filter(card => card.asset || card.image_url || (card.visual_variants || []).some(variant => variant.asset || variant.image_url)).length;
    refreshCollectionOptions();
    if (state.sparkha) {
      $("sparkIdInput").value = state.sparkha.id || "";
      $("sparkNameInput").value = state.sparkha.name || "";
      $("sparkSetupStatus").textContent = "Dados da Fagulha disponíveis.";
    }
    if (state.sparkImage) {
      $("sparkArtPreview").src = state.sparkImage;
      $("sparkArtPreview").classList.remove("hidden");
      $("sparkSetupStatus").textContent += " Arte recuperada.";
    }
    receiveBack(state.backImage);
    if (state.backImage) {
      $("backArtPreview").src = state.backImage;
      $("backArtPreview").classList.remove("hidden");
      $("backArtStatus").textContent = "Dorso recuperado do armazenamento deste navegador.";
    }
    syncTreatmentControls();
    updateActionButtons();
    setStatus("Projeto carregado: " + state.cards.length + " cartas no catálogo e referências de arte vinculadas automaticamente em " + artCount + " registros. Os pesos continuam sendo uma proposta de teste. " + (state.sparkha ? "Fagulha disponível para geração." : "Cadastre a Fagulha uma única vez abaixo para habilitar a geração."), "ok");
  } catch (error) {
    updateActionButtons();
    setStatus(error.message, "error");
  }
}
async function saveSparkha() {
  const sparkha = { id: $("sparkIdInput").value.trim(), name: $("sparkNameInput").value.trim() };
  if (!sparkha.id || !sparkha.name) {
    $("sparkSetupStatus").textContent = "Preencha o ID e o nome já definidos para a Fagulha.";
    return;
  }
  try {
    await saveInputValue("booster-sparkha", sparkha);
    state.sparkha = sparkha;
    $("sparkSetupStatus").textContent = "Fagulha salva neste navegador. Você só precisará alterar estes dados se a ficha mudar.";
    updateActionButtons();
    if (state.cards && state.config) setStatus("Configuração pronta. Você já pode gerar boosters.", "ok");
  } catch (error) {
    $("sparkSetupStatus").textContent = "Não foi possível salvar: " + (error?.message || error);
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
    const title = document.createElement("h3"); title.innerHTML = `<span>Booster ${index + 1}</span><span class="pill">${booster.guaranteed ? "8 + 1" : "9 cartas"}</span>`; card.append(title);
    booster.pulls.forEach(pull => {
      const source = state.cards.find(item => item.id === pull.cardId);
      const row = document.createElement("div"); row.className = "pull";
      const src = source ? imageFor(source, pull.treatment) : null;
      if (src) { const img = document.createElement("img"); img.className = "thumb"; img.src = src; img.alt = pull.name; row.append(img); }
      const detail = document.createElement("div"); detail.innerHTML = `<strong>${escapeHtml(pull.name)}</strong><br><span class="note">${escapeHtml(pull.rarity)} · ${escapeHtml(pull.treatment)} · ${escapeHtml(pull.collectorNumber || "")}</span>`; row.append(detail); card.append(row);
    });
    if (booster.guaranteed) {
      const spark = document.createElement("div"); spark.className = "pull";
      if (state.sparkImage) { const img = document.createElement("img"); img.className = "thumb"; img.src = state.sparkImage; img.alt = booster.guaranteed.card.name; spark.append(img); }
      const sparkName = document.createElement("strong"); sparkName.textContent = booster.guaranteed.card.name + " · recurso"; spark.append(sparkName); card.append(spark);
    }
    $("boosterResults").append(card);
  });
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}
function batchConfig() {
  const input = $("replaceSparkPercent");
  if (!input.checkValidity()) throw new Error("Informe uma porcentagem entre 0 e 100.");
  const slots = $("basePrint").checked
    ? state.config.slots.map(slot => ({ ...slot, treatmentWeights: { none: 1 } }))
    : state.config.slots;
  return { ...state.config, slots, availableOnly: $("availableOnly").checked, replaceSparkPercent: input.valueAsNumber };
}
function generate(amount, proof = false) {
  $("sheets").innerHTML = "";
  $("printArea").classList.add("hidden");
  try {
    const collection = $("collection").value.trim() || undefined;
    if (!state.cards) throw new Error("Carregue o catálogo primeiro.");
    if (!proof) readTreatmentControls();
    const options = { cards: state.cards, config: proof ? state.config : batchConfig(), sparkha: state.sparkha, collection };
    const batch = proof ? generatePrintProof(state.cards, state.sparkha) : generateBoosters(options, amount);
    state.batch = batch;
    renderStats(batch); renderBoosters(batch);
    $("results").classList.remove("hidden");
    refreshPrintHealth();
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
    if (proof) {
      preparePrint();
      const missing = [...missingArtwork.values()];
      if (!state.sparkImage) missing.push("Fagulha");
      if (!state.backImage) missing.push("dorso");
      setStatus("Prova fixa de corte • Duplex pela borda longa. " +
        (missing.length ? "Espaços reservados para " + missing.join(", ") : "Confira as imagens antes de imprimir."),
        missing.length ? "warning" : "ok");
      return;
    }
    if (missingArtwork.size) {
      const labels = [...missingArtwork.values()];
      const preview = labels.slice(0, 8).join(", ");
      const remainder = labels.length > 8 ? ` e mais ${labels.length - 8}` : "";
      setStatus(`${baseMessage}\nAtenção: ${missingArtwork.size} carta(s) sorteada(s) não possuem arte disponível para o tratamento selecionado: ${preview}${remainder}. Na impressão, elas aparecerão como espaços reservados.`, "warning");
    } else {
      setStatus(baseMessage, "ok");
    }
  } catch (error) {
    state.batch = null; $("printBtn").disabled = true; $("results").classList.add("hidden"); refreshPrintHealth();
    setStatus(error.message, "error");
  }
}
function refreshPrintHealth() {
  if (!state.batch) { $("printHealth").textContent = ""; return; }
  const missing = new Set();
  if (!state.backImage) missing.add("dorso");
  if (state.batch.totalGuaranteedSparkhas && !state.sparkImage) missing.add("arte da Fagulha");
  const finishes = [];
  state.batch.boosters.forEach((b, index) => {
    for (const p of b.pulls) {
      const card = state.cards.find(c => c.id === p.cardId);
      if (!card || !imageFor(card, p.treatment)) missing.add(p.name);
      if (["foil","reverse-holo"].includes(p.treatment)) finishes.push(index + 1);
    }
  });
  $("printHealth").textContent = missing.size ? "Para imprimir, adicione: " + [...missing].join(", ") + "."
    : "Imagens cadastradas. O carregamento será verificado ao imprimir." +
      (finishes.length ? " Foil e Reverse Holo exigem acabamento físico. Para impressão simples, marque Somente artes-base e gere outro lote." : "");
  $("printBtn").disabled = missing.size > 0;
}
function receiveBack(src) {
  state.backImage = src;
  if (src) $("backArtPreview").src = src;
  else $("backArtPreview").removeAttribute("src");
  $("backArtPreview").classList.toggle("hidden", !src);
  $("backArtStatus").textContent = src ? "Dorso disponível para boosters e tiragens." : "Adicione o dorso antes de imprimir.";
  if (state.batch) { refreshPrintHealth(); $("sheets").replaceChildren(); $("printArea").classList.add("hidden"); }
}
document.addEventListener("tcg-back", event => receiveBack(event.detail));

function preparePrint() {
  if (!state.batch) return;
  const layout = createA4CardSheetLayout();
  const cards = state.batch.boosters.flatMap((booster, boosterIndex) => {
    const pulls = booster.guaranteed ? [...booster.pulls, {
      name: booster.guaranteed.card.name,
      cardId: null,
      isSparkha: true
    }] : booster.pulls;
    return pulls.map((pull, cardIndex) => ({
      pull,
      boosterNumber: boosterIndex + 1,
      cardNumber: cardIndex + 1
    }));
  });
  const pages = paginateCards(cards, layout.cards.length);
  $("sheets").innerHTML = "";

  pages.forEach(pageCards => {
    const front = document.createElement("div");
    front.className = "sheet";
    front.style.setProperty("--print-scale", String(PRINT_SCALE));
    pageCards.forEach(({ pull, boosterNumber, cardNumber }) => {
      const cell = document.createElement("div");
      cell.className = "print-card";
      const sourceCard = state.cards.find(card => card.id === pull.cardId) || {};
      const src = pull.isSparkha ? state.sparkImage : imageFor(sourceCard, pull.treatment);
      if (src) {
        const img = document.createElement("img");
        img.src = src;
        img.alt = pull.name;
        cell.append(img);
      } else {
        const placeholder = document.createElement("div");
        placeholder.className = "placeholder";
        placeholder.textContent = pull.name + (pull.isSparkha ? " · Fagulha" : "");
        cell.append(placeholder);
      }
      const label = document.createElement("span");
      label.className = "print-label";
      label.textContent = `Booster ${boosterNumber} · ${cardNumber}/9`;
      cell.append(label);
      front.append(cell);
    });

    const back = document.createElement("div");
    back.className = "sheet back-sheet";
    back.style.setProperty("--print-scale", String(PRINT_SCALE));
    pageCards.forEach((_, index) => {
      const cell = document.createElement("div");
      cell.className = "print-card";
      // Duplex pela borda longa inverte as colunas, inclusive na folha parcial.
      cell.style.gridColumn = String(layout.columns - index % layout.columns);
      cell.style.gridRow = String(Math.floor(index / layout.columns) + 1);
      if (state.backImage) {
        const img = document.createElement("img");
        img.src = state.backImage;
        img.alt = "Dorso do TCG";
        cell.append(img);
      } else {
        const placeholder = document.createElement("div");
        placeholder.className = "placeholder";
        placeholder.textContent = "Dorso não carregado";
        cell.append(placeholder);
      }
      back.append(cell);
    });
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
    { "Comum":70, "Incomum":25, "Rara":5, "Épica":0, "Lendária":0 },
    { "Comum":45, "Incomum":40, "Rara":13, "Épica":1.8, "Lendária":0.2 },
    { "Comum":45, "Incomum":40, "Rara":13, "Épica":1.8, "Lendária":0.2 },
    { "Comum":30, "Incomum":45, "Rara":20, "Épica":4, "Lendária":1 },
    { "Comum":5, "Incomum":30, "Rara":50, "Épica":13, "Lendária":2 }
  ];
  const treatmentWeights = [
    { none:100 },{ none:100 }, { none:100 }, { none:100 }, { none:100 }, { none:100 },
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
$("loadBtn").addEventListener("click", loadOfficialInputs);
$("saveSparkhaBtn").addEventListener("click", saveSparkha);
$("sparkIdInput").addEventListener("change", saveSparkha);
$("sparkNameInput").addEventListener("change", saveSparkha);
$("chooseSparkArtBtn").addEventListener("click", () => $("sparkArtInput").click());
$("sparkArtInput").addEventListener("change", async () => {
  const file = $("sparkArtInput").files?.[0];
  if (!file) return;
  if (!file.type.startsWith("image/")) { $("sparkSetupStatus").textContent = "Escolha um arquivo de imagem."; return; }
  try {
    const data = await fileAsDataUrl(file);
    const img = new Image(); img.src = data; await img.decode();
    await saveInputValue("booster-spark-art", data);
    state.sparkImage = data;
    receiveBack(state.backImage);
    $("sparkArtPreview").src = state.sparkImage;
    $("sparkArtPreview").classList.remove("hidden");
    $("sparkSetupStatus").textContent = "Arte da Fagulha salva neste navegador.";
  } catch (error) { $("sparkSetupStatus").textContent = "Não foi possível salvar a arte: " + (error?.message || error); }
  $("sparkArtInput").value = "";
});
$("chooseBackArtBtn").addEventListener("click", () => $("backArtInput").click());
$("backArtInput").addEventListener("change", async () => {
  const file = $("backArtInput").files?.[0];
  if (!file) return;
  if (!file.type.startsWith("image/")) { $("backArtStatus").textContent = "Escolha um arquivo de imagem."; return; }
  try {
    const data = await fileAsDataUrl(file);
    const img = new Image(); img.src = data; await img.decode();
    await saveInputValue("back-image", data);
    document.dispatchEvent(new CustomEvent("tcg-back", {detail:data}));
    $("backArtPreview").src = state.backImage;
    $("backArtPreview").classList.remove("hidden");
    $("backArtStatus").textContent = "Dorso salvo neste navegador e pronto para as próximas impressões.";
  } catch (error) { $("backArtStatus").textContent = "Não foi possível salvar o dorso: " + (error?.message || error); }
  $("backArtInput").value = "";
});
$("resetBackArtBtn").addEventListener("click", async () => {
  try {
    await saveInputValue("back-image", null);
    document.dispatchEvent(new CustomEvent("tcg-back", {detail:null}));
    $("backArtPreview").removeAttribute("src");
    $("backArtPreview").classList.add("hidden");
    $("backArtStatus").textContent = "Nenhum dorso personalizado salvo.";
  } catch (error) { $("backArtStatus").textContent = "Não foi possível remover o dorso: " + (error?.message || error); }
});
$("applyConfigBtn").addEventListener("click", async () => {
  try {
    const config = await readJson($("configFile").files[0]);
    config.disabledTreatments = Array.isArray(config.disabledTreatments) ? config.disabledTreatments.filter(value => GLOBAL_TREATMENTS.includes(value)) : [];
    validateConfig(config);
    state.config = config;
    $("availableOnly").checked = false;
    syncTreatmentControls();
    updateActionButtons();
    setStatus("Configuração personalizada aplicada nesta sessão. Ela não altera as probabilidades oficiais do projeto.", "ok");
  } catch (error) { setStatus(error.message, "error"); }
});
$("generateBtn").addEventListener("click", () => generate(Number($("amount").value)));
$("simulateBtn").addEventListener("click", () => {
  try {
    const result = simulateBoosters({ cards: state.cards, config: batchConfig(), sparkha: state.sparkha, collection: $("collection").value || undefined }, 1000);
    setStatus("Simulação de 1.000 boosters concluída. Cartas colecionáveis: " + result.totalCollectibleCards + ". Fagulhas: " + result.totalGuaranteedSparkhas + ". Distribuição de raridade: " + JSON.stringify(result.rarityCounts) + ". Tratamentos: " + JSON.stringify(result.treatmentCounts), "ok");
  } catch (error) { setStatus(error.message, "error"); }
});
$("proofBtn").addEventListener("click", () => generate(1, true));
$("preparePrint").addEventListener("click", preparePrint);
$("printBtn").addEventListener("click", async () => {
  if (!state.batch) return;
  preparePrint();
  try {
    await Promise.all([...$("sheets").querySelectorAll("img")].map(img => img.decode()));
    if ($("sheets").querySelector(".placeholder")) {
      refreshPrintHealth();
      return window.alert("Faltam imagens. Confira a lista antes de imprimir.");
    }
    window.print();
  } catch {
    window.alert("Uma imagem não carregou. Confira as artes antes de imprimir.");
  }
});
$("amount").addEventListener("change", () => { const value = Number($("amount").value); if (!Number.isInteger(value) || value < 1 || value > 500) $("amount").value = 1; });

document.addEventListener("booster-editor-data", event => {
  try {
    invalidateBatch();
    state.cards = event.detail.cards;
    refreshCollectionOptions();
    state.config = event.detail.config;
    $("availableOnly").checked = false;
    state.config.disabledTreatments = Array.isArray(state.config.disabledTreatments) ? state.config.disabledTreatments : [];
    if (event.detail.sparkha?.id && event.detail.sparkha?.name) state.sparkha = event.detail.sparkha;
    syncTreatmentControls();
    validateConfig(state.config);
    updateActionButtons();
    setStatus(`Editor carregado: ${state.cards.length} cartas cadastradas. Confira a elegibilidade e a disponibilidade de cartas distintas antes de gerar.`, "ok");
  } catch (error) {
    $("generateBtn").disabled = true;
    $("simulateBtn").disabled = true;
    setStatus(error.message, "error");
  }
});

document.querySelectorAll("[data-global-treatment]").forEach(input => input.addEventListener("change", readTreatmentControls));

document.addEventListener("booster-editor-config", event => {
  try {
    const config = event.detail?.config;
    if (!config) return;
    config.disabledTreatments = Array.isArray(state.config?.disabledTreatments) ? state.config.disabledTreatments : [];
    validateConfig(config);
    state.config = config;
    // A inicialização do editor também publica os pesos padrão após recuperar o rascunho.
    const defaults = templateConfig().slots;
    const sameWeights = (left, right) => Object.keys({...left, ...right})
      .every(key => (left?.[key] ?? 0) === (right?.[key] ?? 0));
    $("availableOnly").checked = config.slots.every((slot, i) =>
      sameWeights(slot.rarityWeights, defaults[i].rarityWeights) &&
      sameWeights(slot.treatmentWeights, defaults[i].treatmentWeights));
    syncTreatmentControls();
    updateActionButtons();
    if (state.cards) setStatus("Catálogo carregado e configuração salva no editor aplicada automaticamente.", "ok");
  } catch (error) {
    setStatus("A configuração salva no editor não pôde ser aplicada: " + error.message, "error");
  }
});

loadOfficialInputs();

setupCalibration();
