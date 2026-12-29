import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';

const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const PR=window.PROFILE;
const ORDER=window.ORDER||window.PROJECTS.map(p=>p.id), FEAT=window.FEATURED||[];
const P=[...ORDER.map(id=>window.PROJECTS.find(p=>p.id===id)).filter(Boolean),...window.PROJECTS.filter(p=>p.hidden)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), lerp=(a,b,t)=>a+(b-a)*t;
const sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const pad=n=>String(n).padStart(2,'0');
const DTMAX=location.search.includes('fast')?2:.1;
/* 미입력 정보([...])는 화면에 내보내지 않는다 */
const known=s=>!!s&&!/\[[^\]]*\]/.test(s);
const clean=s=>known(s)?s:String(s||'').split(' · ').filter(known).join(' · ');
const teamLabel=p=>known(p.team)?(p.team.includes('·')?`팀 프로젝트 · ${p.team}`:p.team):'';
const arOf=n=>{const z=(window.IMGSIZE||{})[n];if(!z)return '5/4';const r=Math.min(16/9,Math.max(4/5,z[0]/z[1]));return r.toFixed(3)};
const alg=(p,c='alg')=>p.alogos?`<span class="${c}">${p.alogos.map(([f,n,al])=>f?`<img src="img/aw/${f}.webp" alt="${esc(n)}" title="${esc(n)}">`:`<i title="${esc(al||n)}">${esc(n).replace(/\n/g,'<br>')}</i>`).join('')}</span>`:'';
const wh=n=>{const s=(window.IMGSIZE||{})[n];return s?` width="${s[0]}" height="${s[1]}"`:''};
const dl=rows=>rows.filter(([,b])=>b).map(([a,b])=>`<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('');

/* ================= HOME DOM ================= */
$('#h6prof').innerHTML=(PR.profile||[]).map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
const mail=known(PR.email)?PR.email:'';
const featured=P.filter(p=>FEAT.includes(p.id)), others=P.filter(p=>!FEAT.includes(p.id));
const idx=id=>P.findIndex(p=>p.id===id);
const ordered=(window.ORDER||P.map(p=>p.id)).map(id=>P.find(p=>p.id===id)).filter(Boolean);
const N=ordered.length;
const heroPick=(PR.heroPick||[]).map(id=>P.find(p=>p.id===id)).filter(p=>p&&(p.model||p.proc));
const clockTxt=()=>{const d=new Date(new Date().toLocaleString('en-US',{timeZone:'Asia/Seoul'}));return `Seoul, KR <b>${[d.getHours(),d.getMinutes(),d.getSeconds()].map(v=>String(v).padStart(2,'0')).join(':')}</b>`};
const tick=()=>{const c=$('#c4clock');if(c)c.innerHTML=clockTxt()};tick();setInterval(tick,1000);
$('#h-stage').innerHTML=heroPick.map((p,k)=>`<img class="${k===0?'on':''}" data-i="${idx(p.id)}" src="img/${p.thumb}.webp" alt="">`).join('')+`<a class="stage-open" id="h-open" href="#work-${heroPick[0].id}">→</a>`;
const h7=$('#h7');let h7cur=-1;
const h7fit=()=>{const w=$('#h7word');if(!w)return;const sp=w.querySelector('span.on')||w.querySelector('span');if(!sp)return;w.style.fontSize='100px';const r=sp.getBoundingClientRect().width||1;w.style.fontSize=Math.min(innerHeight*.62,100*innerWidth*.92/r)+'px'};
const h7show=(p,k)=>{if(!h7||k===h7cur)return;h7cur=k;const word=(PR.heroWords||{})[p.id]||p.title.toUpperCase();
  const w=$('#h7word');w.querySelectorAll('span:not(.off)').forEach(old=>{old.classList.remove('on');old.classList.add('off');setTimeout(()=>old.remove(),800)});
  const sp=document.createElement('span');sp.className='w';sp.innerHTML=[...word].map((ch,i)=>`<i style="--d:${i*30}ms">${esc(ch)}</i>`).join('');w.appendChild(sp);
  requestAnimationFrame(()=>{if(sp.classList.contains('off'))return;sp.classList.add('on');h7fit()});
  const im=$('#h7imgs');im.querySelectorAll('img:not(.off)').forEach(oi=>{oi.classList.remove('on');oi.classList.add('off');oi.onload=null;setTimeout(()=>oi.remove(),900)});
  const ni=new Image();ni.alt=p.title;ni.className='hx';const hp=(PR.heroPos||{})[p.id]||[1,54];ni.style.setProperty('--s',hp[0]);ni.style.setProperty('--x',hp[1]+'%');ni.src=`img/${(PR.heroImgs||{})[p.id]}.webp`;im.appendChild(ni);const go=()=>requestAnimationFrame(()=>{if(ni.classList.contains('off'))return;if(ni.naturalWidth>ni.naturalHeight*2)ni.classList.add('wide');ni.classList.add('on')});ni.complete?go():ni.onload=go};
addEventListener('resize',h7fit);document.fonts&&document.fonts.ready.then(h7fit);
const HDUR=4500;$('#h6dots').innerHTML=heroPick.map((p,k)=>`<button type="button" role="tab" aria-label="${esc(p.title)}" data-k="${k}"><i></i></button>`).join('');$('#h6dots').style.setProperty('--dur',HDUR/1000+'s');
const cap=p=>{const k=heroPick.indexOf(p);const c=$('#h6card');if(PR.heroWords)h7show(p,k);const bg=$('#h6big');if(bg){bg.textContent=p.title;bg.classList.remove('sw');void bg.offsetWidth;bg.classList.add('sw')}const top=$('#top');if(top&&p.bg)top.style.setProperty('--hbg',p.bg[0]);$('#h6n').innerHTML=`<b>${pad(k+1)}</b> / ${pad(heroPick.length)}`;$('#h6t').textContent=p.title;$('#h6k').textContent=p.type;$('#h6a').textContent=p.awardLong||'';{const hs=$('#h6s');if(hs)hs.textContent=(window.IMGSRC||{})[(PR.heroImgs||{})[p.id]]==='ai'?'AI 생성 이미지':''}c.href=`#work-${p.id}`;c.classList.remove('sw');void c.offsetWidth;c.classList.add('sw');
  $$('#h6dots button').forEach((b,q)=>{b.setAttribute('aria-selected',q===k);b.classList.toggle('done',q<k);const i=b.firstChild;i.style.animation='none';void i.offsetWidth;i.style.animation=''})};cap(heroPick[0]);
let hT=0,hPause=false;const hNext=()=>{const k=heroPick.findIndex(p=>idx(p.id)===S.hero);const nx=heroPick[(k+1)%heroPick.length];pickHero(idx(nx.id));cap(nx)};
setInterval(()=>{if(S.mode!=='home'||scrollY>innerHeight*.8||document.hidden||!items[S.hero]||hPause||document.getElementById('intro')){return}hT+=250;if(hT>=HDUR){hT=0;hNext()}},250);
const hStep=d=>{const k=heroPick.findIndex(p=>idx(p.id)===S.hero);const p=heroPick[(k+d+heroPick.length)%heroPick.length];hT=0;pickHero(idx(p.id));cap(p)};
$('#h7prev')&&$('#h7prev').addEventListener('click',()=>hStep(-1));$('#h7next')&&$('#h7next').addEventListener('click',()=>hStep(1));
addEventListener('keydown',e=>{if(S.mode!=='home'||scrollY>innerHeight*.6||document.getElementById('intro'))return;if(e.key==='ArrowRight')hStep(1);else if(e.key==='ArrowLeft')hStep(-1)});
$('#h6dots').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const p=heroPick[+b.dataset.k];hT=0;pickHero(idx(p.id));cap(p)});
[$('#h-stage'),$('#h6card'),$('#h6dots')].forEach(el=>{el.addEventListener('pointerenter',()=>{hPause=true;$('#h6dots').classList.add('paused')});el.addEventListener('pointerleave',()=>{hPause=false;$('#h6dots').classList.remove('paused')})});
// manifesto
const manEl=$('#manp');manEl.innerHTML=PR.manifesto.map(t=>Array.isArray(t)?`<b class="w${t[1]?' r':''}">${esc(t[0])}</b>`:esc(t).split(/(\s+)/).map(w=>w.trim()?`<span class="w">${w}</span>`:w).join('')).join('');
const manW=[...manEl.querySelectorAll('.w')];
const manTick=()=>{if(S.mode!=='home')return;const r=manEl.getBoundingClientRect();const p=Math.min(1,Math.max(0,(innerHeight*.85-r.top)/(r.height+innerHeight*.35)));const n=Math.round(p*manW.length);manW.forEach((w,k)=>w.classList.toggle('on',k<n))};
addEventListener('scroll',manTick,{passive:true});setTimeout(manTick,0);
// projects accordion
const CATS=[['all','All'],['prod','Product'],['ind','Industry'],['aw','Awarded'],['pub','Public']];
$('#wcount').textContent=pad(N)+' projects';
$('#chips').innerHTML=CATS.map(([c,l],k)=>{const n=c==='all'?N:ordered.filter(p=>(p.cats||[]).includes(c)).length;return `<button type="button" data-c="${c}" aria-pressed="${k===0}">${l}<i>${pad(n)}</i></button>`}).join('');
$('#acc').innerHTML=ordered.map((p,k)=>`<div class="ac open" data-c="${(p.cats||[]).join(' ')}" data-id="${p.id}">
  <button type="button" aria-expanded="true" data-th="img/${p.thumb}.webp" data-tp="${p.thumbPos||''}"><span class="no">${pad(k+1)}</span><span class="tt"><small>${esc(p.type)}</small><b>${esc(p.title)}<em>${esc(p.kr)}</em>${alg(p)}</b></span><span class="mt">${esc(p.client?'산학 · '+p.client:p.course)} · ${esc(p.year)}${p.award?`<span class="aw">${esc(p.award)}</span>`:''}</span><span class="ch"></span></button>
  <div class="bd"><div><div class="in"><a href="#work-${p.id}"><img src="img/${p.thumb}.webp"${wh(p.thumb)}${p.thumbPos?` style="object-position:${p.thumbPos}"`:''} alt="${esc(p.title)} 대표 이미지" loading="lazy"></a><div class="tx"><p>${esc(p.overview?.def||p.line)}</p><dl>${dl([['Year',p.year],['Context',p.client?'산학 · '+p.client:p.course],['Team',known(p.team)?p.team:''],['Role',known(p.role)?p.role:''],['Award',p.awardLong||p.award||'']])}</dl><a class="go" href="#work-${p.id}">View project →</a></div></div></div></div></div>`).join('');
tagSrc($('#acc'));
$('#acc').addEventListener('click',e=>{const b=e.target.closest('.ac>button');if(!b)return;const it=b.parentElement;const o=!it.classList.contains('open');it.classList.toggle('open',o);b.setAttribute('aria-expanded',o)});
$('#chips').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const c=b.dataset.c;$$('#chips button').forEach(x=>x.setAttribute('aria-pressed',x===b));$$('#acc .ac').forEach(el=>el.hidden=!(c==='all'||el.dataset.c.split(' ').includes(c)))});
const SKN=PR.skills.reduce((a,g)=>a+g[2].length,0);$('#skcount').textContent=pad(SKN)+' tools';
const useN=n=>{const q=n.replace(/ Render| Studio/,'').toLowerCase();return P.filter(p=>!p.hidden&&String(p.tools||'').toLowerCase().includes(q)).length};
$('#skg').innerHTML=PR.skills.map(([g,k,list,sub])=>`<div class="gh${sub?' sub':''}"><b>${esc(g)}</b>${esc(k)} · ${pad(list.length)}</div><div class="gr">${list.map(([n,ic,main])=>`<div class="sk${main?' main':''}">${main?'<span class="tag">Main</span>':''}${/^[a-z]/.test(ic)?`<i class="ic" style="--m:url(img/ic/${ic}.svg)"></i>`:`<i class="mg">${esc(ic)}</i>`}<div><b>${esc(n)}</b><small${useN(n)?' class="pc"':''}>${useN(n)?useN(n)+' projects':esc(k)}</small></div></div>`).join('')}</div>`).join('');
{const el=$('#skg');el.classList.add('pre');new IntersectionObserver((es,o)=>{es.forEach(en=>{if(en.isIntersecting){el.classList.remove('pre');o.disconnect()}})},{threshold:.2}).observe(el)}
const AWN=PR.awards.reduce((a,w)=>a+w[3].length,0);$('#awcount').textContent=pad(AWN)+' awards · '+pad(PR.awards.length)+' works';
$('#awg').innerHTML=PR.awards.map(([w,sub,id,list])=>`<div class="wr"><div class="wl">${id?`<a href="#work-${id}"><b>${esc(w)}</b><small>${esc(sub)}</small><span class="vp">프로젝트 보기 →</span></a>`:`<div><b>${esc(w)}</b><small>${esc(sub)}</small></div>`}<span class="n">${pad(list.length)}<i>award${list.length>1?'s':''}</i></span></div><div class="ws">${list.map(([pr,pr2,org,logo,top,wm])=>`<div class="aw1${top?' top':''}"><div class="lg">${logo?`<img src="img/aw/${logo}.webp" alt="${esc(org)} 로고">`:`<span class="wm">${esc(wm||org).replace(/\n/g,'<br>')}</span>`}</div><div><p class="pr" style="margin:0">${esc(pr)}${pr2?`<em>${esc(pr2)}</em>`:''}</p></div><span class="og">${esc(org)} · 2026</span></div>`).join('')}</div></div>`).join('');
const D=PR.disc;
$('#matrix').innerHTML=`<table class="mx"><thead><tr><th class="p">Project</th><th class="p">Context</th>${D.map(([k,l])=>`<th>${esc(l)}</th>`).join('')}<th class="p" style="text-align:right">Award</th></tr></thead><tbody>${ordered.map(p=>`<tr><td class="p"><a href="#work-${p.id}">${esc(p.title)}</a><small>${esc(p.kr)}</small></td><td class="g">${esc(p.client?'산학 · '+p.client:p.course)}</td>${D.map(([k])=>`<td>${(p.disc||[]).includes(k)?`<i class="d${p.award?' r':''}"></i>`:''}</td>`).join('')}<td class="aw">${esc(p.award||'')}</td></tr>`).join('')}</tbody></table>`;
$('#matrix').insertAdjacentHTML('beforeend',`<div class="mxm">${ordered.map(p=>`<a href="#work-${p.id}"><b>${esc(p.title)}</b><small>${esc(p.client?'산학 · '+p.client:p.course)}${p.award?` · <em>${esc(p.award)}</em>`:''}</small><span>${D.filter(([k])=>(p.disc||[]).includes(k)).map(([k,l])=>`<i>${esc(l)}</i>`).join('')}</span></a>`).join('')}</div>`);

$('#a4lead').textContent=PR.lead;
$('#a4facts').innerHTML=PR.facts4.map(([k,v])=>`<div class="r"><span>${esc(k)}</span>${Array.isArray(v)?`<ul>${v.map(([y,t,s])=>`<li><i>${esc(y)}</i><span>${esc(t)}</span><em>${esc(s||'')}</em></li>`).join('')}</ul>`:`<span>${esc(v)}</span>`}</div>`).join('');
if(mail){const me=$('#c4mail');me.textContent=mail;me.removeAttribute('href');me.setAttribute('role','button');me.tabIndex=0;me.title='클릭하면 복사됩니다';
  const copy=async()=>{let ok=false;try{await navigator.clipboard.writeText(mail);ok=true}catch(e){const t=document.createElement('textarea');t.value=mail;t.style.position='fixed';t.style.opacity='0';document.body.appendChild(t);t.select();try{ok=document.execCommand('copy')}catch(_){}t.remove()}
    let ts=document.getElementById('toast');if(!ts){ts=document.createElement('div');ts.id='toast';document.body.appendChild(ts)}ts.textContent=ok?'메일 주소를 복사했습니다':mail;ts.classList.add('on');clearTimeout(ts._t);ts._t=setTimeout(()=>ts.classList.remove('on'),1800)};
  me.addEventListener('click',e=>{e.preventDefault();copy()});me.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();copy()}})}

/* ================= THREE ================= */
let no3d=false,renderer;
const canvas=$('#gl');
try{
  renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
  if(!renderer.getContext())throw new Error('no context');
}catch(e){no3d=true;document.body.classList.add('no3d');console.warn('WebGL unavailable',e)}
const DPRMAX=Math.min(devicePixelRatio,1.75);let dpr=Math.min(DPRMAX,1.5);
const scene=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(28,1,.05,80);
let key,rim,amb,ground;
if(!no3d){
  renderer.setPixelRatio(dpr);
  renderer.toneMapping=THREE.NeutralToneMapping;renderer.toneMappingExposure=.92;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
  renderer.setScissorTest(true);
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();no3d=true;document.body.classList.add('no3d')});
  const pm=new THREE.PMREMGenerator(renderer);
  scene.environment=studioEnv(renderer);renderer.setClearColor(0xf4f6fa,0);
  key=new THREE.DirectionalLight(0xffffff,1.5);key.position.set(3,6,4);key.castShadow=true;
  key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-3.5,right:3.5,top:3.5,bottom:-3.5,near:.5,far:20});key.shadow.radius=9;key.shadow.bias=-.0004;
  scene.add(key,key.target);
  rim=new THREE.DirectionalLight(0xdfe7ff,.8);rim.position.set(-5,2,-4);scene.add(rim);
  amb=new THREE.AmbientLight(0xffffff,.18);scene.add(amb);
  ground=new THREE.Mesh(new THREE.PlaneGeometry(30,30),new THREE.ShadowMaterial({opacity:.16,transparent:true}));
  ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
}
let W=innerWidth,H=innerHeight;
function resize(){W=innerWidth;H=innerHeight;if(!no3d)renderer.setSize(W,H,false)}
addEventListener('resize',resize);resize();

