import { backShift, feedGuideCss } from "./calibracao.js?v=centro100b";
// Tiragens promocionais numeradas — independente do catálogo de boosters.
import { parsePromoNumbers, promoArtworkIdentifier, parsePromoArtworkFilename, hasCompletePromoArtwork } from "../../scripts/promo-run-validation.mjs";
import { PRINT_SCALE, PRINT_CARD_WIDTH_MM, PRINT_CARD_HEIGHT_MM } from "../../scripts/print-sheet-layout.mjs";
const STORAGE_KEY = "tcg-promo-print-runs-v1";
const PROMO_DB_NAME = "tcg-promo-print-runs";
const PROMO_DB_VERSION = 1;
const PROMO_STORE = "runs";
const CARD_CATALOG_URL = "../../CARTAS/cartas.json";


const byId = (id) => document.getElementById(id);
const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));

function imageSource(card) {
  // A tiragem promocional imprime a arte-base aprovada da carta.
  // Variantes (Full Art/Arte Alternativa/Arte Secreta) não substituem a arte-base.
  const source = card.asset || card.image_url || "";
  if (!source) return "";
  if (/^(https?:|data:|blob:)/i.test(source)) return source;
  return new URL(source.startsWith("/") ? source : "../../" + source.replace(/^\.\//, ""), import.meta.url).href;
}

function openPromoDatabase() {
  return new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) return reject(new Error("IndexedDB não está disponível neste navegador."));
    const request = indexedDB.open(PROMO_DB_NAME, PROMO_DB_VERSION);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(PROMO_STORE)) request.result.createObjectStore(PROMO_STORE);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Falha ao abrir o armazenamento das tiragens."));
    request.onblocked = () => reject(new Error("O armazenamento das tiragens está bloqueado por outra aba."));
  });
}

async function readPromoValue(key) {
  const db = await openPromoDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const request = db.transaction(PROMO_STORE, "readonly").objectStore(PROMO_STORE).get(key);
      request.onsuccess = () => resolve(request.result ?? null);
      request.onerror = () => reject(request.error || new Error("Falha ao ler os dados salvos."));
    });
  } finally { db.close(); }
}

async function readPromoRuns() {
  return readPromoValue("current");
}

async function savePromoValue(key, value) {
  const db = await openPromoDatabase();
  try {
    await new Promise((resolve, reject) => {
      const tx = db.transaction(PROMO_STORE, "readwrite");
      tx.objectStore(PROMO_STORE).put(value, key);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error || new Error("Falha ao salvar os dados."));
      tx.onabort = () => reject(tx.error || new Error("Salvamento cancelado."));
    });
  } finally { db.close(); }
}

async function loadSavedRuns() {
  const stored = await readPromoRuns();
  if (Array.isArray(stored)) return stored;
  // Migra o formato antigo sem apagar a cópia do localStorage.
  try {
    const legacy = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (Array.isArray(legacy) && legacy.length) {
      await saveRuns(legacy);
      return legacy;
    }
  } catch (error) {
    console.warn("Não foi possível migrar o registro antigo de tiragens; a cópia original foi preservada.", error);
  }
  return [];
}

async function saveRuns(runs) {
  const db = await openPromoDatabase();
  try {
    await new Promise((resolve, reject) => {
      const tx = db.transaction(PROMO_STORE, "readwrite");
      tx.objectStore(PROMO_STORE).put(runs, "current");
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error || new Error("Falha ao salvar as tiragens."));
      tx.onabort = () => reject(tx.error || new Error("Salvamento das tiragens cancelado."));
    });
  } finally { db.close(); }
}

