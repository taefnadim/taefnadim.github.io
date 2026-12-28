(async()=>{
const $=i=>document.getElementById(i),E=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
let D;try{const r=await fetch('papers.json');if(!r.ok)throw 0;D=await r.json()}catch{$('count').textContent='The paper list could not be loaded. Please reload the page.';return}
const P=D.papers,P0=P.slice(),V=[['new','New ideas'],['','All papers'],['agentic','Agentic'],['power grid / ICS','Power grid / ICS'],['cloud','Cloud'],['quantum networks','Quantum networks'],['core','Core']];
P.forEach(p=>p.x=[p.t,p.n,p.a,p.v,p.d.join(' '),p.k.join(' '),p.m.join(' ')].join(' ').toLowerCase());
$('stamp').textContent='Updated '+new Date(D.updated+'T12:00').toLocaleDateString('en-US',{year:'numeric',month:'long',day:'numeric'})+'.';
const fill=(i,k)=>{const n={};P.forEach(p=>[].concat(p[k]).forEach(v=>n[v]=(n[v]||0)+1));$(i).append(new Option('Any',''),...Object.keys(n).filter(v=>v!='other').sort((a,b)=>n[b]-n[a]).map(v=>new Option(v,v)))};
fill('k','k');fill('r','r');fill('m','m');
const Y=new Date().getFullYear();$('y').append(new Option('Any',''));for(let y=Y;y>=2015;y--)$('y').append(new Option(y,y));
const ids=['s','k','r','m','y','o'],H=new URLSearchParams(location.hash.slice(1));let view=H.has('view')?H.get('view'):'new',lim=50;
ids.forEach(i=>{if(H.has(i))$(i).value=H.get(i)});if(!$('o').value)$('o').value='new';$('b').checked=H.has('b');
V.forEach(([v,l])=>{const b=E('button','',l);b.type='button';b.onclick=()=>{view=v;go()};b.dataset.v=v;$('views').append(b)});
// Novelty card: opens on hover or focus with a mouse, on tap elsewhere. One card is open at a time.
let open=null,timer;
const hover=matchMedia('(hover:hover) and (pointer:fine)');
function close(){clearTimeout(timer);if(!open)return;open.card.remove();open.btn.setAttribute('aria-expanded','false');open=null}
function part(c,l,x){if(!x)return;const e=E('p');e.append(E('b','',l),' '+x);c.append(e)}
function card(p){
 const c=E('div','card');c.id='card';
 if(p.j){part(c,'Before:',p.j[0]);part(c,'New:',p.j[1]);part(c,'Keep in mind:',p.j[2])}
 else if(p.n)part(c,'The authors say:',p.q?'\u201c'+p.n+'\u201d':p.n);
 else c.append(E('p','',p.h?'The abstract does not state a clear new idea.':'No abstract was found, so the new idea is not known.'));
 if(p.e){const k=p.k.filter(x=>x!='other').join(' or '),n=x=>x.toLocaleString('en-US');
  part(c,'Compared with this list:',p.e[0]?n(p.e[0])+(p.e[0]==1?' earlier paper covers ':' earlier papers cover ')+k+'. '+(p.e[1]?n(p.e[1])+(p.e[1]==1?' of them also uses ':' of them also use '):'None of them is tagged with ')+p.m.join(' + ')+'.':'No earlier paper here covers '+k+'.')}
 if(p.z&&p.z.length){c.append(E('p','near','Closest earlier papers:'));const u=E('ul');p.z.forEach(i=>{const o=P0[i],l=E('li');if(o.l){const a=E('a','',o.t);a.href=o.l;l.append(a)}else l.append(o.t);if(o.y)l.append(' ('+o.y+')');u.append(l)});c.append(u)}
 c.append(E('p','src',p.j?'Written by Claude from the abstract.':'Compared automatically by wording and tags.'));
 return c}
function show(li,b,p,pin){if(open&&open.btn==b){open.pin=open.pin||pin;return}close();const c=card(p);b.after(c);b.setAttribute('aria-expanded','true');b.setAttribute('aria-controls','card');open={btn:b,card:c,pin};
 if(hover.matches&&c.getBoundingClientRect().bottom>innerHeight&&li.getBoundingClientRect().top>c.offsetHeight)c.classList.add('up')}
function hook(li,h,b,p){
 const later=(f,t)=>{clearTimeout(timer);timer=setTimeout(f,t)};
 b.onclick=()=>{if(open&&open.btn==b&&open.pin)close();else show(li,b,p,true)};
 [h,b].forEach(x=>x.onmouseenter=()=>{if(hover.matches&&!(open&&open.pin))later(()=>show(li,b,p,false),200)});
 [h,b].forEach(x=>x.onmouseleave=()=>{if(hover.matches)later(()=>{if(open&&!open.pin&&!open.card.matches(':hover'))close()},250)});
 li.onmouseleave=()=>{if(hover.matches)later(()=>{if(open&&!open.pin)close()},250)};
}
addEventListener('keydown',e=>{if(e.key=='Escape'&&open){const b=open.btn;close();b.focus()}});
addEventListener('pointerdown',e=>{if(open&&hover.matches&&!open.btn.parentNode.contains(e.target))close()});
function draw(){
 close();
 const q=$('s').value.toLowerCase().split(/\s+/).filter(Boolean),k=$('k').value,r=$('r').value,m=$('m').value,y=+$('y').value,o=$('o').value;
 const L=P.filter(p=>(view=='new'?p.s:!view||p.w.includes(view))&&(!k||p.k.includes(k))&&(!r||p.r==r)&&(!m||p.m.includes(m))&&(!y||p.y>=y)&&(!$('b').checked||p.b)&&q.every(t=>p.x.includes(t)));
 L.sort((a,b)=>o=='cite'?b.c-a.c:o=='core'?b.i-a.i:(b.y||0)-(a.y||0)||(a.u<b.u)-(a.u>b.u)||b.b-a.b||b.c-a.c);
 document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v==view));
 $('count').textContent=L.length?L.length.toLocaleString('en-US')+(L.length==1?' paper':' papers'):'No papers match. Try fewer words or clear a filter.';
 $('list').replaceChildren(...L.slice(0,lim).map(p=>{const li=E('li'),h=E('h3');if(p.l){const a=E('a','',p.t);a.href=p.l;h.append(a)}else h.textContent=p.t;li.append(h);
  if(p.n)li.append(E('p','',p.q?'\u201c'+p.n+'\u201d':p.n));
  const e=E('p','meta',[p.a,p.y,p.v+(p.p&&p.v!='arXiv'?' (preprint)':''),p.k.filter(x=>x!='other').join(', '),p.d.length?'Data: '+p.d.join(', '):'',p.c?p.c.toLocaleString('en-US')+(p.c==1?' citation':' citations'):''].filter(Boolean).join(' \u00b7 '));
  if(p.b)e.prepend(E('span','key','Key paper'),' ');li.append(e);
  const b=E('button','nov','Novelty');b.type='button';b.setAttribute('aria-expanded','false');b.setAttribute('aria-label','Novelty of '+p.t);li.append(b);hook(li,h,b,p);return li}));
 $('more').hidden=L.length<=lim;
}
function go(){lim=50;const h=new URLSearchParams({view});ids.forEach(i=>{if($(i).value&&!(i=='o'&&$(i).value=='new'))h.set(i,$(i).value)});if($('b').checked)h.set('b','1');history.replaceState(null,'','#'+h);draw()}
let t;$('s').oninput=()=>{clearTimeout(t);t=setTimeout(go,150)};['k','r','m','y','o','b'].forEach(i=>$(i).onchange=go);$('more').onclick=()=>{lim+=50;draw()};draw();
})();
