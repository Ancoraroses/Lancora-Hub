/* Objetivo del equipo: porcentaje de venta sobre el objetivo, reto de producto y consejo del día.
   Lectura pública en carta-estado/_objetivo. AQUÍ NUNCA SE GUARDAN EUROS: registrar() los convierte a % en el navegador. */
window.OBJ=(function(){
  const FB='https://lancora-social-default-rtdb.europe-west1.firebasedatabase.app',RUTA='carta-estado/_objetivo';
  const demo=/[?&]demo=1/.test(location.search);
  // Solo platos con coste conocido en Haddock (escandallo). h = nombre del artículo en Haddock · c = nombre en la carta (para agotados)
  const RETOS=[
    {id:'calamarA',h:'Calamar andalusa tapa',n:'Calamares a la andaluza',e:'🦑',f:'«Para ir abriendo boca, ¿os pongo unos calamares a la andaluza para el centro?»'},
    {id:'negre',h:'Arros negre',n:'Arroz negro',e:'🥘',f:'«Si os gusta el arroz, hoy os recomiendo el negro, con sepia, almejas y cigalas.»'},
    {id:'calamarP',h:'Calamar planxa tapa',n:'Calamar a la plancha',e:'🦑',f:'«Si preferís algo ligero, el calamar a la plancha va muy bien para compartir.»'},
    {id:'paella',h:'Paella marinera',n:'Paella marinera',e:'🥘',f:'«¿Os apetece una paella marinera? Es el arroz que más nos piden.»'},
    {id:'fideua',h:'Fideua',n:'Fideuà',e:'🍝',f:'«¿Habéis probado nuestra fideuà? Lleva sepia y almejas.»'},
    {id:'muntanya',h:'Arros mar i montanya',n:'Arroz mar y montaña',e:'🥘',f:'«Si dudáis entre carne y pescado, el arroz mar y montaña lleva las dos cosas.»'}
  ];
  const CONSEJOS=[
    ['No preguntes si quieren postre: ofrece dos.','«¿Os traigo la Tatin o preferís el xuixo de crema?» Elegir entre dos es más fácil que decir que sí.'],
    ['Mira los vasos cada vez que pases.','Si queda un dedo, ofrece la siguiente: «¿Otra igual?». No esperes a que te llamen.'],
    ['Al sentarse, la bebida primero.','Tomar nota de la bebida en los dos primeros minutos da calma a la mesa y a ti.'],
    ['Recomienda un plato con nombre, no «todo está bueno».','Di uno y por qué te gusta. Una recomendación concreta da confianza.'],
    ['Propón algo para el centro mientras miran la carta.','«¿Os voy sacando unas bravas para compartir?» La espera se hace más corta.'],
    ['Repite la comanda en voz alta antes de irte.','Diez segundos que evitan un plato equivocado y una mesa esperando.'],
    ['Pregunta por alergias siempre, aunque nadie diga nada.','Si dudas de un ingrediente, no lo supongas: pregunta en cocina.'],
    ['A los dos minutos de servir, vuelve.','«¿Está todo bien?» a tiempo arregla casi cualquier problema.'],
    ['Nunca vuelvas con las manos vacías.','Cada viaje a la barra es una mesa que se despeja.'],
    ['Con el café, ofrece algo más.','«¿Un chupito o una copa para acabar?» Una frase corta, sin insistir.'],
    ['Si ves una botella a un cuarto, adelántate.','«¿Os abro otra o preferís cambiar a una copa?»'],
    ['Saluda antes de treinta segundos.','Aunque no puedas atender: «Ahora mismo estoy con vosotros». La mesa ya se relaja.'],
    ['Que los platos de una mesa salgan juntos.','Si uno se retrasa, avisa tú antes de que pregunten.'],
    ['Ofrece agua al sentarse: «¿Agua con gas o sin gas?».','Con dos opciones, la respuesta sale sola.'],
    ['Aprende hoy un ingrediente de un plato que no controles.','Cuanto más sabes, más fácil es recomendar.'],
    ['Cuando algo sale mal: escucha, pide perdón y da un plazo.','«Lo siento, lo tenéis en cinco minutos.» Y cúmplelo.'],
    ['Entrega siempre la carta, aunque pidan «lo de siempre».','Ver la carta anima a probar algo nuevo.'],
    ['Si comparten, pon platos y cubiertos limpios.','Un detalle pequeño que la mesa recuerda.'],
    ['Describe con los sentidos: crujiente, meloso, recién hecho.','«Calamares crujientes» apetece más que «calamares». Di solo lo que sea verdad.'],
    ['Antes de llevar la cuenta, un último gesto.','«¿Os apetece algo más, un café, un postre?» Sin prisa.'],
    ['Lleva la cuenta rápido cuando la piden.','La última impresión es la que se cuenta en casa.'],
    ['Despide mirando a los ojos.','«Gracias por venir, ¡hasta pronto!» Se tarda dos segundos.'],
    ['Si están contentos, es el momento de la reseña.','«Si os ha gustado, nos ayuda mucho una reseña.» Solo si sale natural.'],
    ['Habla del Club Àncora a quien vuelve.','«¿Ya tienes el Club? Vas sumando sellos.»'],
    ['Mesa con niños: su comida, primero.','Si los peques comen, los mayores disfrutan. Pregunta si la sacas antes.'],
    ['En la terraza, da una vuelta completa cada cinco minutos.','La mesa del fondo también existe.'],
    ['Avisa de lo que se ha acabado antes de que lo pidan.','Mira «Carta de hoy» al empezar y ten una alternativa preparada.'],
    ['Con el vino, pregunta qué les gusta, no cuánto quieren gastar.','«¿Más fresco y ligero o con más cuerpo?»'],
    ['Usa el nombre de la reserva.','«Bienvenida, Marta.» Cambia el ambiente desde la puerta.'],
    ['Si un compañero va ahogado, coge una mesa suya.','El objetivo es de todos: ganamos juntos.']
  ];
  const dt=f=>new Date(f+'T12:00:00Z'),iso=d=>d.toISOString().slice(0,10),mas=(f,n)=>{const d=dt(f);d.setUTCDate(d.getUTCDate()+n);return iso(d)};
  const lunes=f=>mas(f,-((dt(f).getUTCDay()+6)%7));
  const hoyMad=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Madrid'}).format(new Date());
  const consejo=f=>CONSEJOS[Math.floor(dt(f)/864e5)%CONSEJOS.length];
  const DEMO=()=>{const h=hoyMad(),l=lunes(h),D={dias:{},semanas:{},hoy:{f:h,r:{id:'negre',n:'Arroz negro',e:'🥘',f:RETOS[1].f,o:3}}};
    [104,88,113].forEach((p,i)=>{D.dias[mas(h,i-3)]={p}});D.dias[mas(h,-1)].r={n:'Calamares a la andaluza',u:6,o:5};
    [82,97,103].forEach((p,i)=>{D.semanas[mas(l,-21+7*i)]={p,t:p,fin:true}});D.semanas[l]={p:101,t:58,q:97};return D};
  const leer=()=>demo?Promise.resolve(DEMO()):fetch(FB+'/'+RUTA+'.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(x=>x||{});

  /* ---- Solo para la tarea automática, con la sesión de Google del restaurante ---- */
  const num=(v,q)=>{if(typeof v!=='number'||!isFinite(v)||v<0)throw new Error('Dato no válido: '+q);return v};
  function calcula(D,d){
    if(!/^\d{4}-\d\d-\d\d$/.test(d.hoy))throw new Error('Falta hoy');
    const up={},sem={};
    (d.dias||[]).forEach(x=>{num(x.v,x.f);if(!(num(x.o,x.f)>0))throw new Error('Objetivo 0 en '+x.f);if(x.f>=d.hoy)throw new Error('Día sin cerrar '+x.f);
      up['dias/'+x.f+'/p']=Math.round(x.v/x.o*100);const s=sem[lunes(x.f)]=sem[lunes(x.f)]||{v:0,o:0,q:0};s.v+=x.v;s.o+=x.o});
    (d.plan||[]).forEach(x=>{num(x.o,x.f);if(x.f<d.hoy)throw new Error('Plan pasado '+x.f);const s=sem[lunes(x.f)]=sem[lunes(x.f)]||{v:0,o:0,q:0};s.q+=x.o});
    Object.keys(sem).forEach(l=>{const s=sem[l],fin=!s.q;up['semanas/'+l]=Object.assign({p:s.o?Math.round(s.v/s.o*100):null,t:Math.round(s.v/(s.o+s.q)*100),fin},fin?{}:{q:Math.max(0,Math.round((s.o+s.q-s.v)/s.q*100))})});
    if(d.ritmo&&d.ritmo.f)up['dias/'+d.ritmo.f+'/h']=Math.round(num(d.ritmo.pct,'ritmo'));
    const a=D.hoy;
    if(a&&a.r&&a.f<d.hoy&&d.retoAyer&&d.retoAyer.f===a.f)up['dias/'+a.f+'/r']={n:a.r.n,id:a.r.id,o:a.r.o,u:Math.round(num(d.retoAyer.u,'unidades'))};
    if(!(a&&a.f===d.hoy)){
      let r=null;
      if(d.reto){const usos={};Object.keys(D.dias||{}).forEach(f=>{const x=D.dias[f].r;if(x&&x.id&&(!usos[x.id]||usos[x.id]<f))usos[x.id]=f});if(a&&a.r)usos[a.r.id]=a.f;
        const c=RETOS.filter(x=>d.reto.medias[x.id]>0&&!(d.reto.agotados||[]).includes(x.id)).sort((x,y)=>(usos[x.id]||'')<(usos[y.id]||'')?-1:(usos[x.id]||'')>(usos[y.id]||'')?1:0)[0];
        if(c)r={id:c.id,n:c.n,e:c.e,f:c.f,o:Math.max(2,Math.ceil(d.reto.medias[c.id]*Math.min(2,Math.max(.7,num(d.reto.factor,'factor')))*1.2))}}
      up.hoy={f:d.hoy,r};
    }
    return up;
  }
  async function registrar(d){
    if(typeof firebase!=='undefined'&&firebase.apps.length)await new Promise(k=>{const t=setTimeout(k,6000);firebase.auth().onAuthStateChanged(()=>{clearTimeout(t);k()})});
    if(typeof firebase==='undefined'||!firebase.apps.length||!firebase.auth().currentUser)throw new Error('Sin sesión: abrir /objetivo/?registrar=1 con la cuenta del restaurante');
    const up=calcula(await leer(),d);up.act=firebase.database.ServerValue.TIMESTAMP;
    await firebase.database().ref(RUTA).update(up);return JSON.stringify(up);
  }
  return{leer,consejo,lunes,mas,hoyMad,dt,RETOS,calcula,registrar,demo,CONSEJOS};
})();
