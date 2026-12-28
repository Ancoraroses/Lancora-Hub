/* Base común de Inventario y Pesadas.
   Datos en Firebase: carta-estado/<BASE>/...  Cada apunte se guarda primero en el móvil y se envía cuando hay conexión.
   ?demo=1 → prueba sin entrar y sin enviar nada. */
window.H=(function(){
  const ROOT='carta-estado/',STAFF=['ancoraroses@gmail.com'];
  const demo=/[?&]demo=1/.test(location.search);
  const $=id=>document.getElementById(id);
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  const slug=s=>norm(s).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  let BASE='',LS='',draw=()=>{},db=null,remote={},pend={},online=false,listo=false;
  const lee=(k,d)=>{try{return JSON.parse(localStorage.getItem(LS+k))||d}catch(e){return d}};
  const pon=(k,v)=>{try{localStorage.setItem(LS+k,JSON.stringify(v))}catch(e){}};
  const anda=p=>p.split('/').reduce((o,k)=>o==null?null:o[k],remote);
  const get=p=>{if(p in pend)return pend[p];const v=anda(p);return v===undefined?null:v};
  // hijos de una carpeta, con lo pendiente por encima
  function hijos(p){
    const o=Object.assign({},anda(p)||{}),pre=p+'/';
    Object.keys(pend).forEach(k=>{if(k.indexOf(pre)===0&&k.slice(pre.length).indexOf('/')<0){const c=k.slice(pre.length);if(pend[k]===null)delete o[c];else o[c]=pend[k]}});
    return o;
  }
  function put(p,v){pend[p]=v;pon('pend',pend);envia();estado();draw()}
  function envia(){
    if(demo||!db||!listo)return;
    const foto=Object.assign({},pend);if(!Object.keys(foto).length)return;
    db.ref(ROOT+BASE).update(foto).then(()=>{
      Object.keys(foto).forEach(k=>{if(JSON.stringify(pend[k])===JSON.stringify(foto[k]))delete pend[k]});
      pon('pend',pend);estado();
    }).catch(e=>toast('No se ha enviado ('+(e&&e.code||e)+'). Queda guardado en el móvil.'));
  }
  function estado(){
    const s=$('sync');if(!s)return;const n=Object.keys(pend).length;
    s.hidden=false;s.className='sync'+(demo?' demo':(n||!online?' off':''));
    s.textContent=demo?'MODO PRUEBA · no se envía nada':n?(online?'Enviando '+n+'…':'Sin conexión · '+n+' apuntes guardados en este móvil'):(online?'✓ Todo guardado':'Sin conexión · puedes seguir');
  }
  function toast(m){const t=$('toast');t.textContent=m;t.style.display='block';clearTimeout(t._h);t._h=setTimeout(()=>t.style.display='none',2200)}
  function init(base,fn){
    BASE=base;LS='ancora:'+(demo?'demo:':'')+base+':';draw=fn;pend=lee('pend',{});remote=lee('remote',{});
    const lg=$('legal');
    if(lg){lg.innerHTML='<button type="button">Aviso legal y privacidad</button><div hidden>Herramienta interna de Ancora Oci i Hosteleria S.L. (NIF B55162051), Av. de Rhode 62, 17480 Roses (Girona) · info@ancoraroses.com. Se usa solo para control de existencias y costes. Guarda cantidades, notas y la hora del apunte; no guarda quién lo escribe. El acceso es con la cuenta de Google del restaurante (Firebase, de Google). Este móvil conserva una copia técnica para trabajar sin conexión; no hay cookies de publicidad ni de análisis. Si usas el micrófono, el servicio de voz del navegador (en Chrome, Google) convierte la voz en texto; aquí solo se guarda el texto. No digas datos personales. Derechos de acceso, rectificación y supresión: info@ancoraroses.com; reclamaciones: aepd.es.</div>';
      lg.querySelector('button').onclick=()=>{const d=lg.querySelector('div');d.hidden=!d.hidden}}
    if(demo){$('gate').hidden=true;$('app').hidden=false;estado();draw();return}
    firebase.initializeApp({apiKey:"AIzaSyBwfoTj5OONhFtdyvl4STHvkB2nOLO2hWk",authDomain:"lancora-social.firebaseapp.com",databaseURL:"https://lancora-social-default-rtdb.europe-west1.firebasedatabase.app",projectId:"lancora-social",storageBucket:"lancora-social.firebasestorage.app",messagingSenderId:"453756091430",appId:"1:453756091430:web:f5b236a7c17eb5ddfd3ae7"});
    const auth=firebase.auth();db=firebase.database();
    auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(()=>{});
    $('login').onclick=async()=>{
      const g=$('gateErr');g.hidden=true;const p=new firebase.auth.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});
      try{await auth.signInWithPopup(p)}catch(e){
        if(e&&(e.code==='auth/popup-blocked'||e.code==='auth/operation-not-supported-in-environment'))auth.signInWithRedirect(p);
        else if(!(e&&e.code==='auth/popup-closed-by-user')){g.textContent='No se ha podido entrar ('+(e&&e.code||e)+')';g.hidden=false}}
    };
    let ya=false;
    auth.onAuthStateChanged(u=>{
      const ok=!!(u&&u.email&&STAFF.includes(u.email.toLowerCase()));
      $('gate').hidden=ok;$('app').hidden=!ok;listo=ok;
      if(u&&!ok){$('gateErr').textContent='La cuenta '+(u.email||'')+' no tiene acceso. Entra con la del restaurante.';$('gateErr').hidden=false}
      if(!ok)return;
      if(!ya){ya=true;
        db.ref('.info/connected').on('value',s=>{online=s.val()===true;estado();if(online)envia()});
        db.ref(ROOT+BASE).on('value',s=>{remote=s.val()||{};pon('remote',remote);draw()},e=>toast('Sin permiso de lectura ('+(e&&e.code||e)+')'));}
      envia();draw();
    });
  }
  // Voz → texto. cb(texto) o cb(null) si no se puede.
  function voz(cb){
    const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R)return cb(null);
    const r=new R();r.lang='es-ES';r.interimResults=false;r.maxAlternatives=1;let fin=false;const ya=t=>{if(!fin){fin=true;cb(t)}};
    r.onresult=e=>ya(e.results[0][0].transcript);r.onerror=()=>ya(null);r.onend=()=>ya(null);
    try{r.start()}catch(e){ya(null)}
  }
  return{init,get,put,hijos,toast,esc,norm,slug,voz,demo,$};
})();
