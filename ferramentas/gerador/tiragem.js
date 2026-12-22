// Tiragens promocionais numeradas — independente do catálogo de boosters.
import { parsePromoNumbers, parsePromoArtworkFilename, hasCompletePromoArtwork } from "../../scripts/promo-run-validation.mjs";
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
  const source = card.image_url || card.asset || "";
  if (!source) return "";
  if (/^(https?:|data:|blob:)/i.test(source)) return source;
  return source.startsWith("/") ? source : "../../" + source.replace(/^\.\//, "");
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

async function readPromoRuns() {
  const db = await openPromoDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const request = db.transaction(PROMO_STORE, "readonly").objectStore(PROMO_STORE).get("current");
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error || new Error("Falha ao ler as tiragens."));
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
      <p class="note">Marque “Promoção numerada” na ficha da carta para habilitá-la aqui. Defina a quantidade pela lista de números e, se quiser, envie uma arte própria para cada numeração. Os arquivos devem ter o número no nome (ex.: 0.png, 1.png, 10.png); quando não houver arte individual, será usada a arte-base.</p>
      <div class="promo-form">
        <label class="field"><span>Carta promocional</span><select id="promoCard"><option value="">Carregando promos…</option></select></label>
      </div>
      <div class="grid" style="margin-top:12px"><label class="field"><span>Numerações dos exemplares (separadas por vírgula)</span><textarea id="promoNumbers" rows="3" placeholder="0, 1, 2, 3"></textarea></label><label class="field"><span>Artes individuais (nomeie os arquivos com o número)</span><input id="promoArtworkFiles" type="file" accept="image/*" multiple><span class="note">Ex.: 0.png corresponde ao exemplar #0.</span></label></div><p id="promoArtworkStatus" class="note">Nenhuma arte individual selecionada.</p>
      <div class="actions"><button type="button" id="addPromoRun">Adicionar tiragem configurada</button><button type="button" class="secondary" id="clearPromoRuns">Limpar tiragens preparadas</button></div>
      <div id="promoRunStatus" class="status">Carregando cartas…</div>
      <h3 style="margin-top:18px">Exemplares preparados</h3>
      <div id="promoRunList"></div>
      <div class="actions"><button type="button" id="printPromoRuns" disabled>Pré-visualizar / imprimir tiragem</button><button type="button" class="secondary" id="exportPromoRuns" disabled>Exportar registro JSON</button></div>
      <p class="note">A folha usa A4 retrato, cartas 63 × 88 mm, até nove exemplares por página. Faça uma prova em papel comum e confira margens e escala antes da impressão final.</p>
    </div>`;


  const cardSelect = byId("promoCard");
  const numbersInput = byId("promoNumbers");
  const artworkInput = byId("promoArtworkFiles");
  const artworkStatus = byId("promoArtworkStatus");
  const status = byId("promoRunStatus");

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
    return runs.flatMap(run => run.numbers.map(number => ({...run, number, image_url:run.artworks?.[String(number)] || run.image_url})));
  }

  function printHtml(copies) {
    const pages = [];
    for (let i = 0; i < copies.length; i += 9) {
      const pageCards = copies.slice(i, i + 9).map(copy => `
        <article class="card">
          <img src="${escapeHtml(copy.image_url)}" alt="">
          <div class="medal" aria-label="Edição promocional, exemplar número ${escapeHtml(copy.number)}">
            <span class="medal-top">✦ EDIÇÃO ✦</span>
            <strong>#${escapeHtml(copy.number)}</strong>
            <span class="medal-bottom">LIMITADA</span>
          </div>
          <div class="edition-ribbon">${escapeHtml(copy.edition_label)}</div>
        </article>`).join("");
      pages.push(`<section class="sheet">${pageCards}</section>`);
    }
    return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Tiragem promocional numerada</title>
      <style>
        *{box-sizing:border-box}
        @page{size:A4 portrait;margin:0}
        html,body{margin:0;padding:0;background:#fff;color:#111;font-family:Arial,sans-serif}
        .sheet{width:210mm;height:297mm;padding:14.5mm 8.5mm 14.5mm;display:grid;grid-template-columns:repeat(3,63mm);grid-template-rows:repeat(3,88mm);gap:2mm;justify-content:center;align-content:center;page-break-after:always;break-after:page}
        .sheet:last-child{page-break-after:auto;break-after:auto}
        .card{width:63mm;height:88mm;position:relative;overflow:hidden;break-inside:avoid;background:#fff}
        .card>img{display:block;width:63mm;height:88mm;object-fit:fill}
        .medal{position:absolute;top:20.5mm;left:7mm;width:19mm;height:19mm;border-radius:50%;border:1.35mm double #f8df91;background:radial-gradient(circle at 32% 25%,#fff9d9 0,#e8bd58 22%,#a87524 55%,#4c2d0c 100%);box-shadow:0 0 0 .8mm #39240b,0 0 0 1.25mm #d9b45e,0 1.4mm 2.5mm #000b,inset 0 0 1.5mm #fff6;color:#241605;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;z-index:3}
        .medal:before{content:"";position:absolute;inset:1.25mm;border:.35mm solid #fff0b0;border-radius:50%;box-shadow:inset 0 0 1mm #684515}
        .medal:after{content:"✦";position:absolute;top:1.25mm;right:1.7mm;font-size:2mm;color:#fff4c5;text-shadow:0 .2mm .4mm #4b2b08}
        .medal-top{font-size:1.75mm;line-height:1.2;font-weight:900;letter-spacing:.22mm;text-shadow:0 .2mm .3mm #fff8}
        .medal strong{font-size:5.8mm;line-height:1.05;font-family:Georgia,serif;text-shadow:0 .3mm .4mm #fff8,0 .4mm .6mm #39240b}
        .medal-bottom{font-size:1.45mm;line-height:1.2;font-weight:900;letter-spacing:.22mm}
        .edition-ribbon{position:absolute;z-index:3;top:40.5mm;left:6mm;max-width:30mm;padding:1.2mm 2mm;background:linear-gradient(90deg,#291a09,#684515 12%,#c99a37 50%,#684515 88%,#291a09);border:.35mm solid #f2d27a;color:#fff6d8;font-size:1.9mm;line-height:1.2;font-weight:900;letter-spacing:.15mm;text-align:center;text-shadow:0 .2mm .3mm #211304;box-shadow:0 .7mm 1.2mm #0009}
        @media screen{body{background:#e6e6e6}.sheet{margin:8mm auto;background:#fff;box-shadow:0 2mm 6mm #0003}}
      </style></head><body>${pages.join("")}<script>
        window.addEventListener("load",()=>{const imgs=[...document.images];Promise.all(imgs.map(img=>img.complete?Promise.resolve():new Promise(resolve=>{img.onload=resolve;img.onerror=resolve;}))).then(()=>setTimeout(()=>window.print(),300));});
      <\/script></body></html>`;
  }

  cardSelect.addEventListener("change", () => {
    const card = cards.find(item => item.id === cardSelect.value);
    if (!card) return;
    numbersInput.value = card.promo_numbered_config?.numbers?.join(", ") || "";
    artworkInput.value = "";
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
      for (const file of [...artworkInput.files]) {
        const fileNumber = parsePromoArtworkFilename(file.name);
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
  byId("printPromoRuns").addEventListener("click", () => {
    const copies = flattenedCopies();
    if (!copies.length) return;
    const popup = window.open("", "_blank");
    if (!popup) return setStatus("O navegador bloqueou a janela de impressão. Permita pop-ups para este site e tente novamente.", true);
    popup.document.open();
    popup.document.write(printHtml(copies));
    popup.document.close();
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