/* ---------- materials ---------- */
const CHROME_ENV=new WeakMap();
function chromeEnv(r){if(CHROME_ENV.has(r))return CHROME_ENV.get(r); // 크롬 볼: 밝은 위 / 어두운 아래
  const s=new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20,48,24),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,
    vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 p;void main(){float y=p.y;vec3 c=y>0.?mix(vec3(.55,.56,.6),vec3(1.1,1.1,1.15),smoothstep(0.,.7,y)):mix(vec3(.16,.16,.18),vec3(.42,.42,.45),smoothstep(-.9,-.05,y));gl_FragColor=vec4(c,1.);}'})));
  const box=(w,h,x,y,z,i)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(i,i,i),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
  box(9,6,4,9,6,3);box(2,12,-10,3,2,2.2);
  const t=new THREE.PMREMGenerator(r).fromScene(s,.02).texture;CHROME_ENV.set(r,t);return t}
function fresnelGlass({base=.05,edge=.6,pow=3.4,tint='#d9e2ec',env=1.1}={}){ // 얼음 · 물방울: 가장자리만 보이는 투명
  const m=new THREE.MeshPhysicalMaterial({color:tint,roughness:.03,metalness:0,transparent:true,clearcoat:.6,clearcoatRoughness:.03,ior:1.31,envMapIntensity:env,depthWrite:false,side:THREE.DoubleSide});
  m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <dithering_fragment>',
    `#include <dithering_fragment>\n float fr=pow(1.-clamp(abs(dot(normalize(normal),normalize(vViewPosition))),0.,1.),${pow.toFixed(2)});\n float lum=dot(gl_FragColor.rgb,vec3(.3,.59,.11));\n gl_FragColor.a=clamp(mix(${base.toFixed(3)},${edge.toFixed(3)},fr)+smoothstep(.95,1.,lum)*.35,0.,1.)*opacity;`)};
  m.customProgramCacheKey=()=>'fg'+base+edge+pow;return m}
