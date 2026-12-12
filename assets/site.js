// Pixel art: cada fila es un string; cada letra, un color ('.' = transparente).
const svg=(w,h,body)=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">${body}</svg>`)}")`;
const spr=(rows,pal)=>{
  const w=rows[0].length;console.assert(rows.every(r=>r.length===w),'sprite con filas desiguales',rows);
  let r='';rows.forEach((row,y)=>[...row].forEach((c,x)=>{if(pal[c])r+=`<rect x="${x}" y="${y}" width="1.05" height="1.05" fill="${pal[c]}"/>`}));
  return svg(w,rows.length,r);
};
const sheet=(a,b)=>a.map((r,i)=>r+b[i]); // dos fotogramas, uno al lado del otro

// Fantasmas: cuerpo + ojos con los símbolos del logo (triángulo, equis, círculo, cuadrado)
const body=["......RRRR......","....RRRRRRRR....","...RRRRRRRRRR...","..RRRRRRRRRRRR..",".RRRRRRRRRRRRRR.",".RRRRRRRRRRRRRR.",...Array(8).fill("RRRRRRRRRRRRRRRR")];
const legs=[["RR.RRRR..RRRR.RR","R...RR....RR...R"],["RRRR.RRRRRR.RRRR",".RR...RRRR...RR."]];
const EYE={tri:["WWWWW","WWGWW","WGGGW","GGGGG","WWWWW"],x:["WWWWW","WBWBW","WWBWW","WBWBW","WWWWW"],o:["WWWWW","WWOWW","WOWOW","WWOWW","WWWWW"],sq:["WWWWW","WPPPW","WPWPW","WPPPW","WWWWW"]};
const ghostRows=(l,r,f)=>body.map((row,y)=>y>=4&&y<=8?row.slice(0,2)+EYE[l][y-4]+row.slice(7,9)+EYE[r][y-4]+row.slice(14):row).concat(legs[f]);
const ghost=(c,l,r)=>spr(sheet(ghostRows(l,r,0),ghostRows(l,r,1)),{R:c,W:'#fff',G:'#1FA64A',B:'#2552D9',O:'#E30613',P:'#E5589B'});
const fright=f=>body.map((row,y)=>y===6||y===7?"RRRRWWRRRRWWRRRR":y===10?"RRWRWRWRWRWRWRRR":y===11?"RWRWRWRWRWRWRWRR":row).concat(legs[f]);
const SPR={
  red:ghost('#E30613','tri','x'),pink:ghost('#FFB8DE','o','o'),cyan:ghost('#00E0F0','sq','sq'),orange:ghost('#FFB852','x','tri'),
  fright:spr(sheet(fright(0),fright(1)),{R:'#2121FF',W:'#FFB8AE'})
};
document.querySelectorAll('[data-g]').forEach(e=>{e.style.backgroundImage=SPR[e.dataset.g];e.classList.add('sprite')});

// Laberinto de fondo: tubos de doble línea azul + puntos en los pasillos (baldosa de 240 px)
const P="M24 24H56V56H24Z M104 40H136 M184 24V56H216 M40 104V136 M104 104H136M120 104V136 M184 104H216V136 M24 184H56M40 184V216 M104 184H136V216H104Z M200 184V216";
let dots='';for(const a of [0,80,160,240])for(let b=0;b<=240;b+=20)dots+=`<rect x="${a-2}" y="${b-2}" width="4" height="4"/><rect x="${b-2}" y="${a-2}" width="4" height="4"/>`;
document.documentElement.style.setProperty('--maze',svg(240,240,
  `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${P}" stroke="#2121DE" stroke-width="22"/><path d="${P}" stroke="#000" stroke-width="16"/></g><g fill="#FFB897">${dots}</g>`));

// Los pasillos solo se animan cuando se ven
const io=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('run',e.isIntersecting)));
document.querySelectorAll('.lane').forEach(l=>io.observe(l));

