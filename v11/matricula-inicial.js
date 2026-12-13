/* Matrícula inicial y matrícula actual - NER Nueva Alianza
   Datos centrales en Supabase. No modifica estudiantes ni matrículas existentes. */
(function(){
"use strict";
let busy=false, centrosCache=[], anioActual=new Date().getFullYear();
const $=id=>document.getElementById(id);
function sesion(){try{return JSON.parse(sessionStorage.getItem("sesionNuevaAlianza")||"null");}catch(e){return null;}}
function esDirector(s){return String(s?.rol||"").trim().toLowerCase()==="director";}
function fmt(n){return new Intl.NumberFormat("es-NI").format(Number(n)||0);}
function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function mensaje(t,error){const el=$("naMatInicialMsg");if(el){el.textContent=t||"";el.style.color=error?"#b91c1c":"#166534";}}
function montar(){
 const inicio=$("inicio");if(!inicio||$("naMatriculaPanel"))return;
 const panel=document.createElement("div");panel.id="naMatriculaPanel";panel.className="na-matricula-panel";
 panel.innerHTML='<div class="na-matricula-card"><div class="na-matricula-titulo">Matrícula inicial <span id="naMatInicialAnio"></span></div><strong id="naMatInicialTotal">—</strong><small id="naMatInicialDetalle">Cantidad con la que inició el año escolar.</small><button type="button" id="naMatInicialAbrir">Editar matrícula inicial por centro</button></div><div class="na-matricula-card"><div class="na-matricula-titulo">Matrícula actual <span id="naMatActualAnio"></span></div><strong id="naMatActualTotal">—</strong><small id="naMatActualDetalle">Estudiantes matriculados actualmente.</small></div>';
 const stats=inicio.querySelector(".stats");if(stats)stats.insertAdjacentElement("afterend",panel);else inicio.appendChild(panel);
 const style=document.createElement("style");style.id="naMatInicialStyle";
 style.textContent='.na-matricula-panel{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin:16px 0 4px}.na-matricula-card{background:#fff;border:1px solid #dbe3ec;border-radius:12px;padding:18px;box-shadow:0 2px 8px rgba(15,23,42,.06);min-width:0}.na-matricula-titulo{font-size:15px;font-weight:700;color:#334155;margin-bottom:8px}.na-matricula-card strong{display:block;font-size:30px;line-height:1.2;color:#14532d;margin-bottom:7px}.na-matricula-card small{display:block;color:#64748b;font-size:12px;min-height:30px}.na-matricula-card button{margin-top:10px;border:0;border-radius:7px;background:#176b45;color:#fff;padding:9px 12px;font-weight:600;cursor:pointer}.na-mi-overlay{position:fixed;inset:0;background:rgba(15,23,42,.65);z-index:100000;display:none;align-items:center;justify-content:center;padding:16px}.na-mi-dialog{background:#fff;color:#1e293b;border-radius:14px;padding:22px;width:min(440px,96vw);max-height:90vh;overflow:auto;box-shadow:0 18px 60px rgba(0,0,0,.25)}.na-mi-dialog h3{margin:0 0 8px;font-size:20px}.na-mi-dialog label{display:block;font-weight:600;font-size:13px;margin:12px 0 5px}.na-mi-dialog input,.na-mi-dialog select{box-sizing:border-box;width:100%;padding:10px;border:1px solid #cbd5e1;border-radius:8px;font-size:16px;background:#fff;color:#111827}.na-mi-actions{display:flex;gap:10px;margin-top:18px;flex-wrap:wrap}.na-mi-actions button{border:0;border-radius:8px;padding:10px 14px;font-weight:600;cursor:pointer}#naMatInicialGuardar{background:#176b45;color:#fff}#naMatInicialCancelar{background:#e2e8f0;color:#1e293b}#naMatInicialMsg{font-size:13px;min-height:18px;margin-top:10px}@media(max-width:600px){.na-matricula-panel{gap:8px}.na-matricula-card{padding:12px}.na-matricula-card strong{font-size:25px}.na-matricula-titulo{font-size:13px}.na-matricula-card small{font-size:11px}}';
 document.head.appendChild(style);
 const overlay=document.createElement("div");overlay.id="naMatInicialModal";overlay.className="na-mi-overlay";
 overlay.innerHTML='<div class="na-mi-dialog" role="dialog" aria-modal="true" aria-labelledby="naMatInicialModalTitle"><h3 id="naMatInicialModalTitle">Matrícula inicial por centro</h3><p style="font-size:13px;color:#64748b;margin:0">Solo el Director puede registrar o corregir la cantidad oficial con la que cada centro comenzó el año escolar. La matrícula actual se calcula automáticamente según las matrículas vigentes.</p><label for="naMatInicialYear">Año escolar</label><input id="naMatInicialYear" type="number" min="2000" max="2100" step="1"><label for="naMatInicialCentro">Centro educativo</label><select id="naMatInicialCentro"></select><label for="naMatInicialCantidad">Cantidad de estudiantes al inicio del año</label><input id="naMatInicialCantidad" type="number" min="0" max="100000" step="1" inputmode="numeric" placeholder="Escriba la cantidad total"><div id="naMatInicialMsg" role="status"></div><div class="na-mi-actions"><button id="naMatInicialGuardar" type="button">Guardar matrícula inicial</button><button id="naMatInicialCancelar" type="button">Cancelar</button></div></div>';
 document.body.appendChild(overlay);
 $("naMatInicialAbrir").addEventListener("click",abrir);$("naMatInicialCancelar").addEventListener("click",cerrar);$("naMatInicialGuardar").addEventListener("click",guardar);
 $("naMatInicialYear").addEventListener("change",()=>{$("naMatInicialCantidad").value="";cargarValorExistente().catch(e=>mensaje(e?.message||"No se pudo consultar el registro.",true));});
 $("naMatInicialCentro").addEventListener("change",()=>{$("naMatInicialCantidad").value="";cargarValorExistente().catch(e=>mensaje(e?.message||"No se pudo consultar el registro.",true));});
 overlay.addEventListener("click",e=>{if(e.target===overlay)cerrar();});
}
function cerrar(){const m=$("naMatInicialModal");if(m)m.style.display="none";}
async function cargarCentros(c,s){
 if(esDirector(s)){const {data,error}=await c.from("centros").select("codigo_centro,nombre").eq("activo",true).order("nombre");if(error)throw error;centrosCache=data||[];}
 else{const codigo=String(s?.codigoCentro||"").trim();if(!codigo)throw new Error("Su usuario no tiene un centro educativo asignado. Solicite al Director que revise su perfil.");centrosCache=[{codigo_centro:codigo,nombre:"Mi centro educativo"}];}
}
async function cargarValorExistente(){
 const c=await window.NA_init(),year=Number($("naMatInicialYear").value),codigo=$("naMatInicialCentro").value;if(!year||!codigo)return;
 const {data,error}=await c.from("matricula_inicial").select("id,total").eq("anio",year).eq("codigo_centro",codigo).maybeSingle();if(error)throw error;
 const campo=$("naMatInicialCantidad"),guardarBtn=$("naMatInicialGuardar");
 campo.disabled=false;guardarBtn.disabled=false;
 guardarBtn.textContent=data?"Actualizar matrícula inicial":"Guardar matrícula inicial";
 if(data){
  campo.value=data.total;
  mensaje("Registro existente. Puede corregir la cantidad como Director.",false);
 }else{
  const {count,error:conteoError}=await c.from("estudiantes").select("id",{count:"exact",head:true}).eq("codigo_centro",codigo);
  if(conteoError)throw conteoError;
  campo.value=Number(count)||0;
  mensaje("Cantidad sugerida: "+fmt(count||0)+" estudiantes registrados en este centro. Revise la cifra y guárdela solo si desea usarla como matrícula inicial de prueba.",false);
 }
}
async function abrir(){
 const s=sesion();if(!esDirector(s)){alert("Solo el Director puede registrar o editar la matrícula inicial.");return;}try{const c=await window.NA_init();await cargarCentros(c,s);
 const select=$("naMatInicialCentro");select.innerHTML=centrosCache.map(x=>'<option value="'+esc(x.codigo_centro)+'">'+esc(x.nombre)+' ('+esc(x.codigo_centro)+')</option>').join("");select.disabled=!esDirector(s);
 $("naMatInicialYear").value=anioActual;$("naMatInicialCantidad").value="";mensaje("");$("naMatInicialModal").style.display="flex";await cargarValorExistente();
 }catch(e){alert(e?.message||"No se pudo abrir el registro de matrícula inicial.");}
}
async function detectarAnio(c,s){
 let q=c.from("matriculas").select("anio").order("anio",{ascending:false}).limit(1);if(!esDirector(s))q=q.eq("codigo_centro",s?.codigoCentro||"");
 const {data,error}=await q;if(error)throw error;const n=Number(data?.[0]?.anio);return n>=2000&&n<=2100?n:new Date().getFullYear();
}
async function actualizarPanel(){
 const s=sesion();if(!s)return;
 try{
  const c=await window.NA_init();anioActual=await detectarAnio(c,s);const year=anioActual;
  $("naMatInicialAnio").textContent="("+year+")";$("naMatActualAnio").textContent="("+year+")";
  let iq=c.from("matricula_inicial").select("codigo_centro,total,anio").eq("anio",year);
  // La matrícula actual representa a todos los estudiantes activos del centro.
  // Los trasladados/inactivos quedan excluidos automáticamente, aunque no exista
  // una fila individual en la tabla matriculas para el año en curso.
  let aq=c.from("estudiantes").select("id,codigo_centro").eq("estado","Activo");
  if(!esDirector(s)){const codigo=String(s.codigoCentro||"");iq=iq.eq("codigo_centro",codigo);aq=aq.eq("codigo_centro",codigo);$("naMatInicialAbrir").style.display="none";}
  else{$("naMatInicialAbrir").style.display="inline-block";$ ("naMatInicialAbrir").textContent="Editar matrícula inicial por centro";}
  const [ir,ar]=await Promise.all([iq,aq]);if(ir.error)throw ir.error;if(ar.error)throw ar.error;
  const inicial=ir.data||[],actuales=ar.data||[],inicialTotal=inicial.reduce((sum,x)=>sum+(Number(x.total)||0),0);
  const unicos=new Set(actuales.map(x=>String(x.id||"")).filter(Boolean));
  $("naMatInicialTotal").textContent=inicial.length?fmt(inicialTotal):"—";$("naMatActualTotal").textContent=fmt(unicos.size);
  if(esDirector(s)){
   $("naMatInicialDetalle").textContent=inicial.length+" de 8 centros con registro inicial.";
   $("naMatActualDetalle").textContent="Total de estudiantes con matrícula "+year+" en los ocho centros.";
  }else{
   $("naMatInicialDetalle").textContent=inicial.length?"Cantidad registrada al inicio del año escolar.":"Aún no se ha registrado la matrícula inicial de este centro.";
   $("naMatActualDetalle").textContent="Estudiantes con matrícula "+year+" en su centro educativo.";
  }
 }catch(e){console.error("Matrícula inicial:",e);$("naMatInicialTotal").textContent="—";$("naMatActualTotal").textContent="—";$("naMatInicialDetalle").textContent="No se pudo cargar el resumen.";$("naMatActualDetalle").textContent="Revise la conexión y vuelva a ingresar.";}
}
async function guardar(){
 if(busy)return;let guardado=false;const s=sesion(),year=Number($("naMatInicialYear").value),codigo=String($("naMatInicialCentro").value||"").trim(),total=Number($("naMatInicialCantidad").value);
 if(!Number.isInteger(year)||year<2000||year>2100){mensaje("Ingrese un año escolar válido.",true);return;}
 if(!codigo){mensaje("Seleccione el centro educativo.",true);return;}
 if(!Number.isInteger(total)||total<0||total>100000){mensaje("Ingrese una cantidad total válida.",true);return;}
 if(!esDirector(s)&&codigo!==String(s?.codigoCentro||"")){mensaje("No puede registrar datos de otro centro educativo.",true);return;}
 busy=true;const btn=$("naMatInicialGuardar");btn.disabled=true;btn.textContent="Guardando…";
 try{
  const c=await window.NA_init(),{data:userData,error:userError}=await c.auth.getUser();if(userError||!userData?.user)throw userError||new Error("La sesión expiró. Ingrese nuevamente.");
  const {data:existente,error:consultaError}=await c.from("matricula_inicial").select("id").eq("anio",year).eq("codigo_centro",codigo).maybeSingle();if(consultaError)throw consultaError;
  let error;
  if(existente){
   ({error}=await c.from("matricula_inicial").update({total,updated_at:new Date().toISOString()}).eq("id",existente.id));
  }else{
   ({error}=await c.from("matricula_inicial").insert({anio:year,codigo_centro:codigo,total,registrado_por:userData.user.id}));
  }
  if(error)throw error;
  anioActual=year;mensaje(existente?"Matrícula inicial corregida correctamente.":"Matrícula inicial registrada correctamente.");guardado=true;await actualizarPanel();setTimeout(cerrar,900);
 }catch(e){console.error("Guardar matrícula inicial:",e);mensaje(e?.message||"No se pudo guardar el registro.",true);}
 finally{busy=false;if(!guardado){btn.disabled=false;btn.textContent="Guardar matrícula inicial";}}
}
function iniciar(){
 montar();const app=$("app");
 if(app&&window.MutationObserver){const obs=new MutationObserver(()=>{if(app.style.display!=="none"&&sesion())actualizarPanel();});obs.observe(app,{attributes:true,attributeFilter:["style"]});}
 if(sesion())actualizarPanel();document.addEventListener("visibilitychange",()=>{if(!document.hidden&&sesion())actualizarPanel();});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",iniciar);else iniciar();
window.NA_actualizarPanelMatricula=actualizarPanel;
})();