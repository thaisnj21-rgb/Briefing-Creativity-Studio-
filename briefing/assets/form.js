/* Formulário de briefing Creativity: as respostas NÃO ficam salvas neste site.
   A cliente envia tudo pelo WhatsApp da Thaís, que salva no painel dela no Claude. */
(()=>{
const C = window.BRIEF;
const WA = "5575982447993", WA_TXT = "(75) 9 8244-7993";
const S = C.S, F = S.flatMap(s=>s.f);
const $ = id=>document.getElementById(id);
const esc = v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const multi = f=>f.ty==="chips"||f.ty==="checks";
const filled = x=>Array.isArray(x)?x.length>0:!!x;
const form = $("form");
const ss=(()=>{try{return window.sessionStorage}catch(e){return null}})();
try{localStorage.removeItem(C.draft)}catch(e){}

form.innerHTML = S.map((s,i)=>`<section class="step"><div class="st"><span>${i+1}</span><h2>${s.t}</h2></div>`+
 s.f.map(f=>{
  const lab=`${f.q?`<span class="qn">${f.q}.</span> `:""}${f.l}${f.req?' <em>*</em>':''}`, h=f.h?`<p class="hint">${f.h}</p>`:"";
  const er=`<p class="err">${multi(f)||f.ty==="radio"?"Escolha uma opção.":"Preencha este campo. Se não souber, escreva “Preciso de orientação”."}</p>`;
  let c;
  if(f.ty==="area") c=`<textarea id="f_${f.k}" name="${f.k}"></textarea>`;
  else if(f.ty==="file") c=`<div class="up"><label class="btn ghost sm" for="f_${f.k}">Escolher arquivo</label><input type="file" id="f_${f.k}" accept="${f.accept}" class="vh"><span id="upName">Nenhum arquivo escolhido</span><button type="button" class="x" id="upX" hidden aria-label="Remover arquivo">Remover</button></div>`;
  else if(f.ty==="chips") c=`<div class="chips" data-k="${f.k}" data-max="${f.max}">${f.o.map(o=>`<button type="button" aria-pressed="false">${o}</button>`).join("")}</div>`;
  else if(f.ty==="radio"||f.ty==="checks") c=`<div class="opts ${f.o.length>5?'two':''}">${f.o.map(o=>`<label class="opt"><input type="${f.ty==="radio"?"radio":"checkbox"}" name="${f.k}" value="${o}"><span>${o}</span></label>`).join("")}</div>`;
  else c=`<input type="${f.ty}" id="f_${f.k}" name="${f.k}" ${f.ty==="tel"?'inputmode="tel"':""} ${f.ph?`placeholder="${f.ph}"`:""} autocomplete="${{nome:"name",whatsapp:"tel",cidade:"address-level2"}[f.k]||"off"}">`;
  const g=f.ty==="chips"||f.ty==="radio"||f.ty==="checks";
  return `<div class="f" data-f="${f.k}">${g?`<p class="l">${lab}</p>`:`<label class="l" for="f_${f.k}">${lab}</label>`}${h}${c}${er}</div>`;
 }).join("")+`</section>`).join("")+
 `<div class="send"><p>Ao tocar em enviar, o WhatsApp abre com suas respostas prontas. É só enviar a mensagem.</p><button class="btn" type="submit" id="go">Enviar briefing</button></div>`;

let upFile=null;
function read(){
  const v={};
  for(const f of F){
    if(f.ty==="chips") v[f.k]=[...form.querySelectorAll(`[data-k="${f.k}"] [aria-pressed=true]`)].map(b=>b.textContent);
    else if(f.ty==="checks") v[f.k]=[...form.querySelectorAll(`input[name="${f.k}"]:checked`)].map(i=>i.value);
    else if(f.ty==="radio") v[f.k]=form.querySelector(`input[name="${f.k}"]:checked`)?.value||"";
    else if(f.ty==="file") v[f.k]=upFile?upFile.name:"";
    else v[f.k]=form.elements[f.k].value.trim();
  }
  return v;
}
function fill(v){
  for(const f of F){ const x=v[f.k]; if(x==null||f.ty==="file") continue;
    if(f.ty==="chips") form.querySelectorAll(`[data-k="${f.k}"] button`).forEach(b=>b.setAttribute("aria-pressed",x.includes(b.textContent)));
    else if(f.ty==="checks"||f.ty==="radio") form.querySelectorAll(`input[name="${f.k}"]`).forEach(i=>i.checked=[].concat(x).includes(i.value));
    else form.elements[f.k].value=x;
  }
}
function progress(){
  const v=read(); let n=0;
  S.forEach(s=>{ if(s.f.some(f=>filled(v[f.k]))) n++; });
  $("pTxt").textContent=`${n} de ${S.length} etapas`; $("pBar").style.width=(n/S.length*100)+"%";
  try{ss&&ss.setItem(C.draft,JSON.stringify(v))}catch(e){}
}
form.addEventListener("click",e=>{
  const b=e.target.closest(".chips button"); if(!b) return;
  const box=b.parentElement, on=b.getAttribute("aria-pressed")==="true";
  if(!on && box.querySelectorAll("[aria-pressed=true]").length>=+box.dataset.max) return;
  b.setAttribute("aria-pressed",!on); progress();
});
const fileF=F.find(f=>f.ty==="file");
function setUp(file){
  upFile=file||null;
  $("upName").textContent=upFile?upFile.name:"Nenhum arquivo escolhido";
  $("upX").hidden=!upFile; if(!upFile) $("f_"+fileF.k).value=""; progress();
}
if(fileF){
  $("f_"+fileF.k).addEventListener("change",e=>{
    const fl=e.target.files[0]; if(!fl) return setUp(null);
    if(!fileF.ok.test(fl.name)){ $("upName").textContent=fileF.bad; e.target.value=""; return; }
    setUp(fl);
  });
  $("upX").addEventListener("click",()=>setUp(null));
}
form.addEventListener("input",e=>{ e.target.closest(".f")?.classList.remove("bad"); progress(); });
form.addEventListener("change",progress);
try{const d=JSON.parse((ss&&ss.getItem(C.draft))||"null"); if(d) fill(d);}catch(e){}
progress();

/* mesmo formato que o painel do Claude lê em "Importar briefing" */
function toText(v){
  let t=`*${C.header}*\n`;
  S.forEach(s=>{ t+=`\n*${s.t}*\n`; s.f.forEach(f=>{ let x=multi(f)?(v[f.k]||[]).join(", "):(v[f.k]||""); if(f.ty==="file"&&x) x+=" (envio em seguida, nesta conversa)"; t+=`${f.l}: ${String(x).replace(/\n+/g," / ")||"-"}\n`; }); });
  return t;
}
const waLink=txt=>`https://wa.me/${WA}?text=${encodeURIComponent(txt)}`;

form.addEventListener("submit",e=>{
  e.preventDefault();
  const v=read(); let first=null;
  F.filter(f=>f.req).forEach(f=>{ const el=form.querySelector(`[data-f="${f.k}"]`); const ok=filled(v[f.k]); el.classList.toggle("bad",!ok); if(!ok&&!first) first=el; });
  if(first){ first.scrollIntoView({behavior:"smooth",block:"center"}); first.querySelector("input,textarea,button")?.focus({preventScroll:true}); return; }
  const txt=toText(v);
  $("dP").textContent= upFile
    ? `Falta só um passo: toque no botão abaixo para me enviar o seu briefing pelo WhatsApp. Depois de enviar a mensagem, anexe o arquivo (${upFile.name}) na mesma conversa.`
    : "Falta só um passo: toque no botão abaixo para me enviar o seu briefing pelo WhatsApp. A mensagem já vai prontinha, é só enviar.";
  $("dBtns").innerHTML=`<a class="btn" href="${esc(waLink(txt))}" target="_blank" rel="noopener">Enviar pelo WhatsApp</a><button class="btn ghost" type="button" id="cp">Copiar respostas</button>`;
  $("dNote").textContent=`Se o botão não abrir, copie as respostas e envie para ${WA_TXT}.`;
  form.hidden=true; $("intro").hidden=true; $("done").hidden=false; document.querySelector(".bar").hidden=true; scrollTo({top:0});
  $("cp").addEventListener("click",async()=>{ try{await navigator.clipboard.writeText(txt); $("cp").textContent="Copiado!";}catch(e){ $("cp").textContent="Não foi possível copiar"; } });
  $("back").hidden=false;
  try{ss&&ss.removeItem(C.draft)}catch(e){}
});
function clearAll(){
  form.reset(); setUp&&fileF&&setUp(null);
  form.querySelectorAll(".chips [aria-pressed=true]").forEach(b=>b.setAttribute("aria-pressed","false"));
  form.querySelectorAll(".bad").forEach(el=>el.classList.remove("bad"));
  try{ss&&ss.removeItem(C.draft)}catch(e){}
  progress(); try{ss&&ss.removeItem(C.draft)}catch(e){}
}
/* ao voltar para a página pelo botão "voltar" do navegador, começa limpo */
addEventListener("pageshow",e=>{ if(e.persisted){ clearAll(); form.hidden=false; $("intro").hidden=false; $("done").hidden=true; document.querySelector(".bar").hidden=false; $("back").hidden=true; } });
$("back").addEventListener("click",()=>{ form.hidden=false; $("intro").hidden=false; $("done").hidden=true; document.querySelector(".bar").hidden=false; $("back").hidden=true; scrollTo({top:0}); });
})();
