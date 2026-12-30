import { hasPromoSecret, isBoosterEnabled } from "../../scripts/booster-generator.mjs?v=9cards";
// Editor visual de cartas e configurações de booster. Rascunho local neste navegador.
const rarityOptions = ["Comum", "Incomum", "Rara", "Épica", "Lendária"];
const treatmentLevels = ["none", "foil", "full-art", "alternate-art", "secret-art"];
const supportedTreatments = new Set([...treatmentLevels, "reverse-holo"]);
const rarityTreatmentCeilings = {"Comum":"foil","Incomum":"foil","Rara":"full-art","Épica":"alternate-art","Lendária":"secret-art"};
function ceilingForRarity(rarity){return rarityTreatmentCeilings[rarity]||"none";}
function canUseTreatment(rarity,treatment){return treatmentLevels.indexOf(treatment)>=0&&treatmentLevels.indexOf(treatment)<=treatmentLevels.indexOf(ceilingForRarity(rarity));}
function clampMaximumForRarity(rarity,maximum){const ceiling=ceilingForRarity(rarity);return treatmentLevels.indexOf(maximum)>treatmentLevels.indexOf(ceiling)?ceiling:maximum;}
const treatmentLabels = {none:"Sem tratamento",foil:"Foil", "full-art":"Full Art", "alternate-art":"Arte Alternativa", "secret-art":"Arte Secreta", "reverse-holo":"Reverse Holo"};
const defaultRarityWeights = [
  {"Comum":70,"Incomum":25,"Rara":5,"Épica":0,"Lendária":0},
  {"Comum":70,"Incomum":25,"Rara":5,"Épica":0,"Lendária":0},
  {"Comum":70,"Incomum":25,"Rara":5,"Épica":0,"Lendária":0},
  {"Comum":70,"Incomum":25,"Rara":5,"Épica":0,"Lendária":0},
  {"Comum":45,"Incomum":40,"Rara":13,"Épica":1.8,"Lendária":0.2},
  {"Comum":45,"Incomum":40,"Rara":13,"Épica":1.8,"Lendária":0.2},
  {"Comum":30,"Incomum":45,"Rara":20,"Épica":4,"Lendária":1},
  {"Comum":5,"Incomum":30,"Rara":50,"Épica":13,"Lendária":2}
];
const defaultTreatmentWeights = [
  {none:100},{none:100},{none:100},{none:100},{none:100},{none:100},
  {none:50,foil:25,"reverse-holo":25},
  {foil:50,"reverse-holo":50}
];
const STORAGE_KEY = "tcg-booster-editor-draft-v3";
const LEGACY_STORAGE_KEYS = [STORAGE_KEY, "tcg-booster-editor-draft-v2"];
const DRAFT_DB_NAME = "tcg-booster-editor";
const DRAFT_DB_VERSION = 1;
const DRAFT_STORE = "drafts";
let draftSaveQueue = Promise.resolve();
const editorCards = [];
const editorSlots = defaultRarityWeights.map((rarityWeights,i)=>({rarityWeights:{...rarityWeights},treatmentWeights:{...defaultTreatmentWeights[i]}}));
let editorSparkha = {id:"", name:""};
let editingIndex = null;
let pendingImageData = "";
const pendingVariantImages = {};

