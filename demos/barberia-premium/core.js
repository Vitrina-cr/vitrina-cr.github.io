/* Núcleo compartido de los ejemplos premium: scroll suave, cursor, transiciones, horario, reservas y carrito.
   Cada sitio trae su propio diseño y animación; esto solo da la base técnica. Requiere gsap, ScrollTrigger y Lenis (opcional). */
window.PX=(function(){
var d=document,R=matchMedia('(prefers-reduced-motion: reduce)').matches,fine=matchMedia('(hover:hover) and (pointer:fine)').matches,wide=function(){return innerWidth>900};
var $=function(s,c){return(c||d).querySelector(s)},$$=function(s,c){return[].slice.call((c||d).querySelectorAll(s))};
var P={R:R,fine:fine,$:$,$$:$$,wide:wide};
P.G=!!(window.gsap&&window.ScrollTrigger&&window.Lenis);P.anim=P.G&&!R;
var crc=P.crc=function(n){return '₡'+String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.')};

/* ---------- texto partido ---------- */
P.words=function(el){return walk(el,/(\s+)/,'wd')};
P.chars=function(el){return walk(el,/()/,'ch')};
function walk(el,re,cls){var out=[];(function w(node){[].slice.call(node.childNodes).forEach(function(c){
 if(c.nodeType===3){var f=d.createDocumentFragment();var parts=cls==='ch'?c.textContent.split(''):c.textContent.split(re);parts.forEach(function(t){if(t==='')return;if(/^\s+$/.test(t)){f.appendChild(d.createTextNode(t));return}var o=d.createElement('span');o.className=cls;var i=d.createElement('span');i.textContent=t;o.appendChild(i);out.push(i);f.appendChild(o)});node.replaceChild(f,c)}
 else if(c.nodeType===1&&c.tagName!=='BR')w(c)})})(el);return out}

/* ---------- hora de Costa Rica, horario y "abierto ahora" ---------- */
var DN=P.DN=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'],MN=P.MN=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
var cr=P.cr=function(){return new Date(Date.now()-6*3600e3)};
var mins=P.mins=function(s){var p=s.split(':');return +p[0]*60+ +p[1]};
var fmt=P.fmt=function(m){var h=Math.floor(m/60),mi=m%60,ap=h>=12?'PM':'AM',h12=h%12||12;return h12+(mi?':'+(mi<10?'0':'')+mi:'')+' '+ap};
var H=function(k){return D.hours[String(k)]};
P.hours=function(){var now=cr(),dow=now.getUTCDay(),nm=now.getUTCHours()*60+now.getUTCMinutes(),hr=$('#hrs'),st=$('#st');
 if(hr)hr.innerHTML=[1,2,3,4,5,6,0].map(function(k){var h=H(k);return '<div class="'+(k===dow?'today':'')+'"><span>'+DN[k][0].toUpperCase()+DN[k].slice(1)+'</span><span>'+(h?fmt(mins(h[0]))+' – '+fmt(mins(h[1])):'Cerrado')+'</span></div>'}).join('');
 if(st){var h=H(dow),t;if(h&&nm>=mins(h[0])&&nm<mins(h[1])){st.classList.add('on');t='Abierto ahora · cerramos a las '+fmt(mins(h[1]))}else{t='Cerrado ahora · ';if(h&&nm<mins(h[0]))t+='abrimos hoy a las '+fmt(mins(h[0]));else for(var i=1;i<8;i++){var k=(dow+i)%7;if(H(k)){t+='abrimos '+(i===1?'mañana':'el '+DN[k])+' a las '+fmt(mins(H(k)[0]));break}}}st.firstChild.textContent=t}};

/* ---------- reservas (Google Calendar si hay CITAS_API; demo si no) ---------- */
P.booking=function(){if(!$('#cS'))return;
var API=(typeof CITAS_API==='string'&&/^https:\/\//.test(CITAS_API.trim()))?CITAS_API.trim():'',MODE=API?'live':(typeof DEMO!=='undefined'&&DEMO?'demo':'wa');
var now=cr(),nm=now.getUTCHours()*60+now.getUTCMinutes();
var S={svc:null,who:null,day:null,time:null,done:false},cS=$('#cS'),cT=$('#cT'),cD=$('#cD'),cH=$('#cH'),hst=$('#hst'),sum=$('#sum'),go=$('#go'),book=$('#book'),res=$('#res'),nmI=$('#nm'),telI=$('#tel'),emI=$('#em'),req=0;
if(MODE==='demo')$('#demoN').hidden=false;
function iso(dt){return dt.toISOString().slice(0,10)}
function hhmm(m){return (m<600?'0':'')+Math.floor(m/60)+':'+(m%60<10?'0':'')+m%60}
function chip(box,label,small,val,key,after){var b=d.createElement('button');b.type='button';b.className='chip';b.setAttribute('aria-pressed','false');b.innerHTML=label+(small?'<small>'+small+'</small>':'');
 b.onclick=function(){if(S.done)return;[].forEach.call(box.children,function(c){c.setAttribute('aria-pressed','false')});b.setAttribute('aria-pressed','true');S[key]=val;if(after)after();upd()};box.appendChild(b);return b}
D.services.forEach(function(s){chip(cS,s.name,crc(s.price),s,'svc',slots)});
chip(cT,'Cualquiera','',null,'who',slots).setAttribute('aria-pressed','true');
D.team.forEach(function(m){chip(cT,m,'',m,'who',slots)});
var base=cr();base.setUTCHours(0,0,0,0);
for(var i=0,n=0;i<14&&n<6;i++){var dt=new Date(base.getTime()+i*864e5),k=dt.getUTCDay(),hh=H(k);if(!hh)continue;if(i===0&&nm>mins(hh[1])-60)continue;n++;
 (function(dt,i){chip(cD,i===0?'Hoy':i===1?'Mañana':DN[dt.getUTCDay()].slice(0,3)+' '+dt.getUTCDate(),i<2?DN[dt.getUTCDay()].slice(0,3)+' '+dt.getUTCDate():'',dt,'day',slots)})(dt,i)}
function busy(dt,m){return (dt.getUTCDate()*31+m*7+(S.who?S.who.length:0))%11<3}
function draw(list){cH.innerHTML='';list.forEach(function(m){chip(cH,fmt(m),'',m,'time')});hst.className='hst';hst.textContent=list.length?'Solo se muestran horas libres.':'No quedan horas libres ese día. Escoja otro.'}
function slots(){S.time=null;cH.innerHTML='';if(!S.svc||!S.day){hst.textContent='Primero escoja servicio y día.';return}
 var hh=H(S.day.getUTCDay()),len=S.svc.min,isToday=S.day.getTime()===base.getTime(),my=++req;
 if(MODE==='live'){hst.className='hst load';hst.textContent='Revisando el calendario…';
  fetch(API+'?accion=horas&fecha='+iso(S.day)+'&servicio='+encodeURIComponent(S.svc.name)+'&barbero='+encodeURIComponent(S.who||'Cualquiera')).then(function(r){return r.json()}).then(function(j){if(my!==req)return;if(!j.ok)throw new Error(j.error);draw(j.libres.map(mins))}).catch(function(){if(my!==req)return;hst.className='hst';hst.textContent='No pudimos revisar el calendario. Intente de nuevo o use WhatsApp.'});return}
 var list=[];for(var m=mins(hh[0]);m+len<=mins(hh[1]);m+=D.slot_min){if(!busy(S.day,m)&&!(isToday&&m<nm+60))list.push(m)}
 if(MODE==='demo'){hst.className='hst load';hst.textContent='Revisando el calendario…';setTimeout(function(){if(my===req)draw(list)},450)}else draw(list)}
function msgWA(){var dt=S.day;return 'Hola '+D.name+', quiero sacar una cita:\n• Servicio: '+S.svc.name+' ('+crc(S.svc.price)+')\n• Con: '+(S.who||'cualquiera')+'\n• Día: '+DN[dt.getUTCDay()]+' '+dt.getUTCDate()+' de '+MN[dt.getUTCMonth()]+'\n• Hora: '+fmt(S.time)+(nmI.value.trim()?'\nMi nombre: '+nmI.value.trim():'')+'\n¿Me la confirma?'}
function telOk(){return telI.value.replace(/\D/g,'').length>=8}
function upd(){if(S.done)return;var miss=[];if(!S.svc)miss.push('servicio');if(!S.day)miss.push('día');if(S.time===null)miss.push('hora');
 if(miss.length){sum.className='sum';sum.textContent='Falta escoger: '+miss.join(', ')+'.';go.setAttribute('aria-disabled','true');go.href='#';book.disabled=true;return}
 var dt=S.day;go.setAttribute('aria-disabled','false');go.href='https://wa.me/'+D.whatsapp+'?text='+encodeURIComponent(msgWA());
 sum.className='sum ok';sum.textContent=S.svc.name+' ('+crc(S.svc.price)+')\nCon: '+(S.who||'cualquiera')+'\n'+DN[dt.getUTCDay()][0].toUpperCase()+DN[dt.getUTCDay()].slice(1)+' '+dt.getUTCDate()+' de '+MN[dt.getUTCMonth()]+', '+fmt(S.time);
 var f=[];if(!nmI.value.trim())f.push('su nombre');if(!telOk())f.push('su teléfono');book.disabled=!!f.length;$('#bookT').textContent=f.length?'Falta '+f.join(' y '):'Confirmar cita'}
[nmI,telI,emI].forEach(function(x){x.oninput=upd});
function ok(t){S.done=true;res.className='toast ok';res.textContent=t;res.hidden=false;book.hidden=true;go.firstChild.nodeValue='Avisar por WhatsApp'}
book.onclick=function(){if(book.disabled)return;res.hidden=true;book.disabled=true;$('#bookT').textContent='Revisando que siga libre…';
 var when=DN[S.day.getUTCDay()]+' '+S.day.getUTCDate()+' de '+MN[S.day.getUTCMonth()]+' a las '+fmt(S.time);
 if(MODE==='demo'){setTimeout(function(){ok('Ejemplo: cita confirmada para el '+when+'. En la página real queda guardada en el Google Calendar del negocio'+(emI.value.trim()?' y le llega la invitación a su correo.':'.'))},700);return}
 fetch(API,{method:'POST',body:JSON.stringify({fecha:iso(S.day),hora:hhmm(S.time),servicio:S.svc.name,barbero:S.who||'Cualquiera',nombre:nmI.value.trim(),telefono:telI.value,email:emI.value.trim()})}).then(function(r){return r.json()}).then(function(j){
  if(j.ok)return ok('¡Listo! Su cita quedó para el '+when+' con '+j.barbero+'.'+(j.correo?' Le enviamos la invitación a su correo.':''));
  res.className='toast bad';res.hidden=false;res.textContent=j.ocupada?'Esa hora se acaba de ocupar. Escoja otra.':(j.error||'No se pudo guardar.');if(j.ocupada)slots();upd()}).catch(function(){res.className='toast bad';res.hidden=false;res.textContent='No pudimos guardar la cita. Intente de nuevo o use WhatsApp.';upd()})};
};

/* ---------- menú con carrito -> WhatsApp ---------- */
P.cart=function(){if(!$('#ml'))return;var mt=$('#mt'),ml=$('#ml'),cart={},obar=$('#obar'),curT=0;
 D.menu.forEach(function(sec,i){var b=d.createElement('button');b.type='button';b.className='chip';b.setAttribute('aria-pressed',i===0);b.textContent=sec.n;b.onclick=function(){curT=i;$$('.chip',mt).forEach(function(c,k){c.setAttribute('aria-pressed',k===i)});draw(true)};mt.appendChild(b)});
 function draw(anim){ml.innerHTML='';D.menu[curT].items.forEach(function(it,j){var k=curT+'-'+j,q=cart[k]?cart[k].q:0,row=d.createElement('div');row.className='mi'+(it.img?'':' nt');
  row.innerHTML=(it.img?'<img src="'+it.img+'" alt="" loading="lazy" width="72" height="72">':'')+'<div class="mt"><h4>'+it.n+'</h4>'+(it.d?'<p>'+it.d+'</p>':'')+'</div><div class="mr"><div class="pr">'+crc(it.p)+'</div><div class="qty">'+(q?'<button type="button" aria-label="Quitar uno">−</button><span>'+q+'</span>':'')+'<button type="button" class="add" aria-label="Agregar">+</button></div></div>';
  var bs=row.querySelectorAll('button');if(q)bs[0].onclick=function(){chg(k,it,-1)};bs[bs.length-1].onclick=function(){chg(k,it,1)};ml.appendChild(row)});
  if(anim&&P.anim)gsap.from('#ml .mi',{y:18,autoAlpha:0,stagger:.05,duration:.5,ease:'power3.out',clearProps:'all'})}
 function chg(k,it,dq){var c=cart[k]||(cart[k]={it:it,q:0});c.q+=dq;if(c.q<=0)delete cart[k];draw(false);bar()}
 function bar(){var n=0,tot=0,lines=[];Object.keys(cart).forEach(function(k){var c=cart[k];n+=c.q;tot+=c.q*c.it.p;lines.push('• '+c.q+' x '+c.it.n+' ('+crc(c.it.p*c.q)+')')});
  $('#on').textContent=n+(n===1?' artículo':' artículos');$('#ot').textContent=crc(tot);
  $('#ob').href='https://wa.me/'+D.whatsapp+'?text='+encodeURIComponent('Hola '+D.name+', quiero hacer un pedido:\n'+lines.join('\n')+'\nTotal: '+crc(tot)+'\n¿Me lo confirma?');
  obar.classList.toggle('show',n>0)}
 draw(false)};

/* ---------- arranque: scroll suave + ScrollTrigger ---------- */
P.boot=function(){if(!P.anim)return false;gsap.registerPlugin(ScrollTrigger);if(fine)d.documentElement.classList.add('fine');
 var l=P.lenis=new Lenis({duration:1.15,easing:function(t){return Math.min(1,1.001-Math.pow(2,-10*t))}});
 l.on('scroll',ScrollTrigger.update);gsap.ticker.add(function(t){l.raf(t*1000)});gsap.ticker.lagSmoothing(0);l.stop();
 addEventListener('load',function(){ScrollTrigger.refresh()});if(d.fonts&&d.fonts.ready)d.fonts.ready.then(function(){ScrollTrigger.refresh()});return true};
P.ready=function(){d.body.classList.remove('loading');if(P.lenis)P.lenis.start()};
P.fallback=function(){d.body.classList.remove('loading');var l=$('#loader');if(l)l.remove();d.documentElement.classList.add('rm');
 $$('a[href^="#"]').forEach(function(a){a.addEventListener('click',function(e){var t=$(a.getAttribute('href'));if(!t)return;e.preventDefault();t.scrollIntoView({behavior:'auto'})})})};

/* ---------- cursor propio (se invierte según el fondo) ---------- */
P.cursor=function(){if(!P.anim||!fine)return;var c1=d.createElement('div'),c2=d.createElement('div');c1.id='cur';c2.id='cur2';c2.innerHTML='<b></b>';d.body.appendChild(c1);d.body.appendChild(c2);
 var lab=$('b',c2);gsap.set([c1,c2],{xPercent:-50,yPercent:-50,autoAlpha:0});
 var ax=gsap.quickTo(c1,'x',{duration:.1}),ay=gsap.quickTo(c1,'y',{duration:.1}),bx=gsap.quickTo(c2,'x',{duration:.5,ease:'power3'}),by=gsap.quickTo(c2,'y',{duration:.5,ease:'power3'}),shown=false;
 addEventListener('pointermove',function(e){if(!shown){shown=true;gsap.to([c1,c2],{autoAlpha:1,duration:.3});gsap.set([c1,c2],{x:e.clientX,y:e.clientY})}ax(e.clientX);ay(e.clientY);bx(e.clientX);by(e.clientY)});
 d.addEventListener('mouseleave',function(){gsap.to([c1,c2],{autoAlpha:0,duration:.2});shown=false});
 d.addEventListener('mouseover',function(e){var t=e.target.closest&&e.target.closest('[data-cursor],a,button,input');
  if(!t){gsap.to(c2,{width:44,height:44,duration:.4,ease:'power3'});c2.classList.remove('on');gsap.to(c1,{scale:1,duration:.3});return}
  var l=t.getAttribute&&t.getAttribute('data-cursor');if(l){lab.textContent=l;c2.classList.add('on');gsap.to(c2,{width:92,height:92,duration:.5,ease:'expo.out'});gsap.to(c1,{scale:0,duration:.2})}else{c2.classList.remove('on');gsap.to(c2,{width:64,height:64,duration:.4,ease:'power3'})}})};

/* ---------- botones magnéticos ---------- */
P.mag=function(sel,k){if(!P.anim||!fine)return;k=k||.35;$$(sel||'[data-mag]').forEach(function(el){var x=gsap.quickTo(el,'x',{duration:.9,ease:'elastic.out(1,.4)'}),y=gsap.quickTo(el,'y',{duration:.9,ease:'elastic.out(1,.4)'});
 el.addEventListener('mousemove',function(e){var r=el.getBoundingClientRect();x((e.clientX-r.left-r.width/2)*k);y((e.clientY-r.top-r.height/2)*k*1.4)});el.addEventListener('mouseleave',function(){x(0);y(0)})})};

/* ---------- transición al ir a una sección (cada sitio escoge la suya) ---------- */
P.nav=function(o){if(!P.anim)return;o=o||{};var type=o.type||'curtain',n=o.n||1,cols=o.colors||[],busy=false,w=d.createElement('div');w.id='wipe';w.setAttribute('aria-hidden','true');
 var NEW=/^(razor|arch|liquid)$/.test(type);var bars=[];for(var i=0;i<(NEW?0:n);i++){var b=d.createElement('i');b.style.background=cols[i%cols.length]||'var(--wipe,#000)';if(type==='bars'||type==='stripes'){b.style.cssText+=';position:absolute;'+(type==='bars'?'top:0;bottom:0;left:'+(i*100/n)+'%;width:'+(100/n+.2)+'%':'left:0;right:0;top:'+(i*100/n)+'%;height:'+(100/n+.2)+'%')}w.appendChild(b);bars.push(b)}
 var lab=d.createElement('span');lab.textContent=o.label||'';w.appendChild(lab);
 var blade=null,lq=null,col=cols[0]||'#000';
 if(type==='razor'){w.style.background=col;blade=d.createElement('b');blade.className='blade';blade.style.cssText='position:absolute;top:-10%;height:130%;width:4px;left:calc(var(--x)*1%);background:#fff;box-shadow:0 0 24px #fff,0 0 3px #fff;transform-origin:0 0;transform:rotate('+(Math.atan(innerWidth*.25/innerHeight)*180/Math.PI)+'deg);pointer-events:none';w.appendChild(blade)}
 if(type==='arch')w.style.background=col;
 if(type==='liquid'){w.style.background='none';lq=d.createElement('div');lq.style.cssText='position:absolute;left:0;width:100%;top:0;height:130px;will-change:transform';
  lq.innerHTML='<div style="position:absolute;left:0;top:0;width:200%;height:130px;overflow:visible"><svg viewBox="0 0 1200 120" preserveAspectRatio="none" style="width:100%;height:130px;display:block"><path d="M0 60 Q150 0 300 60 T600 60 T900 60 T1200 60 V130 H0Z" fill="'+col+'"/></svg></div><i style="position:absolute;left:0;right:0;top:129px;height:'+innerHeight+'px;background:'+col+'"></i>';w.appendChild(lq);gsap.to($('div',lq),{xPercent:-50,duration:1.6,repeat:-1,ease:'none'})}
 d.body.appendChild(w);
 gsap.set(w,{visibility:'hidden'});
 $$('a[href^="#"]').forEach(function(a){a.addEventListener('click',function(e){var id=a.getAttribute('href'),t=id==='#top'?0:$(id);if(t===null||busy)return;e.preventDefault();busy=true;
  var tl=gsap.timeline({defaults:{},onComplete:function(){busy=false;gsap.set(w,{visibility:'hidden'})}}),jump=function(){P.lenis.scrollTo(t,{immediate:true,force:true});ScrollTrigger.update()},cx=e.clientX||innerWidth/2,cy=e.clientY||innerHeight/2;
  tl.timeScale(1.45);tl.set(w,{visibility:'visible'});
  if(type==='razor'){tl.set(w,{'--x':-30,clipPath:'polygon(0 0,calc(var(--x)*1%) 0,calc(var(--x)*1% - 25%) 100%,0 100%)'}).to(w,{'--x':135,duration:.7,ease:'power3.inOut'}).add(jump).set(w,{'--x':-30,clipPath:'polygon(calc(var(--x)*1%) 0,100% 0,100% 100%,calc(var(--x)*1% - 25%) 100%)'}).to(w,{'--x':135,duration:.7,ease:'power3.inOut'},'+=.05').set(w,{clipPath:'none',visibility:'hidden'})}
  else if(type==='arch'){tl.set(w,{clipPath:'inset(100% 28% 0% 28% round 50vw 50vw 0 0)'}).to(w,{clipPath:'inset(0% 0% 0% 0% round 0vw 0vw 0 0)',duration:.85,ease:'power3.inOut'}).to(lab,{opacity:1,duration:.2},'-=.3').add(jump).to(lab,{opacity:0,duration:.15},'+=.05').to(w,{clipPath:'inset(0% 28% 100% 28% round 0 0 50vw 50vw)',duration:.75,ease:'power3.inOut'}).set(w,{clipPath:'none'})}
  else if(type==='liquid'){tl.set(lq,{y:innerHeight+10}).to(lq,{y:-130,duration:.85,ease:'power2.inOut'}).add(jump).to(lq,{y:-(innerHeight+140),duration:.85,ease:'power2.inOut'})}
  else if(type==='bars'){tl.set(bars,{yPercent:101}).to(bars,{yPercent:0,duration:.55,stagger:.07,ease:'expo.inOut'}).to(lab,{opacity:1,duration:.2},'-=.2').add(jump).to(lab,{opacity:0,duration:.15},'+=.1').to(bars,{yPercent:-101,duration:.55,stagger:.07,ease:'expo.inOut'})}
  else if(type==='stripes'){tl.set(bars,{xPercent:-101}).to(bars,{xPercent:0,duration:.6,stagger:.09,ease:'back.out(1.1)'}).to(lab,{opacity:1,duration:.2},'-=.2').add(jump).to(lab,{opacity:0,duration:.15},'+=.1').to(bars,{xPercent:101,duration:.55,stagger:.09,ease:'expo.in'})}
  else if(type==='circle'){tl.set(w,{clipPath:'circle(0px at '+cx+'px '+cy+'px)'}).to(w,{clipPath:'circle(150% at '+cx+'px '+cy+'px)',duration:.95,ease:'power3.inOut'}).to(lab,{opacity:1,duration:.3},'-=.45').add(jump).to(lab,{opacity:0,duration:.25},'+=.15').to(w,{clipPath:'circle(0px at 50% 50%)',duration:.85,ease:'power3.inOut'}).set(w,{clipPath:'none'})}
  else if(type==='fade'){tl.set(w,{autoAlpha:0}).to(w,{autoAlpha:1,duration:.7,ease:'sine.inOut'}).add(jump).to(w,{autoAlpha:0,duration:.9,ease:'sine.inOut'})}
  else{tl.set(w,{yPercent:101}).to(w,{yPercent:0,duration:.8,ease:'expo.inOut'}).to(lab,{opacity:1,duration:.3},'-=.4').add(jump).to(lab,{opacity:0,duration:.25},'+=.15').to(w,{yPercent:-101,duration:.8,ease:'expo.inOut'})}
 })})};

/* ---------- utilidades de animación ---------- */
P.count=function(sel){$$(sel).forEach(function(b){var n=+b.dataset.n,suf=b.dataset.s||'',o={v:0};b.textContent='0'+suf;if(!P.anim){b.textContent=n+suf;return}
 ScrollTrigger.create({trigger:b,start:'top 90%',once:true,onEnter:function(){gsap.to(o,{v:n,duration:1.6,ease:'power3.out',onUpdate:function(){b.textContent=Math.round(o.v)+suf}})}})})};

P.skip=function(tl){tl.timeScale(1.4);var f=function(){tl.timeScale(8)};['pointerdown','keydown','wheel','touchstart'].forEach(function(ev){addEventListener(ev,f,{once:true,passive:true})})};
/* ---------- navegación clara: menú completo, avance de página y aviso de final ---------- */
P.chrome=function(){if($('#mbtn'))return;
 var links=$$('nav ul a'),cta=$('nav .pill');
 var ov=d.createElement('div');ov.id='mov';ov.setAttribute('aria-hidden','true');
 var h='<div class="mi2"><small>Navegar</small>';links.forEach(function(a,i){h+='<a href="'+a.getAttribute('href')+'" data-t><i>0'+(i+1)+'</i>'+a.textContent+'</a>'});
 h+='</div><div class="mf">'+(cta?'<a class="mcta" href="'+cta.getAttribute('href')+'" data-t>'+cta.textContent+' →</a>':'')+'<a class="mback" href="../../">← Volver a Vitrina</a></div>';
 ov.innerHTML=h;d.body.appendChild(ov);
 var b=d.createElement('button');b.id='mbtn';b.type='button';b.setAttribute('aria-expanded','false');b.setAttribute('aria-label','Abrir menú');b.innerHTML='<span class="bl"><i></i><i></i></span><b>Menú</b>';d.body.appendChild(b);
 var open=false;function set(v){open=v;d.body.classList.toggle('menuopen',v);b.setAttribute('aria-expanded',v);ov.setAttribute('aria-hidden',!v);b.querySelector('b').textContent=v?'Cerrar':'Menú';
  if(P.lenis){v?P.lenis.stop():P.lenis.start()}else d.documentElement.style.overflow=v?'hidden':''}
 b.onclick=function(){set(!open)};addEventListener('keydown',function(e){if(e.key==='Escape'&&open)set(false)});
 $$('a',ov).forEach(function(a){a.addEventListener('click',function(){set(false)})});
 var r=d.createElement('button');r.id='prog';r.type='button';r.setAttribute('aria-label','Avance de la página');
 r.innerHTML='<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="21" class="t"/><circle cx="24" cy="24" r="21" class="p"/></svg><span class="ar">↓</span><em></em>';d.body.appendChild(r);
 var bar=d.createElement('div');bar.id='pbar';bar.setAttribute('aria-hidden','true');bar.innerHTML='<i></i>';d.body.appendChild(bar);
 var pc=$('circle.p',r),C=2*Math.PI*21,lab=$('em',r),ar=$('.ar',r);pc.style.strokeDasharray=C;
 function up(){var max=Math.max(1,d.documentElement.scrollHeight-innerHeight),p=Math.min(1,Math.max(0,(window.scrollY||d.documentElement.scrollTop)/max));
  pc.style.strokeDashoffset=C*(1-p);$('i',bar).style.transform='scaleX('+p+')';
  var end=p>.97;r.classList.toggle('end',end);r.classList.toggle('top',p<.02);ar.textContent=end?'↑':'↓';lab.textContent=end?'Volver arriba':(p<.02?'Baje':Math.round(p*100)+'%')}
 addEventListener('scroll',function(){d.body.classList.toggle('scrolled',(window.scrollY||0)>innerHeight*.5)},{passive:true});addEventListener('scroll',up,{passive:true});addEventListener('resize',up);up();setTimeout(up,1500);
 r.onclick=function(){var end=r.classList.contains('end');if(P.lenis)P.lenis.scrollTo(end?0:(window.scrollY+innerHeight*.85),{duration:end?2:1.2});else window.scrollTo({top:end?0:window.scrollY+innerHeight*.85,behavior:'smooth'})};
 if('IntersectionObserver' in window){var map={};links.forEach(function(a){map[a.getAttribute('href')]=a});
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){links.forEach(function(a){a.classList.remove('cur')});var a=map['#'+e.target.id];if(a)a.classList.add('cur')}})},{rootMargin:'-45% 0px -50% 0px'});
  Object.keys(map).forEach(function(k){var t=$(k);if(t)io.observe(t)})}
};
P.start=function(){P.hours();P.booking();P.cart();P.chrome()};
return P})();
