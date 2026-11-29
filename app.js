/* Packing Pal — Mark & Emma's talking packing lists. */
(function(){
'use strict';
const $=s=>document.querySelector(s), V=window.PPVoice, P=window.PP_PHRASES;
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const pick=(a,avoid)=>{const b=a.length>1?a.filter(x=>x!==avoid):a;return b[Math.floor(Math.random()*b.length)]};
const clean=s=>String(s||'').replace(/\s+/g,' ').trim().slice(0,120);
const ICONS=['🛒','🧸','⚽','👦','🏡','👜','🧒','🌙','🚗','🏥','✈️','🏖️','🎂','🎄','🐶','🏊','⛳','🍽️','🎒','🧳','☂️','💊','📚','🎁'];
let S={items:{},config:{}}, sync=null, room=localStorage.getItem('pp:room'), G=0, editMode=false;

/* ---------- data helpers ---------- */
const lists=kind=>Object.entries(S.config).filter(([id,d])=>d.type==='list'&&(!kind||d.kind===kind)).map(([id,d])=>Object.assign({id},d)).sort((a,b)=>(a.order||0)-(b.order||0)||a.name.localeCompare(b.name));
const list=id=>S.config[id]&&S.config[id].type==='list'?Object.assign({id},S.config[id]):null;
const itemsOf=id=>Object.entries(S.items).filter(([k,i])=>i.listId===id).map(([k,i])=>Object.assign({id:k},i)).sort((a,b)=>(a.order||0)-(b.order||0));
const prog=id=>{const p=S.config['P_'+id]||{};return {done:new Set(p.done||[]),skipped:new Set(p.skipped||[])}};
const saveProg=(id,p)=>sync.put('config','P_'+id,{type:'progress',done:[...p.done],skipped:[...p.skipped]});
function effective(l){ // items an occasion covers: included building blocks first, then its own; no duplicate names
  const out=[],seen=new Set();
  const addAll=(arr,from)=>arr.forEach(i=>{const k=V.slug(i.name);if(!seen.has(k)){seen.add(k);out.push(Object.assign({from},i))}});
  (l.includes||[]).forEach(b=>{const bl=list(b);if(bl)addAll(itemsOf(b),bl.name)});
  addAll(itemsOf(l.id),'');
  return out;
}
function putList(id,patch){sync.put('config',id,Object.assign({},S.config[id]||{type:'list'},patch))}
function addItem(listId,name){name=clean(name);if(!name)return null;const its=itemsOf(listId);const id='I_'+uid();
  sync.put('items',id,{listId,name,order:(its.length?its[its.length-1].order:0)+1});return id}
function seed(){const W=window.PP_SEED;let o=0;
  sync.put('config','main',{type:'main',created:Date.now(),v:1});
  const mk=(l,kind)=>{const id='L_'+l.id;putList(id,{type:'list',kind,name:l.name,seed:l.id,seedName:l.name,icon:l.icon,includes:(l.includes||[]).map(b=>'L_'+b),when:'',order:++o});
    l.items.forEach((n,i)=>sync.put('items','I_'+l.id+'_'+i,{listId:id,name:n,order:i+1}))};
  W.occasions.forEach(l=>mk(l,'occasion'));W.blocks.forEach(l=>mk(l,'block'))}

/* ---------- UI bits ---------- */
function toast(msg,undo){const t=document.createElement('div');t.className='toast';t.innerHTML='<span>'+esc(msg)+'</span>'+(undo?'<button>Undo</button>':'');
  $('#toasts').appendChild(t);if(undo)t.querySelector('button').onclick=()=>{undo();t.remove()};setTimeout(()=>t.classList.add('out'),5000);setTimeout(()=>t.remove(),5600)}
function sheet(html,bind){const el=$('#sheet');el.innerHTML='<div class="sh-bg" data-x></div><div class="sh">'+html+'</div>';el.hidden=false;
  const close=()=>{el.hidden=true;el.innerHTML=''};el.querySelector('[data-x]').onclick=close;el.querySelectorAll('[data-close]').forEach(b=>b.onclick=close);bind&&bind(el,close);return close}
function ask(title,value,opts={}){return new Promise(res=>{sheet('<h3>'+esc(title)+'</h3>'+(opts.note?'<p class="muted">'+esc(opts.note)+'</p>':'')+
  '<input id="ask-in" class="inp" maxlength="120" autocomplete="off" list="lib" value="'+esc(value||'')+'" placeholder="'+esc(opts.ph||'')+'">'+libList()+
  '<div class="row end"><button class="btn" data-close>Cancel</button><button class="btn primary" id="ask-ok">'+esc(opts.ok||'Save')+'</button></div>',(el,close)=>{
   const i=el.querySelector('#ask-in');setTimeout(()=>{i.focus();i.select()},50);
   const ok=()=>{const v=clean(i.value);close();res(v||null)};el.querySelector('#ask-ok').onclick=ok;i.onkeydown=e=>{if(e.key==='Enter')ok()};
   el.querySelector('[data-x]').addEventListener('click',()=>res(null));el.querySelector('[data-close]').addEventListener('click',()=>res(null))})})}
function confirmBox(title,msg,ok){return new Promise(res=>{sheet('<h3>'+esc(title)+'</h3><p>'+esc(msg)+'</p><div class="row end"><button class="btn" data-close>Cancel</button><button class="btn danger" id="cf-ok">'+esc(ok||'Yes')+'</button></div>',(el,close)=>{
  el.querySelector('#cf-ok').onclick=()=>{close();res(true)};el.querySelector('[data-close]').addEventListener('click',()=>res(false));el.querySelector('[data-x]').addEventListener('click',()=>res(false))})})}
const libList=()=>'<datalist id="lib">'+[...new Set(window.PP_LIBRARY)].map(n=>'<option value="'+esc(n)+'">').join('')+'</datalist>';
const fmtDate=d=>{if(!d)return'';const x=new Date(d+'T12:00');return isNaN(x)?'':x.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})};
function setBadge(s){const b=$('#badge');b.className='badge '+s;b.textContent={local:'On this phone',offline:'Offline',syncing:'Syncing…',synced:'Synced'}[s]||s}