function openDraftDatabase() {
  return new Promise((resolve,reject) => {
    if (!("indexedDB" in window)) return reject(new Error("IndexedDB não está disponível neste navegador."));
    const request = indexedDB.open(DRAFT_DB_NAME,DRAFT_DB_VERSION);
    request.onupgradeneeded = () => {
      const db=request.result;
      if(!db.objectStoreNames.contains(DRAFT_STORE)) db.createObjectStore(DRAFT_STORE);
    };
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error||new Error("Falha ao abrir o armazenamento local."));
    request.onblocked=()=>reject(new Error("O armazenamento está bloqueado por outra aba do gerador."));
  });
}
async function readStoredDraft() {
  const db=await openDraftDatabase();
  try {
    return await new Promise((resolve,reject)=>{
      const request=db.transaction(DRAFT_STORE,"readonly").objectStore(DRAFT_STORE).get("current");
      request.onsuccess=()=>resolve(request.result||null);
      request.onerror=()=>reject(request.error);
    });
  } finally { db.close(); }
}
async function writeStoredDraft(draft) {
  const db=await openDraftDatabase();
  try {
    await new Promise((resolve,reject)=>{
      const tx=db.transaction(DRAFT_STORE,"readwrite");
      tx.objectStore(DRAFT_STORE).put(draft,"current");
      tx.oncomplete=resolve;
      tx.onerror=()=>reject(tx.error||new Error("Falha ao gravar o rascunho."));
      tx.onabort=()=>reject(tx.error||new Error("Gravação do rascunho cancelada."));
    });
  } finally { db.close(); }
}
function el(tag, attrs={}, children=[]) {
  const node=document.createElement(tag);
  for (const [key,value] of Object.entries(attrs)) {
    if(key==="text") node.textContent=value;
    else if(key==="class") node.className=value;
    else node.setAttribute(key,value);
  }
  for(const child of children) node.append(child);
  return node;
}
function setEditorStatus(message,error=false) {
  const node=document.getElementById("editorStatus");
  if(node){node.textContent=message;node.className="status"+(error?" error":" ok");}
}
function saveDraft() {
  const snapshot={cards:editorCards,slots:editorSlots,sparkha:editorSparkha,savedAt:new Date().toISOString()};
  draftSaveQueue=draftSaveQueue.catch(()=>{}).then(()=>writeStoredDraft(snapshot)).catch(error=>{
    const detail=error?.name==="QuotaExceededError"?" O navegador ficou sem espaço disponível até no IndexedDB.":" "+(error?.message||"Verifique as permissões de armazenamento.");
    setEditorStatus("Não foi possível salvar o rascunho no IndexedDB."+detail+" Exporte o catálogo JSON para criar uma cópia de segurança.",true);
  });
  return draftSaveQueue;
}
async function restoreDraft() {
  let saved=null;
  try { saved=await readStoredDraft(); }
  catch(error) { setEditorStatus("Não foi possível acessar o armazenamento persistente do navegador. "+(error?.message||""),true); }
  if(!saved) {
    for(const key of LEGACY_STORAGE_KEYS) {
      try { const raw=localStorage.getItem(key); if(raw) { saved=JSON.parse(raw); break; } }
      catch(error) { setEditorStatus("O rascunho antigo não pôde ser lido. Não removi os dados locais.",true); return; }
    }
    if(saved) {
      try {
        await writeStoredDraft({...saved,savedAt:new Date().toISOString(),migratedFromLocalStorage:true});
        setEditorStatus("Rascunho antigo recuperado e migrado para IndexedDB. A cópia anterior foi mantida.");
      } catch(error) {
        setEditorStatus("Encontrei um rascunho antigo, mas não consegui migrá-lo. A cópia original foi preservada. "+(error?.message||""),true);
      }
    }
  }
  if(!saved)return;
  if(Array.isArray(saved.cards)) editorCards.push(...saved.cards.map(normalizeCard));
  if(Array.isArray(saved.slots)&&[7,8].includes(saved.slots.length)) saved.slots.forEach((slot,i)=>Object.assign(editorSlots[i+8-saved.slots.length],slot));
  if(saved.sparkha&&typeof saved.sparkha==="object") editorSparkha={id:String(saved.sparkha.id||""),name:String(saved.sparkha.name||"")};
}
function normalizeCard(card) {
  const c={...card};
  c.stats={...(card.stats||{})};
  c.abilities=Array.isArray(card.abilities)?card.abilities:[];
  const oldTreatments=Array.isArray(card.booster?.treatments)?[...card.booster.treatments]:[];
  const inferredMaximum=boosterMaximum(card.collector_number,clampMaximumForRarity(card.rarity,card.booster?.maximum_treatment??card.booster?.minimum_treatment??[...treatmentLevels].reverse().find(level=>oldTreatments.includes(level))??""));
  const reverseHolo=oldTreatments.includes("reverse-holo");
  c.booster={enabled:isBoosterEnabled(card),collection:card.booster?.collection??card.collection??"",maximum_treatment:inferredMaximum,treatments:treatmentsFromMaximum(inferredMaximum,reverseHolo)};
  return c;
}
function readField(id){return document.getElementById(id).value.trim();}
function treatmentsFromMaximum(maximum,reverseHolo=false){
  const end=treatmentLevels.indexOf(maximum);
  const treatments=end<0?[]:treatmentLevels.slice(0,end+1);
  if(reverseHolo)treatments.push("reverse-holo");
  return treatments;
}
function applyDefaultSlots(){
  editorSlots.forEach((slot,i)=>{
    if(!slot.rarityWeights||!Object.values(slot.rarityWeights).some(v=>Number(v)>0))slot.rarityWeights={...defaultRarityWeights[i]};
    if(!slot.treatmentWeights||!Object.values(slot.treatmentWeights).some(v=>Number(v)>0))slot.treatmentWeights={...defaultTreatmentWeights[i]};
  });
}
function resetDefaultSlots(){
  editorSlots.forEach((slot,i)=>{slot.rarityWeights={...defaultRarityWeights[i]};slot.treatmentWeights={...defaultTreatmentWeights[i]};});
  saveDraft();renderSlotEditor();setEditorStatus("Distribuição padrão restaurada. Os valores são uma configuração de protótipo, ainda revisável.");
}
function setField(id,value){document.getElementById(id).value=value??"";}
function showTab(name) {
  document.querySelectorAll("[data-tab-panel]").forEach(p=>p.classList.toggle("hidden",p.dataset.tabPanel!==name));
  document.querySelectorAll("[data-tab]").forEach(b=>{const active=b.dataset.tab===name;b.classList.toggle("active",active);b.classList.toggle("secondary",!active);});
}
let githubCatalogRoot = null;
let githubCatalogSha = null;
let githubLoadedTarget = null;
const GITHUB_TOKEN_KEY = "tcg-booster-github-token-v1";
function persistGithubToken(token) {
  try {
    if (token) localStorage.setItem(GITHUB_TOKEN_KEY, token);
    else localStorage.removeItem(GITHUB_TOKEN_KEY);
  } catch { githubStatus("Não foi possível guardar o token neste navegador. Verifique as permissões de armazenamento.", true); }
}
function restoreGithubToken() {
  try {
    const token = localStorage.getItem(GITHUB_TOKEN_KEY) || "";
    const input = document.getElementById("githubToken");
    if (input && token) {
      input.value = token;
      githubStatus("Token recuperado deste navegador. Por segurança, ele fica salvo apenas neste dispositivo; use “Apagar token” ao terminar.");
    }
  } catch { /* armazenamento indisponível: o token poderá ser inserido manualmente */ }
}
function githubStatus(message,error=false) {
  const node=document.getElementById("githubDbStatus");
  if(node){node.textContent=message;node.className="status"+(error?" error":" ok");}
}
function githubTarget() {
  const repo=readField("githubRepo"),branch=readField("githubBranch"),path=readField("githubCatalogPath"),token=readField("githubToken");
  persistGithubToken(token);
  if(!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(repo))throw new Error("Informe o repositório no formato owner/nome.");
  if(!branch||!path||path.startsWith("/")||path.split("/").some(p=>p===".."||p==="."))throw new Error("Branch e caminho do catálogo inválidos.");
  if(!token)throw new Error("Informe um token GitHub com permissão Contents: Read and write.");
  return {repo,branch,path,token};
}
function githubContentsUrl(repo,path,branch) {
  return "https://api.github.com/repos/"+repo+"/contents/"+path.split("/").map(encodeURIComponent).join("/")+"?ref="+encodeURIComponent(branch);
}
async function githubApi(url,token,options={}) {
  const response=await fetch(url,{...options,headers:{
    Accept:"application/vnd.github+json",
    Authorization:"Bearer "+token,
    "X-GitHub-Api-Version":"2022-11-28",
    ...(options.headers||{})
  }});
  const payload=await response.json().catch(()=>({}));
  if(!response.ok) {
    const message=payload.message||("HTTP "+response.status);
    if(response.status===401)throw new Error("Token recusado pelo GitHub. Confira o token e suas permissões.");
    if(response.status===403)throw new Error("Acesso negado. O token precisa ter Contents: Read and write neste repositório.");
    if(response.status===404)throw new Error("Arquivo/repositório não encontrado ou token sem acesso. Confira repositório, branch, caminho e permissões.");
    throw new Error("GitHub: "+message);
  }
  return payload;
}
function decodeGithubText(content) {
  const binary=atob(String(content).replace(/\s/g,""));
  const bytes=Uint8Array.from(binary,c=>c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}
function encodeBase64Text(text) {
  const bytes=new TextEncoder().encode(text);let binary="";
  for(let i=0;i<bytes.length;i+=0x8000)binary+=String.fromCharCode(...bytes.subarray(i,i+0x8000));
  return btoa(binary);
}
async function loadGithubCatalog() {
  try {
    const target=githubTarget();
    githubStatus("Conectando ao GitHub e lendo "+target.path+"…");
    const file=await githubApi(githubContentsUrl(target.repo,target.path,target.branch),target.token);
    const root=JSON.parse(decodeGithubText(file.content));
    if(!root||!Array.isArray(root.cards))throw new Error("O arquivo remoto não contém a lista cards esperada.");
    githubCatalogRoot={...root};
    editorCards.splice(0,editorCards.length,...root.cards.map(normalizeCard));
    githubCatalogSha=file.sha;
    githubLoadedTarget={repo:target.repo,branch:target.branch,path:target.path};
    saveDraft();renderCardEditor();
    document.getElementById("githubSaveBtn").disabled=false;
    githubStatus("Catálogo carregado: "+editorCards.length+" cartas. SHA verificado. Agora você pode editar e salvar no repositório.");
    showTab("cadastro");
  } catch(error) {
    githubCatalogSha=null;githubLoadedTarget=null;document.getElementById("githubSaveBtn").disabled=true;
    githubStatus(error.message,true);
  }
}
function dataUrlParts(dataUrl) {
  const match=/^data:(image\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=\s]+)$/.exec(dataUrl||"");
  if(!match)throw new Error("A imagem local de uma carta não está em formato válido.");
  return {mime:match[1],base64:match[2].replace(/\s/g,"")};
}
function artworkTreatmentSuffix(treatment) {
  const suffixes = {
    "full-art": "_full-art",
    "alternate-art": "_alternate-art",
    "secret-art": "_secret-art"
  };
  const suffix = suffixes[String(treatment || "").trim()];
  if (!suffix) throw new Error("Tratamento de arte inválido ou sem nome de arquivo padronizado: "+String(treatment||"(vazio)")+". Use full-art, alternate-art ou secret-art.");
  return suffix;
}
async function uploadOneArtwork(image,card,target,treatment="base") {
  if(!String(image||"").startsWith("data:image/"))return null;
  const {mime,base64}=dataUrlParts(image);
  if(base64.length>14_000_000)throw new Error("A imagem de "+card.name+" é muito grande. Reduza para menos de aproximadamente 10 MB.");
  const extension=({ "image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/gif":"gif" })[mime];
  if(!extension)throw new Error("Formato de imagem não suportado para "+card.name+". Use PNG, JPG, WEBP ou GIF.");
  const cardCode=String(card.collector_number||"").trim();
  if(!new RegExp("^[0-9]{2}/[0-9]{3}$").test(cardCode))throw new Error("A carta "+card.name+" precisa ter código de colecionador válido no formato EE/CCC antes de salvar a arte.");
  // A barra de EE/CCC vira hífen no nome físico; o código original permanece no catálogo.
  const safeCode=cardCode.replace("/","-");
  const suffix=treatment==="base"?"":artworkTreatmentSuffix(treatment);
  const path="CARTAS/ARTES/"+safeCode+suffix+"."+extension;
  const url="https://api.github.com/repos/"+target.repo+"/contents/"+path.split("/").map(encodeURIComponent).join("/");
  let sha;
  try { const existing=await githubApi(url+"?ref="+encodeURIComponent(target.branch),target.token);sha=existing.sha; }
  catch(error){if(!String(error.message).includes("não encontrado"))throw error;}
  const body={message:"Add/update "+(treatment==="base"?"base artwork":treatment+" artwork")+" for "+card.name,content:base64,branch:target.branch};
  if(sha)body.sha=sha;
  await githubApi(url,target.token,{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
  return {asset:path,image_url:"https://raw.githubusercontent.com/"+target.repo+"/"+encodeURIComponent(target.branch)+"/"+path.split("/").map(encodeURIComponent).join("/")};
}
async function uploadCardImage(card,target) {
  let saved={...card};
  const base=await uploadOneArtwork(card.image_url,saved,target,"base");
  if(base)saved={...saved,...base};
  const variants=[];
  for(const variant of Array.isArray(card.visual_variants)?card.visual_variants:[]){
    const uploaded=await uploadOneArtwork(variant.image_url,saved,target,variant.treatment);
    variants.push({...variant,...(uploaded||{})});
  }
  if(variants.length)saved.visual_variants=variants;
  return saved;
}
async function saveGithubCatalog() {
  try {
    const target=githubTarget();
    if(!githubCatalogSha||!githubLoadedTarget)throw new Error("Carregue primeiro o catálogo oficial do GitHub.");
    if(target.repo!==githubLoadedTarget.repo||target.branch!==githubLoadedTarget.branch||target.path!==githubLoadedTarget.path)throw new Error("O destino mudou desde a carga. Carregue novamente o catálogo antes de salvar.");
    if(!editorCards.length)throw new Error("O catálogo está vazio. Não vou substituir o banco por uma lista vazia.");
    const ids=new Set();
    for(const card of editorCards){
      if(!card.id||!card.name||!card.collector_number)throw new Error("Cada carta precisa de ID, nome e número de colecionador.");
      if(ids.has(card.id))throw new Error("ID duplicado: "+card.id);ids.add(card.id);
      if(!rarityOptions.includes(card.rarity))throw new Error("Raridade inválida em "+card.name+".");
      if(card.booster?.enabled&&(!card.booster.collection||!card.booster.maximum_treatment||!card.booster.treatments?.length))throw new Error("A carta "+card.name+" está elegível, mas falta coleção ou tratamento máximo.");
    }
    githubStatus("Verificando se o catálogo mudou no GitHub…");
    const current=await githubApi(githubContentsUrl(target.repo,target.path,target.branch),target.token);
    if(current.sha!==githubCatalogSha)throw new Error("O catálogo foi alterado no GitHub depois da última carga. Recarregue para evitar sobrescrever mudanças recentes.");
    const cardsToSave=[];
    const orderedCards=orderedEditorCards();
    for(let i=0;i<orderedCards.length;i++){
      const card=orderedCards[i].card;
      if((card.image_url||"").startsWith("data:image/"))githubStatus("Enviando imagem "+(i+1)+" de "+orderedCards.length+": "+card.name+"…");
      cardsToSave.push(await uploadCardImage(card,target));
    }
    const root={...(githubCatalogRoot||{}),cards:cardsToSave};
    const content=JSON.stringify(root,null,2)+"\n";
    githubStatus("Gravando "+target.path+" no branch "+target.branch+"…");
    const saved=await githubApi("https://api.github.com/repos/"+target.repo+"/contents/"+target.path.split("/").map(encodeURIComponent).join("/"),target.token,{
      method:"PUT",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({message:"Update TCG card catalog from booster generator",content:encodeBase64Text(content),branch:target.branch,sha:githubCatalogSha})
    });
    githubCatalogSha=saved.content?.sha||null;
    githubCatalogRoot=root;
    editorCards.splice(0,editorCards.length,...cardsToSave.map(normalizeCard));
    saveDraft();renderCardEditor();
    githubStatus("Salvo no GitHub! "+cardsToSave.length+" cartas gravadas em "+target.path+". Commit: "+saved.commit?.sha?.slice(0,7)+".");
  } catch(error) {
    githubStatus(error.message,true);
  }
}

function cardPromptContext(){
  let abilities=[];
  try{const raw=readField("cardAbilities");if(raw)abilities=JSON.parse(raw);}catch{abilities=[];}
  const lines=[
    "Card: "+(readField("cardName")||"unnamed card")+(readField("cardNumber")?" ("+readField("cardNumber")+")":""),
    "Type: "+(readField("cardType")||"fantasy card subject"),
    "Element: "+(readField("cardElement")||"not specified"),
    "Visual concept: "+(readField("cardVisualDescription")||readField("cardDescription")||"Create an original visual interpretation consistent with the card name."),
    "Flavor: "+(readField("cardFlavorText")||""),
    "Base action: "+[readField("cardBaseAttackName"),readField("cardBaseAttackDescription")].filter(Boolean).join(" — "),
    "Abilities: "+abilities.map(a=>[a.name,a.description].filter(Boolean).join(": ")).filter(Boolean).join("; ")
  ].filter(line=>!line.endsWith(": "));
  return lines.join("\n");
}
function buildArtPrompts(){
  const context=cardPromptContext();
  const style="Create a finished, high-quality original fantasy TCG card illustration in the project's natural arcane fantasy direction. The world combines ancient nature and magic: organic forms, living materials, subtle arcane energy, believable anatomy, intentional color design, rich atmospheric depth and professional collectible-card game key art. Portrait 2:3 composition. The subject must be the unmistakable focal point, with a clear readable silhouette and carefully rendered defining features. Compose the scene as a complete illustration that can be cropped slightly without losing the subject. Image only: no card mockup, frame, border, UI, typography, letters, numbers, logo, signature or watermark. Avoid machinery, gears, firearms and unrelated sci-fi technology.";
  const finish="Render the actual image described below; do not return an explanation, art direction notes, a storyboard or multiple concepts. Produce one cohesive finished illustration.";
  return {
    main: context+"\n\n"+style+"\n\n"+finish+"\nDepict the definitive base artwork for this exact card. Follow the visual concept faithfully and make the character, creature or object immediately recognizable. Establish a strong, purposeful pose and a fitting environment that supports the subject without competing with it. Preserve all defining anatomy, materials, colors and motifs stated in the card concept. This is the canonical visual identity that future variants must remain consistent with.",
    alternate: context+"\n\n"+style+"\n\n"+finish+"\nIMPORTANT: Use the card's finished BASE ARTWORK supplied alongside this prompt as the required visual reference/image input. This is not a request to invent a new interpretation from text alone. Create an alternate-art VARIATION of that exact base illustration. Keep the same character or subject, recognizable design, anatomy, proportions, signature details, materials, defining colors and visual identity. Build directly on the reference image, varying the artistic treatment, atmosphere, lighting, background details and composition while making it unmistakably the same artwork and subject. Do not replace, redesign or reinterpret the character, and do not contradict the base art. If no base-art reference image is attached, do not guess its appearance; request the reference image first.",
    secret: context+"\n\n"+style+"\n\n"+finish+"\nIMPORTANT: Use the card's finished BASE ARTWORK supplied alongside this prompt as the required visual reference/image input. This is a Secret Art VARIATION of that exact base illustration, not a new design. Preserve the same subject, anatomy, proportions, silhouette, signature details, materials, defining colors and visual identity from the reference. Elevate that artwork into a more premium, iconic and spectacular presentation through richer rendering, lighting, atmosphere, environmental storytelling, layered depth and intricate controlled magical effects. The result must remain clearly recognizable as a variation of the base art, not a different character design that loses its connection to the original. Do not change the subject, powers or lore. If no base-art reference image is attached, do not guess its appearance; request the reference image first."
  };
}
function setArtPromptFields(saved=null){
  const prompts=buildArtPrompts();
  document.getElementById("artPromptMain").value=saved?.main||prompts.main;
  document.getElementById("artPromptAlternate").value=saved?.alternate||prompts.alternate;
  document.getElementById("artPromptSecret").value=saved?.secret||prompts.secret;
  updateArtPromptAvailability();
}
function updateArtPromptAvailability(){
  const rarity=readField("cardRarity")||"Comum";
  const alt=canUseTreatment(rarity,"alternate-art"),secret=canUseTreatment(rarity,"secret-art");
  const altWrap=document.getElementById("artPromptAlternateWrap"),secretWrap=document.getElementById("artPromptSecretWrap");
  altWrap.classList.toggle("hidden",!alt);secretWrap.classList.toggle("hidden",!secret);
  document.getElementById("artPromptAlternate").disabled=!alt;
  document.getElementById("artPromptSecret").disabled=!secret;
  document.getElementById("artPromptAlternateEligibility").textContent=alt?"Elegível para "+rarity:"Não elegível";
  document.getElementById("artPromptSecretEligibility").textContent=secret?"Elegível para "+rarity:"Não elegível";
}
async function copyArtPrompt(id){
  const field=document.getElementById(id);
  if(!field||field.disabled)return;
  try{
    if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(field.value);
    else{field.focus();field.select();if(!document.execCommand("copy"))throw new Error("Cópia automática indisponível. Selecione e copie o texto manualmente.");}
    setEditorStatus("Prompt copiado. Você pode colá-lo no gerador de imagens.");
  }catch(error){field.focus();field.select();setEditorStatus(error.message||"Não foi possível copiar automaticamente; selecione o texto e copie manualmente.",true);}
}
function updateTreatmentControls(){
  const rarity=readField("cardRarity");const ceiling=boosterMaximum(readField("cardNumber"),ceilingForRarity(rarity));const ceilingIndex=treatmentLevels.indexOf(ceiling);
  const select=document.getElementById("cardTreatmentMaximum");
  for(const option of select.options){const index=treatmentLevels.indexOf(option.value);option.disabled=option.value!==""&&index>ceilingIndex;}
  if(treatmentLevels.indexOf(select.value)>ceilingIndex)select.value=ceiling;
  for(const [t,id] of [["full-art","FullArt"],["alternate-art","AlternateArt"],["secret-art","SecretArt"]]){
    const unavailable=!canUseTreatment(rarity,t);
    for(const suffix of ["File","Url"]){const input=document.getElementById("card"+id+suffix);input.disabled=unavailable;if(unavailable)input.title="Indisponível para a raridade "+rarity+" (máximo: "+treatmentLabels[ceiling]+").";else input.removeAttribute("title");}
    const preview=document.getElementById("card"+id+"Preview");const urlField=document.getElementById("card"+id+"Url");const fileField=document.getElementById("card"+id+"File");urlField.closest("label").classList.toggle("hidden",unavailable);fileField.closest("label").classList.toggle("hidden",unavailable);preview.parentElement.classList.toggle("hidden",unavailable);if(unavailable){delete pendingVariantImages[t];setField("card"+id+"Url","");fileField.value="";preview.removeAttribute("src");preview.classList.add("hidden");}
  }
  const note=document.querySelector("#cardTreatmentMaximum")?.parentElement?.querySelector(".note");if(note)note.textContent=hasPromoSecret({collector_number:readField("cardNumber")}) ? "A Arte Secreta desta carta é exclusiva da tiragem promocional." : "Limite da raridade "+rarity+": "+treatmentLabels[ceiling]+". Você pode escolher qualquer nível inferior, nunca superior.";
  updateArtPromptAvailability();
}
function boosterMaximum(number, maximum) {
  return maximum === "secret-art" && hasPromoSecret({collector_number:number}) ? "alternate-art" : maximum;
}
document.getElementById("cardNumber").addEventListener("input",updateTreatmentControls);
function clearCardForm() {
  editingIndex=null; pendingImageData=""; Object.keys(pendingVariantImages).forEach(key=>delete pendingVariantImages[key]);
  ["cardId","cardName","cardNumber","cardEditionNumber","cardSequenceNumber","cardCollection","cardEdition","cardLife","cardAttack","cardBaseAttackName","cardBaseAttackDamage","cardBaseAttackDescription","cardDescription","cardVisualDescription","cardFlavorText","cardAbilities","cardImageUrl","cardBoosterCollection","cardFullArtUrl","cardAlternateArtUrl","cardSecretArtUrl","artPromptMain","artPromptAlternate","artPromptSecret"].forEach(id=>setField(id,""));
  ["cardType","cardElement"].forEach(id=>setField(id,""));
  setField("cardRarity","Comum");
  setField("cardTreatmentMaximum","foil");document.getElementById("cardReverseHolo").checked=false;
  document.getElementById("cardBoosterEnabled").checked=false;document.getElementById("cardPromoNumbered").checked=false;
  document.getElementById("cardImageFile").value="";
  ["FullArt","AlternateArt","SecretArt"].forEach(id=>{document.getElementById("card"+id+"File").value="";const p=document.getElementById("card"+id+"Preview");p.src="";p.classList.add("hidden");});
  document.getElementById("cardImagePreview").src="";
  document.getElementById("cardImagePreview").classList.add("hidden");
  document.getElementById("saveCardBtn").textContent="Salvar carta";setArtPromptFields();updateTreatmentControls();
}
function fillCardForm(card,index) {
  editingIndex=index; pendingImageData="";
  setField("cardId",card.id);setField("cardName",card.name);setField("cardNumber",card.collector_number);
  setField("cardEditionNumber",card.edition_number);setField("cardSequenceNumber",card.card_number);
  setField("cardCollection",card.collection);setField("cardEdition",card.edition);
  setField("cardType",card.type);setField("cardElement",card.element);setField("cardRarity",card.rarity||"Comum");
  setField("cardLife",card.stats?.life);setField("cardAttack",card.stats?.attack);setField("cardBaseAttackName",card.base_attack?.name||"");setField("cardBaseAttackDamage",card.base_attack?.damage??card.stats?.attack??"");setField("cardBaseAttackDescription",card.base_attack?.description||"");
  setField("cardDescription",card.description||card.notes||"");
  setField("cardVisualDescription",card.visual_description||"");setField("cardFlavorText",card.flavor_text||"");
  setField("cardAbilities",JSON.stringify(card.abilities||[],null,2));
  setField("cardImageUrl",card.image_url||card.asset||"");
  const variants=card.visual_variants||[];
  for(const [t,id] of [["full-art","FullArt"],["alternate-art","AlternateArt"],["secret-art","SecretArt"]]){const v=variants.find(item=>item.treatment===t)||{};setField("card"+id+"Url",v.image_url||v.asset||"");const preview=document.getElementById("card"+id+"Preview");const src=v.image_url||v.asset||"";if(src){preview.src=src.startsWith("CARTAS/")?"../../"+src:src;preview.classList.remove("hidden");}else{preview.src="";preview.classList.add("hidden");}document.getElementById("card"+id+"File").value="";}
  setField("cardTreatmentMaximum",clampMaximumForRarity(card.rarity,card.booster?.maximum_treatment||""));document.getElementById("cardReverseHolo").checked=(card.booster?.treatments||[]).includes("reverse-holo");updateTreatmentControls();
  setField("cardBoosterCollection",card.booster?.collection||card.collection||"");
  document.getElementById("cardBoosterEnabled").checked=isBoosterEnabled(card);document.getElementById("cardPromoNumbered").checked=card.promo_numbered===true;
  const preview=document.getElementById("cardImagePreview");
  if(cardImage(card)){preview.src=cardImage(card);preview.classList.remove("hidden");}else{preview.src="";preview.classList.add("hidden");}
  document.getElementById("cardImageFile").value="";
  document.getElementById("saveCardBtn").textContent="Atualizar carta";
  showTab("cadastro");
  setArtPromptFields(card.art_prompts||null);
  document.getElementById("cardId").focus();
}
function cardImage(card){const source=card.image_url||card.asset||"";return source.startsWith("CARTAS/")?"../../"+source:source;}
function compareCollectorNumbers(a,b){
  const parse=card=>{
    const code=String(card.collector_number||"").trim();
    const match=/^(\d+)\/(\d+)$/.exec(code);
    if(match)return {valid:true,edition:Number(match[1]),number:Number(match[2]),raw:code};
    const rawEdition=card.edition_number,rawNumber=card.card_number;
    const hasParts=rawEdition!==null&&rawEdition!==undefined&&String(rawEdition).trim()!==""&&rawNumber!==null&&rawNumber!==undefined&&String(rawNumber).trim()!=="";
    const edition=hasParts?Number(rawEdition):NaN,number=hasParts?Number(rawNumber):NaN;
    if(Number.isSafeInteger(edition)&&Number.isSafeInteger(number)&&edition>=0&&number>=0)return {valid:true,edition,number,raw:code};
    return {valid:false,edition:Infinity,number:Infinity,raw:code};
  };
  const x=parse(a),y=parse(b);
  if(x.valid!==y.valid)return x.valid?-1:1;
  return x.edition-y.edition||x.number-y.number||x.raw.localeCompare(y.raw,"pt-BR",{numeric:true});
}
function orderedEditorCards(){
  return editorCards.map((card,index)=>({card,index})).sort((a,b)=>compareCollectorNumbers(a.card,b.card)||a.index-b.index);
}
function renderCardEditor() {
  const root=document.getElementById("cardEditorRows");root.replaceChildren();
  if(!editorCards.length){root.append(el("p",{class:"note",text:"Nenhuma carta cadastrada ainda."}));return;}
  orderedEditorCards().forEach(({card,index})=>{
    const row=el("div",{class:"card-row"});
    const image=cardImage(card);
    if(image){const img=el("img",{src:image,alt:"Arte de "+(card.name||"carta")});row.append(img);}
    else row.append(el("div",{class:"thumb",text:"IMG"}));
    const main=el("div",{class:"card-row-main"});
    main.append(el("strong",{text:(card.collector_number?card.collector_number+" · ":"")+(card.name||"Sem nome")}));
    main.append(el("div",{class:"note",text:[card.rarity,card.type,card.element].filter(Boolean).join(" · ")}));
    main.append(el("div",{class:"note",text:"Tratamento máximo: "+(treatmentLabels[card.booster.maximum_treatment]||"não definido")+" · Opções: "+(card.booster.treatments.map(t=>treatmentLabels[t]||t).join(", ")||"não definidas")}));
    if(!cardImage(card)){
      main.append(el("div",{class:"warning",text:"Sem arte-base cadastrada. Se esta carta for sorteada, a prévia e a impressão poderão exibir um espaço reservado."}));
    }
    const checkLabel=el("label",{class:"editor-check"});
    const check=el("input",{type:"checkbox"});check.checked=isBoosterEnabled(card);
    check.addEventListener("change",()=>{card.booster.enabled=check.checked;saveDraft();});
    checkLabel.append(check,el("span",{text:"Elegível para booster"}));main.append(checkLabel);
    row.append(main);
    const actions=el("div",{class:"card-row-actions"});
    const edit=el("button",{type:"button",class:"secondary",text:"Editar"});edit.addEventListener("click",()=>fillCardForm(card,index));
    const remove=el("button",{type:"button",class:"secondary",text:"Excluir"});remove.addEventListener("click",()=>{if(editingIndex===index)clearCardForm();editorCards.splice(index,1);saveDraft();renderCardEditor();});
    actions.append(edit,remove);row.append(actions);root.append(row);
  });
}
function saveCardFromForm() {
  try {
    const id=readField("cardId"),name=readField("cardName"),number=readField("cardNumber"),rarity=readField("cardRarity");
    if(!id||!name||!number)throw new Error("Preencha ID, nome e código/número de colecionador.");
    if(editorCards.some((c,i)=>c.id===id&&i!==editingIndex))throw new Error("Já existe uma carta com esse ID.");
    let abilities=[];
    const rawAbilities=readField("cardAbilities");
    if(rawAbilities){abilities=JSON.parse(rawAbilities);if(!Array.isArray(abilities))throw new Error("Habilidades precisa ser uma lista JSON.");}
    const type=readField("cardType");
    const baseAttackName=readField("cardBaseAttackName").trim();
    const baseAttackDamage=readField("cardBaseAttackDamage");
    const baseAttackDescription=readField("cardBaseAttackDescription").trim();
    if(type==="criatura"){
      if(!baseAttackName||baseAttackDamage===""||!baseAttackDescription)throw new Error("Toda criatura precisa de nome, dano e descrição para seu ataque base gratuito.");
      if(!Number.isInteger(Number(baseAttackDamage))||Number(baseAttackDamage)<0)throw new Error("O dano do ataque base deve ser um número inteiro igual ou maior que zero.");
      if(abilities.length>1)throw new Error("Uma criatura pode ter apenas um poder adicional além do ataque base.");
    }
    const maximumTreatment=boosterMaximum(number,clampMaximumForRarity(rarity,readField("cardTreatmentMaximum")));
    const treatments=treatmentsFromMaximum(maximumTreatment,document.getElementById("cardReverseHolo").checked);
    const imageUrl=pendingImageData||readField("cardImageUrl");
    const previousVariants=editingIndex!==null?(editorCards[editingIndex].visual_variants||[]):[];
    const visualVariants=previousVariants.filter(item=>!["full-art","alternate-art","secret-art"].includes(item.treatment));
    const rarityCeilingIndex=treatmentLevels.indexOf(ceilingForRarity(rarity));
    for(const [t,id] of [["full-art","FullArt"],["alternate-art","AlternateArt"],["secret-art","SecretArt"]]){if(!canUseTreatment(rarity,t)){if(pendingVariantImages[t]||readField("card"+id+"Url"))throw new Error("A raridade "+rarity+" não permite "+treatmentLabels[t]+". O limite é "+treatmentLabels[ceilingForRarity(rarity)]+".");continue;}const existing=previousVariants.find(item=>item.treatment===t)||{};const source=pendingVariantImages[t]||readField("card"+id+"Url")||existing.image_url||existing.asset||"";if(source)visualVariants.push({...existing,treatment:t,image_url:source});}
    const artPrompts={main:readField("artPromptMain"),alternate:canUseTreatment(rarity,"alternate-art")?readField("artPromptAlternate"):"",secret:canUseTreatment(rarity,"secret-art")?readField("artPromptSecret"):""};
    const card={
      ...(editingIndex!==null?editorCards[editingIndex]:{}),
      id,name,collector_number:number,
      edition_number:readField("cardEditionNumber"),
      card_number:readField("cardSequenceNumber"),
      collection:readField("cardCollection"),
      edition:readField("cardEdition"),
      type:readField("cardType"),
      element:readField("cardElement"),
      rarity,
      stats:{...(editingIndex!==null?editorCards[editingIndex].stats||{}:{}),...(readField("cardLife")!==""?{life:Number(readField("cardLife"))}:{}),...(type==="criatura"?{attack:Number(baseAttackDamage)}:(readField("cardAttack")!==""?{attack:Number(readField("cardAttack"))}:{}))},
      ...(type==="criatura"?{base_attack:{name:baseAttackName,damage:Number(baseAttackDamage),cost:0,cost_resource:null,description:baseAttackDescription}}:{}),
      abilities,
      description:readField("cardDescription"),
      visual_description:readField("cardVisualDescription"),
      flavor_text:readField("cardFlavorText"),
      art_prompts:artPrompts,
      ...(imageUrl?{image_url:imageUrl}:{}),
      ...(visualVariants.length?{visual_variants:visualVariants}:{}),
      booster:{enabled:document.getElementById("cardBoosterEnabled").checked,collection:readField("cardBoosterCollection"),maximum_treatment:maximumTreatment,treatments},
       promo_numbered:document.getElementById("cardPromoNumbered").checked
    };
    if(type!=="criatura")delete card.base_attack;
    if(!card.edition_number&&number.includes("/"))card.edition_number=number.split("/")[0];
    if(!card.card_number&&number.includes("/"))card.card_number=number.split("/")[1];
    if(card.booster.enabled&&(!maximumTreatment||!treatments.length))throw new Error("Escolha o tratamento máximo antes de habilitar a carta para boosters.");
    if(editingIndex===null)editorCards.push(card);else editorCards[editingIndex]=card;
    saveDraft();renderCardEditor();clearCardForm();
    setEditorStatus("Carta salva no rascunho local. Exporte o catálogo JSON para guardar ou versionar no GitHub.");
  } catch(error){setEditorStatus(error.message,true);}
}
function field(label,value,onChange,type="text") {
  const wrap=el("label",{class:"editor-field"});wrap.append(el("span",{text:label}));
  const input=el("input",{type,value:String(value??"")});
  input.addEventListener("input",()=>{onChange(input.value);saveDraft();});
  wrap.append(input);return wrap;
}
function renderSlotEditor() {
  const root=document.getElementById("slotEditorRows");root.replaceChildren();
  editorSlots.forEach((slot,index)=>{
    const panel=el("div",{class:"slot-editor"});panel.append(el("h3",{text:"Slot "+(index+1)}));
    const rarities=el("div",{class:"weight-grid"});
    rarityOptions.forEach(r=>{const input=el("input",{type:"number",min:"0",step:"any",placeholder:"0",value:slot.rarityWeights[r]??0});input.addEventListener("input",()=>{slot.rarityWeights[r]=Number(input.value);saveDraft();});const wrap=el("label",{class:"editor-field"});wrap.append(el("span",{text:r}),input);rarities.append(wrap);});
    panel.append(el("strong",{text:"Chance por raridade (%)"}),rarities);
    panel.append(el("strong",{text:"Pesos de tratamento"}));
    panel.append(el("p",{class:"note",text:"Tratamentos padrão: espaços 1–6 sem acabamento; espaço 7 tem 50% sem tratamento, 25% Foil e 25% Reverse Holo; espaço 8 garante Foil ou Reverse Holo. Reverse Holo permanece experimental."}));
    const treatments=el("div",{class:"treatment-rows"});
    Object.entries(slot.treatmentWeights).forEach(([name,weight])=>{
      const tr=el("div",{class:"treatment-row"});const nm=el("div",{class:"editor-field"});nm.append(el("span",{text:"Tratamento"}),el("strong",{text:treatmentLabels[name]||name}));tr.append(nm);
      tr.append(field("Peso",weight,v=>slot.treatmentWeights[name]=Number(v),"number"));
      const rm=el("button",{type:"button",class:"secondary",text:"Remover"});rm.addEventListener("click",()=>{delete slot.treatmentWeights[name];saveDraft();renderSlotEditor();});tr.append(rm);treatments.append(tr);
    });
    panel.append(treatments);
    root.append(panel);
  });
}
function downloadJson(data,name) {
  const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=el("a",{href:url,download:name});a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function validateEditor() {
  if(!editorCards.length)throw new Error("Adicione ou importe ao menos uma carta.");
  if(editorCards.some(c=>!String(c.id||"").trim()||!String(c.name||"").trim()||!String(c.collector_number||"").trim()))throw new Error("Todas as cartas precisam de ID, nome e número de colecionador.");
  const ids=editorCards.map(c=>String(c.id).trim());if(new Set(ids).size!==ids.length)throw new Error("Há IDs duplicados.");
  if(editorCards.some(c=>!rarityOptions.includes(c.rarity)||c.booster.enabled&&(!c.booster.maximum_treatment||!c.booster.treatments.length||!c.booster.collection)))throw new Error("Cada carta elegível precisa de raridade, coleção e tratamento máximo definido.");
  if(!editorSparkha.id.trim()||!editorSparkha.name.trim())throw new Error("Preencha ID e nome da Fagulha.");
  editorSlots.forEach((slot,i)=>{for(const [label,weights] of [["raridade",slot.rarityWeights],["tratamento",slot.treatmentWeights]]){const values=Object.values(weights||{});if(!values.some(v=>Number.isFinite(v)&&v>0))throw new Error("Configure ao menos um peso positivo de "+label+" no slot "+(i+1)+".");if(values.some(v=>!Number.isFinite(v)||v<0))throw new Error("Peso inválido no slot "+(i+1)+".");if(label==="tratamento"&&Object.keys(weights||{}).some(key=>!supportedTreatments.has(key)))throw new Error("Tratamento desconhecido na configuração do slot "+(i+1)+".");}});
}
async function importJson(file,kind) {
  if(!file)return;
  try {
    const data=JSON.parse(await file.text());
    if(kind==="cards"){
      const cards=Array.isArray(data)?data:data.cards;if(!Array.isArray(cards))throw new Error("O catálogo precisa ser um array ou conter cards.");
      editorCards.splice(0,editorCards.length,...cards.map(normalizeCard));renderCardEditor();
    } else if(kind==="config"){
      if(Array.isArray(data.slots)&&data.slots.length===7)data.slots.unshift({rarityWeights:defaultRarityWeights[0],treatmentWeights:defaultTreatmentWeights[0]});
      if(!Array.isArray(data.slots)||data.slots.length!==8)throw new Error("A configuração precisa ter exatamente oito slots.");
      data.slots.forEach((s,i)=>{editorSlots[i].rarityWeights=Object.fromEntries(Object.entries(s.rarityWeights||{}).map(([k,v])=>[k,Number(v)]));editorSlots[i].treatmentWeights=Object.fromEntries(Object.entries(s.treatmentWeights||{}).map(([k,v])=>[k,Number(v)]));});renderSlotEditor();
    } else {
      if(!data||typeof data.id!=="string"||typeof data.name!=="string")throw new Error("A Fagulha precisa ter id e name como texto.");
      editorSparkha={id:data.id,name:data.name};setField("sparkId",data.id);setField("sparkName",data.name);
    }
    saveDraft();setEditorStatus("Importação concluída. Confira os dados antes de usar no gerador.");
  } catch(error){setEditorStatus(error.message,true);}
}
document.querySelectorAll("[data-tab]").forEach(button=>button.addEventListener("click",()=>showTab(button.dataset.tab)));

// Importação em lote: associa arquivos ao caminho de arte já registrado no catálogo.
let batchArtUndoSnapshot=null;
function batchArtBasename(path){
  if(!path)return "";
  try{return decodeURIComponent(String(path).split(/[?#]/)[0].split("/").pop()).toLowerCase();}
  catch{return String(path).split("/").pop().toLowerCase();}
}
function batchArtTargets(){
  const targets=[];
  for(const card of editorCards){
    const base=card.asset||card.image_url;
    if(base)targets.push({card,kind:"base",name:batchArtBasename(base),label:(card.collector_number||card.name)+" · arte principal"});
    for(const variant of card.visual_variants||[]){
      const path=variant.asset||variant.image_url;
      if(path)targets.push({card,variant,kind:"variant",name:batchArtBasename(path),label:(card.collector_number||card.name)+" · "+(treatmentLabels[variant.treatment]||variant.treatment||"variante")});
    }
  }
  return targets;
}
async function batchArtFileData(file){
  return await new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(String(reader.result));
    reader.onerror=()=>reject(reader.error||new Error("Não foi possível ler "+file.name));
    reader.readAsDataURL(file);
  });
}
async function previewBatchArtImport(files){
  const out=document.getElementById("batchArtPreview");
  const undo=document.getElementById("batchArtUndo");
  if(!files.length){out.textContent="Nenhum arquivo selecionado.";return;}
  try{
    const targets=batchArtTargets(),byName=new Map();
    for(const target of targets){
      if(!byName.has(target.name))byName.set(target.name,[]);
      byName.get(target.name).push(target);
    }
    const matches=[],unknown=[],ambiguous=[];
    for(const file of files){
      if(!file.type.startsWith("image/")){unknown.push(file.name+" (não é imagem)");continue;}
      const found=byName.get(file.name.toLowerCase())||[];
      if(found.length===1)matches.push({file,target:found[0]});
      else if(found.length>1)ambiguous.push(file.name+" (nome associado a mais de uma arte)");
      else unknown.push(file.name+" (sem correspondência)");
    }
    if(!matches.length){
      out.textContent="Nenhuma correspondência segura encontrada.\n"+[...unknown,...ambiguous].join("\n");
      return;
    }
    const summary=matches.map(({file,target})=>file.name+" → "+target.label);
    const ignored=[...unknown,...ambiguous];
    if(!window.confirm("Prévia da substituição ("+matches.length+" arquivo(s)):\n\n"+summary.join("\n")+"\n\n"+(ignored.length?"Ignorados:\n"+ignored.join("\n")+"\n\n":"")+"Aplicar estas substituições no editor? O catálogo no GitHub ainda não será alterado."))return;
    batchArtUndoSnapshot=editorCards.map(card=>structuredClone(card));
    for(const {file,target} of matches){
      const data=await batchArtFileData(file);
      if(target.kind==="base")target.card.image_url=data;
      else target.variant.image_url=data;
    }
    await saveDraft();renderCardEditor();
    undo.disabled=false;
    out.textContent="Substituições aplicadas ao editor: "+matches.length+".\n"+summary.join("\n")+"\n\n"+(ignored.length?"Arquivos ignorados:\n"+ignored.join("\n"):"Nenhum arquivo ignorado.")+"\n\nPara gravar as artes no repositório, clique em “Salvar catálogo no GitHub”.";
    setEditorStatus(matches.length+" arte(s) substituída(s) no editor. Revise e salve o catálogo no GitHub quando estiver pronto.");
  }catch(error){out.textContent="Falha na importação: "+(error.message||error);setEditorStatus("Falha na importação em lote: "+(error.message||error),true);}
}
function undoBatchArtImport(){
  if(!batchArtUndoSnapshot)return;
  editorCards.splice(0,editorCards.length,...batchArtUndoSnapshot.map(normalizeCard));
  batchArtUndoSnapshot=null;
  document.getElementById("batchArtUndo").disabled=true;
  document.getElementById("batchArtPreview").textContent="Substituições desfeitas no editor. O catálogo do GitHub não foi alterado.";
  saveDraft();renderCardEditor();setEditorStatus("Importação em lote desfeita.");
}

document.getElementById("saveCardBtn").addEventListener("click",saveCardFromForm);
document.getElementById("githubLoadBtn").addEventListener("click",loadGithubCatalog);
document.getElementById("githubToken").addEventListener("input",e=>persistGithubToken(e.target.value.trim()));
document.getElementById("githubClearTokenBtn").addEventListener("click",()=>{document.getElementById("githubToken").value="";persistGithubToken("");githubStatus("Token apagado deste navegador.");});
document.getElementById("githubSaveBtn").addEventListener("click",saveGithubCatalog);
document.getElementById("clearCardBtn").addEventListener("click",clearCardForm);
document.getElementById("addCardBtn")?.addEventListener("click",()=>{clearCardForm();showTab("cadastro");document.getElementById("cardId").focus();});
document.getElementById("cardRarity").addEventListener("change",updateTreatmentControls);
document.getElementById("refreshArtPromptsBtn").addEventListener("click",()=>{setArtPromptFields();setEditorStatus("Prompts atualizados com os dados atuais da carta. Revise e salve para manter suas edições.");});
document.querySelectorAll(".copy-art-prompt").forEach(button=>button.addEventListener("click",()=>copyArtPrompt(button.dataset.prompt)));
document.getElementById("cardImageFile").addEventListener("change",async e=>{
  const file=e.target.files[0];if(!file)return;
  if(!file.type.startsWith("image/"))return setEditorStatus("Selecione um arquivo de imagem.",true);
  pendingImageData=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result));reader.onerror=reject;reader.readAsDataURL(file);});
  const preview=document.getElementById("cardImagePreview");preview.src=pendingImageData;preview.classList.remove("hidden");
  setField("cardImageUrl","");setEditorStatus("Imagem carregada. Ela será incorporada ao JSON exportado; para manter o arquivo de arte separado no Git, use também o campo de caminho/URL.");
});
document.getElementById("cardImageUrl").addEventListener("input",e=>{
  pendingImageData="";const preview=document.getElementById("cardImagePreview");
  if(e.target.value){preview.src=e.target.value;preview.classList.remove("hidden");}else preview.classList.add("hidden");
});
for(const [t,id] of [["full-art","FullArt"],["alternate-art","AlternateArt"],["secret-art","SecretArt"]]){
  document.getElementById("card"+id+"File").addEventListener("change",async e=>{
    const file=e.target.files[0];if(!file)return;
    if(!file.type.startsWith("image/"))return setEditorStatus("Selecione um arquivo de imagem.",true);
    if(!canUseTreatment(readField("cardRarity"),t)){e.target.value="";return setEditorStatus("A raridade "+readField("cardRarity")+" não permite "+treatmentLabels[t]+". Máximo: "+treatmentLabels[ceilingForRarity(readField("cardRarity"))]+".",true);}
    pendingVariantImages[t]=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result));reader.onerror=reject;reader.readAsDataURL(file);});
    const preview=document.getElementById("card"+id+"Preview");preview.src=pendingVariantImages[t];preview.classList.remove("hidden");
    setField("card"+id+"Url","");saveDraft();setEditorStatus("Arte "+t+" carregada. Salve a carta para incorporá-la ao catálogo.");
  });
  document.getElementById("card"+id+"Url").addEventListener("input",e=>{
    delete pendingVariantImages[t];const preview=document.getElementById("card"+id+"Preview");
    if(e.target.value&&!canUseTreatment(readField("cardRarity"),t)){e.target.value="";preview.removeAttribute("src");preview.classList.add("hidden");return setEditorStatus("A raridade "+readField("cardRarity")+" não permite "+treatmentLabels[t]+". Máximo: "+treatmentLabels[ceilingForRarity(readField("cardRarity"))]+".",true);}if(e.target.value){preview.src=e.target.value.startsWith("CARTAS/")?"../../"+e.target.value:e.target.value;preview.classList.remove("hidden");}else preview.classList.add("hidden");
  });
}
document.getElementById("sparkId").addEventListener("input",e=>{editorSparkha.id=e.target.value.trim();saveDraft();});
document.getElementById("sparkName").addEventListener("input",e=>{editorSparkha.name=e.target.value.trim();saveDraft();});
document.getElementById("exportCatalogBtn").addEventListener("click",()=>{
  try{if(!editorCards.length)throw new Error("Cadastre ou importe ao menos uma carta.");if(editorCards.some(c=>!c.id||!c.name||!c.collector_number))throw new Error("Todas as cartas precisam de ID, nome e número de colecionador.");const ids=editorCards.map(c=>c.id);if(new Set(ids).size!==ids.length)throw new Error("Há IDs duplicados.");downloadJson({schema_version:1,status:"rascunho_de_catalogo",cards:orderedEditorCards().map(item=>item.card)},"catalogo-cartas.json");setEditorStatus("Catálogo exportado. Revise antes de substituir ou enviar ao repositório oficial.");}catch(e){setEditorStatus(e.message,true);}
});
document.getElementById("exportConfigBtn").addEventListener("click",()=>{
  try{editorSlots.forEach((s,i)=>{if(!Object.values(s.rarityWeights).some(v=>v>0)||!Object.values(s.treatmentWeights).some(v=>v>0))throw new Error("Configure pesos positivos de raridade e tratamento no slot "+(i+1)+".");});downloadJson({status:"PROPOSTA / configurar e aprovar odds",slots:editorSlots},"configuracao-booster-7-slots.json");}catch(e){setEditorStatus(e.message,true);}
});
document.getElementById("exportSparkBtn").addEventListener("click",()=>{if(!editorSparkha.id.trim()||!editorSparkha.name.trim())return setEditorStatus("Preencha ID e nome da Fagulha.",true);downloadJson(editorSparkha,"fagulha.json");});
document.getElementById("useEditorDataBtn").addEventListener("click",()=>{
  try{
    validateEditor();
    document.dispatchEvent(new CustomEvent("booster-editor-data",{detail:{
      cards:orderedEditorCards().map(({card:c})=>({...c,id:c.id.trim(),name:c.name.trim(),booster:{...c.booster,treatments:[...c.booster.treatments]}})),
      config:{status:"PROPOSTA / distribuição padrão de raridade crescente e tratamentos de protótipo",slots:editorSlots.map(s=>({rarityWeights:{...s.rarityWeights},treatmentWeights:{...s.treatmentWeights}}))},
      sparkha:{...editorSparkha}
    }}));
    setEditorStatus("Dados enviados ao gerador. A distribuição padrão de raridade e tratamentos está aplicada; confira a quantidade de cartas elegíveis.");
  }catch(error){setEditorStatus(error.message,true);}
});
document.getElementById("importCatalogEditor").addEventListener("change",e=>importJson(e.target.files[0],"cards"));
document.getElementById("importConfigEditor").addEventListener("change",e=>importJson(e.target.files[0],"config"));
document.getElementById("importSparkEditor").addEventListener("change",e=>importJson(e.target.files[0],"spark"));
document.getElementById("resetOddsBtn").addEventListener("click",resetDefaultSlots);
restoreDraft().then(()=>{
  applyDefaultSlots();setField("sparkId",editorSparkha.id);setField("sparkName",editorSparkha.name);
  renderCardEditor();renderSlotEditor();clearCardForm();updateTreatmentControls();
  document.dispatchEvent(new CustomEvent("booster-editor-config",{detail:{config:{
    status:"PROPOSTA / configuração salva no editor",
    slots:editorSlots.map(slot=>({rarityWeights:{...slot.rarityWeights},treatmentWeights:{...slot.treatmentWeights}}))
  }}}));
  setEditorStatus(editorCards.length?"Rascunho recuperado do armazenamento persistente.":"Cadastro pronto. Nenhuma carta foi criada automaticamente.");
}).catch(error=>setEditorStatus("Falha ao recuperar o rascunho: "+(error?.message||error),true));
restoreGithubToken();
document.getElementById("batchArtFiles").addEventListener("change",event=>previewBatchArtImport([...event.target.files||[]]));
document.getElementById("batchArtUndo").addEventListener("click",undoBatchArtImport);