/* procedural oak for ONGRIP: grain follows the rail, then the legs past the 45° miter */
function woodMat(o){
  const m=new THREE.MeshPhysicalMaterial({color:'#ffffff',roughness:.56,clearcoat:.18,clearcoatRoughness:.45,envMapIntensity:.75,side:THREE.DoubleSide});
  m.onBeforeCompile=sh=>{
    Object.assign(sh.uniforms,{uXL:{value:o.xl},uZR:{value:o.zr},uS:{value:o.scale}});
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vLP;').replace('#include <begin_vertex>','#include <begin_vertex>\nvLP=position;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vLP;uniform float uXL,uZR,uS;
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p*=2.03;a*=.5;}return s;}
vec3 oak(vec3 P){ // P in mm
 float ax=abs(P.x), legDist=uXL/uS-ax, railDist=uZR/uS-P.z;
 bool rail=legDist>=railDist;
 float al; vec2 c;
 if(rail){al=P.x; c=vec2(P.y,P.z-uZR/uS);} else {al=P.z+(P.x>0.?400.:900.); c=vec2(P.y,ax-uXL/uS);}
 vec3 q=vec3(al*.012,c*.055);
 float w=fbm(q*vec3(1.,1.,1.))*2.2+fbm(vec3(al*.004,c*.02))*1.6;
 float ringf=length(c+vec2(37.,-61.))*.95+w*1.25;      // growth rings cut at an angle -> long flame lines
 float l=fract(ringf); float line=smoothstep(.0,.06,l)*smoothstep(.34,.1,l);
 float pores=vn(vec3(al*.05,c*2.4));pores=smoothstep(.58,.92,pores);
 float stripe=fbm(vec3(al*.002,c*.35));
 vec3 light=vec3(.52,.30,.135),mid=vec3(.44,.245,.10),dark=vec3(.28,.14,.05);
 vec3 col=mix(light,mid,.35+.4*stripe);
 col=mix(col,dark,line*.45);
 col=mix(col,dark*.9,pores*.35);
 return col;
}`).replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=oak(vLP/uS*1.);');
  };
  return m;
}
function mk(s={}){
  if(s.ice) return fresnelGlass();
  if(s.wood) return woodMat(s);
  if(s.clear) return new THREE.MeshPhysicalMaterial({color:s.c||'#fff6f8',roughness:.25,transparent:true,opacity:.82,clearcoat:.6,side:THREE.DoubleSide});
  if(s.chrome){const m=new THREE.MeshPhysicalMaterial({color:'#ffffff',metalness:1,roughness:.035,envMapIntensity:.62});m.userData.chrome=1;return m}
  if(s.glass) return glassMat(s.c||'#ffffff',.22);
  if(s.see) return new THREE.MeshStandardMaterial({color:s.c||'#cfe6f2',roughness:.1,metalness:0,transparent:true,opacity:.22,depthWrite:false,side:THREE.DoubleSide});
  if(s.jelly){const m=new THREE.MeshPhysicalMaterial({color:s.c,roughness:.42,clearcoat:.75,clearcoatRoughness:.15,sheen:1,sheenColor:new THREE.Color('#ffffff'),sheenRoughness:.35,transmission:.72,thickness:1.1,ior:1.41,attenuationColor:new THREE.Color(s.ac||s.c),attenuationDistance:1.4,envMapIntensity:1.35,side:THREE.FrontSide});m.emissive=new THREE.Color(s.c).multiplyScalar(.07);return m}
  if(s.pastel) return new THREE.MeshPhysicalMaterial({side:THREE.DoubleSide,vertexColors:true,roughness:s.r??.12,clearcoat:1,clearcoatRoughness:.08,sheen:.4,sheenColor:new THREE.Color("#fff")});
  const m=new THREE.MeshPhysicalMaterial({color:s.c||'#ddd',roughness:s.r??.45,metalness:s.m||0,clearcoat:s.cc||0,clearcoatRoughness:.25,sheen:s.sheen||0,sheenColor:new THREE.Color('#fff'),envMapIntensity:s.env||1,side:THREE.DoubleSide});
  if(s.glow){m.emissive=new THREE.Color(s.c).multiplyScalar(s.glow);m.sheenRoughness=.6}
  if(s.trans){m.transmission=s.trans;m.thickness=.6;m.ior=1.41;m.attenuationColor=new THREE.Color(s.c);m.attenuationDistance=3.5;m.sheenRoughness=.6}
  if(s.front){m.polygonOffset=true;m.polygonOffsetFactor=-1;m.polygonOffsetUnits=-4}
  return m;
}
function glassMat(c,op=.2){return new THREE.MeshPhysicalMaterial({color:c,roughness:.03,metalness:0,clearcoat:1,clearcoatRoughness:.03,transparent:true,opacity:op,envMapIntensity:2.2,specularIntensity:1,depthWrite:false,side:THREE.DoubleSide})}
function gradientColors(geo,c1,c2,yMid,span){
  const p=geo.attributes.position,col=new Float32Array(p.count*3),a=new THREE.Color(c1),b=new THREE.Color(c2),t=new THREE.Color();
  for(let i=0;i<p.count;i++){const d=clamp(Math.abs(p.getY(i)-yMid)/span);t.copy(a).lerp(b,Math.pow(d,.8));col[i*3]=t.r;col[i*3+1]=t.g;col[i*3+2]=t.b}
  geo.setAttribute('color',new THREE.BufferAttribute(col,3));
}

/* ---------- loaders ---------- */
const gl=new GLTFLoader();gl.setMeshoptDecoder(MeshoptDecoder);
const loadGLB=url=>new Promise((res,rej)=>gl.load(url,res,undefined,rej));
function f32(geo){ // meshopt 양자화(int16) 좌표는 변환 전에 float로 풀어야 잘리지 않는다
  geo=geo.clone();for(const k of ['position','normal']){const at=geo.attributes[k];if(!at||at.array instanceof Float32Array&&!at.normalized)continue;
    const n=at.count,arr=new Float32Array(n*3);for(let i=0;i<n;i++){arr[i*3]=at.getX(i);arr[i*3+1]=at.getY(i);arr[i*3+2]=at.getZ(i)}geo.setAttribute(k,new THREE.BufferAttribute(arr,3))}
  return geo}
function zoneSpec(n){const m=/^z[A-Z]-(col|glow|glass|metal)-([0-9a-f]{6})$/.exec(n);if(!m)return null;const c='#'+m[2];
  if(m[1]==='glow')return {c,glow:2.2,r:.3};if(m[1]==='glass')return {see:1,c};if(m[1]==='metal')return {c,m:.85,r:.32,env:1.2};
  if(m[2]==='000000')return {c:'#b4b3ad',r:.7};return {c,r:.62}}
function keepMat(src){const m=new THREE.MeshPhysicalMaterial({color:src.color?src.color.clone():new THREE.Color('#ccc'),metalness:Math.max(.35,src.metalness??.2),roughness:Math.min(.3,src.roughness??.3),clearcoat:.8,clearcoatRoughness:.12,envMapIntensity:1.35,side:THREE.DoubleSide});return m}
function groupsFromGLB(gltf,mats){
  const out={},holder=new THREE.Group();gltf.scene.updateMatrixWorld(true);
  gltf.scene.traverse(o=>{if(!o.isMesh)return;const name=(o.name||o.parent?.name||'x').replace(/_\d+$/,'');
    const g=f32(o.geometry);g.applyMatrix4(o.matrixWorld);if(g.attributes.color)g.deleteAttribute('color');if(!g.attributes.normal)g.computeVertexNormals();
    const spec=mats[name]||mats[name.replace(/^d\d_board$/,'divider').replace(/^d\d_grip$/,'yellow')]||zoneSpec(name)||{};const m=mats.__keep?keepMat(o.material):mk(spec);const mesh=new THREE.Mesh(g,m);mesh.castShadow=true;
    const grp=new THREE.Group();grp.name=name;grp.add(mesh);holder.add(grp);out[name]={obj:grp,mesh,mat:m,spec}});
  return {holder,groups:out};
}

/* ---------- procedural: ICEWEEP (4 ice shapes) ---------- */
const eggR=t=>.6*Math.sqrt(Math.max(0,1-t*t))*(1-.09*t);
function lathe(pts,seg=96){return new THREE.LatheGeometry(pts.map(([x,y])=>new THREE.Vector2(x,y)),seg)}
const ICE_SHAPES={
  point:(x,z,h)=>.2*h*h*(Math.exp(-((x-.2)**2)/.03)+Math.exp(-((x+.2)**2)/.03))-.08*h*h*Math.exp(-(x*x)/.012), // 두 봉우리 하트형
  wide:(x,z,h)=>.06*h*h,                                                                                       // 넓은 돔
  curve:(x,z,h)=>.07*h*h*Math.cos(x/.47*Math.PI*1.5)+.05*h*h,                                                 // 세 개의 물결
  contour:(x,z,h)=>.22*h*h*(x/.47)**2-.04*h*h,                                                               // 양끝이 솟은 형태
};
const ICE_KEYS=['point','wide','curve','contour'];
function iceSetup(it,shape){ // 얼음 형태 하나만 보이게, 얼음 안에 기포
  const g=it.groups;ICE_KEYS.forEach(k=>{const q=g['ice_'+k];if(q)q.obj.visible=k===shape});
  const holder=it.model.children[0];
  const rnd=(()=>{let x=7;return()=>(x=(x*16807)%2147483647)/2147483647})();const n=170,geo=new THREE.SphereGeometry(1,10,8),mat=fresnelGlass({base:.15,edge:.9,pow:1.5,env:3});
  const im=new THREE.InstancedMesh(geo,mat,n),m4=new THREE.Matrix4();
  for(let i=0;i<n;i++){let x,z;do{x=rnd()*2-1;z=rnd()*2-1}while(x*x+z*z>1);const r=.004+rnd()*rnd()*.014;
    m4.makeScale(r,r,r).setPosition(x*.48,.15+rnd()*.56,z*.25);im.setMatrixAt(i,m4)}
  im.renderOrder=3;
  const bg=new THREE.Group();bg.name='bubbles';bg.add(im);holder.add(bg);g.bubbles={obj:bg,mesh:im,mat};
  if(false&&g.body){ // 몸체 물방울(꺼둠: 기포처럼 보여서): 사진처럼 표면에 맺힌 반구
    const bm=g.body.mesh,bp=bm.geometry.attributes.position,bn=bm.geometry.attributes.normal,ix=bm.geometry.index,tris=ix?ix.count/3:bp.count/3;
    const dn=140,dm=new THREE.InstancedMesh(new THREE.SphereGeometry(1,16,10,0,Math.PI*2,0,Math.PI/2),fresnelGlass({base:.12,edge:.85,pow:1.6,env:3.2}),dn);
    const q=new THREE.Quaternion(),up=new THREE.Vector3(0,1,0),v=new THREE.Vector3(),nn=new THREE.Vector3();let kk=0,gd=0;
    while(kk<dn&&gd++<dn*60){const t=Math.floor(rnd()*tris)*3,i0=ix?ix.getX(t):t;v.fromBufferAttribute(bp,i0);if(v.y<-.86||v.y>.07)continue;nn.fromBufferAttribute(bn,i0).normalize();if(nn.y<-.6)continue;
      const s=.006+.022*Math.pow(rnd(),2.5);q.setFromUnitVectors(up,nn);m4.compose(v,q,new THREE.Vector3(s,s*.75,s));dm.setMatrixAt(kk++,m4)}
    dm.count=kk;dm.renderOrder=4;dm.name='drops';g.body.obj.add(dm)}
  ['lid','body'].forEach(nm=>{if(!g[nm])return;g[nm].obj.traverse(o=>{if(!o.isMesh||o.isInstancedMesh)return; // CAD 면 사이 노멀이 끊겨 가장자리가 뜯긴 듯 번쩍이던 것: 정점 합치고 노멀을 다시 매끈하게
    let ge=o.geometry.clone();ge.deleteAttribute('normal');if(ge.attributes.uv)ge.deleteAttribute('uv');ge=mergeVertices(ge,1e-3);ge.computeVertexNormals();o.geometry=ge})});
  holder.traverse(o=>{if(o.isMesh&&o.material&&o.material.userData&&o.material.userData.chrome)o.onBeforeRender=(rr,sc_,cam_,geo_,mat_)=>{const t=chromeEnv(rr);if(mat_.envMap!==t)mat_.envMap=t}});
  it.iceFx={drops:[],stream:null};
  const wm=new THREE.MeshPhysicalMaterial({color:'#bfe0ff',roughness:.05,transparent:true,opacity:.75,clearcoat:1,envMapIntensity:1.8});
  const st=new THREE.Mesh(new THREE.CylinderGeometry(.03,.034,1,20,1,true),wm);st.visible=false;it.model.add(st);it.iceFx.stream=st;
  for(let i=0;i<5;i++){const d=new THREE.Mesh(new THREE.SphereGeometry(.028,16,12),wm);d.visible=false;it.model.add(d);it.iceFx.drops.push(d)}
}
function iceShape(geo,shape){ // CAD 얼음 윗면을 형태별로 변형
  const p=geo.attributes.position,f=ICE_SHAPES[shape]||ICE_SHAPES.point;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);const h=Math.max(0,(y-.55)/.435);p.setY(i,y+.4*f(x*.47/.576,z,h))}
  geo.computeVertexNormals();return geo;
}
function iceModel(color,shape='point'){
  const g=new THREE.Group(),parts={};
  const sil=new THREE.MeshPhysicalMaterial({color,roughness:.5,sheen:1,sheenColor:new THREE.Color('#fff'),sheenRoughness:.4,clearcoat:.25,clearcoatRoughness:.4});
  const tc=.08,bp=[[0,-.93]];for(let i=0;i<=40;i++){const t=-.93+(tc+.93)*i/40;bp.push([eggR(t),t])}
  bp.push([eggR(tc)*.84,tc],[eggR(tc)*.84,tc-.06]);
  const body=new THREE.Mesh(lathe(bp),sil);body.castShadow=true;
  const dim=new THREE.Mesh(new THREE.SphereGeometry(.15,40,20),sil.clone());dim.material.color.offsetHSL(0,0,-.05);dim.scale.set(.35,1,1);dim.position.set(eggR(-.35)-.035,-.35,0);
  const bg=new THREE.Group();bg.add(body,dim);
  const plug=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.03,48),sil.clone());plug.material.color.offsetHSL(0,.05,-.08);plug.position.y=-.94;bg.add(plug);
  parts.body={obj:bg,mat:sil};parts.plug={obj:plug,mat:plug.material};
  const ice=new THREE.SphereGeometry(.47,96,48,0,Math.PI*2,0,Math.PI/2);const p=ice.attributes.position;const f=ICE_SHAPES[shape]||ICE_SHAPES.point;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);const h=y/.47;p.setXYZ(i,x,y*1.05+f(x,z,h),z*.92)}
  ice.computeVertexNormals();
  const iceM=new THREE.MeshPhysicalMaterial({color:'#eaf6ff',roughness:.08,transmission:0,transparent:true,opacity:.55,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:2.4,ior:1.31,depthWrite:false,side:THREE.DoubleSide});
  const iceMesh=new THREE.Mesh(ice,iceM);iceMesh.position.y=tc-.02;
  const collar=new THREE.Mesh(new THREE.CylinderGeometry(.11,.13,.22,40),sil);collar.position.y=tc+.14;
  const ball=new THREE.Mesh(new THREE.SphereGeometry(.1,48,32),new THREE.MeshPhysicalMaterial({color:'#e8e9ec',metalness:1,roughness:.07}));ball.position.y=tc+.3;
  const ig=new THREE.Group();ig.add(iceMesh,collar,ball);parts.ice={obj:ig,mat:iceM};
  const lp=[];for(let i=0;i<=40;i++){const t=tc+(1-tc)*i/40;lp.push([eggR(t),t])}lp.push([0,1]);
  const lid=new THREE.Mesh(lathe(lp),sil.clone());lid.material.side=THREE.DoubleSide;lid.castShadow=true;
  const lg=new THREE.Group();lg.add(lid);parts.lid={obj:lg,mat:lid.material};
  g.add(bg,ig,lg);
  return {group:g,parts};
}
/* ---------- procedural: cup + drawing (SIMPLEUS) ---------- */
const CUP_H=1.214;
/* 도면 시트: 컵 펼침면(부채꼴)에 아이 그림 */
function drawingSheet(){
  const R1=1.0,R0=.6,A=1.15,sh=new THREE.Shape();const n=48;
  for(let i=0;i<=n;i++){const t=-A/2+A*i/n;const x=Math.sin(t)*R1,y=Math.cos(t)*R1;i?sh.lineTo(x,y):sh.moveTo(x,y)}
  for(let i=n;i>=0;i--){const t=-A/2+A*i/n;sh.lineTo(Math.sin(t)*R0,Math.cos(t)*R0)}
  const geo=new THREE.ShapeGeometry(sh);const pos=geo.attributes.position,uv=geo.attributes.uv;
  for(let i=0;i<pos.count;i++){const x=pos.getX(i),y=pos.getY(i),r=Math.hypot(x,y),t=Math.atan2(x,y);uv.setXY(i,(t+A/2)/A,(r-R0)/(R1-R0))}
  geo.translate(0,-(R0+R1)/2,0);
  const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:drawingTex(),roughness:.9,side:THREE.DoubleSide}));m.castShadow=true;return m;
}
let _artC=null;const _artT=[];
function drawingTex(){ // 실제 아이 그림(최종 발표 자료) — 컵 둘레에 맞게 좌우로 이어 붙임
  if(!_artC){_artC=document.createElement('canvas');_artC.width=2048;_artC.height=900;const x=_artC.getContext('2d');x.fillStyle='#4f8ed8';x.fillRect(0,0,2048,900);
    const im=new Image();im.onload=()=>{x.drawImage(im,0,0,1024,900);x.save();x.translate(2048,0);x.scale(-1,1);x.drawImage(im,0,0,1024,900);x.restore();_artT.forEach(t=>t.needsUpdate=true)};im.src='img/simp-art.webp'}
  const t=new THREE.CanvasTexture(_artC);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;t.anisotropy=4;_artT.push(t);return t;
}
function scallopLid(geo,c){
  const pos=geo.attributes.position;let R=0;
  for(let i=0;i<pos.count;i++)R=Math.max(R,Math.hypot(pos.getX(i)-c.x,pos.getZ(i)-c.z));
  const a=R*.034,N=14;
  for(let i=0;i<pos.count;i++){const dx=pos.getX(i)-c.x,dz=pos.getZ(i)-c.z,r=Math.hypot(dx,dz);if(r<R*.93)continue;
    const th=Math.atan2(dz,dx),k=(r-a*(1-Math.abs(Math.cos(N*th/2))))/r;pos.setXYZ(i,c.x+dx*k,pos.getY(i),c.z+dz*k)}
  pos.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();
}
/* 뚜껑 안쪽: 조명 홀더 + 버튼 스위치 모듈 + LED 티라이트(불꽃이 아래로), 윗면 슬라이드 버튼 */
function lidInsides(asm,mm,topY,botY){
  const white=new THREE.MeshStandardMaterial({color:'#f4f3ef',roughness:.55}),grey=new THREE.MeshStandardMaterial({color:'#cfcfcc',roughness:.6}),dark=new THREE.MeshStandardMaterial({color:'#3a3a3c',roughness:.45});
  const g=new THREE.Group();asm.add(g);
  const hold=new THREE.Mesh(new THREE.CylinderGeometry(26*mm,26*mm,8*mm,64),grey);hold.position.y=botY-4*mm+5*mm;g.add(hold); // ② 조명 홀더
  const sw=new THREE.Mesh(new THREE.BoxGeometry(9*mm,3*mm,6*mm),dark);sw.position.y=hold.position.y-5.5*mm;g.add(sw); // ③ 버튼 스위치 모듈
  hold.geometry.dispose();hold.geometry=new THREE.CylinderGeometry(24*mm,24*mm,3*mm,64);hold.position.y=topY-3.5*mm;sw.geometry.dispose();sw.geometry=new THREE.BoxGeometry(9*mm,2*mm,6*mm);sw.position.y=hold.position.y-2.5*mm;const tY=sw.position.y-1*mm-8*mm;
  const tea=new THREE.Mesh(new THREE.CylinderGeometry(19*mm,19*mm,16*mm,64),white);tea.position.y=tY;tea.castShadow=true;g.add(tea); // ④ LED 티라이트
  const fp=[];for(let i=0;i<=20;i++){const t=i/20;fp.push(new THREE.Vector2(Math.sin(Math.PI*Math.pow(t,.8))*6*mm*(1-t*.35),-t*17*mm))}
  const flameM=new THREE.MeshStandardMaterial({color:'#fff6e6',roughness:.3,transparent:true,opacity:.92,emissive:new THREE.Color('#ffc46b'),emissiveIntensity:0});
  const flame=new THREE.Mesh(new THREE.LatheGeometry(fp,32),flameM);flame.position.y=tY-8*mm;g.add(flame);
  const led=new THREE.PointLight('#ffcf8a',0,3.2,1.4);led.position.y=tY-16*mm;g.add(led);
  // 윗면 슬라이드 버튼: 판의 긴 구멍 자리
  const knob=new THREE.Mesh(new THREE.BoxGeometry(4.2*mm,3*mm,4.2*mm),dark);knob.position.set(11*mm,topY+.5*mm,-1.8*mm);knob.castShadow=true;asm.add(knob);
  const parts=[[hold,1],[sw,2],[tea,3],[flame,3],[led,3]].map(([o,n])=>[o,o.position.y,n]);
  return {lidFlame:flameM,lidLed:led,lidKnob:knob,lidMM:mm,lidParts:parts};
}
function cupModel(){
  // 컵은 바로 세운다: 좁은 바닥이 아래, 넓은 입구 위에 뚜껑
  const g=new THREE.Group();const rb=.474,rt=.289,h=CUP_H;
  const prof=[new THREE.Vector2(0,0)];for(let i=0;i<=24;i++){const t=i/24;prof.push(new THREE.Vector2(lerp(rt,rb,t),t*h))}
  const cupM=glassMat('#ffffff',.16);
  const cup=new THREE.Mesh(new THREE.LatheGeometry(prof,96),cupM);
  const rim2=new THREE.Mesh(new THREE.TorusGeometry(rb,.012,12,96),cupM);rim2.rotation.x=Math.PI/2;rim2.position.y=h;
  const sprof=[];for(let i=0;i<=24;i++){const t=.1+i/24*.8;sprof.push(new THREE.Vector2(lerp(rt,rb,t)*.965,t*h))}
  const tex=drawingTex();tex.repeat.set(1.5,1);tex.wrapS=THREE.MirroredRepeatWrapping;
  const sleeveM=new THREE.MeshStandardMaterial({map:tex,emissiveMap:tex,emissive:new THREE.Color('#fff'),emissiveIntensity:0,roughness:.9,side:THREE.DoubleSide});
  const sleeve=new THREE.Mesh(new THREE.LatheGeometry(sprof,96),sleeveM);
  const light=new THREE.PointLight('#ffd9a0',0,4,1.6);light.position.y=h-.18;
  // 컵 바깥 스티커: 컵에 고정, 안쪽 도면만 돌아간다
  const sy0=.3*h,sy1=.78*h,sr0=lerp(rt,rb,.3)+.006,sr1=lerp(rt,rb,.78)+.006,sw=1.25;
  const stTex=new THREE.TextureLoader().load('img/simp-sticker.webp');stTex.colorSpace=THREE.SRGBColorSpace;
  const sticker=new THREE.Mesh(new THREE.CylinderGeometry(sr1,sr0,sy1-sy0,40,1,true,-sw/2,sw),new THREE.MeshStandardMaterial({map:stTex,transparent:true,alphaTest:.4,roughness:.6,side:THREE.FrontSide}));
  sticker.position.y=(sy0+sy1)/2;sticker.rotation.y=.35;
  g.add(sleeve,cup,rim2,light,sticker);return {group:g,sleeveM,light,sleeve,sticker};
}
function swapHi(it){ // 클로즈업이 있는 상세 페이지에서만 고해상도로 교체
  if(!it||!it.p.hi||it.hiState)return it?.hiState;
  it.hiState=new Promise(res=>gl.load(it.p.hi,g=>{g.scene.updateMatrixWorld(true);
    g.scene.traverse(o=>{if(!o.isMesh)return;const name=(o.name||o.parent?.name||'x').replace(/_\d+$/,'');const gr=it.groups[name];if(!gr)return;
      const geo=f32(o.geometry);geo.applyMatrix4(o.matrixWorld);if(!geo.attributes.normal)geo.computeVertexNormals();const old=gr.mesh.geometry;gr.mesh.geometry=geo;old.dispose()});
    it.hi=true;res(true)},undefined,()=>res(false)));
  return it.hiState;
}
/* 보이는 메시만으로 크기 계산 (숨긴 부품은 scale≈0) */
const _b=new THREE.Box3(),_s=new THREE.Vector3();
function visBox(obj){const box=new THREE.Box3();obj.updateMatrixWorld(true);obj.traverse(o=>{if(!o.isMesh||!o.visible||o.isInstancedMesh)return;o.getWorldScale(_s);if(_s.x<.02)return;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();_b.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);box.union(_b)});return box}

/* ================= BUILD (lazy, per project) ================= */
const items=new Array(P.length).fill(null), building={};
function ensure(i){
  if(no3d||i<0||!P[i])return Promise.resolve(null);
  if(items[i])return Promise.resolve(items[i]);
  if(building[i])return building[i];
  const p=P[i];if(!p.model&&!p.proc)return Promise.resolve(null);
  building[i]=(async()=>{
    const it={p,i,root:new THREE.Group(),model:new THREE.Group(),groups:{},fx:{},st:{},base:new THREE.Box3()};
    it.root.add(it.model);it.root.visible=false;
    if(p.model){
      const g=await loadGLB(p.model);const {holder,groups}=groupsFromGLB(g,p.mats||{});
      if(p.id==='elizabeth'){for(const k in groups)gradientColors(groups[k].mesh.geometry,'#ff8fb4','#fff3f7',.16,.85)}
      it.model.add(holder);it.groups=groups;
      if(p.id==='simpleus'){
        // 뚜껑 + 윗판(출력용으로 떼어 둔 얇은 판)을 중심 맞춰 윗면에 붙인 것이 최종 뚜껑
        const lid=groups.L1.obj,top=groups.L0.obj;
        const bl=new THREE.Box3().setFromObject(lid),bp=new THREE.Box3().setFromObject(top),lc=bl.getCenter(new THREE.Vector3()),tc=bp.getCenter(new THREE.Vector3());
        it.lidAsm=new THREE.Group();const inner=new THREE.Group();inner.add(lid,top);it.lidAsm.add(inner);
        const seat=bl.min.y+(bl.max.y-bl.min.y)*.3;inner.position.set(-lc.x,-seat,-lc.z);it.lidAsm.position.y=CUP_H;holder.add(it.lidAsm);
        const mm=(bl.max.x-bl.min.x)/97.7;Object.assign(it,lidInsides(it.lidAsm,mm,bl.max.y-seat+mm,bl.min.y-seat));
        it.sheet=new THREE.Group();const ds=drawingSheet();ds.rotation.x=-Math.PI/2.4;it.sheet.add(ds);it.sheet.position.set(-1.3,.5,0);holder.add(it.sheet);it.sheetMesh=ds;
        { // 펀치홀로 뚫은 빛 구멍: 하늘 쪽에 흩어 둔다
          const pts=[[-.38,.12],[-.24,.15],[-.1,.1],[.06,.15],[.2,.11],[.34,.14],[-.31,.03],[-.05,.04],[.13,.03],[.28,.05],[.42,.09],[-.45,.07]];
          const hm=new THREE.InstancedMesh(new THREE.CircleGeometry(.014,16),new THREE.MeshBasicMaterial({color:'#fff7df'}),pts.length),m4=new THREE.Matrix4();
          pts.forEach(([x,y],q)=>{m4.makeTranslation(x,y-.0,.002);hm.setMatrixAt(q,m4)});hm.scale.setScalar(.0001);ds.add(hm);it.sheetHoles=hm}
        it.cup=cupModel();holder.add(it.cup.group);
        const pg=await loadGLB(p.extra);const pk=groupsFromGLB(pg,{body:{c:'#f2f1ec',r:.55,cc:.2},cap:{c:'#e4e3de',r:.5},holder:{c:'#cfd0d2',m:.3,r:.35}});
        it.punch=new THREE.Group();it.punch.add(pk.holder);it.punch.scale.setScalar(0);holder.add(it.punch);
        const pb=new THREE.Box3().setFromObject(pk.holder),pc=pb.getCenter(new THREE.Vector3());pk.holder.position.set(-pc.x,-pb.min.y,-pc.z);
        it.punch.rotation.y=-.5+Math.PI/2;holder.position.y=-.6;
      }
      if(p.id==='elizabeth')holder.rotation.y=Math.PI/2; // 정면(리본 실루엣)이 카메라를 보게
      if(p.id==='elizabeth'||p.id==='balancerx'){const b=new THREE.Box3().setFromObject(holder);holder.position.y=-b.getCenter(new THREE.Vector3()).y}
    }
    if(p.id==='iceweep'){iceSetup(it,'point')}
    if(p.id==='dangerdash'){try{ddSetup(it)}catch(e){console.error(e)}}
    const lu=p.id==='elizabeth'?p.lineup:p.id==='iceweep'?[['#f7c2cf','point'],['#e6d3f2','wide'],['#fbe7b8','curve'],['#c8ddf5','contour']]:null;
    if(lu){
      it.lineup=[];const n=lu.length,gap=p.id==='elizabeth'?1.12:1.42;it.lineX=lu.map((_,k)=>(k-(n-1)/2)*gap);
      lu.forEach((c,k)=>{if(k===0)return;let o;
        if(p.id==='iceweep'){o=it.model.children[0].clone(true);o.children.forEach(gr=>{const nm=gr.name;if(nm==='lid'||nm==='logo'){gr.visible=false;return}if(nm.startsWith('ice_')){gr.visible=nm==='ice_'+c[1];return}gr.traverse(m=>{if(m.isMesh&&!m.isInstancedMesh&&(nm==='body'||nm==='insert')){m.material=m.material.clone();m.material.color.set(c[0]);if(nm==='insert')m.material.color.offsetHSL(0,0,.01);m.material.emissive.copy(m.material.color).multiplyScalar(m.material.transmission?0:.14);m.material.attenuationColor.copy(m.material.color)}})})}
        else{o=it.model.children[0].clone(true);o.traverse(m=>{if(m.isMesh){m.geometry=m.geometry.clone();gradientColors(m.geometry,c[0],c[1],.16,.85);m.material=m.material.clone()}})}
        const w=new THREE.Group();w.add(o);w.position.x=it.lineX[k];w.scale.setScalar(.0001);it.root.add(w);it.lineup.push(w)});
    }
    it.model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=false}});
    it.mats=[];const seen=new Set();it.root.traverse(o=>{if(!o.isMesh)return;[].concat(o.material).forEach(m=>{if(seen.has(m))return;seen.add(m);it.mats.push({m,op:m.opacity,tr:m.transparent,dw:m.depthWrite,env:m.envMapIntensity??1})})});
    // 홈 상태 기준 크기 (프레이밍용)
    applyFx(it,{},1,null,0,'home');it.homeBox=visBox(it.model);
    it.homeSphere=it.homeBox.getBoundingSphere(new THREE.Sphere());
    applyFx(it,caseFx0(p),1,null,0,'case');it.caseBox=visBox(it.model);it.caseSphere=it.caseBox.getBoundingSphere(new THREE.Sphere());
    scene.add(it.root);items[i]=it;
    return it;
  })().catch(e=>{console.error('model failed:',p.id,e);markFailed(i);return null});
  return building[i];
}
const caseFx0=p=>p.shots?.[0]?.fx||{};
function markFailed(i){$$(`.stage[data-i="${i}"]`).forEach(s=>s.classList.add('failed'));if(S.mode==='case'&&S.cur===i)document.body.classList.add('case-no3d')}

/* ================= STATE ================= */
const S={mode:'home',cur:-1,hero:idx(heroPick[0].id),hov:-1,drag:{on:false,x:0,y:0,rx:0,ry:0,vx:0,vy:0},mouse:{x:0,y:0,sx:0,sy:0,cx:-1,cy:-1},t:0,kf:null,lastCase:-1};

/* ---------- hero picker ---------- */
function pickHero(i){if(S.hero===i)return;S.hero=i;
  $$('#h-pick button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.i===i));
  $$('#h-stage img').forEach(m=>m.classList.toggle('on',+m.dataset.i===i));
  $('#h-open').href=`#work-${P[i].id}`;$('#h-stage').classList.remove('live');
  if(!PR.heroWords)ensure(i);}
$('#h-pick').addEventListener('click',e=>{const b=e.target.closest('button');if(b)pickHero(+b.dataset.i)});
$('#h-pick').addEventListener('pointerover',e=>{const b=e.target.closest('button');if(b)pickHero(+b.dataset.i)});
$('#h-pick').addEventListener('focusin',e=>{const b=e.target.closest('button');if(b)pickHero(+b.dataset.i)});