/* ---------- views ---------- */
let renderQueued=false;const soon=()=>{if(!renderQueued){renderQueued=true;setTimeout(()=>{renderQueued=false;render()},16)}};
function route(){const h=location.hash.slice(2).split('/');return {v:h[0]||'home',id:h[1]}}
let lastRoute='';
function render(){if(!sync)return;const r=route();const v=$('#view');const rk=r.v+'/'+(r.id||'');
  const a=document.activeElement,keep=rk===lastRoute&&a&&a.id&&a.matches&&a.matches('#view input')?{id:a.id,val:a.value,s:a.selectionStart}:null; // keep a typing finger's place
  lastRoute=rk;
  if(r.v==='list'&&list(r.id))v.innerHTML=listView(list(r.id));else if(r.v==='settings')v.innerHTML=settingsView();else v.innerHTML=homeView();
  if(keep){const n=document.getElementById(keep.id);if(n){if(n.type!=='date')n.value=keep.val;n.focus();try{n.setSelectionRange(keep.s,keep.s)}catch(e){}}}
  if(!$('#guide').hidden)G_paint()}
function card(l){const its=l.kind==='occasion'?effective(l):itemsOf(l.id),p=prog(l.id),n=its.filter(i=>p.done.has(i.id)).length;
  const inc=(l.includes||[]).map(b=>list(b)).filter(Boolean).map(b=>b.name);
  return '<a class="card" href="#/list/'+l.id+'"><span class="c-ic">'+esc(l.icon||'📋')+'</span><span class="c-body"><b>'+esc(l.name)+'</b><small>'+its.length+' thing'+(its.length===1?'':'s')+
   (inc.length?' · with '+esc(inc.join(', ')):'')+'</small>'+
   '<span class="chips">'+(l.when?'<span class="chip when">📅 '+esc(fmtDate(l.when))+'</span>':'')+(n&&l.kind==='occasion'?'<span class="chip prog">'+n+' of '+its.length+' packed</span>':'')+'</span></span><span class="c-go">›</span></a>'}
function homeView(){const hr=new Date().getHours(),hi=hr<12?'Good morning':hr<18?'Good afternoon':'Good evening';
  const occ=lists('occasion'),bl=lists('block');
  return '<section class="hero"><p class="hi">'+hi+'</p><h1>What are we getting ready for?</h1></section>'+
   '<h2 class="sec">Occasions</h2><div class="cards">'+occ.map(card).join('')+'</div><button class="btn add" data-new="occasion">＋ New occasion</button>'+
   '<h2 class="sec">Building blocks <small>Shared bits you can include in any occasion</small></h2><div class="cards">'+bl.map(card).join('')+'</div><button class="btn add" data-new="block">＋ New building block</button>'}
