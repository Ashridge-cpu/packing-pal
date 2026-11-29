/* Packing Pal — voice.
   Speaking: every fixed line and common item is a pre-recorded Grok voice MP3 in voice/ (no keys in this app).
   Anything without a recording yet (a brand-new item name) is read by the phone's own voice, and listed in Settings
   so Techno can record it in the Grok voice next time.
   Listening: the browser's speech recognition (Chrome on Android). */
(function(){
const CLIPS=new Set(window.PP_CLIPS||[]);
const slug=t=>t.toLowerCase().normalize('NFKD').replace(/[’'`]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,80);
const hasClip=t=>CLIPS.has(slug(t));
const player=new Audio(); player.preload='auto';
let token=0, speaking=false, onState=()=>{};
const rate=()=>+(localStorage.getItem('pp:rate')||1);
const setSpeaking=v=>{speaking=v;onState(v?'speaking':'idle')};

function playClip(t,my){return new Promise(res=>{
  if(my!==token)return res();
  player.src='voice/'+slug(t)+'.mp3'; player.playbackRate=rate();
  const done=()=>{player.onended=player.onerror=null;clearTimeout(guard);res()};
  player.onended=done; player.onerror=done;
  const guard=setTimeout(done,15000);
  player.play().catch(done);
})}
let gbVoice=null;
function pickVoice(){const vs=speechSynthesis.getVoices();gbVoice=vs.find(v=>/en-GB/i.test(v.lang)&&/female|google uk english female/i.test(v.name))||vs.find(v=>/en-GB/i.test(v.lang))||vs.find(v=>/^en/i.test(v.lang))||null}
if('speechSynthesis'in window){pickVoice();speechSynthesis.onvoiceschanged=pickVoice}
function phoneVoice(t,my){return new Promise(res=>{
  if(my!==token||!('speechSynthesis'in window))return res();
  const u=new SpeechSynthesisUtterance(t); if(gbVoice)u.voice=gbVoice; u.lang='en-GB'; u.rate=0.95*rate();
  const guard=setTimeout(res,8000); u.onend=u.onerror=()=>{clearTimeout(guard);res()};
  speechSynthesis.speak(u);
})}
// Say a sequence of lines; each uses its Grok recording if there is one.
async function say(parts){
  stop(); const my=++token; parts=parts.filter(Boolean); if(!parts.length)return;
  setSpeaking(true);
  for(const p of parts){ if(my!==token)return; if(hasClip(p))await playClip(p,my); else await phoneVoice(p,my); }
  if(my===token)setSpeaking(false);
}
function stop(){token++;try{player.pause()}catch(e){} if('speechSynthesis'in window)speechSynthesis.cancel(); if(speaking)setSpeaking(false)}
// Android needs the first play to come from a tap: call this inside the tap handler.
function unlock(){try{player.src='voice/okay.mp3';player.volume=0;const p=player.play();if(p)p.then(()=>{player.pause();player.volume=1}).catch(()=>{player.volume=1})}catch(e){}}

/* ---------- listening ---------- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
let rec=null, want=false, idle=0, onHeard=()=>{}, onListen=()=>{};
function listen(){ if(!SR)return false; want=true; if(rec)return true;
  rec=new SR(); rec.lang='en-GB'; rec.interimResults=false; rec.maxAlternatives=3; rec.continuous=false;
  rec.onstart=()=>onListen(true);
  rec.onresult=e=>{idle=0;const r=e.results[e.results.length-1];const alts=[...r].map(a=>a.transcript);want=false;onHeard(alts)};
  rec.onerror=e=>{if(e.error==='not-allowed'||e.error==='service-not-allowed'){want=false;onListen('denied')}};
  rec.onend=()=>{rec=null;onListen(false);if(want&&++idle>8){want=false;idle=0;onListen('timeout');return}if(want)setTimeout(()=>{if(want&&!speaking)listen()},250)};
  try{rec.start()}catch(e){rec=null;return false}
  return true;
}
function stopListening(){want=false;idle=0;if(rec){try{rec.abort()}catch(e){}rec=null}onListen(false)}

window.PPVoice={say,stop,unlock,hasClip,slug,listen,stopListening,
  canListen:!!SR,
  set onState(f){onState=f}, set onHeard(f){onHeard=f}, set onListen(f){onListen=f},
  get speaking(){return speaking}};
})();