const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const $=id=>document.getElementById(id);
// Profundidad: el laberinto del fondo se desplaza más despacio que la página
if(!still)addEventListener('scroll',()=>document.documentElement.style.setProperty('--sy',scrollY),{passive:true});

// ---------- Carrito (demo): se guarda en el navegador ----------
const WA='34644356216';
const ROOT=document.currentScript.src.replace(/assets\/site\.js.*$/,'');
// Mensajes de WhatsApp en el idioma de la página
const MSG={
 es:['Hola, me interesa','precio a consultar','¿Me confirmáis precio final y plazo?','Hola, quiero hacer este pedido:','envío','Hola, soy'],
 pt:['Olá, tenho interesse em','preço sob consulta','Podem confirmar o preço final e o prazo?','Olá, quero fazer esta encomenda:','envio','Olá, sou'],
 fr:['Bonjour, je suis intéressé par','prix sur demande','Pouvez-vous me confirmer le prix final et le délai ?','Bonjour, je voudrais passer cette commande :','livraison','Bonjour, je suis'],
 it:['Ciao, mi interessa','prezzo su richiesta','Potete confermarmi prezzo finale e tempi?','Ciao, vorrei fare questo ordine:','spedizione','Ciao, sono'],
 de:['Hallo, ich interessiere mich für','Preis auf Anfrage','Könnt ihr mir den Endpreis und die Lieferzeit bestätigen?','Hallo, ich möchte diese Bestellung aufgeben:','Versand','Hallo, ich bin'],
 nl:['Hallo, ik heb interesse in','prijs op aanvraag','Kunnen jullie de eindprijs en levertijd bevestigen?','Hallo, ik wil deze bestelling plaatsen:','verzending','Hallo, ik ben'],
 en:["Hi, I'm interested in",'price on request','Could you confirm the final price and lead time?',"Hi, I'd like to place this order:",'shipping',"Hi, I'm"],
 hr:['Pozdrav, zanima me','cijena na upit','Možete li mi potvrditi konačnu cijenu i rok?','Pozdrav, želim naručiti:','dostava','Pozdrav, ja sam']
}[document.documentElement.lang]||[];

const eur=n=>(Math.round(n*100)/100).toFixed(n%1?2:0).replace('.',',').replace(/\B(?=(\d{3})+(?!\d))/g,'.')+' €';
console.assert(eur(2090)==='2.090 €'&&eur(154.5)==='154,50 €','eur()');
const cart=()=>JSON.parse(localStorage.getItem('mp_cart')||'[]');
const badge=()=>{const n=cart().reduce((s,x)=>s+x.q,0);document.querySelectorAll('.cartn').forEach(e=>{e.textContent=n;e.hidden=!n})};
const saveCart=c=>{localStorage.setItem('mp_cart',JSON.stringify(c));badge()};
const waLink=txt=>`https://wa.me/${WA}?text=${encodeURIComponent(txt)}`;
badge();

// ---------- Listado por tipo de máquina: buscar, filtrar, ordenar ----------
function listing(){
  const grid=$('grid'),cards=[...grid.children],q=$('q'),o=$('o');let f='';
  const fold=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
  const run=()=>{
    const w=fold(q.value.trim());let n=0;
    cards.forEach(c=>{const ok=(!w||c.dataset.n.includes(w))&&(!f||(f[0]==='s'?c.dataset.s===f.slice(2):f[0]==='t'?c.dataset.t===f.slice(2):c.dataset.n.includes(f.slice(2))));c.hidden=!ok;n+=ok});
    const k=o.value,s=k.startsWith('-')?-1:1,key=k.replace('-','');
    cards.sort((a,b)=>key==='p'?s*(a.dataset.p-b.dataset.p):a.querySelector('strong').textContent.localeCompare(b.querySelector('strong').textContent,'es')).forEach(c=>grid.append(c));
    $('cnt').textContent=n;$('empty').hidden=!!n;
  };
  q.value=new URLSearchParams(location.search).get('q')||'';if(q.value)run();
  q.addEventListener('input',run);o.addEventListener('change',run);
  document.querySelectorAll('[data-f]').forEach(b=>b.addEventListener('click',()=>{f=b.dataset.f;document.querySelectorAll('[data-f]').forEach(x=>x.classList.toggle('on',x===b));run()}));
}