function row(i,l,p,own,idx,n){const done=p.done.has(i.id),sk=p.skipped.has(i.id);
  return '<li class="it'+(done?' done':'')+(sk?' skipped':'')+'" data-item="'+i.id+'"><button class="tick" data-tick="'+i.id+'" aria-label="Tick '+esc(i.name)+'">'+(done?'✓':sk?'–':'')+'</button>'+
   '<span class="nm" '+(own?'data-rename="'+i.id+'"':'')+'>'+esc(i.name)+(editMode&&!V.hasClip(i.name)?' <em class="pv" title="Read by the phone voice until it is recorded">phone voice</em>':'')+'</span>'+
   (editMode&&own?'<span class="ed"><button data-up="'+i.id+'" '+(idx===0?'disabled':'')+' aria-label="Move up">▲</button><button data-down="'+i.id+'" '+(idx===n-1?'disabled':'')+' aria-label="Move down">▼</button><button data-del="'+i.id+'" aria-label="Delete">🗑</button></span>':'')+'</li>'}
function listView(l){const p=prog(l.id),own=itemsOf(l.id),occ=l.kind==='occasion';
  let h='<div class="lv-head"><a class="back" href="#/">‹</a><button class="lv-ic" data-icon>'+esc(l.icon||'📋')+'</button><h1 data-renamelist>'+esc(l.name)+'</h1><button class="icon-btn" data-menu aria-label="More">⋯</button></div>';
  if(occ){h+='<label class="when">When is this? <small>(optional, reminders will use this later)</small><input type="date" id="when" value="'+esc(l.when||'')+'"></label>';
    const bl=lists('block');if(bl.length)h+='<div class="incl"><span>Include:</span>'+bl.map(b=>'<button class="chip tog'+((l.includes||[]).includes(b.id)?' on':'')+'" data-inc="'+b.id+'">'+esc(b.icon||'')+' '+esc(b.name)+'</button>').join('')+'</div>'}
  else{const used=lists('occasion').filter(o=>(o.includes||[]).includes(l.id)).map(o=>o.name);h+='<p class="muted">Building block'+(used.length?', used in: '+esc(used.join(', ')):', not used in any occasion yet')+'. Changes here show up everywhere it is used.</p>'}
  const eff=occ?effective(l):own, nDone=eff.filter(i=>p.done.has(i.id)).length;
  h+='<div class="lv-tools"><span class="muted">'+nDone+' of '+eff.length+' packed</span><button class="btn sm'+(editMode?' on':'')+'" data-edit>'+(editMode?'Finished editing':'Edit items')+'</button></div>';
  if(occ)(l.includes||[]).forEach(b=>{const bl=list(b);if(!bl)return;const its=effective({includes:[b]});
    h+='<h3 class="grp">'+esc(bl.icon||'')+' From '+esc(bl.name)+' <a href="#/list/'+b+'">edit</a></h3><ul class="items">'+its.map(i=>row(i,l,p,false)).join('')+'</ul>'});
  const shown=new Set(eff.map(i=>i.id));
  h+=(occ&&(l.includes||[]).length?'<h3 class="grp">Just for this</h3>':'')+'<ul class="items">'+own.map((i,ix)=>shown.has(i.id)||editMode?row(i,l,p,true,ix,own.length):'').join('')+'</ul>';
  h+='<form class="addf" id="addf"><input class="inp" id="add-in" list="lib" maxlength="120" autocomplete="off" placeholder="Add something…"><button class="btn primary">Add</button></form>'+libList();
  h+='<div class="dock"><button class="btn pack" data-pack="'+l.id+'"><span class="orb xs"><i></i><i></i><i></i><i></i><i></i></span> Let\'s pack</button></div>';
  return h}