/* ---------- work list hover → 3D inside its own frame ---------- */
function setHov(i){if(S.hov===i)return;S.hov=i;$$('#home .stage').forEach(s=>{if(s.id!=='h-stage')s.classList.toggle('live',+s.dataset.i===i&&!!items[i])});if(i>=0)ensure(i).then(()=>{if(S.hov===i)$$(`#home .stage[data-i="${i}"]`).forEach(s=>s.classList.add('live'))})}
function hovFromPoint(){if(S.mode!=='home'||S.mouse.cx<0)return setHov(-1);const el=document.elementFromPoint(S.mouse.cx,S.mouse.cy);const st=el&&el.closest('#home .stage:not(#h-stage)');setHov(st&&!st.classList.contains('flat')?+st.dataset.i:-1)}
addEventListener('scroll',()=>{if(S.mode==='home')hovFromPoint()},{passive:true});
$('#home').addEventListener('focusin',e=>{const st=e.target.closest('.stage:not(#h-stage)');if(st&&!st.classList.contains('flat'))setHov(+st.dataset.i)});
// 카드가 가까워지면 미리 로드
const near=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){ensure(+e.target.dataset.i);near.unobserve(e.target)}}),{rootMargin:'300px 0px'});
$$('#home .stage:not(#h-stage)').forEach(s=>near.observe(s));


/* ---------- 리서치: 관찰 빈도 차트 · 저니맵 · 우선순위 필터 ---------- */
function journeySVG(J,pains){
  const W=1000,Hh=230,top=34,mid=120,amp=26,xs=J.map((_,k)=>(W/J.length)*(k+.5)),ys=J.map(j=>mid-j[3]*amp);
  let d=`M${xs[0]} ${ys[0]}`;for(let k=1;k<xs.length;k++){const cx=(xs[k-1]+xs[k])/2;d+=` C${cx} ${ys[k-1]} ${cx} ${ys[k]} ${xs[k]} ${ys[k]}`}
  const area=d+` L${xs.at(-1)} ${mid} L${xs[0]} ${mid} Z`;
  const pk=new Set(pains.map(p=>p[0]));
  return `<svg viewBox="0 0 ${W} ${Hh}" class="jsvg" aria-label="쇼핑 단계별 감정 곡선">
   <line x1="0" y1="${mid}" x2="${W}" y2="${mid}" stroke="rgba(17,18,20,.18)" stroke-dasharray="3 5"/>
   <text x="0" y="${mid-8}" class="jt">긍정</text><text x="0" y="${mid+18}" class="jt">부정</text>
   <path d="${area}" fill="var(--tint)" opacity=".10"/>
   <path d="${d}" fill="none" stroke="var(--ink)" stroke-width="2.5"/>
   ${xs.map((x,k)=>`<line x1="${x}" y1="${top-10}" x2="${x}" y2="${Hh-14}" stroke="rgba(17,18,20,.08)"/><circle cx="${x}" cy="${ys[k]}" r="${pk.has(k)?9:5.5}" fill="${pk.has(k)?'var(--tint)':'#fff'}" stroke="var(--ink)" stroke-width="2"/><text x="${x}" y="${ys[k]+(J[k][3]>=0?-18:28)}" text-anchor="middle" class="je">${J[k][2]}</text>`).join('')}
  </svg>`;
}
function rsDiagram(p,R){
  const bar=([t,n,list])=>{const mx=Math.max(...list.map(x=>x[1]));return `<div class="bc"><div class="bch"><b>${esc(t)}</b><span>${n}명 · 상위 ${list.length}개 행동</span></div><ul>${list.map(([l,v,h])=>`<li class="${h?'hi':''}"><span class="bl">${esc(l)}</span><span class="bt"><i style="width:${v/mx*100}%"></i></span><span class="bv">${v}</span></li>`).join('')}</ul></div>`};
  return `<section class="rs3" id="b-rs">
  <p class="rs-bg">${esc(R.bg)}</p>
  <div class="rsec"><div class="rl"><span class="mono">01</span><h3>Method</h3></div>
   <table class="mt"><thead><tr><th>방법</th><th>표본</th><th>범위</th><th>기록</th></tr></thead><tbody>${R.methods.map(m=>`<tr><td>${esc(m[0])}</td><td class="num">${esc(m[1])}</td><td>${esc(m[2])}</td><td>${esc(m[3])}</td></tr>`).join('')}</tbody></table></div>
  <div class="rsec"><div class="rl"><span class="mono">02</span><h3>Behavior mapping</h3><p>행동 관찰에서 나온 건수입니다. 진하게 표시한 행동은 이미 담은 상품을 다시 손대는 동작입니다.</p></div>
   <div class="bcs">${R.behaviors.map(bar).join('')}</div></div>
  <div class="rsec"><div class="rl"><span class="mono">03</span><h3>Journey map</h3><p>인터뷰와 관찰로 정리한 쇼핑 6단계의 감정 변화</p></div>
   <div class="jm"><div class="jcols">${R.journey.map((j,k)=>`<div><span class="mono">${pad(k+1)}</span><b>${esc(j[0])}</b><small>${esc(j[1])}</small></div>`).join('')}</div>${journeySVG(R.journey,R.pains)}
    <div class="jpain">${R.journey.map((_,k)=>{const pp=R.pains.find(x=>x[0]===k);return `<div>${pp?`<p class="q">“${esc(pp[1])}”</p><p class="c">${esc(pp[3])}</p>`:''}</div>`}).join('')}</div></div></div>
  <div class="rsec"><div class="rl"><span class="mono">04</span><h3>Priority</h3><p>저니맵의 불편 6개를 세 기준으로 걸렀습니다.</p></div>
   <div class="pf"><ol class="pl">${R.painList.map((x,k)=>`<li class="${k===R.picked?'on':''}">${esc(x)}</li>`).join('')}</ol>
    <div class="fl">${R.filters.map(([a,b])=>`<div><b>${esc(a)}</b><small>${esc(b)}</small></div>`).join('')}</div>
    <div class="pk"><span class="mono">Selected</span><b>${esc(R.painList[R.picked])}</b></div></div></div>
  <div class="chain">${R.chain.map((c,k)=>`<span>${esc(c)}</span>${k<R.chain.length-1?'<i aria-hidden="true">→</i>':''}`).join('')}</div>
  <div class="goal"><span class="mono">Design goal</span><p>${esc(R.goal)}</p></div>
 </section>`;
}
/* ---------- case DOM ---------- */
const ioImg=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');ioImg.unobserve(e.target)}}),{rootMargin:'0px 0px -6% 0px'});
const ioShot=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('in')}),{rootMargin:'-25% 0px -25% 0px'});

// 역할과 디자인 과정: 자료에 있는 칸만 그린다
const PK=['관찰 · 문제','방향 · 근거','대안 · 판단','형태 · 구조','제작 · 검증','한계 · 다음'];
function roleProc(p){const X=(window.PROC||{})[p.id];if(!X)return'';
  const r=known(p.role)?p.role:'';const m=r.match(/기여도\s*(\d+%)/);const pct=m?m[1]:'';
  const tasks=r.replace(/\(?\s*기여도\s*\d+%\s*\)?/,'').split('·').map(t=>t.trim()).filter(Boolean);
  const team=known(p.team)?p.team:'';
  const hasMe=tasks.length||X.mine;const role=`<div class="rl2${hasMe?'':' solo'}">${hasMe?'':'<!--'}<div class="rme"><p class="mono">My part</p>${pct?`<b class="pct">${pct}</b><small>개인 기여도</small>`:''}${tasks.length&&!X.mine?`<ul>${tasks.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}${X.mine?`<p class="mine">${esc(X.mine)}</p>`:''}</div>${hasMe?'':'-->'}<div class="rteam"><p class="mono">Team</p><p>${esc(team||'개인 프로젝트')}</p><p class="mono" style="margin-top:22px">Team outputs</p><p>${esc(X.out||'')}</p>${X.ai?`<p class="mono" style="margin-top:22px">Images</p><p class="ainote">${esc(X.ai)}</p>`:''}${X.link?`<a class="plink" href="${X.link[0]}" target="_blank" rel="noopener">${esc(X.link[1])} ↗</a>`:''}</div></div>`;
  let qn=0;const items=X.p.map((t,k)=>t?`<li><span>${pad(++qn)}</span><h4>${PK[k]}</h4><p>${esc(t)}</p></li>`:'').join('');
  return `<section class="blk rproc" id="b-proc"><div class="bh"><span class="mono">Process</span><h2>어떻게 판단했나</h2></div>${role}<ol class="proc">${items}</ol></section>`}
function tagSrc(root){const M=window.IMGSRC||{};(root||document).querySelectorAll('img').forEach(im=>{const n=(im.getAttribute('src')||'').replace(/^.*\//,'').replace(/\.\w+$/,'');if(M[n]==='ai'){const f=im.closest('figure')||im.parentElement;if(f&&!f.querySelector(':scope>.src')){const t=document.createElement('span');t.className='src';t.textContent='AI 생성 이미지';f.appendChild(t)}}})}
function renderCase(i){
  const p=P[i],flat=!(p.model||p.proc);
  document.body.classList.toggle('case-flat',flat);document.body.classList.remove('case-no3d');
  $('#ckick').textContent=[p.type,p.year].join(' · ');
  $('#ctitle').innerHTML=esc(p.title)+alg(p,'alg big');
  $('#csub').textContent=`${p.kr} — ${p.line}`;
  $('#cdef').textContent=p.overview.def;
  $('#cmeta').innerHTML=dl([['Period',p.period],['Course',p.course],['Team',teamLabel(p)],['Role',known(p.role)?p.role:''],['Tools',clean(p.tools)]]);
  $('#cimg').src=`img/${p.thumb}.webp`;$('#cimg').alt=`${p.title} 대표 이미지`;
  let shots='';
  const story=flat&&!p.shots.some(s=>s.zc);
  if(story){ // 이미지 프로젝트: 장면마다 이미지와 글을 좌우로 번갈아
    shots=p.shots.slice(1).map((s,j)=>`<section class="sp-furn sp-story ${j%2?'rev':''}" id="sec-${j+1}"><div class="wrap fgrid"><figure><img src="img/${p.planes[s.plane]}.webp"${wh(p.planes[s.plane])} alt="${esc(p.title)} ${esc(s.k)}" data-lb></figure><div><span class="mono">${esc(s.k)}</span><h2>${esc(s.h)}</h2><p>${esc(s.p)}</p></div></div></section>`).join('');
  }else if(flat){ // 서울로: 공간 프로젝트 전용 구성
    const zones=p.shots.filter(s=>s.zc);const furn=p.shots.find(s=>s.k.startsWith('Street'));
    shots=`<section class="sp-pano" id="sec-0"><figure><img src="img/seoul-aerial.webp"${wh('seoul-aerial')} alt="서울로7017 일대 항공 사진" data-lb></figure><p class="cap">${esc(p.shots[0].p)}</p></section>
    <section class="sp-zones" id="sec-1"><div class="wrap"><div class="bh"><span class="mono">Zones</span><h2>네 구역, 하나의 보행축</h2></div>
      <div class="zgrid"><div class="ztabs" role="tablist">${zones.map((z,k)=>`<button role="tab" aria-selected="${k===0}" data-z="${k}"><i style="background:${z.zc}"></i><b>${esc(z.k)}</b><span>${esc(z.h)}</span></button>`).join('')}</div>
      <div class="zview">${zones.map((z,k)=>`<figure class="${k===0?'on':''}" data-z="${k}"><img src="img/${p.planes[z.plane]}.webp"${wh(p.planes[z.plane])} alt="${esc(z.k)} 구역 배치" data-lb><figcaption>${esc(z.p)}</figcaption></figure>`).join('')}</div></div></div></section>
    ${furn?`<section class="sp-furn" id="sec-2"><div class="wrap fgrid"><figure><img src="img/seoul-furn.webp" alt="서울로 가로등과 안내판" data-lb></figure><div><span class="mono">Street furniture</span><h2>${esc(furn.h)}</h2><p>${esc(furn.p)}</p></div></div></section>`:''}`;
  }else{
    shots=p.shots.map((s,j)=>`<section class="shot ${s.side==='r'?'r':''}" id="sec-${j+1}" data-shot="${j+1}"><i class="snp1" aria-hidden="true"></i><div class="card glass"><div class="k">${esc(s.k)}</div><h2>${esc(s.h)}</h2><p>${esc(s.p)}</p></div></section>`).join('');
  }
  $('#shots').innerHTML=shots;
  const sec=(n,id,t,inner,cls='')=>`<section class="blk ${cls}" id="${id}"><div class="bh"><span class="mono">${n}</span><h2>${esc(t)}</h2></div>${inner}</section>`;
  const sw=p.swatches;
  let pre='',h='';
  const R=p.research;
  if(R)pre+=rsDiagram(p,R);
  else{if(p.problems)pre+='';pre+=`<section class="ov" id="b-ov"><div class="ov2"><div><p class="mono">Background</p><p>${esc(p.overview.bg)}</p></div><dl>${dl([['Year',p.year],['Period',p.period],['Course',p.course],['Team',teamLabel(p)],['Role',known(p.role)?p.role:''],['Tools',clean(p.tools)]])}</dl></div></section>`;
    if(p.stats)pre+=`<div class="stats">${p.stats.map(([a,b])=>`<div><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join('')}</div>`;
    if(p.problems)pre+=`<div class="probs"><p class="mono">문제에서 디자인 과제로</p>${p.problems.map(([a,b])=>`<div class="pr"><span>${esc(a)}</span><i aria-hidden="true"></i><b>${esc(b)}</b></div>`).join('')}</div>`}
  pre+=roleProc(p);
  if(true)h+=sec('01','b-feat','Key features',`<div class="frows">${p.features.map((f,k)=>`<article class="frow ${k%2?'flip':''} ${f.cover?'cover':''} ${f.full?'full':''} ${f.wbg?'wbg':''} ${f.big?'big':''}">${f.imgs?`<figure class="multi ${f.stack?'stack':''} ${f.g2?'g2':''} ${f.phone?'phone':''}" style="--n:${f.imgs.length}">${f.imgs.map(n=>`<img loading="lazy" src="img/${n}.webp"${wh(n)} alt="${esc(f.t)}" data-lb>`).join('')}</figure>`:`<figure style="--ar:${arOf(f.img)}"><img loading="lazy" src="img/${f.img}.webp"${wh(f.img)} alt="${esc(f.t)}" data-lb></figure>`}<div class="ft"><p class="mono">${f.h&&f.h!==f.t?esc(f.t):`Feature ${pad(k+1)}`}</p><h3>${esc(f.h||f.t)}</h3><p class="fp">${esc(f.p)}</p>${f.why?`<p class="fw"><span>From research</span>${esc(f.why)}</p>`:''}</div></article>`).join('')}</div>`);
  else h+=sec('01','b-feat','Key features',`<div class="feat">${p.features.map((f,k)=>`<article>${f.img?`<figure><img loading="lazy" src="img/${f.img}.webp"${wh(f.img)} alt="${esc(f.t)}" data-lb></figure>`:''}<div><span class="mono">0${k+1}</span><h3>${esc(f.t)}</h3><p>${esc(f.p)}</p></div></article>`).join('')}</div>`);
  if(p.proto){const pr=p.proto,sc=pr.screens;
    h+=`<section class="blk proto" id="b-app"><div class="bh"><span class="mono">App</span><h2>${esc(pr.title)}</h2></div><div class="pw">
      <div class="phone"><div class="scr" data-cur="${pr.start}">${sc.map(([id,l,img,hs])=>`<div class="pg${id===pr.start?' on':''}" data-id="${id}"><img src="img/${img}.webp"${wh(img)} alt="${esc(l)} 화면" draggable="false">${[...hs,...(pr.tabs.includes(id)?[[0,91,33,9,'home'],[33,91,34,9,'time'],[67,91,33,9,'my']]:[])].map(([x,y,w,hh,to])=>`<button type="button" class="hot" data-to="${to}" style="left:${x}%;top:${y}%;width:${w}%;height:${hh}%" aria-label="${esc(sc.find(s=>s[0]===to)[1])}로 이동"></button>`).join('')}</div>`).join('')}</div></div>
      <div class="pside"><ol class="plist">${sc.map(([id,l],k)=>`<li><button type="button" data-go="${id}" class="${id===pr.start?'on':''}"><em>${String(k+1).padStart(2,'0')}</em>${esc(l)}</button></li>`).join('')}</ol>
      <div class="pbtns"><button type="button" class="pgo" data-go="${pr.start}">처음부터 다시</button><a class="plink" href="${pr.url}" target="_blank" rel="noopener">실제 프로토타입 열기 ↗</a></div></div></div></section>`}
  if(p.web){const w=p.web,host=w.url.replace(/^https?:\/\//,'').replace(/\/$/,'');
    const slides=(arr,lab)=>arr.map((n,k)=>`<img class="${k?'':'on'}" src="img/${n}.webp" alt="${esc(p.title)} 사이트 ${lab} 화면 ${k+1}" loading="lazy" draggable="false">`).join('');
    h+=`<section class="blk webv" id="b-web"><div class="bh"><span class="mono">Web</span><h2>${esc(w.title)}</h2></div><p class="wlead">${esc(w.lead)}</p><div class="wv">
      <figure class="wdesk"><div class="wbar"><i></i><i></i><i></i><span>${esc(host)}</span></div><div class="wscr" data-k="d">${slides(w.desk,'데스크톱')}</div><figcaption>Desktop</figcaption></figure>
      <figure class="wmob"><div class="wphone"><div class="wscr" data-k="m">${slides(w.mob,'모바일')}</div></div><figcaption>Mobile</figcaption></figure>
    </div><div class="wfoot"><ol class="wdots">${w.sec.map((t,k)=>`<li><button type="button" data-ws="${k}" class="${k?'':'on'}">${esc(t)}</button></li>`).join('')}</ol><a class="plink" href="${w.url}" target="_blank" rel="noopener">실제 사이트 열기 ↗</a></div></section>`}
  const hot=p.hotspots&&!no3d&&(p.model||p.proc);
  if(hot){const col=s=>p.hotspots.map((x,q)=>x.side===s?`<button type="button" class="hl ${s}" data-h="${q}" style="order:${q}"><em>${pad(q+1)}</em><b>${esc(x.t)}</b><span>${esc(x.p)}</span></button>`:'').join('');
    h+=sec('02','b-det',p.detailTitle||'Details',`<div class="dw mhost" data-kind="det"><div class="hcol">${col('l')}</div><div class="dstage"></div><div class="hcol">${col('r')}</div>
      <svg class="hlines" aria-hidden="true"><path class="all"/><path class="on"/></svg>${p.hotspots.map((x,q)=>`<button type="button" class="hs" data-h="${q}" aria-label="${esc(x.t)}"><i>${q+1}</i></button>`).join('')}</div>${p.detailsRest?`<div class="dets rest">${p.detailsRest.map(([a,b])=>`<div><h4>${esc(a)}</h4><p>${esc(b)}</p></div>`).join('')}</div>`:''}`)}
  else h+=sec('02','b-det',p.detailTitle||'Details',`<div class="dets">${(p.details||[]).map(([a,b])=>`<div><h4>${esc(a)}</h4><p>${esc(b)}</p></div>`).join('')}</div>`);
  if((p.id==='cartin'||p.stepFx)&&!no3d&&(p.model||p.proc))h+=`<section class="stw" id="b-use" style="--n:${p.steps.length}">${p.steps.map((_,i)=>`<i class="snp" style="--i:${i}" aria-hidden="true"></i>`).join('')}<div class="sts"><div class="stl"><div class="bh"><span class="mono">03</span><h2>${esc(p.stepTitle||'How it works')}</h2></div><ol>${p.steps.map(([a,b],k)=>`<li data-s="${k}"><span>${pad(k+1)}</span><div><h4>${esc(a)}</h4><p>${esc(b)}</p></div><i></i></li>`).join('')}</ol></div><div class="sstage mhost" data-kind="steps"></div></div></section>`;
  else h+=sec('03','b-use',p.stepTitle||'How it works',`<ol class="steps" style="--n:${Math.min(p.steps.length,6)}">${p.steps.map(([a,b],k)=>`<li><span>${pad(k+1)}</span><h4>${esc(a)}</h4><p>${esc(b)}</p></li>`).join('')}</ol>`);
  if(true)h+=p.naming?`<p class="naming"><span class="mono">Naming</span>${esc(p.naming)}</p>`:'';
  else if(false)h+=sec('04','b-cmf','CMF & Specification',`<div class="cmf2"><figure class="cboard"><img src="img/${p.cmf.img}.webp"${wh(p.cmf.img)} alt="${esc(p.title)} 부품별 색과 마감">${p.cmf.parts.map((x,q)=>`<span class="cdot" data-c="${q}" style="left:${x[1][0]}%;top:${x[1][1]}%">${q+1}</span>`).join('')}</figure>
    <div><ol class="clist">${p.cmf.parts.map((x,q)=>`<li data-c="${q}"><span class="n">${q+1}</span><i style="background:${x[2]}"></i><div><b>${esc(x[3])}</b><span>${esc(x[4])}</span><small>${esc(x[5])}</small></div><code>${esc(x[2])}</code></li>`).join('')}</ol><dl class="spec">${dl(p.spec)}</dl></div></div>${p.naming?`<p class="naming"><span class="mono">Naming</span>${esc(p.naming)}</p>`:''}`);
  else h+=sec('04','b-cmf','CMF & Specification',`<div class="cmf"><div class="sw" style="--c:${Math.min(sw.length,5)}">${sw.map(([c,n,d])=>`<div><i style="background:${c}"></i><b>${esc(n)}</b><small>${esc(d)}</small></div>`).join('')}</div><dl class="spec">${dl(p.spec)}</dl></div>${p.naming?`<p class="naming"><span class="mono">Naming</span>${esc(p.naming)}</p>`:''}`);
  h+=sec('04','b-gal','Gallery',`<div class="gal">${p.gallery.map(([f,c])=>`<figure class="${c}"><img loading="lazy" src="img/${f}.webp"${wh(f)} alt="${esc(p.title)} — ${esc(f.replace(/^\w+-/,''))}" data-lb></figure>`).join('')}</div>`);
  const VP=P.filter(q=>!q.hidden),vi=VP.indexOf(p),pv=VP[(vi-1+VP.length)%VP.length],nx=VP[(vi+1)%VP.length];
  h+=`<nav class="pn"><a href="#work-${pv.id}"><small>← Previous</small><b>${esc(pv.title)}</b></a><a href="#works" class="all"><small>Index</small><b>All work</b></a><a href="#work-${nx.id}" class="nx"><small>Next →</small><b>${esc(nx.title)}</b></a></nav>`;
  document.querySelector('.cpre').hidden=flat;if(flat){$('#cpre').innerHTML='';$('#cbody').innerHTML=pre+h}else{$('#cpre').innerHTML=pre;$('#cbody').innerHTML=h}
  tagSrc($('#case'));
  $$('.gal img,.feat img').forEach(m=>ioImg.observe(m));$$('.shot').forEach(s=>ioShot.observe(s));
  // 목차: 실제 섹션 이름
  const toc=[['top-c','Overview'],...(flat?[]:p.research?[['b-rs','Research']]:[['b-ov','Background']]),...(flat?(p.shots.some(s=>s.zc)?[['sec-1','Zones'],['sec-2','Furniture']]:p.shots.slice(1).map((s,j)=>[`sec-${j+1}`,s.k])):no3d?[]:p.shots.slice(1).map((s,j)=>[`sec-${j+2}`,s.k])),...((window.PROC||{})[p.id]?[['b-proc','Process']]:[]),['b-feat','Features'],...(p.proto?[['b-app','App']]:[]),...(p.web?[['b-web','Web']]:[]),['b-det','Details'],['b-use','How it works'],['b-gal','Gallery']];det.on=-1;det.ry=0;det.init=false;
  $('#side').innerHTML=toc.map(([id,l])=>`<a href="#${id}" data-to="${id}"><i></i><span>${esc(l)}</span></a>`).join('');
  S.toc=toc.map(([id])=>id);S.tocOn=-1;
  // 카메라 키프레임
  if(!flat){
    S.kf=[{cam:[...(p.view||[30,12]),0],fit:true,at:null,fx:caseFx0(p),off:.16},...p.shots.slice(1).map(s=>({cam:s.fb?[s.view[0],s.view[1],0]:[s.cam[0],s.cam[1],s.cam[2]*(s.cam[2]<3?1.35:1.1)],fb:s.fb,fill:s.fill,at:s.at,fx:s.fx||{},focus:s.focus,off:(s.fx?.lineup?.7:1)*(s.side==='r'?-.16:.16)}))];
    $('#shots').querySelector('.shot')?.remove(); // 첫 shot(Overview)은 인트로 화면이 대신한다
    $$('.shot').forEach((s,j)=>s.id=`sec-${j+2}`);
  }
  document.documentElement.style.setProperty('--tint',p.tint);document.documentElement.style.setProperty('--pbg',p.bg[0]);
}
document.addEventListener('click',e=>{const t=e.target.closest('.ztabs button');if(!t)return;const z=t.dataset.z;$$('.ztabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.z===z));$$('.zview figure').forEach(f=>f.classList.toggle('on',f.dataset.z===z))});
$('#side').addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();const el=document.getElementById(a.dataset.to);if(!el)return;
  const y=el.classList.contains('shot')?el.offsetTop+el.offsetHeight*.3:el.getBoundingClientRect().top+scrollY-90;scrollTo({top:Math.max(0,y),behavior:reduce?'auto':'smooth'})});
$('#reset').addEventListener('click',()=>{S.drag.rx=S.drag.ry=S.drag.vx=S.drag.vy=0});
/* ONGRIP 앱 프로토타입: 화면 속 버튼과 옆 목록으로 화면 전환 */
function protoGo(id){const s=document.querySelector('.proto .scr');if(!s||!id)return;s.dataset.cur=id;
  s.querySelectorAll('.pg').forEach(g=>{const on=g.dataset.id===id;g.classList.toggle('on',on);if(on)g.scrollTop=0});
  document.querySelectorAll('.proto .plist button').forEach(b=>b.classList.toggle('on',b.dataset.go===id))}
document.addEventListener('click',e=>{const b=e.target.closest('.proto .hot,.proto [data-go]');if(!b)return;protoGo(b.dataset.to||b.dataset.go)});

/* ---------- lightbox ---------- */
const lb=$('#lb');let lbList=[],lbI=0;
function lbShow(k){lbI=(k+lbList.length)%lbList.length;const m=lbList[lbI];$('#lb img').src=m.currentSrc||m.src;$('#lb img').alt=m.alt;$('#lb .cnt').textContent=`${lbI+1} / ${lbList.length}`}
document.addEventListener('click',e=>{const m=e.target.closest('img[data-lb]');if(!m)return;lbList=$$('#case img[data-lb]');lbShow(lbList.indexOf(m));lb.hidden=false;$('#lb .x').focus()});
$('#lb .x').onclick=()=>{lb.hidden=true};$('#lb .pv').onclick=()=>lbShow(lbI-1);$('#lb .nx').onclick=()=>lbShow(lbI+1);
lb.addEventListener('click',e=>{if(e.target===lb)lb.hidden=true});
document.addEventListener('focusin',e=>{if(e.target.matches('img[data-lb]'))return});
// 이미지 확대는 키보드로도
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('figure[tabindex]')){e.target.querySelector('img')?.click()}});

