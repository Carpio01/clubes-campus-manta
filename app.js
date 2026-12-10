"use strict";
const $=id=>document.getElementById(id);
const L=window.CampusLogic;
const KEY="clubes-campus-demo-v1";
let state=L.initial(), events=[], rewards=[], filter="Todas", onSubmit;
const modal=$("modal");
try{state=L.restore(JSON.parse(localStorage.getItem(KEY)));}catch{}
const node=(tag,text="",style="")=>{const e=document.createElement(tag);if(text)e.textContent=text;if(style)e.className=style;return e;};
const action=(text,callback,style="button primary")=>{const b=node("button",text,style);b.type="button";b.addEventListener("click",callback);return b;};
function save(next){state=next;try{localStorage.setItem(KEY,JSON.stringify(state));}catch{}render();}
function notify(text,href,label){const box=$("notice");box.replaceChildren(document.createTextNode(text));if(href){const a=node("a",label);a.href=href;box.append(" ",a);}box.hidden=false;}
function dialog(title,description,confirm,handler,event){
  $("modalTitle").textContent=title;
  const content=$("modalContent");content.replaceChildren(node("p",description));
  if(event){
    const issued=state.codes[event.id];
    const hint=node("p",issued&&issued.expiresAt>Date.now()?"Escribe el código compartido por el club.":"¿Sin código? Simula el rol del organizador para obtener uno.");
    content.append(hint,action("Ir al panel del club",()=>{modal.close();openClub(event.id);},"quiet guide-link"));
    const label=node("label","Código de asistencia");label.htmlFor="attendanceCode";
    const input=node("input");input.id="attendanceCode";input.name="code";input.type="text";input.required=true;input.autocomplete="off";input.autocapitalize="characters";input.spellcheck=false;input.placeholder="Escribe el código de arriba";input.maxLength=20;content.append(label,input);
  }
  $("formError").hidden=true;$("confirm").textContent=confirm;
  onSubmit=handler;modal.showModal();if(event)$("attendanceCode").focus();
}
function runAttendance(ev){
  dialog(ev.name,ev.modality==="Virtual"?"Al finalizar la videollamada, el organizador comparte el código con los asistentes.":"Al terminar la actividad, el club comparte un código con los asistentes.", "Confirmar y sumar "+ev.points+" puntos",()=>{
    const result=L.attend(state,ev,$("attendanceCode").value,Date.now());
    if(result.error)return result.error;
    save(result.state);notify("Asistencia confirmada: +"+ev.points+" puntos. Tu saldo es de "+L.balance(state)+" puntos.","#recompensas","Ver recompensas");
    const status=$("notice");requestAnimationFrame(()=>status.scrollIntoView({block:"nearest"}));
  },ev);
}
function randomHex(length){const bytes=new Uint8Array(length);crypto.getRandomValues(bytes);return Array.from(bytes,b=>b.toString(16).padStart(2,"0")).join("").toUpperCase();}
function runReward(reward){
  dialog("Canjear "+reward.name,"Usarás "+reward.cost+" puntos en "+reward.merchant+". El cupón es de prueba y no tiene validez comercial.","Confirmar canje",()=>{
    const token=randomHex(5);
    const result=L.redeem(state,reward,token);if(result.error)return result.error;
    save(result.state);notify("Canje listo. Cupón de prueba: "+result.state.vouchers[0].code+". Saldo: "+L.balance(state)+" puntos.","#mis-canjes","Ver mis canjes");
    requestAnimationFrame(()=>$("mis-canjes").scrollIntoView({block:"start"}));
  });
}
function cardBase(item,badge,meta){
  const article=node("article","","card");const top=node("div","","card-top");
  const icon=node("span",item.emoji,"tile");icon.setAttribute("aria-hidden","true");
  top.append(icon,node("span",badge,"badge"));
  article.append(top,node("h3",item.name),node("p",meta,"meta"),node("p",item.description,"desc"));
  return article;
}
function render(){
  const points=L.balance(state);$("balance").textContent=points;
  const f=$("filters");f.replaceChildren();
  if(events.length){for(const category of ["Todas","Guardadas","Virtual","Presencial",...new Set(events.map(e=>e.category))]){
    const label=category==="Guardadas"?"Guardadas ("+state.saved.length+")":category;
    const b=action(label,()=>{filter=category;render();Array.from($("filters").children).find(c=>c.dataset.filter===category)?.focus();},"filter");
    b.dataset.filter=category;
    b.setAttribute("aria-pressed",String(filter===category));f.append(b);
  }}
  $("events").replaceChildren();
  const visible=events.filter(e=>filter==="Todas" || (filter==="Guardadas"?state.saved.includes(e.id):filter===e.category||filter===(e.modality||"Presencial")));
  if(events.length&&!visible.length)$("events").append(node("p",filter==="Guardadas"?"Todavía no guardas actividades.":"No hay actividades en este filtro."));
  for(const e of visible){
    const card=cardBase(e,e.category+" · +"+e.points+" pts",e.club);
    card.append(node("p",(e.modality||"Presencial")+" · "+e.schedule+" · "+e.place,"slot"));
    if(Object.hasOwn(state.attendance,e.id)){
      const b=action("✓ Asistencia confirmada",()=>{});b.disabled=true;card.append(b);
    }else card.append(action("Probar asistencia",()=>runAttendance(e)));
    const saved=state.saved.includes(e.id);
    const saveButton=action(saved?"✓ Guardada":"Guardar actividad",()=>{
      save(L.toggleSaved(state,e.id));notify(saved?"Actividad quitada de Guardadas.":"Actividad guardada. Encuéntrala con el filtro Guardadas.");
      const target=document.querySelector('[data-save-id="'+e.id+'"]')||document.querySelector('[data-filter="Guardadas"]');target?.focus({preventScroll:true});
    },"save-activity");
    saveButton.dataset.saveId=e.id;saveButton.setAttribute("aria-pressed",String(saved));card.append(saveButton);
    $("events").append(card);
  }
  $("rewards").replaceChildren();
  for(const r of rewards){
    const card=cardBase(r,r.cost+" puntos",r.merchant+" · Comercio simulado");
    const b=action(points>=r.cost?"Canjear":"Te faltan "+(r.cost-points)+" puntos",()=>runReward(r));
    b.disabled=points<r.cost;card.append(b);$("rewards").append(card);
  }
  const h=$("history");h.replaceChildren();
  if(!state.vouchers.length)h.append(node("p","Aún no tienes canjes. Al canjear un premio, tu cupón aparecerá aquí."));
  for(const v of state.vouchers){
    const row=node("div","","history-row");row.append(node("strong",v.name+" · "+v.merchant),node("span",v.code,"voucher"),node("span",v.usedAt!=null?"Usado":"Disponible","badge"+(v.usedAt!=null?" voucher-used":"")));
    if(v.usedAt==null)row.append(action("Probar en tienda",()=>openShop(v),"quiet"));h.append(row);
  }
}
$("modalForm").addEventListener("submit",e=>{e.preventDefault();const error=onSubmit?.();if(error){$("formError").textContent=error;$("formError").hidden=false;$("attendanceCode")?.focus();return;}modal.close();});
function renderOptions(id,options){
  const select=$(id),previous=select.value;
  select.replaceChildren(...options.map(([value,label])=>{const o=node("option",label);o.value=value;return o;}));
  if(options.some(([v])=>v===previous))select.value=previous;
}
function setupPanels(){
  renderOptions("eventPick",events.map(e=>[e.id,e.name+" · "+(e.modality||"Presencial")]));
  renderOptions("merchantPick",Array.from(new Set(rewards.map(r=>r.merchant))).map(m=>[m,m]));
  $("issue").disabled=!events.length;$("shopValidate").disabled=!rewards.length;
}
function focusAt(target,field){
  document.getElementById(target).scrollIntoView({block:"start"});
  $(field).focus({preventScroll:true});
}
function openClub(id){$("eventPick").value=id;renderClubOutput();focusAt("panel-club","eventPick");}
function openShop(v){$("shopOutput").hidden=true;$("merchantPick").value=v.merchant;$("couponInput").value=v.code;focusAt("panel-shop","couponInput");}
function renderClubOutput(){
  const target=$("clubOutput"),event=events.find(e=>e.id===$("eventPick").value),c=state.codes[event?.id];
  target.replaceChildren();target.hidden=true;
  if(!c||!event)return;
  target.hidden=false;
  if(c.expiresAt<=Date.now()){target.textContent="El código anterior venció. Genera uno nuevo.";return;}
  target.append(document.createTextNode("Código temporal: "),node("strong",c.code,"voucher"),document.createTextNode(" · Compártelo solo con asistentes."));
  const tools=node("div");
  tools.append(action("Copiar código",async e=>{try{await navigator.clipboard.writeText(c.code);$("copyStatus").textContent="Copiado.";}catch{$("copyStatus").textContent="Selecciona el código para copiarlo.";}},"quiet"));
  tools.append(action("Volver como estudiante",()=>runAttendance(event),"quiet"));
  const hint=node("span");hint.id="copyStatus";hint.setAttribute("role","status");tools.append(hint);target.append(tools);
}
$("eventPick").addEventListener("change",renderClubOutput);
$("clubForm").addEventListener("submit",e=>{
  e.preventDefault();const id=$("eventPick").value;if(!events.some(x=>x.id===id))return;
  save(L.issueCode(state,id,randomHex(3),Date.now()));renderClubOutput();
});
$("shopForm").addEventListener("submit",e=>{
  e.preventDefault();const result=L.verifyVoucher(state,$("merchantPick").value,$("couponInput").value,Date.now());
  const output=$("shopOutput");output.hidden=false;output.classList.toggle("error",Boolean(result.error));
  if(result.error){output.textContent=result.error;return;}
  save(result.state);output.textContent="Cupón válido. "+result.reward+" quedó marcado como usado.";
});
for(const id of ["closeModal","cancel"])$(id).addEventListener("click",()=>modal.close());
$("reset").addEventListener("click",()=>dialog("Reiniciar la demo","Se borrarán únicamente los puntos y canjes de prueba de este navegador.","Reiniciar",()=>{
  filter="Todas";save(L.initial());renderClubOutput();$("shopOutput").hidden=true;$("couponInput").value="";notify("Demo reiniciada. Puedes volver a probar una actividad.","#actividades","Explorar actividades");
}));
async function readCatalog(table,config){
  const url=new URL("/rest/v1/"+table,config.url);url.searchParams.set("select","*");url.searchParams.set("order","position.asc");
  const headers={apikey:config.key};if(config.key.startsWith("eyJ"))headers.Authorization="Bearer "+config.key;
  const response=await fetch(url,{headers,signal:AbortSignal.timeout(8000)});if(!response.ok)throw Error("Catálogo no disponible");
  return response.json();
}
async function start(){
  const box=$("loading");box.hidden=false;box.textContent="Cargando actividades…";box.classList.remove("error");
  try{
    const c=window.CAMPUS_CONFIG;
    if(c?.fixture){events=c.fixture.events;rewards=c.fixture.rewards;}
    else if(c?.url && c?.key){[events,rewards]=await Promise.all([readCatalog("campus_activities",c),readCatalog("campus_rewards",c)]);$("source").textContent="Catálogo conectado a Supabase";$("source").hidden=false;}
    else throw Error("Sin configuración");
    if(!events.length||!rewards.length)throw Error("Catálogo vacío");
    render();setupPanels();renderClubOutput();box.hidden=true;
  }catch{
    events=[];rewards=[];render();setupPanels();box.classList.add("error");box.replaceChildren("No se pudo cargar el catálogo. ",action("Reintentar",start,"quiet"));
  }
}
render();start();