function settingsView(){const st=sync.status,fb=window.PPSync.firebaseEnabled();
  const names=[...new Set(Object.values(S.items).map(i=>i.name))],missing=names.filter(n=>!V.hasClip(n));
  return '<div class="lv-head"><a class="back" href="#/">‹</a><h1>Settings</h1></div>'+
   '<div class="panel"><h3>Sharing</h3><p>'+(fb?(st==='synced'?'✅ Synced. Changes show on both phones within a few seconds.':'Changes are saved on this phone and sync when it is online.'):'Saved on this phone only (sync not switched on).')+'</p>'+
   '<p class="muted">Only phones that know your household code can see these lists. To set a phone up, open Packing Pal on it and type the same household code.</p>'+
   '<button class="btn" data-leave>Use a different household code on this phone</button></div>'+
   '<div class="panel"><h3>Voice</h3><p>Speaking voice: <b>Grok</b>, the same voice as your assistants. '+window.PP_CLIPS.length+' lines recorded.</p>'+
   (missing.length?'<p>These '+missing.length+' item'+(missing.length===1?' is':'s are')+' read by the phone\'s own voice until Techno records them in the Grok voice:</p><p class="miss">'+missing.map(esc).join(', ')+'</p><button class="btn" data-copymiss>Copy the list to send to Techno</button>':'<p class="muted">Every item on your lists has a Grok recording.</p>')+
   '<label class="setrow">Listen for my replies <input type="checkbox" id="mic-set" '+(micOn()?'checked':'')+(V.canListen?'':' disabled')+'></label>'+(V.canListen?'':'<p class="muted">This browser can\'t listen; the big buttons work instead.</p>')+
   '<label class="setrow">Speaking speed <input type="range" id="rate" min="0.85" max="1.2" step="0.05" value="'+(localStorage.getItem('pp:rate')||1)+'"></label>'+
   '<button class="btn" data-test>▶ Play a test line</button></div>'+
   '<div class="panel"><h3>Backup</h3><div class="row"><button class="btn" data-backup>Download backup</button><label class="btn">Restore backup<input type="file" id="restore" accept=".json" hidden></label></div></div>'+
   '<p class="muted ver">Packing Pal v1 · '+esc(window.PP_VER||'dev')+'</p>'}
const micOn=()=>V.canListen&&localStorage.getItem('pp:mic')!=='0';

/* ---------- list actions ---------- */
function reorder(id,d){const it=S.items[id];const arr=itemsOf(it.listId);const i=arr.findIndex(x=>x.id===id),j=i+d;if(j<0||j>=arr.length)return;
  arr.forEach((x,k)=>x.order=k+1);[arr[i].order,arr[j].order]=[arr[j].order,arr[i].order];
  [arr[i],arr[j]].forEach(x=>{const {id:xid,...doc}=x;delete doc.from;sync.put('items',xid,doc)})}
async function newList(kind){const name=await ask(kind==='occasion'?'New occasion':'New building block','',{ph:kind==='occasion'?'e.g. Day at the seaside':'e.g. Rainy day kit',ok:'Create'});if(!name)return;
  const id='L_'+uid();putList(id,{type:'list',kind,name,icon:kind==='occasion'?'🧳':'📦',includes:kind==='occasion'?['L_essentials'].filter(x=>S.config[x]):[],when:'',order:Date.now()});location.hash='#/list/'+id;editMode=true}
async function listMenu(l){sheet('<h3>'+esc(l.name)+'</h3><div class="menu"><button data-m="rename">✏️ Rename</button><button data-m="icon">🙂 Change picture</button><button data-m="copy">📄 Make a copy</button><button data-m="fresh">🔄 Start fresh (clear ticks)</button><button data-m="del" class="danger">🗑 Delete this list</button></div><div class="row end"><button class="btn" data-close>Close</button></div>',(el,close)=>{
  el.querySelectorAll('[data-m]').forEach(b=>b.onclick=async()=>{close();const m=b.dataset.m;
   if(m==='rename')renameList(l);else if(m==='icon')iconPick(l);
   else if(m==='copy'){const id='L_'+uid();putList(id,{type:'list',kind:l.kind,name:clean('Copy of '+l.name),icon:l.icon,includes:(l.includes||[]).slice(),when:'',order:(l.order||0)+0.5});itemsOf(l.id).forEach(i=>sync.put('items','I_'+uid(),{listId:id,name:i.name,order:i.order}));location.hash='#/list/'+id;toast('Copied. Rename it to suit.')}
   else if(m==='fresh'){sync.del('config','P_'+l.id);toast('Ticks cleared')}
   else if(m==='del'){if(!await confirmBox('Delete “'+l.name+'”?','This removes the list and its items from both phones.','Delete'))return;
     itemsOf(l.id).forEach(i=>sync.del('items',i.id));sync.del('config','P_'+l.id);sync.del('config',l.id);
     if(l.kind==='block')lists('occasion').forEach(o=>{if((o.includes||[]).includes(l.id))putList(o.id,{includes:o.includes.filter(x=>x!==l.id)})});
     location.hash='#/';toast('Deleted '+l.name)}})})}