/* ---------- routing ---------- */
let fading=0;
function swap(fn){const m=$('#app');if(reduce){fn();return}clearTimeout(fading);m.classList.add('fade');fading=setTimeout(()=>{fn();requestAnimationFrame(()=>m.classList.remove('fade'))},160)}
function route(first){
  const m=location.hash.match(/^#work-([\w-]+)/);
  if(m){const i=P.findIndex(p=>p.id===m[1]);
    if(i>=0){if(S.mode==='case'&&S.cur===i)return;
      const go=()=>{if(S.mode==='home')S.homeScroll=scrollY;S.drag.on=false;S.drag.rx=S.drag.ry=S.drag.vx=0;S.mode='case';S.cur=i;S.lastCase=i;S.fs=undefined;
        document.body.classList.add('case');$('#back').hidden=false;renderCase(i);scrollTo(0,0);document.title=`${P[i].title} — 윤서빈 Portfolio`;
        ensure(i).then(it=>{if(it&&S.cur===i)swapHi(it)})};
      first?go():swap(go);return}
    history.replaceState(null,'','#works');}
  const sec=m?'works':location.hash.slice(1);
  const goHome=()=>{const was=S.mode;S.mode='home';S.cur=-1;document.body.classList.remove('case','case-flat','case-no3d');$('#back').hidden=true;document.title='윤서빈 Portfolio';
    ['--tint','--pbg'].forEach(v=>document.documentElement.style.removeProperty(v));
    requestAnimationFrame(()=>{
      if(was==='case'&&(sec==='works'||!sec)&&S.lastCase>=0){const el=$(`#acc .ac[data-id="${P[S.lastCase].id}"]`);if(el){const r=el.getBoundingClientRect();scrollTo(0,r.top+scrollY-(innerHeight-Math.min(r.height,innerHeight))/2);return}}
      const el=sec&&document.getElementById(sec);if(el)el.scrollIntoView({behavior:was==='case'||first||reduce?'auto':'smooth'});else if(was==='case')scrollTo(0,S.homeScroll||0)})};
  if(S.mode==='case'&&!first)swap(goHome);else goHome();
}
addEventListener('hashchange',()=>route(false));

/* ---------- input ---------- */
const wrapA=x=>Math.atan2(Math.sin(x),Math.cos(x));
function endDrag(){if(S.drag.on){S.drag.on=false;document.body.classList.remove('grabbing');const it=items[S.cur];const n=wrapA(S.drag.ry);if(it)it.model.rotation.y+=n-S.drag.ry;S.drag.ry=n}}
addEventListener('blur',endDrag);addEventListener('pointercancel',endDrag);document.addEventListener('visibilitychange',endDrag);
const dragZone=t=>S.mode==='case'&&!document.body.classList.contains('case-flat')&&!document.body.classList.contains('case-no3d')&&!no3d&&!t.closest('a,button,input,.cbody,.cpre,img:not(#cimg),header,#side,#lb')&&!!t.closest('.chero,.shot');
addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(!lb.hidden){lb.hidden=true;return}if(S.mode==='case')location.hash='#works'});
addEventListener('keydown',e=>{if(lb.hidden)return;if(e.key==='ArrowRight')lbShow(lbI+1);if(e.key==='ArrowLeft')lbShow(lbI-1)});
addEventListener('pointermove',e=>{if(S.drag.on&&e.buttons===0)endDrag();
  S.mouse.cx=e.clientX;S.mouse.cy=e.clientY;S.mouse.x=e.clientX/W*2-1;S.mouse.y=e.clientY/H*2-1;
  if(S.drag.on){const dx=e.clientX-S.drag.x,dy=e.clientY-S.drag.y;S.drag.x=e.clientX;S.drag.y=e.clientY;S.drag.vx=dx*.005;S.drag.vy=dy*.0035;S.drag.ry+=S.drag.vx;S.drag.rx=clamp(S.drag.rx+S.drag.vy,-.5,.5)}
  else document.body.classList.toggle('grab',dragZone(e.target));
  if(S.mode==='home')hovFromPoint()});
document.addEventListener('mouseout',e=>{if(!e.relatedTarget){S.mouse.cx=-1;setHov(-1)}});
addEventListener('pointerdown',e=>{if(e.button!==0||!dragZone(e.target))return;e.preventDefault();S.drag.on=true;S.drag.x=e.clientX;S.drag.y=e.clientY;document.body.classList.add('grabbing')});
addEventListener('pointerup',endDrag);

/* ================= FRAME ================= */
const tmpV=new THREE.Vector3(),tmpT=new THREE.Vector3(),camP=new THREE.Vector3(0,0,10),camT=new THREE.Vector3();
function sph(c,at){const az=THREE.MathUtils.degToRad(c[0]),el=THREE.MathUtils.degToRad(c[1]);return new THREE.Vector3(at[0]+c[2]*Math.sin(az)*Math.cos(el),at[1]+c[2]*Math.sin(el),at[2]+c[2]*Math.cos(az)*Math.cos(el))}
function fitDist(sphere,aspect,fill=.8){const vf=THREE.MathUtils.degToRad(cam.fov)/2;const hf=Math.atan(Math.tan(vf)*aspect);return sphere.radius/Math.sin(Math.min(vf,hf))/fill}
function caseProgress(){
  const els=[$('.chero'),...$$('.shot')];const mid=H/2;let f=0;
  for(let j=0;j<els.length;j++){const r=els[j].getBoundingClientRect();if(r.top<=mid)f=j+clamp((mid-(r.top+r.height/2))/r.height,-.5,.5)}
  return clamp(f,0,els.length-1);
}
function setVis(it,v,envFocus){if(it.lastV!==v){it.lastV=v;it.mats.forEach(o=>{o.m.opacity=o.op*v;o.m.transparent=o.tr||v<.995;o.m.depthWrite=o.dw&&v>.5})}}
const FOCUS_ALIAS={dividers:['d1_board','d1_grip','d2_board','d2_grip','d3_board','d3_grip','d4_board','d4_grip','text']};
function groupNames(it,f){return [].concat(FOCUS_ALIAS[f]||f).filter(n=>it.groups[n])}
function groupBox(it,names){const box=new THREE.Box3();[].concat(names).flatMap(n=>groupNames(it,n)).forEach(n=>box.union(visBox(it.groups[n].obj)));return box.isEmpty()?it.caseBox.clone():box}
function focusDim(it,focus,k){ // 설명 중인 부품만 밝게, 나머지는 살짝 가라앉힘
  const names=focus?groupNames(it,focus):[];const fm=names.length?new Set():null;
  names.forEach(n=>it.groups[n].obj.traverse(o=>{if(o.isMesh)[].concat(o.material).forEach(m=>fm.add(m))}));
  it.mats.forEach(o=>{const tgt=fm?(fm.has(o.m)?o.env*1.15:o.env*.55):o.env;o.m.envMapIntensity+=(tgt-o.m.envMapIntensity)*k})}