function initPromoPrintRuns() {
  const host = byId("promoPrintRuns");
  if (!host) return;
  const runs = [];
  let cards = [];

  host.innerHTML = `
    <div class="panel no-print">
      <h2>Tiragens promocionais numeradas</h2>
      <p class="note">Marque “Promoção numerada” na ficha da carta para habilitá-la aqui. Defina a quantidade pela lista de números e, se quiser, envie uma arte própria para cada numeração. Cada arquivo deve começar com o código colecionável da carta selecionada (ex.: “01-002 0.png”). O identificador é atualizado automaticamente ao trocar de carta.</p>
      <div class="field" style="margin:12px 0">
        <span>Dorso das cartas</span>
        <div class="actions">
          <button type="button" id="choosePromoBack">Adicionar / trocar dorso</button>
          <button type="button" class="secondary" id="resetPromoBack">Remover dorso compartilhado</button>
          <input id="promoBackFile" type="file" accept="image/*" hidden>
        </div>
        <div style="display:flex;align-items:center;gap:12px;margin-top:8px">
          <img id="promoBackPreview" hidden alt="Prévia do dorso" style="width:72px;height:100px;object-fit:contain;border:1px solid var(--border,#777);border-radius:6px">
          <span id="promoBackStatus" class="note">Adicione o dorso aqui ou nos boosters. O mesmo arquivo vale para as duas áreas.</span>
        </div>
      </div>
      <div class="promo-form">
        <label class="field"><span>Carta promocional</span><select id="promoCard"><option value="">Carregando promos…</option></select></label>
      </div>
      <div class="grid" style="margin-top:12px"><label class="field"><span>Numerações dos exemplares (separadas por vírgula)</span><textarea id="promoNumbers" rows="3" placeholder="0, 1, 2, 3"></textarea></label><label class="field"><span>Artes individuais</span><input id="promoArtworkFiles" type="file" accept="image/*" multiple><span id="promoArtworkHint" class="note">Selecione uma carta para ver o padrão de nome dos arquivos. A numeração é lida do final do nome, não da ordem de seleção. As imagens serão impressas exatamente como enviadas, sem números ou etiquetas adicionados pelo app.</span></label></div><p id="promoArtworkStatus" class="note">Nenhuma arte individual selecionada.</p>
      <div class="actions"><button type="button" id="addPromoRun">Adicionar tiragem configurada</button><button type="button" class="secondary" id="clearPromoRuns">Limpar tiragens preparadas</button></div>
      <div id="promoRunStatus" class="status">Carregando cartas…</div>
      <h3 style="margin-top:18px">Exemplares preparados</h3>
      <div id="promoRunList"></div>
      <div class="slot-editor" style="margin-top:16px">
        <h3>Preencher 2 espaços da folha</h3>
        <p class="note">Escolha duas cartas do catálogo para ocupar espaços que sobrariam na impressão. Elas serão adicionadas somente à impressão desta tiragem: não entram no registro promocional nem nos boosters.</p>
        <div class="grid">
          <label class="field"><span>Primeiro espaço</span><select id="promoFillerOne"><option value="">Não preencher</option></select></label>
          <label class="field"><span>Segundo espaço</span><select id="promoFillerTwo"><option value="">Não preencher</option></select></label>
        </div>
        <button type="button" class="secondary" id="drawPromoFillers" disabled>Sortear 2 cartas</button>
        <p id="promoFillerStatus" class="note" aria-live="polite">Escolha manualmente ou sorteie duas cartas diferentes.</p>
      </div>
      <div class="actions"><button type="button" id="printPromoRuns" disabled>Pré-visualizar / imprimir tiragem</button><button type="button" class="secondary" id="exportPromoRuns" disabled>Exportar registro JSON</button></div>
      <p class="note">A folha usa A4 retrato, cartas 63 × 88 mm, até nove exemplares por página. As cartas extras aparecem somente na impressão e também recebem o dorso no verso.</p>
      <div class="note"><strong>Impressão frente e verso:</strong> no duplex automático, selecione “virar pela borda longa”. Para duplex manual, siga o teste abaixo.</div>
      <details class="note no-print"><summary>Duplex manual · como recolocar a folha</summary><p>Teste uma folha de sulfite antes de usar o Opaline.</p><p><strong>Epson L4160 · orientação em teste.</strong> Ao recolocar a folha no alimentador traseiro, mantenha a borda marcada “ESTE LADO PARA CIMA” fora do alimentador, no alto. A borda oposta entra primeiro. A face em branco fica voltada para você. A seta TOPO serve para medir o alinhamento. Se a sulfite indicar o contrário, altere a borda na calibração e salve.</p><ol><li>Na bandeja, marque a lápis um X na face visível, junto à borda que entra primeiro. Imprima só a página 1, em A4 a 100%, com duplex automático desligado.</li><li>Se o X saiu na face impressa, recoloque a folha com a face em branco visível. Se saiu na face em branco, deixe a frente impressa visível.</li><li>Se o X ficou na borda da seta FRENTE, insira essa borda primeiro. Caso contrário, insira a borda oposta primeiro. Imprima só a página 2.</li><li>Vire pela borda longa. As duas setas devem apontar para a mesma borda física, em faces opostas. Anote a posição que funcionou e repita uma folha por vez.</li></ol></details>
    </div>`;


  const cardSelect = byId("promoCard");
  const numbersInput = byId("promoNumbers");
  const artworkInput = byId("promoArtworkFiles");
  const artworkStatus = byId("promoArtworkStatus");
  const artworkHint = byId("promoArtworkHint");
  const fillerOne = byId("promoFillerOne");
  const fillerTwo = byId("promoFillerTwo");
  const fillerStatus = byId("promoFillerStatus");
  const backFileInput = byId("promoBackFile");
  const backPreview = byId("promoBackPreview");
  const backStatus = byId("promoBackStatus");
  const status = byId("promoRunStatus");
  let promoBackImage = null;
  document.addEventListener("tcg-back", event => {
    promoBackImage = event.detail;
    backPreview.hidden = !promoBackImage;
    if (promoBackImage) backPreview.src = promoBackImage;
    else backPreview.removeAttribute("src");
    backStatus.textContent = promoBackImage ? "Dorso compartilhado com os boosters." : "Adicione o dorso antes de imprimir.";
  });

  byId("choosePromoBack").addEventListener("click", () => backFileInput.click());
  backFileInput.addEventListener("change", async () => {
    const file = backFileInput.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      backStatus.textContent = "Escolha um arquivo de imagem válido.";
      backFileInput.value = "";
      return;
    }
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("Não foi possível ler a imagem selecionada."));
        reader.readAsDataURL(file);
      });
      const img = new Image(); img.src = dataUrl; await img.decode();
      await savePromoValue("back-image", dataUrl);
      document.dispatchEvent(new CustomEvent("tcg-back", {detail:dataUrl}));
      promoBackImage = dataUrl;
      backPreview.src = dataUrl;
      backStatus.textContent = "Dorso personalizado salvo neste navegador: " + file.name;
    } catch (error) {
      backStatus.textContent = "Não foi possível salvar o dorso: " + (error?.message || error);
    }
    backFileInput.value = "";
  });
  byId("resetPromoBack").addEventListener("click", async () => {
    try {
      await savePromoValue("back-image", null);
      document.dispatchEvent(new CustomEvent("tcg-back", {detail:null}));
    } catch (error) {
      backStatus.textContent = "Não foi possível remover o dorso: " + (error?.message || error);
    }
  });
  readPromoValue("back-image").then(savedBack => {
    if (typeof savedBack === "string" && savedBack.startsWith("data:image/")) {
      backPreview.hidden = false;
      promoBackImage = savedBack;
      backPreview.src = savedBack;
      backStatus.textContent = "Dorso personalizado recuperado do armazenamento deste navegador.";
    }
  }).catch(error => {
    backStatus.textContent = "Não foi possível recuperar o dorso salvo. " + (error?.message || error);
  });

  function setStatus(message, error = false) {
    status.textContent = message;
    status.className = "status" + (error ? " error" : " ok");
  }

  function renderRuns() {
    const list = byId("promoRunList");
    list.replaceChildren();
    let total = 0;
    runs.forEach((run, index) => {
      total += run.numbers.length;
      const row = document.createElement("div");
      row.className = "promo-run-row";
      const description = document.createElement("div");
      const title = document.createElement("strong");
      title.textContent = run.collector_number + " · " + run.name;
      const meta = document.createElement("div");
      meta.className = "note";
      meta.textContent = run.edition_label + " · " + run.numbers.map(n => "#" + n).join(", ") + " · " + run.numbers.length + " exemplar(es)";
      description.append(title, meta);
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "secondary";
      remove.textContent = "Remover";
      remove.addEventListener("click", async () => {
        const [removed] = runs.splice(index, 1);
        try { await saveRuns(runs); renderRuns(); }
        catch (error) { runs.splice(index, 0, removed); renderRuns(); setStatus("Não foi possível salvar a remoção: " + (error?.message || error), true); }
      });
      row.append(description, remove);
      list.append(row);
    });
    if (!runs.length) {
      const empty = document.createElement("p");
      empty.className = "note";
      empty.textContent = "Nenhum exemplar adicionado ainda.";
      list.append(empty);
    }
    byId("printPromoRuns").disabled = total === 0;
    byId("exportPromoRuns").disabled = total === 0;
  }

  function flattenedCopies() {
    return runs.flatMap(run => run.numbers.map(number => ({...run, number, image_url:run.artworks?.[String(number)] || run.image_url})))
      .sort((a, b) => a.number - b.number);
  }

  function printHtml(copies, backImageUrl) {
    const sheets = [];
    const cardWidth = PRINT_CARD_WIDTH_MM.toFixed(6);
    const cardHeight = PRINT_CARD_HEIGHT_MM.toFixed(6);
    const gap = (2 * PRINT_SCALE).toFixed(6);
    for (let i = 0; i < copies.length; i += 9) {
      const pageCards = copies.slice(i, i + 9);
      const frontCards = pageCards.map(copy => '<article class="card"><img src="' + escapeHtml(copy.image_url) + '" alt=""></article>');
      while (frontCards.length < 9) frontCards.push('<article class="card empty"></article>');
      const backCards = pageCards.map(() => '<article class="card"><img src="' + escapeHtml(backImageUrl) + '" alt=""></article>');
      while (backCards.length < 9) backCards.push('<article class="card empty"></article>');
      sheets.push('<section class="sheet front-sheet">' + frontCards.join("") + '</section>');
      sheets.push('<section class="sheet back-sheet">' + [...backCards.slice(0,3).reverse(), ...backCards.slice(3,6).reverse(), ...backCards.slice(6).reverse()].join("") + '</section>');
    }
    return '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Tiragem promocional — frente e verso</title>' +
      '<style>*{box-sizing:border-box}@page{size:A4 portrait;margin:0}html,body{margin:0;padding:0;background:#fff;color:#111;font-family:Arial,sans-serif}' +
      '.sheet::before{content:"↑  TOPO · FRENTE";position:absolute;left:0;top:4.2mm;width:100%;height:3mm;text-align:center;font:bold 8pt/3mm Arial,sans-serif;color:#111;letter-spacing:.25mm;white-space:nowrap}.back-sheet::before{content:"↑  TOPO · VERSO";top:4.2mm}' +
      feedGuideCss() +
      '.sheet{position:relative;width:210mm;height:297mm;padding:0;display:grid;grid-template-columns:repeat(3,' + cardWidth + 'mm);grid-template-rows:repeat(3,' + cardHeight + 'mm);gap:' + gap + 'mm;justify-content:center;align-content:center;page-break-after:always;break-after:page}' +
      '.sheet:last-child{page-break-after:auto;break-after:auto}.card{width:' + cardWidth + 'mm;height:' + cardHeight + 'mm;overflow:hidden;break-inside:avoid;background:#fff}.card>img{display:block;width:' + cardWidth + 'mm;height:' + cardHeight + 'mm;object-fit:fill}.empty{visibility:hidden}.back-sheet>.card{transform:' + backShift() + '}' +
      '@media screen{body{background:#e6e6e6}.sheet{margin:8mm auto;background:#fff;box-shadow:0 2mm 6mm #0003}}@media print{.print-controls{display:none!important}}</style></head><body><nav class="print-controls" style="position:sticky;top:0;padding:12px;background:#202939;color:#fff;text-align:center;font:14px Arial;z-index:2"><button type="button" id="confirmPrint" disabled onclick="window.print()" style="padding:10px 18px;font-weight:bold;cursor:pointer">Selecionar impressora / imprimir</button><span style="margin-left:12px">Escolha a impressora ou “Salvar como PDF” na janela seguinte.</span></nav>' + sheets.join("") +
      '</body></html>';
  }
  cardSelect.addEventListener("change", () => {
    const card = cards.find(item => item.id === cardSelect.value);
    if (!card) return;
    numbersInput.value = card.promo_numbered_config?.numbers?.join(", ") || "";
    artworkInput.value = "";
    const identifier = promoArtworkIdentifier(card.collector_number);
    artworkHint.textContent = "Para esta carta, use: “" + identifier + " 0.png”, “" + identifier + " 1.png” etc.";
    artworkStatus.textContent = "Artes individuais são escolhidas para esta tiragem.";
  });

  artworkInput.addEventListener("change", () => {
    const files = [...artworkInput.files];
    artworkStatus.textContent = files.length
      ? files.map(file => file.name).join(" · ")
      : "Nenhuma arte individual selecionada.";
  });

  byId("addPromoRun").addEventListener("click", async () => {
    const card = cards.find(item => item.id === cardSelect.value);
    if (!card) return setStatus("Selecione uma carta promocional.", true);
    if (!card.promo_numbered && !["01/001","01/002"].includes(card.collector_number)) {
      return setStatus("Marque Promoção numerada na ficha desta carta e salve o catálogo antes de preparar a tiragem.", true);
    }
    if (runs.some(run => run.card_id === card.id)) return setStatus("A tiragem desta carta já foi adicionada. Remova-a antes de preparar novamente.", true);
    let numbers;
    try { numbers = parsePromoNumbers(numbersInput.value); }
    catch (error) { return setStatus(error.message, true); }
    const src = imageSource(card);
    const artworks = {};
    try {
      const selectedFiles = [...artworkInput.files];
      for (const file of selectedFiles) {
        const fileNumber = parsePromoArtworkFilename(file.name, card.collector_number);
        if (!numbers.includes(Number(fileNumber))) throw new Error("O arquivo " + file.name + " usa uma numeração que não está na lista desta tiragem.");
        if (Object.prototype.hasOwnProperty.call(artworks, fileNumber)) throw new Error("Há mais de um arquivo para o exemplar #" + fileNumber + ".");
        const dataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(new Error("Não foi possível ler " + file.name + "."));
          reader.readAsDataURL(file);
        });
        artworks[fileNumber] = dataUrl;
      }
      if (!hasCompletePromoArtwork(numbers, artworks, src)) return setStatus("Sem arte-base: envie uma imagem para cada numeração informada.", true);
    } catch (error) { return setStatus(error.message, true); }
    runs.push({
      card_id: card.id,
      collector_number: card.collector_number,
      name: card.name,
      edition: card.edition || "Edição promocional",
      edition_label: card.edition || "EDIÇÃO PROMOCIONAL",
      image_url: src,
      artworks,
      numbers: numbers.map(Number)
    });
    try { await saveRuns(runs); }
    catch (error) {
      runs.pop();
      return setStatus("Não foi possível salvar as artes da tiragem no armazenamento persistente. " + (error?.message || "Verifique o espaço disponível no navegador."), true);
    }
    renderRuns();
    setStatus(numbers.length + " exemplar(es) configurado(s). Cada numeração usará sua arte individual quando houver uma.");
  });

  byId("clearPromoRuns").addEventListener("click", async () => {
    const previous = runs.splice(0, runs.length);
    try { await saveRuns(runs); renderRuns(); setStatus("Tiragem limpa."); }
    catch (error) { runs.push(...previous); renderRuns(); setStatus("Não foi possível limpar as tiragens: " + (error?.message || error), true); }
  });
  function selectedFillerCopies() {
    const selected = [fillerOne.value, fillerTwo.value].filter(Boolean);
    if (selected.length !== 2) throw new Error("Escolha as duas cartas que deseja imprimir nos espaços extras.");
    if (selected[0] === selected[1]) throw new Error("Escolha duas cartas diferentes para preencher os espaços.");
    const baseCopies = flattenedCopies();
    const remaining = (9 - (baseCopies.length % 9)) % 9;
    if (remaining < 2) throw new Error("Esta tiragem não tem dois espaços vazios na última folha. Ajuste a quantidade de exemplares ou deixe os espaços sem preenchimento.");
    return selected.map(id => {
      const card = cards.find(item => item.id === id);
      const src = card && imageSource(card);
      if (!card || !src) throw new Error("Uma das cartas escolhidas não possui arte-base cadastrada.");
      return {card_id:card.id, collector_number:card.collector_number || "", name:card.name, edition_label:"CARTA EXTRA · SOMENTE IMPRESSÃO", image_url:src, number:null};
    });
  }

  byId("printPromoRuns").addEventListener("click", async () => {
    if (!promoBackImage) return setStatus("Adicione o dorso antes de imprimir a tiragem.", true);
    let copies = flattenedCopies();
    if (!copies.length) return;
    try {
      const fillers = [fillerOne.value, fillerTwo.value].filter(Boolean);
      if (fillers.length && fillers.length !== 2) throw new Error("Selecione as duas cartas extras ou deixe os dois campos vazios.");
      if (fillers.length === 2) copies = copies.concat(selectedFillerCopies());
    } catch (error) { return setStatus(error.message, true); }
    const popup = window.open("", "_blank");
    if (!popup) return setStatus("O navegador bloqueou a janela de impressão. Permita pop-ups para este site e tente novamente.", true);
    const back = promoBackImage;
    popup.document.body.textContent = "Carregando as artes da tiragem…";
    try {
      const sources = new Map();
      for (const copy of copies) {
        const src = copy.image_url;
        if (src.startsWith("data:") || sources.has(src)) continue;
        const response = await fetch(new URL(src, import.meta.url));
        if (!response.ok) throw new Error(copy.name);
        const blob = await response.blob();
        sources.set(src, await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        }));
      }
      copies = copies.map(copy => ({...copy, image_url:sources.get(copy.image_url) || copy.image_url}));
    } catch {
      if (!popup.closed) popup.document.body.textContent = "Falha ao carregar as artes. Confira a conexão e a tiragem.";
      return setStatus("Uma arte não carregou. Impressão cancelada.", true);
    }
    if (popup.closed) return;
    popup.document.open();
    popup.document.write(printHtml(copies, back));
    popup.document.close();
    const printButton = popup.document.getElementById("confirmPrint");
    const images = [...popup.document.images];
    Promise.all(images.map(img => img.decode())).then(() => {
      if (popup.closed) return;
      printButton.disabled = false;
    }).catch(() => {
      if (!popup.closed) printButton.textContent = "Falha ao carregar artes. Feche e confira os arquivos.";
      setStatus("Uma imagem da tiragem não carregou. Confira as artes e o dorso.", true);
    });
    setStatus(copies.length + " exemplar(es) preparados. Na impressão, escolha A4, escala 100% e margens nenhuma.");
  });
  byId("exportPromoRuns").addEventListener("click", () => {
    const data = {schema_version:1, status:"registro_de_tiragem_promocional", booster_inclusion:false, runs};
    const blob = new Blob([JSON.stringify(data, null, 2)], {type:"application/json"});
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "registro-tiragem-promocional.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  fetch(CARD_CATALOG_URL)
    .then(response => { if (!response.ok) throw new Error("Não foi possível carregar CARTAS/cartas.json (" + response.status + ")."); return response.json(); })
    .then(data => {
      cards = Array.isArray(data) ? data : data.cards;
      if (!Array.isArray(cards)) throw new Error("O catálogo não contém uma lista de cartas válida.");
      cardSelect.replaceChildren(new Option("Selecione uma carta", ""));
      const promoCards = cards.filter(card => card.promo_numbered === true || ["01/001","01/002"].includes(card.collector_number));
      cardSelect.replaceChildren(new Option("Selecione uma carta promocional", ""));
      promoCards.forEach(card => {
        const option = new Option(card.collector_number + " · " + (card.name || card.id) + (card.promo_numbered ? " · Promo numerada" : " · PROMO-001"), card.id);
        cardSelect.add(option);
      });
      if (!promoCards.length) {
        const pending = new Option("Nenhuma carta marcada como promocional numerada", "");
        pending.disabled = true;
        cardSelect.add(pending);
      }
      [fillerOne, fillerTwo].forEach(select => {
        select.replaceChildren(new Option("Não preencher", ""));
        cards.filter(card => imageSource(card)).sort((a,b) => String(a.collector_number || "").localeCompare(String(b.collector_number || ""))).forEach(card => {
          select.add(new Option((card.collector_number ? card.collector_number + " · " : "") + (card.name || card.id), card.id));
        });
      });
      const updateFillerStatus = () => {
        const count = [fillerOne.value, fillerTwo.value].filter(Boolean).length;
        fillerStatus.textContent = count === 2
          ? "Duas cartas selecionadas. Serão impressas uma vez cada, sem alterar o registro da tiragem."
          : "Selecione duas cartas diferentes para preencher os espaços extras; os campos são opcionais.";
      };
      fillerOne.addEventListener("change", updateFillerStatus);
      fillerTwo.addEventListener("change", updateFillerStatus);
      const drawFillers = byId("drawPromoFillers");
      const ids = [...new Set(Array.from(fillerOne.options, option => option.value).filter(Boolean))];
      drawFillers.disabled = ids.length < 2;
      if (drawFillers.disabled) fillerStatus.textContent = "O sorteio precisa de duas cartas diferentes com arte-base.";
      drawFillers.addEventListener("click", () => {
        const pool = ids.slice();
        const take = () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
        const first = take();
        // Evita repetir a mesma dupla, mesmo em ordem inversa.
        const previous = [fillerOne.value, fillerTwo.value];
        if (pool.length > 1 && previous.includes(first)) {
          const other = pool.findIndex(id => previous.includes(id));
          if (other >= 0) pool.splice(other, 1);
        }
        fillerOne.value = first;
        fillerTwo.value = take();
        updateFillerStatus();
        drawFillers.textContent = "Sortear novamente";
      });
      setStatus(promoCards.length + " carta(s) promocional(is) numerada(s) disponível(is).");
    })
    .catch(error => setStatus(error.message, true));

  loadSavedRuns().then(saved => {
    runs.push(...saved);
    renderRuns();
    if (saved.length) setStatus(saved.length + " tiragem(ns) recuperada(s) do armazenamento persistente.");
  }).catch(error => {
    renderRuns();
    setStatus("Não foi possível recuperar as tiragens salvas. " + (error?.message || error), true);
  });
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initPromoPrintRuns);
else initPromoPrintRuns();