async function renameList(l){const n=await ask('Rename list',l.name);if(n)putList(l.id,{name:n})}
function iconPick(l){sheet('<h3>Pick a picture</h3><div class="icons">'+ICONS.map(i=>'<button data-ic="'+i+'">'+i+'</button>').join('')+'</div>',(el,close)=>el.querySelectorAll('[data-ic]').forEach(b=>b.onclick=()=>{putList(l.id,{icon:b.dataset.ic});close()}))}

document.addEventListener('click',async e=>{const t=e.target;if(!sync)return;const r=route(),l=r.v==='list'?list(r.id):null;let b;
  if(b=t.closest('[data-go]')){location.hash=b.dataset.go==='home'?'#/':'#/'+b.dataset.go;return}
  if(b=t.closest('[data-new]'))return newList(b.dataset.new);
  if(b=t.closest('[data-pack]')){V.unlock();return G_open(b.dataset.pack)}
  if(!l&&r.v!=='settings')return;
  if(l){
   if(t.closest('[data-menu]'))return listMenu(l);
   if(t.closest('[data-renamelist]'))return renameList(l);
   if(t.closest('[data-icon]'))return iconPick(l);
   if(t.closest('[data-edit]')){editMode=!editMode;return render()}
   if(b=t.closest('[data-inc]')){const inc=new Set(l.includes||[]);inc.has(b.dataset.inc)?inc.delete(b.dataset.inc):inc.add(b.dataset.inc);
     const order=lists('block').map(x=>x.id).filter(x=>inc.has(x));return putList(l.id,{includes:order})}
   if(b=t.closest('[data-tick]')){const p=prog(l.id),id=b.dataset.tick;if(p.done.has(id))p.done.delete(id);else{p.done.add(id);p.skipped.delete(id)}return saveProg(l.id,p)}
   if(b=t.closest('[data-up]'))return reorder(b.dataset.up,-1);
   if(b=t.closest('[data-down]'))return reorder(b.dataset.down,1);
   if(b=t.closest('[data-del]')){const id=b.dataset.del,copy=Object.assign({},S.items[id]);sync.del('items',id);return toast('Removed '+copy.name,()=>sync.put('items',id,copy))}
   if(b=t.closest('[data-rename]')){const it=S.items[b.dataset.rename];const n=await ask('Change item',it.name);if(n)sync.put('items',b.dataset.rename,Object.assign({},it,{name:n}));return}
  }
  if(r.v==='settings'){
   if(t.closest('[data-leave]')){if(await confirmBox('Use a different code?','Your lists stay saved under the current code. You will be asked for a code now.','Continue'))showSetup('switch');return}
   if(t.closest('[data-copymiss]')){const names=[...new Set(Object.values(S.items).map(i=>i.name))].filter(n=>!V.hasClip(n));
     const txt='Packing Pal: please record these in the Grok voice:\n'+names.join('\n');try{await navigator.clipboard.writeText(txt);toast('Copied. Paste it into your chat with Techno.')}catch(err){ask('Copy this to Techno',names.join(', '))}return}
   if(t.closest('[data-test]')){V.unlock();V.say([pick(P.greet)]);return}
   if(t.closest('[data-backup]')){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({app:'packing-pal',at:Date.now(),items:S.items,config:S.config},null,1)],{type:'application/json'}));a.download='packing-pal-backup-'+new Date().toISOString().slice(0,10)+'.json';a.click();return}
  }
});
document.addEventListener('change',e=>{const t=e.target,r=route();
  if(t.id==='when'){putList(r.id,{when:t.value});toast(t.value?'Saved: '+fmtDate(t.value):'Date cleared')}
  if(t.id==='mic-set')localStorage.setItem('pp:mic',t.checked?'1':'0');
  if(t.id==='rate'){localStorage.setItem('pp:rate',t.value);V.say([pick(P.ack)])}
  if(t.id==='restore'&&t.files[0])t.files[0].text().then(async s=>{const d=JSON.parse(s);if(d.app!=='packing-pal')throw 0;if(!await confirmBox('Restore backup?','It merges into your current lists.','Restore'))return;
    ['items','config'].forEach(c=>Object.entries(d[c]||{}).forEach(([id,v])=>sync.put(c,id,v)));toast('Backup restored')}).catch(()=>toast('That doesn’t look like a Packing Pal backup'))});
document.addEventListener('submit',e=>{if(e.target.id!=='addf')return;e.preventDefault();const i=$('#add-in'),r=route();const n=clean(i.value);if(!n)return;
  addItem(r.id,n);i.value='';i.blur();toast('Added '+n);setTimeout(()=>{render();const ni=$('#add-in');ni&&ni.focus()},30)});