let lastT=0,acc=0,accN=0,lastDprT=0,frames=0,errOnce=false;
const heroCur={i:-1,v:0};
function stagePass(el,it,fill,az,el2,clear){
  const r=el.getBoundingClientRect();if(r.bottom<0||r.top>H||r.width<2)return false;
  const x=Math.max(0,r.left),y=Math.max(0,r.top),w=Math.min(W,r.right)-x,h=Math.min(H,r.bottom)-y;if(w<2||h<2)return false;
  renderer.setViewport(r.left,H-r.bottom,r.width,r.height);renderer.setScissor(x,H-(y+h),w,h);
  cam.aspect=r.width/r.height;cam.clearViewOffset();cam.updateProjectionMatrix();
  const s=it.homeSphere;const d=fitDist(s,cam.aspect,fill);
  const c=s.center;cam.position.copy(sph([az,el2,d],[c.x,c.y,c.z]));cam.lookAt(c);
  if(clear){renderer.setClearColor(clear,1);renderer.clear()}
  ground.position.y=it.homeBox.min.y-.002;ground.material.opacity=.14;
  renderer.shadowMap.needsUpdate=true;renderer.render(scene,cam);return true;
}
function frame(now){
  requestAnimationFrame(frame);
  if(no3d||document.body.classList.contains('intro')){lastT=0;return}
  try{frameInner(now)}catch(e){if(!errOnce){errOnce=true;console.error(e)}}
}
function frameInner(now){
  const dt=Math.min(DTMAX,(now-(lastT||now))/1000);lastT=now;S.t+=reduce?0:dt;const t=S.t;
  const kc=reduce?1:1-Math.exp(-dt*1.5),kp=reduce?1:1-Math.exp(-dt*3.4);
  S.mouse.sx+=(S.mouse.x-S.mouse.sx)*.06;S.mouse.sy+=(S.mouse.y-S.mouse.sy)*.06;
  if(!S.drag.on){S.drag.ry+=S.drag.vx;S.drag.vx*=.9;S.drag.vy*=.9}
  items.forEach(it=>{if(it)it.root.visible=false});
  renderer.setScissor(0,0,W,H);renderer.setViewport(0,0,W,H);renderer.setClearColor(0x000000,0);renderer.clear();
  let drew=false;
  if(S.mode==='home'){
    // hero
    const hs=$('#h-stage'),hi=items[S.hero];
    if(hi&&!PR.heroWords){if(heroCur.i!==S.hero){heroCur.i=S.hero;heroCur.v=0}heroCur.v=reduce?1:Math.min(1,heroCur.v+dt*.9);
      if(heroCur.v>.05&&!hs.classList.contains('live'))hs.classList.add('live');
      hi.root.visible=true;setVis(hi,sstep(0,1,heroCur.v));applyFx(hi,{},kp,null,t,'home');
      const ease=1-Math.pow(1-heroCur.v,3);hi.model.rotation.set(0,(reduce?0:(1-ease)*-.9+Math.sin(t*.22)*.18),0);
      drew=stagePass(hs,hi,.8,(hi.p.view?.[0]??30)+S.mouse.sx*38,Math.max(-5,Math.min(60,(hi.p.view?.[1]??12)+14-S.mouse.sy*22)),null)||drew;hi.root.visible=false}
    // hovered work card
    if(S.hov>=0&&items[S.hov]){const it=items[S.hov];const st=$(`#home .stage.live[data-i="${S.hov}"]`);
      if(st){it.hv=Math.min(1,(it.hv||0)+dt*2.4);it.root.visible=true;setVis(it,reduce?1:sstep(0,1,it.hv));applyFx(it,{},kp,null,t,'home');
        it.model.rotation.set(0,(reduce?0:Math.sin(t*.35)*.35)+S.mouse.sx*.15,0);
        drew=stagePass(st,it,.78,it.p.view?.[0]??30,it.p.view?.[1]??12,it.p.bg[0])||drew;it.root.visible=false}}
    items.forEach((it,k)=>{if(it&&k!==S.hov)it.hv=0});
  }else{
    const it=items[S.cur];
    if(it&&S.kf){
      const fr=caseProgress();S.fs=S.fs===undefined?fr:S.fs+(fr-S.fs)*(reduce?1:1-Math.exp(-dt*2));const f=S.fs;
      const a=Math.floor(f),b=Math.min(a+1,S.kf.length-1),e=sstep(.12,.88,f-a);const A=S.kf[a],B=S.kf[b];
      const bodyTop=$('.cbody').getBoundingClientRect().top;const away=clamp(1-bodyTop/H);const pr=$('.cpre').getBoundingClientRect();const cover=pr.height?clamp((Math.min(H,pr.bottom)-Math.max(0,pr.top))/H):0;
      cam.aspect=W/H;
      const s=it.caseSphere,c=s.center;const fd=fitDist(s,cam.aspect*.56,innerHeight<760?.74:.84);
      const fbOf=K=>{if(!K.fbS){const bx=groupBox(it,K.fb);K.fbS=bx.getBoundingSphere(new THREE.Sphere())}return K.fbS};
      const asp=Math.max(1,1.6/cam.aspect);const camOf=K=>{const d=K.fit?fd:K.fb?fitDist(fbOf(K),cam.aspect*.5,Math.min(K.fill||.85,.8)*.86):Math.max(K.cam[2],s.radius*.9)*asp;return [K.cam[0],K.cam[1],d]};
      const atOf=K=>K.fit?[c.x,c.y,c.z]:K.fb?fbOf(K).center.toArray():K.at;
      const ca=camOf(A),cb=camOf(B),ta=atOf(A),tb=atOf(B);
      const cc=[lerp(ca[0],cb[0],e),lerp(ca[1],cb[1],e),lerp(ca[2],cb[2],e)];
      const at=[0,1,2].map(q=>lerp(ta[q],tb[q],e));
      const wantP=sph(cc,at),wantT=new THREE.Vector3(...at);wantP.y+=away*.35;wantT.y+=away*.35;
      if(S.camInit!==S.cur){S.camInit=S.cur;camP.copy(wantP);camT.copy(wantT)}
      if(!it._warmMain){it._warmMain=1;const vis=[];it.root.traverse(o=>{vis.push([o,o.visible]);o.visible=true});try{renderer.compile(scene,cam)}catch(e){}vis.forEach(([o,v])=>o.visible=v)}
      camP.lerp(wantP,kc);camT.lerp(wantT,kc);
      const fx={};new Set([...Object.keys(A.fx||{}),...Object.keys(B.fx||{})]).forEach(k=>fx[k]=lerp(A.fx?.[k]||0,B.fx?.[k]||0,e));
      const focus=(e<.5?A.focus:B.focus)||null;
      const offT=lerp(A.off||0,B.off||0,e);S.off=(S.off??offT)+(offT-(S.off??offT))*kc;
      const vPre=pr.height?(pr.top>0?clamp(1-cover*1.25):clamp((H*.28-pr.bottom)/(H*.28))):1;
      S.vp=S.vp===undefined?vPre:S.vp+(vPre-S.vp)*(reduce?1:1-Math.exp(-dt*4));const rise=sstep(0,1,S.vp);
      const v=Math.min(sstep(0,1,clamp(1-away*1.15)),rise);S.riseY=(pr.top>0?0:(1-rise))*H*.22;
      // 스크롤하면 손으로 돌린 시점은 원래대로 돌아간다
      if(Math.abs(scrollY-(S.lsy??scrollY))>.5&&!S.drag.on){S.drag.ry*=.86;S.drag.rx*=.86;S.drag.vx=S.drag.vy=0}S.lsy=scrollY;
      if(v>.01){
        it.root.visible=true;setVis(it,v);applyFx(it,fx,kp,focus,t,'case');focusDim(it,focus,kp);
        it.model.rotation.y+=(S.drag.ry-it.model.rotation.y)*kp;it.model.rotation.x+=(S.drag.rx-it.model.rotation.x)*kp;
        cam.position.copy(camP);cam.lookAt(camT);cam.setViewOffset(W,H,W<760?0:-S.off*W,-(S.riseY||0)+(W<760&&S.mode==='case'?(S.mobY=(S.mobY??0)+(((scrollY<H*.55)?-H*.2:H*.17)-(S.mobY??0))*.08):0),W,H);cam.updateProjectionMatrix();
        renderer.setViewport(0,0,W,H);renderer.setScissor(0,0,W,H);
        const dark=(fx.dark||0)*.86;amb.intensity=.18*(1-dark);key.intensity=1.5*(1-dark*.8);rim.intensity=.8*(1-dark*.7);scene.environmentIntensity=1-dark*.85;
        const dk=dark>.4;if(dk!==S.night){S.night=dk;document.body.classList.toggle('night',dk)}
        ground.position.y=it.caseBox.min.y-.002;ground.material.opacity=.27*(1-away);
        if(frames++%2===0)renderer.shadowMap.needsUpdate=true;
        renderer.render(scene,cam);drew=true;it.root.visible=false;
      }
      // 본문 안의 3D (상세 포인트 / 작동 순서)
      if(!no3d){const hosts=$$('.mhost');let best=null,bd=1e9;hosts.forEach(hst=>{const r=hst.getBoundingClientRect();if(r.bottom>0&&r.top<H){const dd=Math.abs(r.top+r.height/2-H/2);if(dd<bd){bd=dd;best=hst}}});
        if(best){miniPass(it,best,dt);drew=true}}
      // 목차 현재 위치
      const ids=S.toc;let on=0;for(let q=0;q<ids.length;q++){const el=document.getElementById(ids[q]);if(el&&el.getBoundingClientRect().top<H*.55)on=q}
      if(on!==S.tocOn){S.tocOn=on;$$('#side a').forEach((x,q)=>x.classList.toggle('on',q===on))}
    }else if(S.toc){let on=0;S.toc.forEach((id,q)=>{const el=document.getElementById(id);if(el&&el.getBoundingClientRect().top<H*.55)on=q});if(on!==S.tocOn){S.tocOn=on;$$('#side a').forEach((x,q)=>x.classList.toggle('on',q===on))}}
    const wait=!it&&!document.body.classList.contains('case-flat');if(wait!==S.wait){S.wait=wait;document.body.classList.toggle('case-wait',wait)}
  }
  if(S.mode==='home'&&S.night){S.night=false;document.body.classList.remove('night');scene.environmentIntensity=1;key.intensity=1.5;amb.intensity=.18;rim.intensity=.8}
  // 해상도 자동 조절
  if(drew&&dt>0&&dt<.5){acc+=dt;accN++;if(now-lastDprT>1500&&accN>20){const avg=acc/accN;acc=0;accN=0;lastDprT=now;
    const nd=avg>.024?Math.max(1,dpr-.25):avg<.0135?Math.min(DPRMAX,dpr+.125):dpr;if(nd!==dpr){dpr=nd;renderer.setPixelRatio(dpr);resize()}}}
}
function sm(st,key,target,k){st[key]=(st[key]??target)+(target-(st[key]??target))*k;return st[key]}
function iceFx(it,fx,k,home){ // 뚜껑 · 눕히기 · 마개 · 물줄기 · 녹음 · 물방울
  const st=it.st,g=it.groups,holder=it.model.children[0];if(!holder)return;
  const md=home?'h':'c';if(it.iceMode!==md){it.iceMode=md;Object.keys(st).forEach(q=>{if(q.startsWith('i_'))delete st[q]})} // 홈↔상세 전환 때는 애니메이션 없이 바로 그 상태로
  const v=(key,d=0)=>sm(st,'i_'+key,home?d:(fx[key]??d),k);
  const lo=v('lineup'),o=v('open',home?0:1),w=v('away'),lie=v('lie'),pl=v('plug'),wa=v('water'),me=v('melt'),gn=v('gone'),tl=v('tilt'),dr=v('drip');
  [g.lid,g.logo].forEach(q=>{if(!q)return;const L=q.obj;const sc=Math.max(.0001,1-w);L.visible=lo<.5&&sc>.02;L.position.set(o*.08,o*1.15+w*.4,-o*.22);L.rotation.set(-o*.32,0,-o*.12);const gr=q===g.lid?1.018:1;L.scale.set(sc*gr,sc,sc*gr)});
  holder.rotation.set(-tl*.42,tl*.35,-lie*1.98);holder.position.set(lie*.05,-lie*.22+tl*.02,0);
  if(g.plug){const P=g.plug.obj,pv=new THREE.Vector3(.523,-.776,0);P.rotation.set(0,0,pl*1.3);P.position.copy(pv).sub(pv.clone().applyEuler(P.rotation))}
  const sy=Math.max(.0001,(1-me*.6)*(1-gn)),sx=Math.max(.0001,(1-me*.16)*(1-gn));
  const iv=lo>.5||o>.15||w>.15; // 얼음은 뚜껑보다 커서 닫힌 상태에선 숨김
  ICE_KEYS.forEach(kk=>{const q=g['ice_'+kk];if(q){q.obj.scale.set(sx,sy,sx);q.obj.position.y=.1*(1-sy);if(kk==='point')q.obj.visible=iv}});
  ['ball','insert'].forEach(nm=>{if(g[nm])g[nm].obj.visible=iv}); // 닫혀 있을 땐 속 부품이 뚜껑 가장자리로 비치지 않게
  if(g.bubbles){g.bubbles.obj.scale.set(sx,sy,sx);g.bubbles.obj.position.y=.1*(1-sy);g.bubbles.obj.visible=iv}
  const F=it.iceFx;if(!F)return;holder.updateMatrix();
  const hole=new THREE.Vector3(0,-.96,0).applyMatrix4(holder.matrix);
  F.stream.visible=wa>.02;if(F.stream.visible){const len=1.5*wa;F.stream.scale.set(1,len,1);F.stream.position.set(hole.x,hole.y+1.5-len/2,hole.z)}
  const now=performance.now()/1000;F.drops.forEach((d,i)=>{const ph=(now*.9+i/F.drops.length)%1;d.visible=dr>.3;const s_=Math.max(.0001,dr*(1-ph*.6));d.scale.set(s_,s_*1.35,s_);d.position.set(hole.x+Math.sin(i*2.1)*.02,hole.y-.04-ph*ph*.9,hole.z)});
}

// ===== DANGER DASH: 실제 카드 디자인, 아이폰, 앱 화면, 말 이동 =====
const _tl=new THREE.TextureLoader();
function ddTex(src){const t=_tl.load(src);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
function rrShape(w,h,r){const s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s}
function rrPlane(w,h,r){const g=new THREE.ShapeGeometry(rrShape(w,h,r),12);const p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/w+.5,p.getY(i)/h+.5);return g}
function ddSetup(it){
  const g=it.groups,holder=it.model.children[0];it.dd={};const D=it.dd;
  // 1) 모델의 흰 카드·색 띠는 숨기고, 실제 인쇄 카드로 다시 놓는다
  ['card','bandR','bandY','bandB','bandG'].forEach(n=>{if(g[n])g[n].obj.visible=false});
  const back=ddTex('img/dd/hz-back.webp'),side=new THREE.MeshStandardMaterial({color:'#f4f1ea',roughness:.8});
  const cw=.17,ch=.237,th=.0026;
  const cardMesh=(front,bk)=>{const m=new THREE.Group();
    const f=new THREE.Mesh(rrPlane(cw,ch,.014),new THREE.MeshStandardMaterial({map:front,roughness:.55,transparent:true,alphaTest:.02}));f.rotation.x=-Math.PI/2;f.position.y=th/2+.0002;m.add(f);
    const b=new THREE.Mesh(rrPlane(cw,ch,.014),new THREE.MeshStandardMaterial({map:bk||back,roughness:.6,transparent:true,alphaTest:.02}));b.rotation.x=Math.PI/2;b.position.y=-th/2-.0002;m.add(b);
    const e=new THREE.Mesh(new THREE.ExtrudeGeometry(rrShape(cw*.995,ch*.995,.013),{depth:th,bevelEnabled:false,curveSegments:6}),side);e.rotation.x=-Math.PI/2;e.position.y=-th/2;m.add(e);
    m.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});return m};
  D.cardMesh=cardMesh;
  const kinds=[['gas',[-.43,-.40],.18],['drone',[.43,-.40],-.12],['siren',[.43,.42],.1],['mine',[-.43,.42],-.2]];
  D.decks={};kinds.forEach(([k,[x,z],r])=>{const deck=new THREE.Group();const n=7;
    for(let i=0;i<n;i++){const c=cardMesh(i===n-1?ddTex(`img/dd/hz-${k}.webp`):back);c.position.set((Math.sin(i*7.1))*.004,.034+th*i+th/2,(Math.cos(i*5.3))*.004);c.rotation.y=(Math.sin(i*3.7))*.05;deck.add(c)}
    deck.position.set(x,0,z);deck.rotation.y=r;holder.add(deck);D.decks[k]=deck});
  // 날아가 폰에 닿는 카드 한 장
  const fly=cardMesh(ddTex('img/dd/hz-drone.webp'));fly.visible=false;holder.add(fly);D.fly=fly;
  // 미션 카드 3장 부채꼴
  const mw=.17,mh=mw*447/512;const ms=new THREE.Group();['drone','gas','mine'].forEach((k,i)=>{const m=new THREE.Mesh(rrPlane(mw,mh,.012),new THREE.MeshStandardMaterial({map:ddTex(`img/dd/ms-${k}.webp`),roughness:.55,transparent:true,alphaTest:.02}));m.rotation.set(-Math.PI/2,0,(i-1)*.28);m.position.set((i-1)*.07,.036+i*.002,Math.abs(i-1)*.012);m.receiveShadow=true;ms.add(m)});
  ms.position.set(0,0,.52);holder.add(ms);D.missions=ms;
  // 2) 아이폰: 모델의 폰 화면 자리를 그대로 이어받아 실제 비율·둥근 모서리·다이내믹 아일랜드로
  ['phoneFrame','screen'].forEach(n=>{if(g[n])g[n].obj.visible=false});
  if(g.phone){g.phone.obj.traverse(o=>{if(o.isMesh){o.geometry.computeBoundingBox();const b=o.geometry.boundingBox;if(b.max.y>.12)o.visible=false}})}
  const sc=g.screen?.mesh;let cx=0,cy=.31,cz=-.0225,tilt=Math.atan2(.083,.304);
  if(sc){sc.geometry.computeBoundingBox();const b=sc.geometry.boundingBox;cx=(b.min.x+b.max.x)/2;cy=(b.min.y+b.max.y)/2;cz=(b.min.z+b.max.z)/2;tilt=Math.atan2(b.max.z-b.min.z,b.max.y-b.min.y)}
  const PW=.74,PH=.345,PD=.03,R=.06;
  const ip=new THREE.Group();
  const frameM=new THREE.MeshPhysicalMaterial({color:'#c9c3bb',metalness:.85,roughness:.28,clearcoat:.4});
  const body=new THREE.Mesh(new THREE.ExtrudeGeometry(rrShape(PW,PH,R),{depth:PD,bevelEnabled:true,bevelThickness:.004,bevelSize:.004,bevelSegments:3,curveSegments:18}),frameM);body.position.z=-PD;body.castShadow=true;ip.add(body);
  const glass=new THREE.Mesh(rrPlane(PW-.004,PH-.004,R-.002),new THREE.MeshPhysicalMaterial({color:'#050608',roughness:.12,clearcoat:1,clearcoatRoughness:.05}));glass.position.z=.0046;ip.add(glass);
  const scr=['home','scan','quiz','result'].map(n=>ddTex(`img/dd/app-${n}.webp`));D.scr=scr;
  const SW=PW-.036,SH=PH-.036;const screenM=new THREE.MeshBasicMaterial({map:scr[0],toneMapped:false});
  const screen=new THREE.Mesh(rrPlane(SW,SH,R-.016),screenM);screen.position.z=.0050;ip.add(screen);D.screenM=screenM;
  const isl=new THREE.Mesh(rrPlane(.026,.082,.013),new THREE.MeshBasicMaterial({color:'#000'}));isl.position.set(-SW/2+.03,0,.0054);ip.add(isl);
  const btn=new THREE.Mesh(new THREE.BoxGeometry(.05,.006,.008),frameM);btn.position.set(.12,PH/2+.004,-PD/2);ip.add(btn);
  const btn2=btn.clone();btn2.position.x=-.02;btn2.scale.x=.7;ip.add(btn2);
  const piv=new THREE.Group();ip.position.set(cx,cy,cz);ip.rotation.x=-tilt;piv.add(ip);holder.add(piv);D.piv=piv;D.ip=ip;
  // 독도 함께 돈다: 독을 같은 축(가운데)에 붙인다
  if(g.dock){D.dock=g.dock.obj}
  // 3) 캐릭터 말: 재질별로 섞여 있는 메쉬를 캐릭터 단위로 나눠 각자 움직이게
  const C={dronie:[-.69,.03],renie:[.69,.26],gaspie:[0,.6],minie:[.24,-.69]};const keys=Object.keys(C);
  const pieces={};keys.forEach(k=>{const gr=new THREE.Group();gr.userData.c=C[k];holder.add(gr);pieces[k]=gr});
  ['dronie','dronieP','eye','renie','renieD','gaspie','minie','minieB'].forEach(n=>{const q=g[n];if(!q)return;q.obj.updateMatrixWorld(true);
    q.obj.traverse(m=>{if(!m.isMesh||m.isInstancedMesh)return;const geo=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();const p=geo.attributes.position;const buckets=keys.map(()=>[]);
      for(let t=0;t<p.count;t+=3){const x=(p.getX(t)+p.getX(t+1)+p.getX(t+2))/3,z=(p.getZ(t)+p.getZ(t+1)+p.getZ(t+2))/3;let bi=-1,bd=.06;keys.forEach((k,i)=>{const d=(x-C[k][0])**2+(z-C[k][1])**2;if(d<bd){bd=d;bi=i}});if(bi>=0)buckets[bi].push(t)}
      buckets.forEach((arr,i)=>{if(!arr.length)return;const ng=new THREE.BufferGeometry();for(const an in geo.attributes){const A=geo.attributes[an],sz=A.itemSize,out=new Float32Array(arr.length*3*sz);let o=0;arr.forEach(t=>{for(let v=0;v<3;v++)for(let c=0;c<sz;c++)out[o++]=A.getComponent(t+v,c)});ng.setAttribute(an,new THREE.BufferAttribute(out,sz))}
        const mm=new THREE.Mesh(ng,m.material);mm.castShadow=true;mm.applyMatrix4(m.matrixWorld.clone().premultiply(new THREE.Matrix4().copy(holder.matrixWorld).invert()));pieces[keys[i]].add(mm)});
      m.visible=false})});
  D.pieces=pieces;D.t0=performance.now()/1000;
}
// 말이 따라 도는 사각 트랙(둥근 모서리) 위의 위치
const TL=.71,CELL=2*TL/12,PER=8*TL;
// 바깥 트랙 위 거리 s → 위치 (위쪽 줄 +x, 오른쪽 +z, 아래 -x, 왼쪽 -z; 모서리는 직각)
function ddTrack(s){s=((s%PER)+PER)%PER;const d=2*TL;if(s<d)return[-TL+s,-TL];s-=d;if(s<d)return[TL,-TL+s];s-=d;if(s<d)return[TL-s,TL];s-=d;return[-TL,TL-s]}
function ddTrackS(x,z){let best=0,bd=1e9;for(let i=0;i<48;i++){const[px,pz]=ddTrack(i*CELL),d=(px-x)**2+(pz-z)**2;if(d<bd){bd=d;best=i*CELL}}return best}
function _ddPath(u){const L=.69,r=.12,side=2*(L-r),arc=Math.PI*r/2,per=4*(side+arc);let s=((u%1)+1)%1*per;
  const segs=[[[-L+r,-L],[L-r,-L]],[[L,-L+r],[L,L-r]],[[L-r,L],[-L+r,L]],[[-L,L-r],[-L,-L+r]]],cs=[[L-r,-L+r,-Math.PI/2],[L-r,L-r,0],[-L+r,L-r,Math.PI/2],[-L+r,-L+r,Math.PI]];
  for(let i=0;i<4;i++){if(s<side){const [a,b]=segs[i],f=s/side;return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]}s-=side;if(s<arc){const [ox,oz,a0]=cs[i],an=a0+s/arc*Math.PI/2;return [ox+r*Math.cos(an),oz+r*Math.sin(an)]}s-=arc}return [-L+r,-L]}
