// V11.36 - Configuración Supabase y recuperación de contraseña.
// El inicio y la restauración de sesión se gestionan exclusivamente desde
// NA_login / NA_restaurarSesion en index.html para evitar dos flujos en paralelo.
// Publishable Key: apta para uso en el navegador. Nunca colocar service_role aquí.

window.NUEVA_ALIANZA_SUPABASE = {
  url: "https://qgorjwwhludvzwvrgecz.supabase.co",
  publishableKey: "sb_publishable_pcK1oUF6hSjngE2zHePKuQ_H81RtQHL"
};

window.addEventListener("load", function(){
  const userInput = document.getElementById("loginUser");
  const passInput = document.getElementById("loginPass");
  const errorBox = document.getElementById("loginError");

  if(userInput){
    userInput.type="email";
    userInput.placeholder="Correo electrónico";
  }

  if(typeof window.supabase === "undefined"){
    if(errorBox) errorBox.textContent="No se pudo cargar el servicio de autenticación.";
    return;
  }

  function mostrarRecuperacion(cliente){
    if(document.getElementById("centralRecoveryBox")) return;
    const box=document.createElement("div");
    box.id="centralRecoveryBox";
    box.style.cssText="position:fixed;inset:0;background:rgba(18,59,109,.88);display:flex;align-items:center;justify-content:center;z-index:99999;padding:20px;";
    box.innerHTML=`
      <div style="background:#fff;width:390px;max-width:95%;padding:30px;border-radius:18px;box-shadow:0 12px 40px rgba(0,0,0,.25);">
        <h2 style="color:#123b6d;text-align:center;margin-bottom:8px;">Nueva Alianza</h2>
        <p style="text-align:center;color:#666;margin-bottom:20px;">Restablecer contraseña</p>
        <label style="font-weight:bold;font-size:13px;">Nueva contraseña</label>
        <input id="recoveryPassword1" type="password" placeholder="Nueva contraseña" style="width:100%;padding:11px;margin:6px 0 12px;border:1px solid #d1d5db;border-radius:8px;">
        <label style="font-weight:bold;font-size:13px;">Confirmar contraseña</label>
        <input id="recoveryPassword2" type="password" placeholder="Repita la contraseña" style="width:100%;padding:11px;margin:6px 0 12px;border:1px solid #d1d5db;border-radius:8px;">
        <div id="recoveryMessage" style="min-height:20px;color:#dc3545;font-size:13px;margin-bottom:10px;"></div>
        <button id="recoverySave" style="width:100%;background:#0d6efd;color:#fff;padding:11px;border:0;border-radius:8px;font-weight:bold;">Guardar nueva contraseña</button>
      </div>`;
    document.body.appendChild(box);

    document.getElementById("recoverySave").onclick=async function(){
      const p1=document.getElementById("recoveryPassword1").value;
      const p2=document.getElementById("recoveryPassword2").value;
      const msg=document.getElementById("recoveryMessage");
      if(p1.length<6){msg.textContent="La contraseña debe tener al menos 6 caracteres.";return;}
      if(p1!==p2){msg.textContent="Las contraseñas no coinciden.";return;}
      this.disabled=true;
      this.textContent="Guardando...";
      msg.textContent="";
      const {error}=await cliente.auth.updateUser({password:p1});
      if(error){
        console.error("V11.36 - Error al actualizar contraseña:",error);
        msg.textContent="No se pudo cambiar la contraseña. Solicite un nuevo enlace de recuperación.";
        this.disabled=false;
        this.textContent="Guardar nueva contraseña";
        return;
      }
      alert("Contraseña actualizada correctamente. Ahora puede ingresar al sistema.");
      await cliente.auth.signOut();
      window.location.href=window.location.origin+window.location.pathname;
    };
  }

  // Este archivo ya no crea otro inicio de sesión ni restaura otra sesión.
  // Solo registra el flujo de recuperación sobre el cliente central existente.
  if(typeof window.NA_init==="function"){
    window.NA_init().then(function(cliente){
      cliente.auth.onAuthStateChange(function(event){
        if(event==="PASSWORD_RECOVERY") mostrarRecuperacion(cliente);
      });
    }).catch(function(error){
      console.error("V11.36 - No se pudo preparar recuperación de contraseña:",error);
    });
  }

  window.cerrarSesion = async function(){
    try{
      const cliente=window.NUEVA_ALIANZA_SUPABASE_CLIENT ||
        (typeof window.NA_init==="function" ? await window.NA_init() : null);
      if(cliente) await cliente.auth.signOut();
    }catch(error){
      console.error("V11.36 - Error al cerrar sesión:",error);
    }
    sessionStorage.removeItem("sesionNuevaAlianza");
    const app=document.getElementById("app");
    const login=document.getElementById("loginScreen");
    if(app) app.style.display="none";
    if(login) login.style.display="flex";
    if(userInput) userInput.value="";
    if(passInput) passInput.value="";
    if(errorBox) errorBox.textContent="";
  };
});
