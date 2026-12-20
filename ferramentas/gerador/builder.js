// Editor visual de cartas e configurações de booster. Rascunho local neste navegador.
const rarityOptions = ["Comum", "Incomum", "Rara", "Épica", "Lendária"];
const STORAGE_KEY = "tcg-booster-editor-draft-v2";
const editorCards = [];
const editorSlots = Array.from({length:7}, () => ({rarityWeights:{}, treatmentWeights:{}}));
let editorSparkha = {id:"", name:""};
let editingIndex = null;
let pendingImageData = "";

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
  try { localStorage.setItem(STORAGE_KEY,JSON.stringify({cards:editorCards,slots:editorSlots,sparkha:editorSparkha})); }
  catch { setEditorStatus("O rascunho excedeu o espaço local disponível. Exporte o catálogo JSON para guardar os dados.",true); }
}
function restoreDraft() {
  try {
    const saved=JSON.parse(localStorage.getItem(STORAGE_KEY)||"null");
    if(!saved)return;
    if(Array.isArray(saved.cards)) editorCards.push(...saved.cards.map(normalizeCard));
    if(Array.isArray(saved.slots)&&saved.slots.length===7) saved.slots.forEach((s,i)=>Object.assign(editorSlots[i],s));
    if(saved.sparkha&&typeof saved.sparkha==="object") editorSparkha={id:String(saved.sparkha.id||""),name:String(saved.sparkha.name||"")};
  } catch { localStorage.removeItem(STORAGE_KEY); }
}
function normalizeCard(card) {
  const c={...card};
  c.stats={...(card.stats||{})};
  c.abilities=Array.isArray(card.abilities)?card.abilities:[];
  c.booster={enabled:card.booster?.enabled===true,collection:card.booster?.collection??card.collection??"",treatments:Array.isArray(card.booster?.treatments)?[...card.booster.treatments]:[]};
  return c;
}
function readField(id){return document.getElementById(id).value.trim();}
function setField(id,value){document.getElementById(id).value=value??"";}
function showTab(name) {
  document.querySelectorAll("[data-tab-panel]").forEach(p=>p.classList.toggle("hidden",p.dataset.tabPanel!==name));
  document.querySelectorAll("[data-tab]").forEach(b=>{const active=b.dataset.tab===name;b.classList.toggle("active",active);b.classList.toggle("secondary",!active);});
}
function clearCardForm() {
  editingIndex=null; pendingImageData="";
  ["cardId","cardName","cardNumber","cardEditionNumber","cardSequenceNumber","cardCollection","cardEdition","cardLife","cardAttack","cardDescription","cardAbilities","cardImageUrl","cardTreatments","cardBoosterCollection"].forEach(id=>setField(id,""));
  ["cardType","cardElement"].forEach(id=>setField(id,""));
  setField("cardRarity","Comum");
  document.getElementById("cardBoosterEnabled").checked=false;
  document.getElementById("cardImageFile").value="";
  document.getElementById("cardImagePreview").src="";
  document.getElementById("cardImagePreview").classList.add("hidden");
  document.getElementById("saveCardBtn").textContent="Salvar carta";
}
function fillCardForm(card,index) {
  editingIndex=index; pendingImageData="";
  setField("cardId",card.id);setField("cardName",card.name);setField("cardNumber",card.collector_number);
  setField("cardEditionNumber",card.edition_number);setField("cardSequenceNumber",card.card_number);
  setField("cardCollection",card.collection);setField("cardEdition",card.edition);
  setField("cardType",card.type);setField("cardElement",card.element);setField("cardRarity",card.rarity||"Comum");
  setField("cardLife",card.stats?.life);setField("cardAttack",card.stats?.attack);
  setField("cardDescription",card.description||card.notes||"");
  setField("cardAbilities",JSON.stringify(card.abilities||[],null,2));
  setField("cardImageUrl",card.image_url||card.asset||"");
  setField("cardTreatments",(card.booster?.treatments||[]).join(", "));
  setField("cardBoosterCollection",card.booster?.collection||card.collection||"");
  document.getElementById("cardBoosterEnabled").checked=card.booster?.enabled===true;
  const preview=document.getElementById("cardImagePreview");
  if(cardImage(card)){preview.src=cardImage(card);preview.classList.remove("hidden");}else{preview.src="";preview.classList.add("hidden");}
  document.getElementById("cardImageFile").value="";
  document.getElementById("saveCardBtn").textContent="Atualizar carta";
  showTab("cadastro");
  document.getElementById("cardId").focus();
}
function cardImage(card){return card.image_url||card.asset||card.visual_variants?.find(v=>v.asset)?.asset||"";}
function renderCardEditor() {
  const root=document.getElementById("cardEditorRows");root.replaceChildren();
  if(!editorCards.length){root.append(el("p",{class:"note",text:"Nenhuma carta cadastrada ainda."}));return;}
  editorCards.forEach((card,index)=>{
    const row=el("div",{class:"card-row"});
    const image=cardImage(card);
    if(image){const img=el("img",{src:image,alt:"Arte de "+(card.name||"carta")});row.append(img);}
    else row.append(el("div",{class:"thumb",text:"IMG"}));
    const main=el("div",{class:"card-row-main"});
    main.append(el("strong",{text:(card.collector_number?card.collector_number+" · ":"")+(card.name||"Sem nome")}));
    main.append(el("div",{class:"note",text:[card.rarity,card.type,card.element].filter(Boolean).join(" · ")}));
    main.append(el("div",{class:"note",text:"Tratamentos: "+(card.booster.treatments.join(", ")||"não definidos")}));
    const checkLabel=el("label",{class:"editor-check"});
    const check=el("input",{type:"checkbox"});check.checked=card.booster.enabled;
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
    const treatments=readField("cardTreatments").split(",").map(x=>x.trim()).filter(Boolean);
    const imageUrl=pendingImageData||readField("cardImageUrl");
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
      stats:{...(editingIndex!==null?editorCards[editingIndex].stats||{}:{}),...(readField("cardLife")!==""?{life:Number(readField("cardLife"))}:{}),...(readField("cardAttack")!==""?{attack:Number(readField("cardAttack"))}:{})},
      abilities,
      description:readField("cardDescription"),
      ...(imageUrl?{image_url:imageUrl}:{}),
      booster:{enabled:document.getElementById("cardBoosterEnabled").checked,collection:readField("cardBoosterCollection"),treatments}
    };
    if(!card.edition_number&&number.includes("/"))card.edition_number=number.split("/")[0];
    if(!card.card_number&&number.includes("/"))card.card_number=number.split("/")[1];
    if(card.booster.enabled&&!treatments.length)throw new Error("Defina ao menos um tratamento permitido antes de habilitar a carta para boosters.");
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
    panel.append(el("strong",{text:"Pesos de raridade"}),rarities);
    panel.append(el("strong",{text:"Pesos de tratamento"}));
    panel.append(el("p",{class:"note",text:"Os nomes precisam corresponder exatamente aos tratamentos permitidos nas cartas. Pesos relativos; não são odds aprovadas."}));
    const treatments=el("div",{class:"treatment-rows"});
    Object.entries(slot.treatmentWeights).forEach(([name,weight])=>{
      const tr=el("div",{class:"treatment-row"});const nm=el("div",{class:"editor-field"});nm.append(el("span",{text:"Tratamento"}),el("strong",{text:name}));tr.append(nm);
      tr.append(field("Peso",weight,v=>slot.treatmentWeights[name]=Number(v),"number"));
      const rm=el("button",{type:"button",class:"secondary",text:"Remover"});rm.addEventListener("click",()=>{delete slot.treatmentWeights[name];saveDraft();renderSlotEditor();});tr.append(rm);treatments.append(tr);
    });
    panel.append(treatments);
    const add=el("button",{type:"button",class:"secondary",text:"Adicionar tratamento"});add.addEventListener("click",()=>{const name=prompt("Nome exato do tratamento:");if(!name||!name.trim())return;const key=name.trim();if(Object.hasOwn(slot.treatmentWeights,key))return alert("Esse tratamento já existe.");slot.treatmentWeights[key]=0;saveDraft();renderSlotEditor();});
    panel.append(add);root.append(panel);
  });
}
function downloadJson(data,name) {
  const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=el("a",{href:url,download:name});a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function validateEditor() {
  if(!editorCards.length)throw new Error("Adicione ou importe ao menos uma carta.");
  if(editorCards.some(c=>!String(c.id||"").trim()||!String(c.name||"").trim()||!String(c.collector_number||"").trim()))throw new Error("Todas as cartas precisam de ID, nome e número de colecionador.");
  const ids=editorCards.map(c=>String(c.id).trim());if(new Set(ids).size!==ids.length)throw new Error("Há IDs duplicados.");
  if(editorCards.some(c=>!rarityOptions.includes(c.rarity)||c.booster.enabled&&(!c.booster.treatments.length||!c.booster.collection)))throw new Error("Cada carta elegível precisa de raridade, coleção e tratamentos permitidos.");
  if(!editorSparkha.id.trim()||!editorSparkha.name.trim())throw new Error("Preencha ID e nome da Fagulha.");
  editorSlots.forEach((slot,i)=>{for(const [label,weights] of [["raridade",slot.rarityWeights],["tratamento",slot.treatmentWeights]]){const values=Object.values(weights||{});if(!values.some(v=>Number.isFinite(v)&&v>0))throw new Error("Configure ao menos um peso positivo de "+label+" no slot "+(i+1)+".");if(values.some(v=>!Number.isFinite(v)||v<0))throw new Error("Peso inválido no slot "+(i+1)+".");}});
}
async function importJson(file,kind) {
  if(!file)return;
  try {
    const data=JSON.parse(await file.text());
    if(kind==="cards"){
      const cards=Array.isArray(data)?data:data.cards;if(!Array.isArray(cards))throw new Error("O catálogo precisa ser um array ou conter cards.");
      editorCards.splice(0,editorCards.length,...cards.map(normalizeCard));renderCardEditor();
    } else if(kind==="config"){
      if(!Array.isArray(data.slots)||data.slots.length!==7)throw new Error("A configuração precisa ter exatamente sete slots.");
      data.slots.forEach((s,i)=>{editorSlots[i].rarityWeights=Object.fromEntries(Object.entries(s.rarityWeights||{}).map(([k,v])=>[k,Number(v)]));editorSlots[i].treatmentWeights=Object.fromEntries(Object.entries(s.treatmentWeights||{}).map(([k,v])=>[k,Number(v)]));});renderSlotEditor();
    } else {
      if(!data||typeof data.id!=="string"||typeof data.name!=="string")throw new Error("A Fagulha precisa ter id e name como texto.");
      editorSparkha={id:data.id,name:data.name};setField("sparkId",data.id);setField("sparkName",data.name);
    }
    saveDraft();setEditorStatus("Importação concluída. Confira os dados antes de usar no gerador.");
  } catch(error){setEditorStatus(error.message,true);}
}
document.querySelectorAll("[data-tab]").forEach(button=>button.addEventListener("click",()=>showTab(button.dataset.tab)));
document.getElementById("saveCardBtn").addEventListener("click",saveCardFromForm);
document.getElementById("clearCardBtn").addEventListener("click",clearCardForm);
document.getElementById("addCardBtn")?.addEventListener("click",()=>{clearCardForm();showTab("cadastro");document.getElementById("cardId").focus();});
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
document.getElementById("sparkId").addEventListener("input",e=>{editorSparkha.id=e.target.value.trim();saveDraft();});
document.getElementById("sparkName").addEventListener("input",e=>{editorSparkha.name=e.target.value.trim();saveDraft();});
document.getElementById("exportCatalogBtn").addEventListener("click",()=>{
  try{if(!editorCards.length)throw new Error("Cadastre ou importe ao menos uma carta.");if(editorCards.some(c=>!c.id||!c.name||!c.collector_number))throw new Error("Todas as cartas precisam de ID, nome e número de colecionador.");const ids=editorCards.map(c=>c.id);if(new Set(ids).size!==ids.length)throw new Error("Há IDs duplicados.");downloadJson({schema_version:1,status:"rascunho_de_catalogo",cards:editorCards},"catalogo-cartas.json");setEditorStatus("Catálogo exportado. Revise antes de substituir ou enviar ao repositório oficial.");}catch(e){setEditorStatus(e.message,true);}
});
document.getElementById("exportConfigBtn").addEventListener("click",()=>{
  try{editorSlots.forEach((s,i)=>{if(!Object.values(s.rarityWeights).some(v=>v>0)||!Object.values(s.treatmentWeights).some(v=>v>0))throw new Error("Configure pesos positivos de raridade e tratamento no slot "+(i+1)+".");});downloadJson({status:"PROPOSTA / configurar e aprovar odds",slots:editorSlots},"configuracao-booster-7-slots.json");}catch(e){setEditorStatus(e.message,true);}
});
document.getElementById("exportSparkBtn").addEventListener("click",()=>{if(!editorSparkha.id.trim()||!editorSparkha.name.trim())return setEditorStatus("Preencha ID e nome da Fagulha.",true);downloadJson(editorSparkha,"fagulha.json");});
document.getElementById("useEditorDataBtn").addEventListener("click",()=>{
  try{
    validateEditor();
    document.dispatchEvent(new CustomEvent("booster-editor-data",{detail:{
      cards:editorCards.map(c=>({...c,id:c.id.trim(),name:c.name.trim(),booster:{...c.booster,treatments:[...c.booster.treatments]}})),
      config:{status:"PROPOSTA / odds configuráveis",slots:editorSlots.map(s=>({rarityWeights:{...s.rarityWeights},treatmentWeights:{...s.treatmentWeights}}))},
      sparkha:{...editorSparkha}
    }}));
    setEditorStatus("Dados enviados ao gerador. A elegibilidade foi definida carta por carta; probabilidades continuam configuráveis.");
  }catch(error){setEditorStatus(error.message,true);}
});
document.getElementById("importCatalogEditor").addEventListener("change",e=>importJson(e.target.files[0],"cards"));
document.getElementById("importConfigEditor").addEventListener("change",e=>importJson(e.target.files[0],"config"));
document.getElementById("importSparkEditor").addEventListener("change",e=>importJson(e.target.files[0],"spark"));
restoreDraft();setField("sparkId",editorSparkha.id);setField("sparkName",editorSparkha.name);
renderCardEditor();renderSlotEditor();clearCardForm();
setEditorStatus(editorCards.length?"Rascunho local recuperado automaticamente.":"Cadastro pronto. Nenhuma carta foi criada automaticamente.");