function ddParam(x,z){let best=0,bd=1e9;for(let i=0;i<400;i++){const [px,pz]=ddPath(i/400),d=(px-x)**2+(pz-z)**2;if(d<bd){bd=d;best=i/400}}return best}
function ddFx(it,fx,k,home){const D=it.dd;if(!D)return;const st=it.st,v=(key,d=0)=>sm(st,'d_'+key,home?d:(fx[key]??d),k);
  const now=performance.now()/1000-D.t0,spin=v('spin'),scan=v('scan'),play=v('play');
  // 독 회전
  st.dang=(st.dang||0)+spin*.012;const ang=st.dang*(1);if(D.piv)D.piv.rotation.y=ang;if(D.dock)D.dock.rotation.y=ang;
  if(spin<.05&&Math.abs(st.dang%(Math.PI*2))>.001){st.dang+=(Math.round(st.dang/(Math.PI*2))*Math.PI*2-st.dang)*.04}
  // 화면: 스캔 장면에서는 카드가 폰에 닿고 → 스캔 → 퀴즈 → 결과
  let si=0,cardK=0;if(scan>.5){const T=5.2,ph=(now%T)/T;cardK=ph<.28?ph/.28:ph<.36?1:ph<.5?1-(ph-.36)/.14:0;si=ph<.3?0:ph<.42?1:ph<.78?2:3}
  if(D.screenM&&D.screenM.map!==D.scr[si]){D.screenM.map=D.scr[si];D.screenM.needsUpdate=true}
  const f=D.fly;f.visible=scan>.3;if(f.visible){const e=cardK<.5?2*cardK*cardK:1-Math.pow(-2*cardK+2,2)/2;const a=new THREE.Vector3(-.43,.06,-.40),ip=D.ip,b=new THREE.Vector3(ip.position.x-.12,ip.position.y-.02,ip.position.z+.12);
    f.position.lerpVectors(a,b,e);f.position.y+=Math.sin(Math.PI*e)*.18;f.rotation.set(-Math.PI/2*e*.92+0,0,0);f.rotation.x=(Math.PI/2-.3)*e;f.rotation.y=.18*(1-e)}
  // 말: 실제 바깥 트랙(한 변 13칸)을 시계 방향으로, 한 명씩 차례로 주사위만큼 한 칸씩 깡총
  const P=D.pieces,dt=Math.min(.05,Math.max(0,now-(D.lt??now)));D.lt=now;
  if(play<.02){D.pt=0;for(const kk in P)P[kk].position.set(0,0,0);return}
  D.pt=(D.pt||0)+dt*(play>.6?1:0);
  const SEQ=[2,1,3,2,3,1],SUM=12,TURN=2.3,HOP=.42,N=4,pt=D.pt;let i=0;
  for(const kk in P){const gr=P[kk],ud=gr.userData;if(ud.s0==null){const[cx,cz]=ud.c;ud.s0=ddTrackS(cx,cz);ud.base=ddTrack(ud.s0)}
    // 이 말의 차례 수와 진행 중인 차례
    const myT=pt/TURN-i;
    const done=myT<0?0:Math.floor(myT/N),inTurn=myT<0?-1:(myT-done*N)*TURN;
    let cells=Math.floor(done/6)*SUM;for(let j=0;j<done%6;j++)cells+=SEQ[(j+i*2)%6];
    let h=0;if(inTurn>=0){const k=SEQ[(done+i*2)%6],hop=Math.floor(inTurn/HOP);if(hop<k){const f=(inTurn-hop*HOP)/HOP,e=Math.min(1,f/.75);cells+=hop+e*e*(3-2*e);h=f<.75?Math.sin(Math.PI*f/.75):0}else cells+=k}
    const[px,pz]=ddTrack(ud.s0+cells*CELL);const[cx,cz]=ud.c;gr.position.set(px-ud.base[0]+(ud.base[0]-cx)*play,h*.06*play,pz-ud.base[1]+(ud.base[1]-cz)*play);i++}
}
function applyFx(it,fx,k,focus,t,mode){
  const st=it.st;const id=it.p.id,g=it.groups;const home=mode==='home';
  if(id==='cartin'){const l=sm(st,'lift',fx.lift||0,k);if(!it.posed)cartPose(it,{d3:[0,.075*l]})}
  if(id==='mondelapin'){const h=sm(st,'h',fx.handle||0,k);['hblue','hgrey'].forEach(n=>{const o=g[n]?.obj;if(o){o.position.y=(1-h)*1.6;o.scale.setScalar(Math.max(.0001,h))}})}
  if(id==='balancerx'){const o=sm(st,'o',fx.open||0,k);['cap','gold'].forEach(n=>{const ob=g[n]?.obj;if(ob){ob.position.y=o*.7;ob.rotation.y=o*.6}})}
  if(id==='elizabeth'){const o=sm(st,'o',fx.open||0,k);if(g.upper)g.upper.obj.position.y=o*.55}
  if(id==='iceweep')iceFx(it,fx,k,home);
  if(id==='dangerdash')ddFx(it,fx,k,home);
  if(it.lineup){const l=sm(st,'l',home?0:(fx.lineup||0),k);it.model.position.x=it.lineX[0]*l;it.lineup.forEach((w,q)=>{w.scale.setScalar(Math.max(.0001,l));w.rotation.y=reduce?0:Math.sin(t*.5+q)*.2*l})}
  if(id==='simpleus'){const c=sm(st,'c',fx.cup??(home?1:0),k),L=sm(st,'L',fx.light||0,k),pu=sm(st,'p',fx.punch||0,k),sh=sm(st,'s',fx.sheet||0,k),
      ins=sm(st,'i',fx.ins??1,k),stk=sm(st,'k',fx.stk??1,k),ld=sm(st,'d',fx.lid??1,k),fl=sm(st,'f',fx.flat||0,k),ho=sm(st,'h',fx.hole||0,k);
    const cu=it.cup;cu.group.position.y=-(1-c)*1.4;cu.group.scale.setScalar(Math.max(.0001,c));cu.group.visible=c>.02;
    cu.sleeveM.emissiveIntensity=L*1.2;cu.light.intensity=L*1.4;
    if(it.lidFlame){const on=Math.min(1,L);it.lidFlame.emissiveIntensity=on*2.2;it.lidLed.intensity=on*2.5;it.lidKnob.position.z=(-1.8+3.6*on)*it.lidMM}
    // 도면이 컵 안으로 내려간다
    cu.sleeve.position.y=(1-ins)*1.35;cu.sleeve.visible=ins>.02;cu.sleeve.rotation.y=reduce?0:t*.25*Math.min(1,L);
    // 스티커는 컵 바깥에 붙는다
    cu.sticker.scale.set(1,Math.max(.0001,stk),1);cu.sticker.material.opacity=Math.min(1,stk*1.3);cu.sticker.visible=stk>.02;
    // 조명이 든 뚜껑이 위에서 돌며 내려와 꽂힌다
    const lv=Math.max(.0001,(1-pu)*(ld>.02?1:0));it.lidAsm.scale.setScalar(lv);it.lidAsm.position.y=CUP_H+(1-ld)*.85;it.lidAsm.rotation.y=(1-ld)*1.6;
    if(it.lidParts){const ex=sm(st,'x',fx.explode||0,k);it.lidParts.forEach(([o,y0,n])=>o.position.y=y0-ex*n*.16)}
    // 도면: 기본은 비스듬히 떠 있고, flat이면 바닥에 펼쳐 놓는다
    it.sheet.scale.setScalar(Math.max(.0001,sh*(1-pu*(1-fl))*lerp(1,2.5,fl)));it.sheet.rotation.y=sh*.3*(1-fl);
    it.sheet.position.set(lerp(-1.3,-.3,fl),lerp(.5,.012,fl),lerp(0,.1,fl));it.sheetMesh.rotation.x=lerp(-Math.PI/2.4,-Math.PI/2,fl);
    it.sheetHoles.scale.setScalar(Math.max(.0001,Math.min(1,ho*1.4)));
    // 펀치홀: 도면 옆으로 와서 눌렀다 떼기
    it.punch.scale.setScalar(Math.max(.0001,pu*.55));
    it.punch.position.set(lerp(0,1.28,fl),0,lerp(0,.05,fl));
    if(fl>.5&&pu>.5){const pr=Math.pow(Math.sin(Math.min(1,ho)*Math.PI*3),2);it.punch.scale.y=pu*.55*(1-.07*pr)}}
}

/* 카트 칸막이: dx(레일 방향 이동), lift(들어올림). 바닥 경사를 따라 y가 함께 변한다 */
const CART_SLOPE=-.075;
function cartPose(it,pose){for(const n of ['d1','d2','d3','d4']){const [dx,ly]=pose[n]||[0,0];const y=CART_SLOPE*dx+ly;
  for(const k of [n+'_board',n+'_grip',...(n==='d4'?['text']:[])]){const o=it.groups[k]?.obj;if(o)o.position.set(dx,y,0)}}}
function cartSteps(t){ // t: 0~4 (들기 → 옮기기 → 내려놓기 → 반납 정렬)
  const seg=Math.min(3,Math.floor(t)),e=sstep(.08,.62,t-seg),L=.09,MV=-.19;
  if(seg===0)return {d3:[0,L*e]};
  if(seg===1)return {d3:[MV*e,L]};
  if(seg===2)return {d3:[MV,L*(1-e)]};
  return {d3:[lerp(MV,-.282,e),0],d4:[lerp(0,-.487,e),0]};
}
/* How it works 마지막(반납) 뒤 0.1초 멈춤 */
let holdY=null,holdT=0;
function holdScroll(y,ms){holdY=Math.round(y);scrollTo(0,holdY);clearTimeout(holdT);holdT=setTimeout(()=>{holdY=null},ms)}
const stopIfHeld=e=>{if(holdY!==null)e.preventDefault()};
addEventListener('wheel',stopIfHeld,{passive:false});addEventListener('touchmove',stopIfHeld,{passive:false});
addEventListener('scroll',()=>{if(holdY!==null&&Math.abs(scrollY-holdY)>1)scrollTo(0,holdY)},{passive:true});
/* ================= SECOND VIEWER (상세 본문 안의 3D) ================= */
let mini=null;
function studioEnv(r){ // 제품 촬영용 스튜디오: 큰 소프트박스 + 스트립 라이트
  const s=new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20,48,24),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,
    vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 p;void main(){float t=p.y*.5+.5;vec3 c=mix(vec3(.46,.47,.5),vec3(.98,.99,1.03),smoothstep(.2,.85,t));gl_FragColor=vec4(c,1.);}'})));
  const box=(w,h,x,y,z,i)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(i,i,i),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
  box(7,4.5,6,7,7,6.5);box(1.3,9,-9,1,3,4.2);box(1.3,9,8,1.5,-7,3.4);box(9,9,0,13,0,2.2);box(5,1.6,-3,-3,9,1.1);box(5,2.4,1,1.5,11,2.6);
  return new THREE.PMREMGenerator(r).fromScene(s,.015).texture;
}
function getMini(){if(mini)return mini;const c=document.createElement('canvas');c.className='mini';
  const r=new THREE.WebGLRenderer({canvas:c,antialias:true,alpha:true});r.setPixelRatio(Math.min(devicePixelRatio,1.5));
  r.toneMapping=THREE.NeutralToneMapping;r.toneMappingExposure=.92;r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;
  const env=studioEnv(r);r.setClearColor(0xf4f6fa,0);
  r.shadowMap.autoUpdate=false;
  mini={r,c,env,cam:new THREE.PerspectiveCamera(26,1,.05,60),w:0,h:0,f:0};return mini}