window.addEventListener('hashchange',()=>{editMode=false;window.scrollTo(0,0);render()});

/* ---------- guided "Let's pack" ---------- */
let g=null;
const gEl=id=>document.getElementById(id);
function G_open(listId){const l=list(listId);if(!l)return;
  const p=prog(listId),order=l.kind==='occasion'?effective(l):itemsOf(listId);
  const remaining=order.filter(i=>!p.done.has(i.id)&&!p.skipped.has(i.id)).length, resume=remaining>0&&remaining<order.length;
  if(remaining===0&&order.length){p.done.clear();p.skipped.clear();saveProg(listId,p)}
  g={id:listId,later:new Set(),hist:[],over:null,ticks:0,half:false,near:false,last:{},paused:!micOn(),finished:false};
  $('#guide').hidden=false;document.body.classList.add('guiding');gEl('g-done').hidden=true;gEl('g-btns').hidden=false;gEl('g-card').hidden=false;
  history.pushState({guide:1},'');
  if(!order.length){G_say([P.nothing[0]]);return G_paint()}
  const intro=[];
  if(resume)intro.push(pick(P.resume));
  else{const own=l.seed&&l.name===l.seedName&&P.intro[l.seed];intro.push(own?pick(P.greet.slice(0,2)):pick(P.greet));if(own)intro.push(own);
    const n=+(localStorage.getItem('pp:howto')||0);if(n<3){intro.push(P.howto[n%2]);localStorage.setItem('pp:howto',n+1)}}
  G_next(intro,true)}
function G_order(){const l=list(g.id);return l?(l.kind==='occasion'?effective(l):itemsOf(g.id)):[]}
function G_current(){const p=prog(g.id),o=G_order(),ok=i=>!p.done.has(i.id)&&!p.skipped.has(i.id);
  if(g.over){const x=o.find(i=>i.id===g.over&&ok(i));if(x)return x}
  return o.find(i=>ok(i)&&!g.later.has(i.id))||null}
function G_paint(){if(!g)return;const l=list(g.id);if(!l)return G_close();const o=G_order(),p=prog(g.id),c=G_current();
  const done=o.filter(i=>p.done.has(i.id)||p.skipped.has(i.id)).length;
  gEl('g-title').textContent=(l.icon||'')+' '+l.name;
  gEl('g-count').textContent=c?(done+1)+' of '+o.length:'';
  gEl('g-item').textContent=c?c.name:(o.length?'':'Nothing on this list yet');
  gEl('g-from').textContent=c&&c.from?'from '+c.from:'';
  gEl('g-bar').style.width=(o.length?done/o.length*100:0)+'%';
  gEl('g-mic').classList.toggle('off',g.paused);gEl('g-help').hidden=g.paused||!V.canListen}
function G_status(s){gEl('g-status').textContent=s}
async function G_say(parts){V.stopListening();gEl('g-caption').textContent=parts.join(' ');gEl('g-caption').classList.remove('in');void gEl('g-caption').offsetWidth;gEl('g-caption').classList.add('in');
  await V.say(parts);if(!g)return;
  if(!g.paused&&!g.finished&&micOn()){if(V.listen())G_status('Listening…');else G_status('Tap a button')}else G_status(g.finished?'All done':g.paused?'Paused. Tap 🎙️ to talk, or use the buttons':'Tap a button')}
function G_next(prefix,first,noLead){const c=G_current();
  if(!c){if(g.later.size){g.later.clear();return G_next((prefix||[]).concat(pick(P.laterIntro)),true)}return G_finish(prefix)}
  G_paint();const lead=noLead?'':first?pick(P.first):Math.random()<0.7?(g.last.lead=pick(P.lead,g.last.lead)):'';
  G_say((prefix||[]).concat(lead,c.name))}