// ---------- Ficha: configurador, cantidad, carrito y WhatsApp ----------
function product(d){
  let q=1;const form=$('conf');
  const cfg=()=>form?[...form.querySelectorAll('fieldset')].map(f=>`${f.dataset.k}: ${f.querySelector('input:checked').value}`):[];
  const sync=()=>{
    if(form){const rb=form.querySelector('input[value^="Raspberry"]'),mon=form.querySelector('input[name=monedero][value="Sí"]');
      if(rb&&mon){mon.disabled=rb.checked;if(rb.checked&&mon.checked){form.querySelector('input[name=monedero][value="No"]').checked=true;$('warn').hidden=false}}}
    $('q').textContent=q;
    $('wa').href=waLink(`${MSG[0]} ${q>1?q+' x ':''}${d.t} ${d.n} (${d.p?eur(d.p):MSG[1]}).${cfg().length?'\n'+cfg().join('\n'):''}\n${MSG[2]}`);
  };
  form&&form.addEventListener('change',sync);
  $('minus').onclick=()=>{q=Math.max(1,q-1);sync()};$('plus').onclick=()=>{q=Math.min(9,q+1);sync()};
  if($('add'))$('add').onclick=()=>{const c=cart(),cf=cfg().join(' · '),hit=c.find(x=>x.id===d.id&&x.cfg===cf);hit?hit.q+=q:c.push({...d,cfg:cf,q});saveCart(c);$('added').hidden=false};
  sync();
}

// ---------- Carrito ----------
function cartPage(){
  const draw=()=>{
    const c=cart(),sum=c.reduce((s,x)=>s+x.p*x.q,0);
    $('over').hidden=!!c.length;$('total').hidden=!c.length;
    $('lines').innerHTML=c.map((x,k)=>`<li><div class="ph${x.loc?' dark':''}"><img src="${ROOT+x.img}" alt="" onerror="this.src='${ROOT}assets/marca/${x.ic}.jpg';this.className='icon'"></div>
      <div><span class="t">${x.t}</span><a href="p/${x.id}.html"><strong>${x.n}</strong></a>${x.cfg?`<small>${x.cfg}</small>`:''}</div>
      <div class="qty"><button type="button" data-k="${k}" data-d="-1" aria-label="Uno menos">−</button><output>${x.q}</output><button type="button" data-k="${k}" data-d="1" aria-label="Uno más">+</button></div>
      <b class="pr">${eur(x.p*x.q)}</b><button class="rm" type="button" data-k="${k}" aria-label="Quitar">✕</button></li>`).join('');
    $('sum').textContent=eur(sum);
    $('wa').href=waLink(MSG[3]+'\n'+c.map(x=>`- ${x.q} x ${x.t} ${x.n} (${eur(x.p)})${x.cfg?' · '+x.cfg:''}`).join('\n')+`\nTotal: ${eur(sum)} + ${MSG[4]}`);
  };
  $('lines').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const c=cart(),x=c[b.dataset.k];
    if(b.classList.contains('rm'))c.splice(b.dataset.k,1);else{x.q+=+b.dataset.d;if(x.q<1)c.splice(b.dataset.k,1)}saveCart(c);draw()});
  draw();
}

// ---------- Financiación y contacto ----------
function sim(){const r=()=>{$('sc').textContent=eur(Math.round(Math.min(1000,+$('sp').value||0)/+$('sm').value*100)/100)};$('sim').addEventListener('input',r);r()}
function contact(){$('contact').addEventListener('submit',e=>{e.preventDefault();open(waLink(`${MSG[5]} ${$('cn').value}. ${$('cm').value}`),'_blank','noopener')})}