// 처음 보일 부품의 셰이더를 미리 컴파일해 스크롤 중 끊김을 없앤다
function warmMini(it,m){if(it._warm)return;it._warm=1;const vis=[];it.root.traverse(o=>{vis.push([o,o.visible]);o.visible=true});const env0=scene.environment;scene.environment=m.env;try{m.r.compile(scene,m.cam)}catch(e){}scene.environment=env0;vis.forEach(([o,v])=>o.visible=v)}
const det={on:-1,ry:0,vy:0,drag:false,x:0,camP:new THREE.Vector3(),camT:new THREE.Vector3(),init:false};
function miniPass(it,host,dt){
  const m=getMini();if(m.c.parentNode!==host){host.prepend(m.c);m.w=0}
  const mob=host.dataset.kind==='det'&&innerWidth<=760;const w=host.clientWidth,h=mob?Math.round(Math.min(innerHeight*.5,w*1.1)):host.clientHeight;if(!w||!h)return;if(m.w!==w||m.h!==h){m.r.setSize(w,h,false);m.w=w;m.h=h;m.cam.aspect=w/h;m.cam.updateProjectionMatrix()}
  const kind=host.dataset.kind;const k=reduce?1:1-Math.exp(-dt*3);
  warmMini(it,m);
  it.root.visible=true;setVis(it,1);it.posed=true;
  let at,view,fill;
  if(kind==='steps'){const N=it.p.steps.length;const r=host.closest('.stw').getBoundingClientRect();const raw=-r.top/(r.height-H)*N;const t0=clamp(raw/N)*N;S.stS=(S.stS===undefined||Math.abs(t0-S.stS)>1.5)?t0:S.stS+(t0-S.stS)*(reduce?1:1-Math.exp(-dt*3.2));const t=S.stS;
    if(raw<N-.5)S.held=false;
    S.stepT=t;
    if(it.p.id==='cartin'){cartPose(it,cartSteps(Math.min(t,3.999)));const bx=groupBox(it,['basket']);const sp=bx.getBoundingSphere(new THREE.Sphere());
      det.wantP=sph([24,40,fitDist(sp,m.cam.aspect,.78)],sp.center.toArray());det.wantT=sp.center.clone();focusDim(it,'dividers',k)}
    else{const F=it.p.stepFx;const tv=Math.min(N-.001,t+.3);const seg=Math.min(N-1,Math.floor(tv)),e=sstep(.05,.8,tv-seg);const A=F[Math.max(0,seg-1)],B=F[seg];const mix=(x,y)=>{const o={};new Set([...Object.keys(x),...Object.keys(y)]).forEach(q=>o[q]=lerp(x[q]||0,y[q]||0,e));return o};
      const fx=mix(A.fx||{},B.fx||{});applyFx(it,fx,1,null,t,'case');const va=A.view||it.p.stepView||[30,16],vb=B.view||it.p.stepView||[30,16];
      const s=it.stepSphere||(it.stepSphere=it.caseBox.getBoundingSphere(new THREE.Sphere()));
      const df=it.p.stepFill||.8,fl=lerp(A.fill||df,B.fill||df,e),cy=lerp(A.cy||0,B.cy||0,e),c0=s.center.clone();c0.y+=cy;
      det.wantP=sph([lerp(va[0],vb[0],e),lerp(va[1],vb[1],e),fitDist(s,m.cam.aspect,Math.min(fl,.95))],c0.toArray());det.wantT=c0;focusDim(it,null,k)}
    it.model.rotation.set(0,0,0);
  }else{cartPose(it,{});if(it.p.detFx)applyFx(it,it.p.detFx,1,null,0,'case');const hs=it.p.hotspots;const act=det.on>=0?hs[det.on]:null;
    const s=it.caseSphere;at=s.center.clone();const d0=fitDist(s,m.cam.aspect*.5,.98);let d=d0;
    if(act){at=hotAt(it,act);d=d0*(act.zoom||.74)}
    det.wantP=sph([38,20,d],at.toArray());det.wantT=at;focusDim(it,null,k);
    if(!det.drag){det.ry+=det.vy;det.vy*=.9}it.model.rotation.set(0,det.ry,0);
  }
  if(!det.init||det.kind!==kind){det.camP.copy(det.wantP);det.camT.copy(det.wantT);det.init=true;det.kind=kind}
  det.camP.lerp(det.wantP,k);det.camT.lerp(det.wantT,k);m.cam.position.copy(det.camP);m.cam.lookAt(det.camT);
  const env0=scene.environment;scene.environment=m.env;ground.position.y=it.caseBox.min.y-.002;ground.material.opacity=.14;
  if(m.f++%3===0)m.r.shadowMap.needsUpdate=true;m.r.render(scene,m.cam);scene.environment=env0;it.root.visible=false;it.posed=false;
  if(kind==='det')placeHotspots(it,host,m.cam);
  if(kind==='steps'){const on=Math.min(it.p.steps.length-1,Math.floor(S.stepT));if(on!==S.stepOn){S.stepOn=on;$$('.stl li').forEach((li,q)=>li.classList.toggle('on',q===on))}
    $$('.stl li').forEach((li,q)=>{const v=clamp(S.stepT-q);const s=li.style;const nv=(Math.round(v*100)/100)+'';if(li.dataset.v!==nv){li.dataset.v=nv;s.setProperty('--p',nv)}})}
}
const _v=new THREE.Vector3();
function hotAt(it,h){if(h.at)return new THREE.Vector3(...h.at);if(!h._c){const b=groupBox(it,[h.g]);h._c=b.getCenter(new THREE.Vector3());if(h.top)h._c.y=b.max.y}return h._c.clone()}
function placeHotspots(it,host,c){
  const wrap=host;const wr=wrap.getBoundingClientRect(),cv=host.querySelector('canvas.mini'),hr=(innerWidth<=760&&cv)?cv.getBoundingClientRect():host.getBoundingClientRect();
  it.model.updateMatrixWorld(true);let d='';
  it.p.hotspots.forEach((h,q)=>{_v.copy(hotAt(it,h)).applyMatrix4(it.model.matrixWorld).project(c);
    const x=hr.left-wr.left+(_v.x+1)/2*hr.width,y=hr.top-wr.top+(1-_v.y)/2*hr.height;
    const dot=wrap.querySelector(`.hs[data-h="${q}"]`);const key=Math.round(x)+','+Math.round(y);
    if(dot.dataset.k!==key){dot.dataset.k=key;dot.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`}
    const lab=wrap.querySelector(`.hl[data-h="${q}"]`);const lr=lab.getBoundingClientRect();
    const lx=h.side==='l'?lr.right-wr.left+10:lr.left-wr.left-10,ly=lr.top-wr.top+17;const mx=h.side==='l'?lx+36:lx-36;
    d+=`M${lx.toFixed(1)} ${ly.toFixed(1)}H${mx.toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}`;
    if(q===det.on)wrap.style.setProperty('--ax',x+'px');});
  const path=wrap.querySelector('svg path');if(path.dataset.d!==d){path.dataset.d=d;path.setAttribute('d',d)}
  const pa=wrap.querySelector('svg path.on');if(pa){let s='';if(det.on>=0){const m=d.split('M')[det.on+1];if(m)s='M'+m}if(pa.dataset.d!==s){pa.dataset.d=s;pa.setAttribute('d',s)}}
}
function setHot(q){det.on=det.on===q?-1:q;$$('.dw .hs,.dw .hl').forEach(el=>el.classList.toggle('on',+el.dataset.h===det.on));document.querySelector('.dw')?.classList.toggle('has-on',det.on>=0)}
document.addEventListener('click',e=>{const h=e.target.closest('.dw .hs,.dw .hl');if(h){setHot(+h.dataset.h)}
  const li=e.target.closest('.stl li');if(li){const w=li.closest('.stw');const r=w.getBoundingClientRect();const q=+li.dataset.s;scrollTo({top:r.top+scrollY+(r.height-H)*(q+.55)/4,behavior:reduce?'auto':'smooth'})}});
document.addEventListener('pointerdown',e=>{const st=e.target.closest('.dstage');if(!st||e.button!==0)return;det.drag=true;det.x=e.clientX;st.classList.add('grabbing')});
addEventListener('pointermove',e=>{if(!det.drag)return;if(e.buttons===0){det.drag=false;return}const dx=e.clientX-det.x;det.x=e.clientX;det.vy=dx*.006;det.ry+=det.vy});
addEventListener('pointerup',()=>{if(det.drag){det.drag=false;$$('.dstage').forEach(s=>s.classList.remove('grabbing'))}});
document.addEventListener('pointerover',e=>{const c=e.target.closest('.cdot,.clist li');const q=c?c.dataset.c:null;$$('.cdot,.clist li').forEach(el=>el.classList.toggle('on',el.dataset.c===q))});
/* ================= START ================= */
if('scrollRestoration' in history)history.scrollRestoration='manual';
route(true);
document.body.classList.add('ready');
if(!no3d){
  // 대표 모델 먼저, 열려 있는 상세가 있으면 그것부터
  const first=S.mode==='case'?S.cur:S.hero;
  if(!PR.heroWords||S.mode==='case')ensure(first).then(()=>{if(S.mode==='home'&&!PR.heroWords)ensure(S.hero)});
  requestAnimationFrame(frame);
}
window.__pf={items,S,get renderer(){return renderer},scene,cam,ensure};

/* 상품 페이지 화면: 데스크톱·모바일을 같은 순서로 넘김 */
let wsI=0,wsT=0;
function webShow(i){const sec=$('.webv');if(!sec)return;const n=sec.querySelectorAll('.wdots button').length;wsI=(i+n)%n;
  sec.querySelectorAll('.wscr').forEach(c=>{const im=c.querySelectorAll('img'),m=im.length;im.forEach((x,q)=>x.classList.toggle('on',q===Math.min(m-1,Math.round(wsI*(m-1)/(n-1)))))});
  sec.querySelectorAll('.wdots button').forEach((b,q)=>b.classList.toggle('on',q===wsI))}
document.addEventListener('click',e=>{const b=e.target.closest('.webv [data-ws]');if(!b)return;webShow(+b.dataset.ws);clearInterval(wsT);wsT=setInterval(()=>webShow(wsI+1),3600)});
setInterval(()=>{const sec=$('.webv');if(!sec||reduce)return;const r=sec.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;if(!wsT)webShow(wsI+1)},3600);



;(()=>{const b=document.getElementById('burger'),m=document.getElementById('menu');if(!b||!m)return;
const set=o=>{document.body.classList.toggle('menu',o);b.setAttribute('aria-expanded',o);b.setAttribute('aria-label',o?'메뉴 닫기':'메뉴 열기');if(o)m.removeAttribute('hidden');else setTimeout(()=>{if(!document.body.classList.contains('menu'))m.setAttribute('hidden','')},400)};
b.addEventListener('click',()=>set(!document.body.classList.contains('menu')));m.addEventListener('click',e=>{if(e.target.closest('a')||e.target===m)set(false)});
addEventListener('keydown',e=>{if(e.key==='Escape')set(false)});addEventListener('hashchange',()=>set(false));})();

// 인트로: 왼쪽에서 들어온 선이 ysb를 쓰고, 끝을 오른쪽으로 쭉 당겨 풀려 나간 뒤, 왼쪽 위에서 다시 선이 나와 작은 로고를 쓴다
;(()=>{const box=document.getElementById('intro');if(!box)return;const HL=document.getElementById('hlp');
 const done=()=>{box.remove();document.body.classList.remove('intro','intro2');if(HL){HL.style.opacity=''}};
 if(reduce||sessionStorage.getItem('ysbIntro4')||!HL){done();return}try{sessionStorage.setItem('ysbIntro4','1')}catch(e){}
 document.body.classList.add('intro','intro2');HL.style.opacity='0';
 const NS='http://www.w3.org/2000/svg',W=box.clientWidth||innerWidth,H=box.clientHeight||innerHeight,sv=document.getElementById('introsvg');sv.setAttribute('viewBox',`0 0 ${W} ${H}`);sv.setAttribute('preserveAspectRatio','none');
 const g=document.getElementById('ig'),F=document.getElementById('ipFull'),Sh=document.getElementById('ipShow'),C=document.getElementById('ipCon');if(C)C.remove();
 const LET=Sh.getAttribute('d').replace(/^M\s*52\s+92\s*/,'');
 const tw=Math.min(W*.42,460),s=tw/220,tx=W/2-(52+110)*s,ty=H/2-102*s;g.setAttribute('transform',`translate(${tx} ${ty}) scale(${s})`);
 const xl=(-80-tx)/s,xr=(W+120-tx)/s;
 F.setAttribute('d',`M${xl.toFixed(1)} 112 L-30 112 C 14 112, 42 102, 52 92 ${LET} C 210 110, 232 150, 282 146 L${xr.toFixed(1)} 146`);
 F.setAttribute('stroke-width',10);Sh.setAttribute('stroke-width',10);
 const L=F.getTotalLength(),lt=Sh.getTotalLength();
 const tmp=document.createElementNS(NS,'path');tmp.setAttribute('d',`M${xl.toFixed(1)} 112 L-30 112 C 14 112, 42 102, 52 92`);g.appendChild(tmp);const a=tmp.getTotalLength();tmp.remove();
 const SN=Math.max(160,a*.3);
 // 헤더 로고 자리에서 다시 쓰는 작은 선
 const hm=HL.getScreenCTM(),g2=document.createElementNS(NS,'g');const place=()=>{const m=HL.getScreenCTM(),r=sv.getBoundingClientRect();g2.setAttribute('transform',`translate(${m.e-r.left} ${m.f-r.top}) scale(${m.a})`)};place();
 const hx=(-30-hm.e)/hm.a,F2=document.createElementNS(NS,'path'),S2=document.createElementNS(NS,'path');
 F2.setAttribute('d',`M${hx.toFixed(1)} 112 L-10 112 C 22 112, 44 100, 52 92 ${LET}`);S2.setAttribute('d',HL.getAttribute('d'));
 [F2,S2].forEach(p=>{p.setAttribute('fill','none');p.setAttribute('stroke','#111214');p.setAttribute('stroke-width',12);p.setAttribute('stroke-linecap','round');p.setAttribute('stroke-linejoin','round');p.style.opacity=0;g2.appendChild(p)});sv.appendChild(g2);
 const L2=F2.getTotalLength(),lt2=S2.getTotalLength(),a2=L2-lt2,SN2=Math.max(60,a2*.35);
 const pen=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2,ein=x=>x*x*x,eout=x=>1-Math.pow(1-x,3);
 const seg=(el,len,p0,q0)=>{const p=Math.max(0,Math.min(len,p0)),q=Math.max(0,Math.min(len,q0));if(q-p<.3){el.style.opacity=0;return}el.style.opacity=1;el.style.strokeDasharray=`${q-p} ${len*3}`;el.style.strokeDashoffset=`${-p}`};
 const T1=1500,T2=380,T3=820,T4=950;let t0=null,bg=false;
 const f=now=>{if(t0===null)t0=now;const t=now-t0;
  if(t<T1){const hd=pen(t/T1)*(a+lt);seg(F,L,hd-SN,hd);seg(Sh,lt,0,hd-a)}
  else if(t<T1+T2){seg(F,L,0,0);seg(Sh,lt,0,lt)}
  else if(t<T1+T2+T3){const k=(t-T1-T2)/T3;seg(Sh,lt,0,0);seg(F,L,a+ein(k)*(L-a),a+lt+eout(Math.min(1,k*1.25))*(L-a-lt))}
  else if(t<T1+T2+T3+T4){seg(F,L,0,0);if(!bg){bg=true;box.style.background='rgba(255,255,255,0)'}
   place();const k=(t-T1-T2-T3)/T4,hd=pen(k)*L2;seg(F2,L2,hd-SN2,hd);seg(S2,lt2,0,hd-a2);if(k>.7)document.body.classList.remove('intro2')}
  else{HL.style.opacity='';document.body.classList.remove('intro2');box.style.transition='opacity .2s';box.classList.add('out');setTimeout(done,220);return}
  requestAnimationFrame(f)};
 // 무거운 초기화(이미지 해독, 3D 준비)가 끝난 뒤 시작해야 선이 끊기지 않는다
 let st=false;const go=()=>{if(st)return;st=true;requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(f)))};
 const ready=()=>{const im=document.querySelector('#h7imgs img');const dec=im&&im.decode?im.decode().catch(()=>{}):Promise.resolve();Promise.race([Promise.all([dec,document.fonts?document.fonts.ready:0]),new Promise(r=>setTimeout(r,1200))]).then(()=>setTimeout(go,120))};
 if(document.readyState==='complete')ready();else addEventListener('load',ready,{once:true});setTimeout(go,3000)})();

// 흰 배경 이미지는 패널 배경과 곱하기 합성해 사각형 테두리가 보이지 않게
;(()=>{const S=new Set(window.WBIMG||[]),C=new Set(window.CUTIMG||[]);const tag=img=>{const m=(img.getAttribute('src')||'').match(/img\/([^/]+)\.webp/);if(!m)return;if(S.has(m[1]))img.classList.add('wb');if(C.has(m[1])){img.classList.add('cut');img.parentElement&&img.parentElement.classList.add('hascut')}};
document.querySelectorAll('img').forEach(tag);new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes){if(n.nodeType!==1)continue;if(n.tagName==='IMG')tag(n);else n.querySelectorAll&&n.querySelectorAll('img').forEach(tag)}}).observe(document.body,{childList:true,subtree:true})})();

// 스크롤이 멈추면 장면(3D 컷, 작동 순서 단계)에 붙인다. 한 번의 스크롤로는 바로 다음 장면까지만 간다. 구간 처음과 끝 밖으로는 자유롭게 빠진다.
;(()=>{let t=0,G=null,busy=0;const H=()=>innerHeight;
 const measure=()=>{G=[[...document.querySelectorAll('.shot .snp1')].map(e=>e.getBoundingClientRect().top+scrollY-H()/2),[...document.querySelectorAll('.stw .snp')].map(e=>e.getBoundingClientRect().top+scrollY)].filter(g=>g.length>1).map(g=>({g,gap:Math.min(...g.slice(1).map((v,i)=>v-g[i])),a:-1}))};
 const go=y=>{busy=1;scrollTo({top:y,behavior:'smooth'});setTimeout(()=>busy=0,900)};
 const settle=()=>{t=0;if(!document.body.classList.contains('case')||busy||matchMedia('(prefers-reduced-motion:reduce)').matches)return;const pa=G;measure();if(pa)G.forEach((o,i)=>{if(pa[i])o.a=pa[i].a});const y=scrollY;
  for(const o of G){const{g,gap}=o;const m=Math.max(gap*.45,H()*.6);if(y<g[0]-m||y>g[g.length-1]+m){o.a=-1;continue}
   let n=0;g.forEach((v,i)=>{if(Math.abs(v-y)<Math.abs(g[n]-y))n=i});
   if(o.a>=0){const d=y-g[o.a];if(Math.abs(d)<gap*.1)n=o.a;else if(d>0&&o.a<g.length-1)n=Math.min(Math.max(n,o.a+1),o.a+1);else if(d<0&&o.a>0)n=Math.max(Math.min(n,o.a-1),o.a-1);
    if(o.a===g.length-1&&d>gap*.25){o.a=-1;return}if(o.a===0&&d<-gap*.25){o.a=-1;return}}
   o.a=n;if(Math.abs(g[n]-y)>3)go(g[n]);return}};
 addEventListener('scroll',()=>{if(busy)return;clearTimeout(t);t=setTimeout(settle,170)},{passive:true});
 addEventListener('resize',()=>{G=null});addEventListener('hashchange',()=>{G=null;clearTimeout(t)});
 new MutationObserver(()=>{G=null}).observe(document.getElementById('app')||document.body,{childList:true})})();