function G_act(cmd,arg){if(!g||g.finished)return;const c=G_current();const p=prog(g.id);const o=G_order();
  if(cmd==='repeat'){if(!c)return;G_paint();return G_say([c.name])}
  if(cmd==='left'){const rem=o.filter(i=>!p.done.has(i.id)&&!p.skipped.has(i.id));
    const head=rem.length===1?P.left1:P.leftN.replace('{n}',rem.length);
    return G_say([head].concat(rem.length>1?rem.slice(0,12).map(i=>i.name):[]).concat(rem.length>1?[P.carryOn[0]]:[])).then(()=>{if(g&&!g.finished)G_next([pick(P.lead)])})}
  if(cmd==='add'){let name=clean(arg).replace(/^(a|an|some|the|my) /i,'');if(!name)return;name=name[0].toUpperCase()+name.slice(1);const l=list(g.id);addItem(l.id,name);return setTimeout(()=>G_next([pick(P.added),name,pick(P.lead)],false,true),20)}
  if(cmd==='pause'){g.paused=true;G_paint();return G_say([P.pause[0]])}
  if(cmd==='back'){const prev=g.hist.pop();if(!prev){G_paint();return G_say([P.atStart[0]].concat(c?[c.name]:[]))}
    p.done.delete(prev);p.skipped.delete(prev);g.later.delete(prev);saveProg(g.id,p);g.over=prev;return setTimeout(()=>G_next([pick(P.back,g.last.back)],false,true),20)}
  if(!c)return;g.over=null;
  if(cmd==='got'){p.done.add(c.id);g.hist.push(c.id);g.ticks++;saveProg(g.id,p);
    const rem=o.filter(i=>!p.done.has(i.id)&&!p.skipped.has(i.id)).length,pre=[];
    if(rem>0){if(Math.random()<0.75)pre.push(g.last.ack=pick(P.ack,g.last.ack));
      if(!g.half&&o.length>=8&&rem<=o.length/2){g.half=true;pre.push(pick(P.halfway))}
      else if(!g.near&&o.length>=6&&rem===2){g.near=true;pre.push(pick(P.nearly))}
      else if(g.ticks%4===0&&Math.random()<0.5)pre.push(pick(P.encourage))}
    return setTimeout(()=>G_next(pre),20)}
  if(cmd==='skip'){p.skipped.add(c.id);g.hist.push(c.id);saveProg(g.id,p);return setTimeout(()=>G_next([pick(P.skip,g.last.skip)].map(x=>g.last.skip=x)),20)}
  if(cmd==='later'){g.later.add(c.id);g.hist.push(c.id);return G_next([pick(P.later)])}}
function G_finish(prefix){const l=list(g.id),p=prog(g.id);g.finished=true;V.stopListening();
  gEl('g-btns').hidden=true;gEl('g-card').hidden=true;gEl('g-done').hidden=false;gEl('g-help').hidden=true;
  const own=l.seed&&l.name===l.seedName&&P.bye[l.seed];
  gEl('g-done-t').textContent=p.skipped.size?'All done, apart from '+p.skipped.size+' skipped':'All packed!';
  G_paint();gEl('g-count').textContent='';
  G_say((prefix||[]).filter(x=>!P.ack.includes(x)).concat(p.skipped.size?[P.wrapSkipped[0]]:[],own||pick(P.wrap)))}
function G_close(){V.stop();V.stopListening();g=null;$('#guide').hidden=true;document.body.classList.remove('guiding');render()}
function parse(t){t=' '+t.toLowerCase().replace(/[.,!?]/g,'').trim()+' ';let m;
  if(m=t.match(/^ (?:please )?(?:add|put|also add|and add) (.+?)(?: to (?:the|my) list| on (?:the|my) list| please)? $/))return ['add',m[1]];
  if(/what'?s left|what is left|how many|what else|what have i got left|anything left/.test(t))return ['left'];
  if(/ (go back|back|previous|undo|last one|oops) /.test(t))return ['back'];
  if(/ (skip|skip it|don'?t need|not needed|no need|leave it|not this time|no thanks|nope|don'?t want) /.test(t))return ['skip'];
  if(/ (next|later|come back|move on|not yet|in a minute) /.test(t))return ['later'];
  if(/ (repeat|again|say that again|pardon|sorry|what was that|what) /.test(t))return ['repeat'];
  if(/ (stop|pause|hold on|wait|that'?s enough|finish|quiet) /.test(t))return ['pause'];
  if(/ (got it|got that|gotten|got|yes|yeah|yep|yup|done|tick|ticked|packed|okay|ok|check|sorted|have it|i have|in the bag|right|good|great) /.test(t))return ['got'];
  return null}
V.onHeard=alts=>{if(!g)return;for(const a of alts){const c=parse(a);if(c){G_flash(a);return G_act(c[0],c[1])}}G_flash(alts[0]);G_say([pick(P.notCaught)])};
V.onListen=s=>{gEl('g-orb').classList.toggle('listening',s===true);if(s==='timeout'&&g){g.paused=true;G_paint();G_status('Paused. Tap 🎙️ to talk, or use the buttons')}if(s==='denied'&&g){g.paused=true;G_paint();G_status('Microphone blocked. Allow it in Chrome settings, or use the buttons');toast('Chrome hasn’t allowed the microphone. The buttons still work.')}};
V.onState=s=>{gEl('g-orb').classList.toggle('speaking',s==='speaking');document.querySelectorAll('.top .orb').forEach(o=>o.classList.toggle('speaking',s==='speaking'));if(s==='speaking')G_status('Speaking…')};
function G_flash(txt){const h=gEl('g-help');h.hidden=false;h.textContent='Heard: “'+txt+'”';clearTimeout(G_flash.t);G_flash.t=setTimeout(()=>{h.textContent='Say “got it”, “skip”, “next”, “go back”, “add …” or “what\'s left?”'},5000)}
$('#guide').addEventListener('click',async e=>{const b=e.target.closest('[data-g]');if(!b||!g&&b.dataset.g!=='close')return;const a=b.dataset.g;V.unlock();
  if(a==='close'){if(history.state&&history.state.guide)history.back();else G_close();return}
  if(a==='mic'){if(!V.canListen)return toast('This browser can\'t listen. Use the buttons.');g.paused=!g.paused;if(g.paused){V.stopListening();G_status('Paused. Tap 🎙️ to talk, or use the buttons')}else{localStorage.setItem('pp:mic','1');const c=G_current();G_say(c?[c.name]:[])}return G_paint()}
  if(a==='add'){V.stopListening();const n=await ask('Add to this list','',{ph:'e.g. Sun cream',ok:'Add'});if(n)G_act('add',n);else if(!g.paused)V.listen();return}
  G_act(a)});
window.addEventListener('popstate',()=>{if(g)G_close()});

/* ---------- household code ---------- */
function showSetup(why){const el=$('#setup');el.hidden=false;
  el.innerHTML='<div class="setup-card"><div class="orb lg speaking"><i></i><i></i><i></i><i></i><i></i></div><h1>Packing Pal</h1>'+
   '<p>Talking packing lists for Mark and Emma.</p><h2>Household code</h2><p class="muted">Type the household code you and Emma use for Packing Pal. Use the same code on both phones; you only enter it once on each phone. First time? Pick a code only you two know (at least 6 characters).</p>'+
   '<input class="inp" id="code1" type="password" autocomplete="off" placeholder="Household code"><input class="inp" id="code2" type="password" autocomplete="off" placeholder="Type it again">'+
   '<label class="setrow"><span>Show code</span><input type="checkbox" id="showcode"></label><p class="err" id="code-err"></p><button class="btn primary big" id="code-go">Continue</button>'+
   (why==='switch'?'<button class="btn" id="code-cancel">Cancel</button>':'')+'</div>';
  el.querySelector('#showcode').onchange=e=>el.querySelectorAll('#code1,#code2').forEach(i=>i.type=e.target.checked?'text':'password');
  const c=el.querySelector('#code-cancel');if(c)c.onclick=()=>{el.hidden=true};
  el.querySelector('#code-go').onclick=async()=>{const a=el.querySelector('#code1').value,b=el.querySelector('#code2').value,err=el.querySelector('#code-err');
   if(a.trim().length<6)return err.textContent='Please use at least 6 characters.';if(a!==b)return err.textContent='The two codes don’t match.';
   err.textContent='';const go=el.querySelector('#code-go');go.disabled=true;go.textContent='Checking…';
   try{const key=await window.PPSync.deriveRoomKey(a);room=key;await start();
     const ex=await sync.exists();
     if(ex===null&&window.PPSync.firebaseEnabled()){go.disabled=false;go.textContent='Continue';room=null;return err.textContent='Can’t reach your household list right now. Check the phone is online and try again.'}
     localStorage.setItem('pp:room',key);if(!ex)seed();el.hidden=true;el.innerHTML='';location.hash='#/';render();toast(ex?'Joined your household lists':'Your lists are ready')}
   catch(e){console.error(e);go.disabled=false;go.textContent='Continue';err.textContent='Something went wrong. Please try again.'}}}
async function start(){if(sync)sync.stop();S={items:{},config:{}};const gen=++G;
  sync=await window.PPSync.createSync(room,(c,m)=>{if(gen!==G)return;S[c]=m;soon()},setBadge);setBadge(sync.status)}
window.addEventListener('online',()=>sync&&setBadge(sync.status));window.addEventListener('offline',()=>sync&&setBadge(sync.status));
(async()=>{if(room){await start();render()}else showSetup('first')})();
window.PP={get S(){return S},get g(){return g},act:G_act,parse}; // test hooks
})();
