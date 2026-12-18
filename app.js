/* 三公仔環遊世界列車 · 閱讀小站 */
(function(){
'use strict';
const KEY='worldTrain.v1';
const $=s=>document.querySelector(s);
const app=$('#app');
let C=null, S=null, view={tab:'home'}, timer=null;
const FACE={susu:'img/f_susu.webp',neko:'img/f_neko.webp',bobo:'img/f_bobo.webp'};
const LV={1:'找答案',2:'想一想',3:'說感受'};

let store=null;
try{store=window.localStorage;store.setItem('__t','1');store.removeItem('__t')}catch(e){store=null}
function load(){const f={prog:{},stamps:{},book:[],log:[]};try{const v=store&&JSON.parse(store.getItem(KEY));if(v)return Object.assign(f,v)}catch(e){}return f}
S=load();
function save(){try{if(store)store.setItem(KEY,JSON.stringify(S))}catch(e){}}
function P(id){return S.prog[id]||(S.prog[id]={read:false,flip:[],quiz:null,order:false,done:false,sec:0})}
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('show'),1800)}

/* ---------- audio ---------- */
const au=new Audio(); let seqId=0, rate=1;
function play(name){return new Promise(res=>{au.onended=au.onerror=()=>res();au.src='audio/'+name+'.mp3';au.playbackRate=rate;const p=au.play();if(p&&p.catch)p.catch(()=>res())})}
function stopAudio(){seqId++;au.pause();au.onended=null;document.querySelectorAll('.s.is-now').forEach(e=>e.classList.remove('is-now'))}
function cheer(){return play(Math.random()<.5?'ok1':'ok2')}

/* ---------- helpers ---------- */
function stations(){return C.stations}
function findStory(id){for(const st of C.stations)for(const s of (st.stories||[]))if(s.id===id)return {st,s};return null}
function storyStars(s){const p=P(s.id);if(!p.quiz||!p.quiz.done)return 0;const n=p.quiz.first,tot=p.quiz.total;return n>=tot?3:n>=tot-1?2:1}
function starHTML(n,max=3){let h='<span class="stars" aria-label="'+n+'粒星">';for(let i=0;i<max;i++)h+=`<svg class="${i<n?'on':''}"><use href="#star"/></svg>`;return h+'</span>'}
function stationDone(st){return (st.stories||[]).length>0&&st.stories.every(s=>P(s.id).done)}

function startTimer(id){stopTimer();timer=setInterval(()=>{if(!document.hidden){P(id).sec++;if(P(id).sec%10===0)save()}},1000)}
function stopTimer(){if(timer){clearInterval(timer);timer=null;save()}}

/* ---------- tabs ---------- */
document.querySelectorAll('.tab').forEach(b=>b.addEventListener('click',()=>go({tab:b.dataset.tab})));
function go(v){document.body.classList.remove('printing');stopAudio();stopRec();stopTimer();view=v;render();window.scrollTo(0,0)}
function render(){
  document.querySelectorAll('.tab').forEach(b=>b.classList.toggle('is-on',b.dataset.tab===view.tab));
  document.body.classList.toggle('in-story',!!view.story);
  if(view.story) return renderStory();
  if(view.station) return renderStation();
  ({home:renderHome,pass:renderPass,book:renderBook,log:renderLog})[view.tab]();
}

/* ---------- home ---------- */
const TRAIN_SVG=`<svg class="loco" viewBox="0 0 124 92" aria-hidden="true">
  <rect x="2" y="7" width="50" height="11" rx="5.5" fill="#E2608C"/>
  <rect x="7" y="15" width="40" height="52" rx="8" fill="#FF86AE" stroke="#E2608C" stroke-width="3"/>
  <rect x="14" y="24" width="26" height="19" rx="7" fill="#fff" stroke="#E2608C" stroke-width="3"/>
  <path d="M27 58s-7-4.5-7-9a3.6 3.6 0 0 1 7-1.2 3.6 3.6 0 0 1 7 1.2c0 4.5-7 9-7 9z" fill="#fff"/>
  <rect x="45" y="35" width="63" height="32" rx="15" fill="#FFB8CF" stroke="#E2608C" stroke-width="3"/>
  <path d="M66 36v30M86 36v30" stroke="#FF86AE" stroke-width="4"/>
  <circle cx="64" cy="34" r="7" fill="#FFD86B" stroke="#C98A10" stroke-width="2"/>
  <rect x="84" y="17" width="14" height="20" rx="3" fill="#E2608C"/>
  <rect x="80" y="11" width="22" height="9" rx="4.5" fill="#FF86AE" stroke="#E2608C" stroke-width="2.5"/>
  <circle cx="108" cy="50" r="6.5" fill="#FFF1B8" stroke="#C98A10" stroke-width="2.5"/>
  <path d="M102 68l18 13H98z" fill="#FFD86B" stroke="#C98A10" stroke-width="2" stroke-linejoin="round"/>
  <rect x="3" y="64" width="110" height="8" rx="4" fill="#7A5348"/>
  <g class="whl"><circle cx="26" cy="77" r="11" fill="#fff" stroke="#7A5348" stroke-width="4"/><path d="M26 68v18M17 77h18" stroke="#E2608C" stroke-width="2.5"/><circle cx="26" cy="77" r="3" fill="#E2608C"/></g>
  <g class="whl"><circle cx="58" cy="77" r="11" fill="#fff" stroke="#7A5348" stroke-width="4"/><path d="M58 68v18M49 77h18" stroke="#E2608C" stroke-width="2.5"/><circle cx="58" cy="77" r="3" fill="#E2608C"/></g>
  <g class="whl"><circle cx="88" cy="77" r="11" fill="#fff" stroke="#7A5348" stroke-width="4"/><path d="M88 68v18M79 77h18" stroke="#E2608C" stroke-width="2.5"/><circle cx="88" cy="77" r="3" fill="#E2608C"/></g>
  <path d="M26 77h62" stroke="#C98A10" stroke-width="3" stroke-linecap="round"/>
</svg>`;
function trainHTML(){
  const cars=[['susu','#FF86AE','#FFE6EE'],['neko','#B79BEF','#F1EAFF'],['bobo','#FFC94D','#FFF5D6']];
  return `<div class="train" aria-hidden="true">${cars.map(([f,c,l])=>`<span class="car" style="--c:${c};--l:${l}"><span class="win"><img src="${FACE[f]}" alt=""></span><i class="wh"></i><i class="wh r"></i></span>`).join('')}<span class="engine"><span class="smoke"><i></i><i></i><i></i></span>${TRAIN_SVG}</span></div>`;
}
function curIdx(){const st=stations();let i=st.findIndex(s=>s.open&&!stationDone(s));if(i<0){i=0;st.forEach((s,k)=>{if(s.open)i=k})}return i}
function renderBoard(){
  const st=stations(),open=st.filter(s=>s.open),nxt=st.find(s=>!s.open),cur=st[curIdx()];
  const t=`歡迎乘搭三公仔環遊世界列車　·　本週列車停靠：${cur.name}（${cur.en}）　·　${nxt?`下一站：${nxt.name}，第 ${nxt.week} 週開出`:'全部車站已經開通'}　·　列車長Susu提提你：讀完三個故事就可以蓋印章　·　`;
  $('#ledTxt').textContent=t+t;
}
function tick(){const d=new Date(),el=$('#clock');if(el)el.textContent=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')}
tick();setInterval(tick,15000);
function renderHome(){
  const st=stations(), got=st.filter(stationDone).length, open=st.filter(s=>s.open).length, ci=curIdx();
  app.innerHTML=`
  <section class="hero">
    <img src="img/hero.webp" alt="Susu、Neko和Bobo一起坐小火車環遊世界">
    <div class="hero-copy"><div class="stub"><span>車票</span><small>TICKET</small><em>No.0001</em></div>
      <div class="tmain"><span class="eyebrow">每星期開到新一站</span><h1>三公仔<br>環遊世界列車</h1><p>和Susu、Neko、Bobo一起讀故事、認生字、答問題，集齊每一站的印章。</p>
      <div class="tfrom"><span>香港</span><svg viewBox="0 0 40 10" aria-hidden="true"><path d="M1 5h34M30 1l5 4-5 4" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg><span>全世界</span></div></div></div>
  </section>
  <h2 class="sec">列車路線圖 <small>已蓋印章 ${got} / ${open} 站</small><span class="hint">左右拉動看看全部車站</span></h2>
  <div class="map" id="map"><div class="line" style="--i:${ci};--n:${st.length}">
    <div class="depot"><span class="dsign">列車總站<small>Depot</small></span></div>
    ${st.map((s,i)=>{const done=stationDone(s);
    return `<button class="stop ${s.open?'is-open':'is-lock'} ${done?'is-done':''} ${i===ci?'is-cur':''}" ${s.open?`data-st="${s.id}"`:'aria-disabled="true"'} data-testid="stn-${s.id}" style="--c:${s.color}">
      <span class="sign"><span class="sgbar"><i>${s.open?esc(s.name[0]):`<svg class="lk"><use href="#lock"/></svg>`}</i>第 ${s.week} 週</span><b>${esc(s.name)}</b><small>${esc(s.en)}</small>
        <span class="tag">${done?'已蓋印章':s.open?'可以上車':'即將開車'}</span></span>
      <span class="post"></span><span class="plat"></span></button>`}).join('')}
    <div class="track"></div>
    ${trainHTML()}
  </div></div>
  <h2 class="sec">今日當值車長</h2>
  <div class="crew">
    <div><img src="${FACE.susu}" alt=""><span><em>列車長</em><b>Susu</b><span>陪你一句一句讀故事</span></span></div>
    <div><img src="${FACE.neko}" alt=""><span><em>導遊</em><b>Neko</b><span>教你生字和小知識</span></span></div>
    <div><img src="${FACE.bobo}" alt=""><span><em>小偵探</em><b>Bobo</b><span>和你一起找答案</span></span></div>
  </div>
  <p class="tip">乘車須知：每一站有三節車廂，每節車廂一個故事。先聽Susu讀故事，再認識Neko的生字，最後和Bobo答問題、玩故事排排隊。</p>`;
  app.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>go({tab:'home',station:b.dataset.st}));
  const m=$('#map'),cur=m.querySelector('.is-cur');if(cur)m.scrollLeft=Math.max(0,cur.offsetLeft+cur.offsetWidth-m.clientWidth+16);
}

/* ---------- station ---------- */
function renderStation(){
  const st=C.stations.find(s=>s.id===view.station);
  app.innerHTML=`
  <div class="topbar"><button class="btn sm" data-testid="back-home" id="bk"><svg><use href="#back"/></svg>回到路線</button></div>
  <div class="psign" style="--c:${st.color}"><div class="psign-in">
    <div class="pname"><span class="pno">月台<b>${st.week}</b><small>Platform</small></span><div><h1>${esc(st.name)}</h1><div class="en">${esc(st.en)} · 第 ${st.week} 週</div></div></div>
    <p>${esc(st.hello)}</p>
    <button class="ibtn" id="hello" aria-label="聽歡迎說話"><svg><use href="#spk"/></svg></button>
  </div></div>
  <div class="stories consist">${st.stories.map((s,ci)=>{const p=P(s.id);return `
    <button class="scard" data-sid="${s.id}" data-testid="story-${s.id}" style="--c:${['#FF86AE','#B79BEF','#FFC94D'][ci%3]}">
      <span class="roof">${ci+1} 號車廂 <small>Car ${ci+1}</small>${p.done?'<span class="okb">已讀完</span>':''}</span>
      <img src="img/${s.img}.webp" alt="${esc(s.title)}插圖" loading="lazy">
      <span class="k">${esc(s.kind)}</span><h3>${esc(s.title)}</h3>
      <span class="meta">約 ${s.chars} 字 · 學習重點：${esc(s.focus)}</span>
      <span class="chips">
        <span class="chip ${p.read?'on':''}">${p.read?'<svg><use href="#check"/></svg>':''}伴讀</span>
        <span class="chip ${p.flip.length>=s.words.length?'on':''}">生字 ${p.flip.length}/${s.words.length}</span>
        <span class="chip ${p.quiz&&p.quiz.done?'on':''}">理解題</span>
        <span class="chip ${p.order?'on':''}">排排隊</span>
      </span>
      <span class="chips">${starHTML(storyStars(s))}</span>
      <i class="wh"></i><i class="wh r"></i>
    </button>`}).join('')}</div>
  ${stationDone(st)?`<div class="tip">恭喜你！${esc(st.name)}已經蓋好印章，可以到「護照」看看。</div>`:''}`;
  $('#bk').onclick=()=>go({tab:'home'});
  $('#hello').onclick=()=>play('h_'+st.id);
  app.querySelectorAll('[data-sid]').forEach(b=>b.onclick=()=>go({tab:'home',station:st.id,story:b.dataset.sid,act:'read'}));
}

/* ---------- story shell ---------- */
function renderStory(){
  const {st,s}=findStory(view.story), p=P(s.id);
  if(!timer) startTimer(s.id);
  const A=[['read','susu','Susu 伴讀','聽故事',p.read],['words','neko','Neko 生字','認識新詞語',p.flip.length>=s.words.length],['quiz','bobo','Bobo 理解題','找答案',p.quiz&&p.quiz.done],['order',null,'故事排排隊','排次序',p.order]];
  app.innerHTML=`
  <div class="sbar"><button class="ibtn" id="bk" aria-label="返回" data-testid="back-station"><svg><use href="#back"/></svg></button><h1>${esc(s.title)}</h1>${starHTML(storyStars(s))}<button class="ibtn" id="prt" aria-label="打印A4版" title="打印A4版" data-testid="print-story"><svg><use href="#prn"/></svg></button></div>
  <div class="acts" role="tablist" style="--p:${Math.max(0,A.findIndex(a=>a[0]===view.act))}">${A.map(([k,f,t,sub,ok])=>`<button class="act ${view.act===k?'is-on':''}" data-act="${k}" data-testid="act-${k}" role="tab" aria-selected="${view.act===k}">
    ${f?`<img src="${FACE[f]}" alt="">`:'<span class="ic">序</span>'}<span class="lb">${t}<small>${sub}</small></span>${ok?'<svg class="ok"><use href="#check"/></svg>':''}</button>`).join('')}</div>
  <section id="pane"></section>`;
  $('#bk').onclick=()=>go({tab:'home',station:st.id});
  $('#prt').onclick=()=>printModal(s,st);
  app.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>{stopAudio();stopRec();view.act=b.dataset.act;renderStory()});
  ({read:paneRead,words:paneWords,quiz:paneQuiz,order:paneOrder})[view.act](s,st);
}
function refreshShell(){const y=window.scrollY;renderStory();window.scrollTo(0,y)}

/* ---------- read ---------- */
function markWords(t,s,i){
  const ws=s.words.map((w,k)=>[w.w,k]).sort((a,b)=>b[0].length-a[0].length);
  let out='',pos=0;
  while(pos<t.length){let hit=null;for(const [w,k] of ws){if(t.startsWith(w,pos)){hit=[w,k];break}}
    if(hit){out+=`<span class="w" data-w="${hit[1]}">${esc(hit[0])}</span>`;pos+=hit[0].length}else{out+=esc(t[pos]);pos++}}
  return out;
}
function paneRead(s){
  const p=P(s.id);
  $('#pane').innerHTML=`<div class="readwrap"><figure class="banner"><img src="img/${s.img}.webp" alt="${esc(s.title)}插圖"><figcaption><span>${esc(s.kind)}</span>${esc(s.title)}</figcaption></figure><div class="panel">
    <div class="ctrl">
      <button class="btn pri" id="pall" data-testid="play-all"><svg><use href="#play"/></svg>Susu 讀全文</button>
      <button class="btn" id="pstop"><svg><use href="#stop"/></svg>停止</button>
      <button class="btn sm" id="rate">${rate<1?'慢速':'正常速度'}</button>
      <button class="btn sm" id="big">字體大小</button>
    </div>
    <div class="txt" id="txt">${s.paras.map(ids=>`<p>${ids.map(i=>`<span class="s" data-s="${i}">${markWords(s.sents[i],s,i)}</span>`).join('')}</p>`).join('')}</div>
    <p class="mut">撳一句，Susu會讀那一句；撳粉紅色的詞語，可以看看解釋。</p>
    <div class="fact"><img src="${FACE.neko}" alt=""><p><b>Neko 小知識</b><br>${esc(s.fact)}</p><button class="ibtn" id="fact" aria-label="聽小知識"><svg><use href="#spk"/></svg></button></div>
    <div class="rec noprint"><p><b>我自己讀（可以不錄）</b>：撳「開始錄音」朗讀故事，讀完撳「停止」，再聽聽自己讀得怎樣。</p>
      <button class="btn mint sm" id="rec" data-testid="rec"><svg><use href="#mic"/></svg>開始錄音</button>
      <button class="btn sm" id="recplay" disabled><svg><use href="#play"/></svg>聽我讀</button></div>
    <div class="nextbar"><p>媽媽陪你讀、自己讀或者聽Susu讀，讀完一次就可以去下一站。</p><button class="btn pri" id="rdone" data-testid="read-done">${p.read?'下一站：Neko 生字':'讀完了，下一站：Neko 生字'}</button></div>
  </div></div>`;
  const txt=$('#txt');
  txt.addEventListener('click',e=>{
    const w=e.target.closest('.w');
    if(w){stopAudio();return wordModal(s,+w.dataset.w)}
    const el=e.target.closest('.s'); if(!el)return;
    stopAudio();const my=seqId;el.classList.add('is-now');play(`s_${s.id}_${el.dataset.s}`).then(()=>{if(my===seqId)el.classList.remove('is-now')});
  });
  $('#pall').onclick=async()=>{stopAudio();const my=seqId;await play('t_'+s.id);
    for(let i=0;i<s.sents.length;i++){if(my!==seqId)return;const el=txt.querySelector(`[data-s="${i}"]`);el.classList.add('is-now');el.scrollIntoView({block:'nearest',behavior:'smooth'});
      await play(`s_${s.id}_${i}`);el.classList.remove('is-now');}
    if(my===seqId&&!p.read){p.read=true;save();toast('Susu：讀完了，好棒');checkDone(s);refreshShell()}};
  $('#pstop').onclick=stopAudio;
  $('#rate').onclick=e=>{rate=rate<1?1:.8;e.currentTarget.textContent=rate<1?'慢速':'正常速度';au.playbackRate=rate};
  $('#big').onclick=()=>txt.classList.toggle('big');
  $('#fact').onclick=()=>{stopAudio();play('f_'+s.id)};
  $('#rdone').onclick=()=>{if(!p.read){p.read=true;save();checkDone(s)}stopAudio();stopRec();view.act='words';renderStory();window.scrollTo(0,0)};
  $('#rec').onclick=toggleRec;
  $('#recplay').onclick=playRec;
}
let rec=null,recURL=null,chunks=[];
let recAu=null;
async function toggleRec(){
  const b=$('#rec');
  if(rec&&rec.state==='recording'){stopRec();return}
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||!window.MediaRecorder){toast('這部機不支援錄音，請媽媽陪你讀一次就可以');return}
  try{
    const stream=await navigator.mediaDevices.getUserMedia({audio:true});
    const types=['audio/mp4','audio/aac','audio/webm;codecs=opus','audio/webm'];
    const mime=types.find(t=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t));
    chunks=[];rec=mime?new MediaRecorder(stream,{mimeType:mime}):new MediaRecorder(stream);
    rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};
    rec.onstop=()=>{stream.getTracks().forEach(t=>t.stop());if(recURL)URL.revokeObjectURL(recURL);
      recURL=URL.createObjectURL(new Blob(chunks,{type:rec.mimeType||mime||'audio/mp4'}));
      const rp=$('#recplay');if(rp)rp.disabled=false;const rb=$('#rec');if(rb){rb.classList.remove('on');rb.innerHTML='<svg><use href="#mic"/></svg>再錄一次'}};
    stopAudio();rec.start(500);b.classList.add('on');b.innerHTML='<svg><use href="#stop"/></svg>停止錄音';
  }catch(e){toast(window.top!==window?'請在 Safari 直接打開網站才可以錄音':'未能使用咪高峰，請在設定允許錄音')}
}
function playRec(){if(!recURL)return;stopAudio();try{if(recAu)recAu.pause();recAu=new Audio(recURL);recAu.play().catch(()=>toast('未能播放錄音'))}catch(e){}}
function stopRec(){if(rec&&rec.state==='recording')rec.stop()}

function wordModal(s,k){
  const w=s.words[k],inBook=S.book.some(b=>b.sid===s.id&&b.k===k);
  const m=$('#modal');m.hidden=false;
  m.innerHTML=`<div class="mbox" role="dialog" aria-modal="true" aria-label="${esc(w.w)}">
    <img src="${FACE.neko}" alt="" style="width:60px;height:60px;border-radius:50%;margin:0 auto 4px">
    <h2>${esc(w.w)}</h2><p class="m">${esc(w.m)}</p><p class="e">例句：${hl(w.ex,w.w)}</p>
    <div class="row"><button class="btn" id="mw"><svg><use href="#spk"/></svg>讀詞語</button><button class="btn" id="me"><svg><use href="#spk"/></svg>讀例句</button></div>
    <div class="row"><button class="btn ${inBook?'':'mint'}" id="mb">${inBook?'已在詞語簿':'加入詞語簿'}</button><button class="btn pri" id="mc">關閉</button></div></div>`;
  play(`w_${s.id}_${k}`);
  $('#mw').onclick=()=>play(`w_${s.id}_${k}`);$('#me').onclick=()=>play(`e_${s.id}_${k}`);
  $('#mb').onclick=e=>{if(!S.book.some(b=>b.sid===s.id&&b.k===k)){S.book.push({sid:s.id,k,d:today()});save();e.currentTarget.textContent='已在詞語簿';e.currentTarget.classList.remove('mint');toast('已加入詞語簿')}};
  $('#mc').onclick=closeModal;m.onclick=e=>{if(e.target===m)closeModal()};
}
function closeModal(){const m=$('#modal');m.hidden=true;m.innerHTML=''}
const hl=(t,w)=>esc(t).split(esc(w)).join(`<em>${esc(w)}</em>`);

/* ---------- words ---------- */
function paneWords(s){
  const p=P(s.id);
  $('#pane').innerHTML=`<div class="panel"><p class="mut" style="margin-bottom:12px">撳生字卡反轉，看看解釋和例句。全部反過來就完成啦（${p.flip.length}/${s.words.length}）。</p>
  <div class="wgrid">${s.words.map((w,k)=>{const inB=S.book.some(b=>b.sid===s.id&&b.k===k);return `
    <div class="wc ${p.flip.includes(k)?'is-flip':''}" data-k="${k}" data-testid="wc-${k}"><div class="wc-in">
      <button class="wc-f" data-flip="${k}" aria-label="生字卡 ${esc(w.w)}"><b>${esc(w.w)}</b><span class="mut">撳我反轉</span></button>
      <div class="wc-b"><b class="wt">${esc(w.w)}</b><p class="m">${esc(w.m)}</p><p class="e">${hl(w.ex,w.w)}</p>
        <div class="row"><button class="ibtn" data-pw="${k}" aria-label="讀詞語"><svg><use href="#spk"/></svg></button><button class="ibtn" data-pe="${k}" aria-label="讀例句"><svg><use href="#play"/></svg></button><button class="ibtn" data-back="${k}" aria-label="反回正面"><svg><use href="#back"/></svg></button></div>
        <button class="save ${inB?'on':''}" data-save="${k}">${inB?'已在詞語簿':'加入詞語簿'}</button></div>
    </div></div>`}).join('')}</div>
  <div class="nextbar"><p>認識了這些生字，就和Bobo一起答問題吧。</p><button class="btn pri" id="wnext" data-testid="words-next">下一站：Bobo 理解題</button></div></div>`;
  $('#wnext').onclick=()=>{stopAudio();view.act='quiz';renderStory();window.scrollTo(0,0)};
  const pane=$('#pane');
  pane.onclick=e=>{
    const t=e.target.closest('button');if(!t)return;
    if(t.dataset.flip!=null){const k=+t.dataset.flip;t.closest('.wc').classList.add('is-flip');play(`w_${s.id}_${k}`);
      if(!p.flip.includes(k)){p.flip.push(k);save();if(p.flip.length===s.words.length){toast('Neko：全部生字都認識了');setTimeout(refreshShell,900)}else{const mt=pane.querySelector('.mut');if(mt)mt.textContent=`撳生字卡反轉，看看解釋和例句。全部反過來就完成啦（${p.flip.length}/${s.words.length}）。`}}}
    else if(t.dataset.back!=null)t.closest('.wc').classList.remove('is-flip');
    else if(t.dataset.pw!=null)play(`w_${s.id}_${t.dataset.pw}`);
    else if(t.dataset.pe!=null)play(`e_${s.id}_${t.dataset.pe}`);
    else if(t.dataset.save!=null){const k=+t.dataset.save;if(!S.book.some(b=>b.sid===s.id&&b.k===k)){S.book.push({sid:s.id,k,d:today()});save();t.classList.add('on');t.textContent='已在詞語簿';toast('已加入詞語簿')}}
  };
}

/* ---------- quiz ---------- */
let Q=null;
function paneQuiz(s){
  const p=P(s.id);
  if(!Q||Q.sid!==s.id){Q={sid:s.id,i:0,res:[],tries:0,answered:false}}
  if(p.quiz&&p.quiz.done&&Q.i===0&&!Q.res.length&&!Q.review) return quizResult(s,true);
  const q=s.quiz[Q.i], n=s.quiz.length;
  const dots=s.quiz.map((_,i)=>`<i class="${i<Q.res.length?(Q.res[i]?'ok':'bad'):i===Q.i?'now':''}"></i>`).join('');
  let body='';
  if(q.lv===3){
    body=`<textarea id="free" placeholder="可以寫下來，也可以講給爸爸媽媽聽。" aria-label="我的答案"></textarea>
    <div id="smp"></div>`;
  }else if(q.kind==='sent'){
    const ids=s.paras[q.para];
    body=`<div class="sopts">${ids.map((sid,j)=>`<button class="opt" data-o="${j}">${esc(s.sents[sid])}</button>`).join('')}</div><div id="evb"></div>`;
  }else{
    if(!Q.order||Q.order.qi!==Q.i)Q.order={qi:Q.i,o:shuffle(q.opts.map((_,j)=>j))};
    body=`<div class="opts">${Q.order.o.map(j=>`<button class="opt" data-o="${j}">${esc(q.opts[j])}</button>`).join('')}</div><div id="evb"></div>`;
  }
  $('#pane').innerHTML=`<div class="panel">
    <div class="qhead"><span class="lv lv${q.lv}">${LV[q.lv]}</span><span class="mut">第 ${Q.i+1} / ${n} 題</span><div class="dots">${dots}</div></div>
    <div class="qq"><img src="${FACE.bobo}" alt=""><p>${esc(q.q)}</p><button class="ibtn" id="qa" aria-label="讀題目"><svg><use href="#spk"/></svg></button></div>
    ${body}
    <div class="qnav"><button class="btn sm" id="seeTxt">看看故事</button>${q.lv===3?'<button class="btn lil" id="showS">看看Bobo的答案</button>':''}<button class="btn pri" id="next" ${q.lv===3?'':'disabled'} data-testid="q-next">${Q.i===n-1?'完成':'下一題'}</button></div>
  </div>`;
  play(`q_${s.id}_${Q.i}`);
  $('#qa').onclick=()=>play(`q_${s.id}_${Q.i}`);
  $('#seeTxt').onclick=()=>storyPeek(s);
  const next=$('#next');
  next.onclick=()=>{
    if(q.lv===3&&Q.res.length===Q.i)Q.res.push(true);
    Q.i++;Q.tries=0;Q.answered=false;
    if(Q.i>=n){const first=Q.res.filter(Boolean).length;p.quiz={done:true,first,total:n,d:today()};save();checkDone(s);Q.review=false;Q.i=0;Q.res=[];quizResult(s,false,first);refreshAct();}
    else paneQuiz(s);
  };
  if(q.lv===3){$('#showS').onclick=()=>{$('#smp').innerHTML=`<div class="sample"><b>Bobo 的答案：</b>${esc(q.sample)}</div>`};return}
  const ans=Array.isArray(q.a)?q.a:[q.a];
  $('#pane').querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{
    if(Q.answered)return;const j=+b.dataset.o;
    if(ans.includes(j)){Q.answered=true;b.classList.add('ok');if(Q.res.length===Q.i)Q.res.push(Q.tries===0);cheer();next.disabled=false;
      const ev=q.kind==='sent'?null:q.ev;
      if(ev!=null)$('#evb').innerHTML=`<div class="ev"><b>答案藏在這句：</b><q>${esc(s.sents[ev])}</q></div>`;
      else if(q.kind==='sent')$('#evb').innerHTML=`<div class="ev"><b>Bobo：</b>找對了，就是這一句。</div>`;
    }else{Q.tries++;b.classList.add('bad','shake');play('no');}
  });
}
function refreshAct(){const y=window.scrollY;const pane=$('#pane').innerHTML;renderStory();$('#pane').innerHTML=pane;bindResult();window.scrollTo(0,y)}
let lastStory=null;
function quizResult(s,old,first){
  lastStory=s;const p=P(s.id),n=s.quiz.length;first=first!=null?first:p.quiz.first;const st=storyStars(s);
  $('#pane').innerHTML=`<div class="panel result"><img src="${FACE.bobo}" alt=""><h2>${st===3?'全部一次答對':'完成理解題'}</h2>
    <p>第一次就答對 ${first} / ${n} 題（說感受題都計算在內）</p>${starHTML(st)}
    <div class="qnav" style="justify-content:center"><button class="btn" id="again">再做一次</button><button class="btn pri" id="toOrder">下一站：故事排排隊</button></div></div>`;
  bindResult();
}
function bindResult(){const s=lastStory;const a=$('#again');if(a)a.onclick=()=>{Q={sid:s.id,i:0,res:[],tries:0,review:true};paneQuiz(s)};const o=$('#toOrder');if(o)o.onclick=()=>{view.act='order';renderStory()}}
function storyPeek(s){
  const m=$('#modal');m.hidden=false;
  m.innerHTML=`<div class="mbox" style="max-width:640px;text-align:left;max-height:80vh;overflow:auto"><div class="txt" style="font-size:21px;line-height:1.9">${s.paras.map(ids=>`<p>${ids.map(i=>esc(s.sents[i])).join('')}</p>`).join('')}</div><div class="row"><button class="btn pri" id="mc">返回題目</button></div></div>`;
  $('#mc').onclick=closeModal;m.onclick=e=>{if(e.target===m)closeModal()};
}

/* ---------- order ---------- */
let O=null;
function nextStory(s){const st=findStory(s.id).st,i=st.stories.findIndex(x=>x.id===s.id);return st.stories[i+1]||null}
function paneOrder(s){
  const p=P(s.id);
  if(!O||O.sid!==s.id)O={sid:s.id,placed:[],pool:shuffle(s.order.map((_,i)=>i))};
  if(O.pool.length>1&&O.pool.every((v,i)=>v===i)&&!O.placed.length)O.pool=shuffle(O.pool);
  const full=O.placed.length===s.order.length;
  $('#pane').innerHTML=`<div class="panel">
    <div class="qq"><span class="ic" style="width:56px;height:56px;border-radius:50%;display:grid;place-items:center;background:var(--butter-l);color:var(--butter-d);font-family:var(--f-display);font-size:26px;flex:none">序</span><p>故事發生的次序是怎樣的？請按次序撳下面的句子。</p></div>
    <div class="slots">${s.order.map((_,i)=>`<div class="slot ${i<O.placed.length?'full':''}"><span class="n">${i+1}</span><span>${i<O.placed.length?esc(s.order[O.placed[i]]):''}</span></div>`).join('')}</div>
    <div class="pool">${O.pool.filter(i=>!O.placed.includes(i)).map(i=>`<button class="opt" data-i="${i}">${esc(s.order[i])}</button>`).join('')}</div>
    ${full?`<div class="result"><h2>排好了</h2><p>你記得故事的次序，真厲害。</p><div class="qnav" style="justify-content:center"><button class="btn" id="oAgain">再玩一次</button><button class="btn pri" id="oNext" data-testid="order-next">${nextStory(s)?'下一個故事':'回到車站'}</button></div></div>`:''}
  </div>`;
  $('#pane').querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{
    const i=+b.dataset.i;
    if(i===O.placed.length){O.placed.push(i);
      if(O.placed.length===s.order.length){cheer();if(!p.order){p.order=true;save();checkDone(s);refreshShell();return}}
      else play('ok2');
      paneOrder(s);
    }else{b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake');play('no')}
  });
  const ag=$('#oAgain');if(ag)ag.onclick=()=>{O=null;paneOrder(s)};
  const on=$('#oNext');if(on)on.onclick=()=>{const n=nextStory(s),st=findStory(s.id).st;O=null;go(n?{tab:'home',station:st.id,story:n.id,act:'read'}:{tab:'home',station:st.id})};
}

/* ---------- completion + stamps ---------- */
function checkDone(s){
  const p=P(s.id);
  if(p.done||!(p.quiz&&p.quiz.done&&p.order))return;
  p.done=true;p.date=today();
  const {st}=findStory(s.id);
  S.log.push({sid:s.id,d:today(),min:Math.max(1,Math.round(p.sec/60)),stars:storyStars(s),rate:0});
  save();
  if(stationDone(st)&&!S.stamps[st.id]){S.stamps[st.id]=today();save();setTimeout(()=>stampModal(st),500)}
  else{play('done');toast('完成這個故事')}
}
function stampModal(st){
  const m=$('#modal');m.hidden=false;
  m.innerHTML=`<div class="mbox" role="dialog" aria-modal="true"><h2>蓋印章</h2>
    <div class="vstamp pop" style="--c:${st.color}"><img src="img/stamp_${st.id}.webp" alt="${esc(st.name)}印章"><span class="ink">入境 ARRIVED<b>${esc(st.name)}</b>${S.stamps[st.id]}</span></div>
    <p class="m">你讀完了${esc(st.name)}全部故事，Susu、Neko和Bobo幫你蓋好印章了。</p><div class="row"><button class="btn" id="mp">看看護照</button><button class="btn pri" id="mc">好</button></div></div>`;
  play(C.stations.some(x=>x.id===st.id&&x.stories)?'stamp_'+st.id:'stamp');
  $('#mc').onclick=closeModal;$('#mp').onclick=()=>{closeModal();ppPage=Math.max(1,ppPages().indexOf('v:'+st.id));go({tab:'pass'})};
}

/* ---------- passport ---------- */
let ppPage=0;
const PPNO='WT-2026-0001';
function ppPages(){const a=['cover','info','notes',...C.stations.map(st=>'v:'+st.id)];if(a.length%2===0)a.push('end');return a}
function wide(){return window.matchMedia('(min-width:780px)').matches}
function ppPageHTML(k,n){
  const foot=`<span class="pfoot"><span>${PPNO}</span><span>${n}</span></span>`;
  if(k==='info'){
    if(!S.issued){S.issued=today();save()}
    const face=S.face||'susu',nm=S.name||'';
    const mrz1=('P<RDL'+(nm?'':'')+'<<WORLD<TRAIN<<READER').padEnd(36,'<'),mrz2=(PPNO.replace(/-/g,'')+'<8RDL'+S.issued.replace(/\D/g,'').slice(2)+'<<SUSUNEKOBOBO').padEnd(36,'<').slice(0,36);
    return `<div class="ppage info"><div class="phead"><span>閱讀國 · 三公仔環遊世界列車</span><small>READING PASSPORT</small></div>
      <div class="idgrid"><button class="photo noprint-btn" id="ppface" aria-label="換相片"><img src="${FACE[face]}" alt="護照相片"><small class="noprint">撳一下換相片</small></button>
      <dl><dt>姓名 Name</dt><dd><input id="ppname" maxlength="12" value="${esc(nm)}" placeholder="寫上你的名字" aria-label="姓名"></dd>
      <dt>護照號碼 Passport No.</dt><dd class="mono">${PPNO}</dd>
      <dt>國籍 Nationality</dt><dd>閱讀國 Reading Land</dd>
      <dt>簽發日期 Date of issue</dt><dd class="mono">${S.issued}</dd>
      <dt>簽發機關 Authority</dt><dd>列車長 Susu</dd></dl></div>
      <div class="sig"><span>列車長簽名</span><b>Susu</b><span class="seal">列車長<br>之印</span></div>
      <div class="mrz">${esc(mrz1)}<br>${esc(mrz2)}</div>${foot}</div>`}
  if(k==='notes'){
    const got=Object.keys(S.stamps).length,done=C.stations.reduce((a,st)=>a+(st.stories||[]).filter(x=>P(x.id).done).length,0),stars=S.log.reduce((a,e)=>a+e.stars,0);
    return `<div class="ppage notes"><div class="phead"><span>乘客守則</span><small>NOTES FOR TRAVELLERS</small></div>
      <ol><li>每一站有三個故事，請先聽Susu讀故事。</li><li>和Neko認識生字，喜歡的詞語可以放進詞語簿。</li><li>和Bobo答問題、玩故事排排隊。</li><li>讀完一站的三個故事，就可以在簽證頁蓋印章。</li></ol>
      <div class="phead sm"><span>我的旅程紀錄</span><small>MY JOURNEY</small></div>
      <div class="pstat"><div><b>${got}</b><span>個印章</span></div><div><b>${done}</b><span>個故事</span></div><div><b>${stars}</b><span>粒星星</span></div></div>
      <div class="crewline">${['susu','neko','bobo'].map(f=>`<img src="${FACE[f]}" alt="">`).join('')}<span>一路陪你去旅行</span></div>
      <div class="holder"><span>持照人簽名</span><i></i></div>${foot}</div>`}
  if(k==='end')return `<div class="ppage end"><div class="phead"><span>更多車站</span><small>COMING SOON</small></div><div class="endin">${trainHTML()}<p>新的車站會陸續開通，<br>請帶好護照，準備上車。</p></div>${foot}</div>`;
  const st=C.stations.find(x=>'v:'+x.id===k),has=S.stamps[st.id],rot=[-9,7,-5,10,-7][C.stations.indexOf(st)%5];
  return `<div class="ppage visa" style="--c:${st.color}"><div class="phead"><span>簽證 VISA · ${esc(st.name)}</span><small>${esc(st.en.toUpperCase())} · WEEK ${st.week}</small></div>
    <div class="vbox">${has?`<div class="vstamp" style="--c:${st.color};--r:${rot}deg" data-testid="stamp-${st.id}"><img src="img/stamp_${st.id}.webp" alt="${esc(st.name)}印章"><span class="ink">入境 ARRIVED<b>${esc(st.name)}</b>${has}</span></div>`
      :`<div class="vstamp vempty"><img src="img/stamp_${st.id}.webp" alt=""><span class="wait">${st.open?'讀完三個故事<br>就可以蓋印章':`第 ${st.week} 週開車<br>敬請期待`}</span></div>`}</div>
    ${st.open&&st.stories?`<ul class="vlist">${st.stories.map(x=>`<li class="${P(x.id).done?'ok':''}"><i>${P(x.id).done?'<svg><use href="#check"/></svg>':''}</i>《${esc(x.title)}》</li>`).join('')}</ul>`:`<p class="vsoon">Susu、Neko和Bobo正在準備${esc(st.name)}的故事。</p>`}${foot}</div>`;
}
function renderPass(){
  const pages=ppPages(),W=wide();
  if(ppPage>=pages.length)ppPage=0;
  let body;
  if(ppPage===0){
    body=`<button class="ppcover" id="ppopen" data-testid="pp-open"><span class="emb"><svg><use href="#t-train"/></svg></span><b>閱讀護照</b><small>READING PASSPORT</small><span class="cv-sub">三公仔環遊世界列車</span><span class="cv-chip"></span><span class="cv-tap">撳一下打開護照</span></button>`;
  }else{
    let i=ppPage; if(W&&i%2===0)i--; ppPage=i;
    const idx=W?[i,i+1]:[i];
    body=`<div class="ppbook ${W?'spread':'single'}">${idx.filter(j=>j<pages.length).map(j=>ppPageHTML(pages[j],j)).join('')}</div>
      <div class="ppnav noprint"><button class="btn sm" id="ppprev"><svg><use href="#back"/></svg>${i<=1?'合上護照':'上一頁'}</button><span class="mut">${W?`第 ${i}–${Math.min(i+1,pages.length-1)} 頁`:`第 ${i} 頁`} / 共 ${pages.length-1} 頁</span><button class="btn sm pri" id="ppnext" ${idx[idx.length-1]>=pages.length-1?'disabled':''}>下一頁<svg style="transform:scaleX(-1)"><use href="#back"/></svg></button></div>`;
  }
  app.innerHTML=`<h2 class="sec noprint">我的閱讀護照 <small>已蓋 ${Object.keys(S.stamps).length} / ${C.stations.length} 個印章</small><button class="btn sm" id="ppprint" style="margin-left:auto">列印護照</button></h2>
  <div class="ppwrap noprint">${body}</div>
  <div class="ppprint">${pages.slice(1).map((k,j)=>ppPageHTML(k,j+1)).join('')}</div>`;
  $('#ppprint').onclick=()=>window.print();
  const o=$('#ppopen');if(o)o.onclick=()=>{ppPage=1;renderPass()};
  const pv=$('#ppprev');if(pv)pv.onclick=()=>{ppPage=ppPage<=1?0:ppPage-(W?2:1);renderPass()};
  const nx=$('#ppnext');if(nx)nx.onclick=()=>{ppPage+=W?2:1;renderPass()};
  const f=$('.ppwrap #ppface');if(f)f.onclick=()=>{const L=['susu','neko','bobo'];S.face=L[(L.indexOf(S.face||'susu')+1)%3];save();renderPass()};
  const n=$('.ppwrap #ppname');if(n)n.oninput=()=>{S.name=n.value.trim().slice(0,12);save();document.querySelectorAll('.ppprint #ppname').forEach(x=>x.value=n.value)};
}
let rsT;window.addEventListener('resize',()=>{clearTimeout(rsT);rsT=setTimeout(()=>{if(C&&view.tab==='pass'&&!view.station)renderPass()},200)});

function renderBook(){
  const items=S.book.map(b=>{const f=findStory(b.sid);return f?{...b,w:f.s.words[b.k],s:f.s}:null}).filter(Boolean);
  app.innerHTML=`<div class="print-head">我的詞語簿</div><h2 class="sec noprint">我的詞語簿 <small>${items.length} 個詞語</small></h2>
  ${items.length?`<div class="topbar noprint"><button class="btn sm" id="pr">列印詞語簿</button></div>
  <div class="blist">${items.map((it,i)=>`<div class="bi"><div><b>${esc(it.w.w)}</b><p>${esc(it.w.m)}</p><p class="mut">${hl(it.w.ex,it.w.w)}</p><p class="mut">來自《${esc(it.s.title)}》</p></div>
    <div class="noprint" style="display:flex;flex-direction:column;gap:6px;margin-left:auto"><button class="ibtn" data-pw="${i}" aria-label="讀詞語"><svg><use href="#spk"/></svg></button><button class="x" data-rm="${i}">移除</button></div></div>`).join('')}</div>`
  :`<div class="empty"><img src="${FACE.neko}" alt=""><p>詞語簿還是空的。</p><p class="mut">在生字卡撳「加入詞語簿」，喜歡的詞語就會放在這裏。</p></div>`}`;
  app.querySelectorAll('[data-pw]').forEach(b=>b.onclick=()=>{const it=items[+b.dataset.pw];play(`w_${it.sid}_${it.k}`)});
  app.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{const it=items[+b.dataset.rm];S.book=S.book.filter(x=>!(x.sid===it.sid&&x.k===it.k));save();renderBook()});
  const pr=$('#pr');if(pr)pr.onclick=()=>window.print();
}

/* ---------- reading log ---------- */
function renderLog(){
  const L=S.log, mins=L.reduce((a,b)=>a+b.min,0), stars=L.reduce((a,b)=>a+b.stars,0);
  app.innerHTML=`<div class="print-head">閱讀日誌</div><h2 class="sec noprint">閱讀日誌</h2>
  <div class="sum"><div><span class="mut">讀完的故事</span><b>${L.length} 篇</b></div><div><span class="mut">閱讀時間</span><b>${mins} 分鐘</b></div><div><span class="mut">得到的星星</span><b>${stars} 粒</b></div></div>
  ${L.length?`<div class="topbar noprint"><button class="btn sm" id="pr">列印閱讀日誌</button></div>
  <table class="log"><thead><tr><th>日期</th><th>故事</th><th>時間</th><th>星星</th><th>我有多喜歡</th></tr></thead><tbody>
  ${L.map((e,i)=>{const f=findStory(e.sid);return `<tr><td data-l="日期">${e.d}</td><td>${f?esc(f.st.name)+'《'+esc(f.s.title)+'》':''}</td><td data-l="時間">${e.min} 分鐘</td><td data-l="星星">${starHTML(e.stars)}</td>
    <td data-l="我有多喜歡"><span class="hearts">${[1,2,3,4,5].map(h=>`<button class="${h<=e.rate?'on':''}" data-r="${i}" data-h="${h}" aria-label="${h}顆心"><svg><use href="#heart"/></svg></button>`).join('')}</span></td></tr>`}).join('')}
  </tbody></table>`
  :`<div class="empty"><img src="${FACE.susu}" alt=""><p>還未有紀錄。</p><p class="mut">每讀完一個故事，這裏就會自動記下日期和閱讀時間。</p></div>`}`;
  app.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{S.log[+b.dataset.r].rate=+b.dataset.h;save();renderLog()});
  const pr=$('#pr');if(pr)pr.onclick=()=>window.print();
}

document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#modal').hidden)closeModal()});
fetch('content.json').then(r=>r.json()).then(j=>{C=j;renderBoard();render()}).catch(()=>{app.innerHTML='<p class="empty">載入失敗，請重新整理頁面。</p>'});

/* ---------- A4 print ---------- */
function seeded(str){let h=1779033703^str.length;for(let i=0;i<str.length;i++){h=Math.imul(h^str.charCodeAt(i),3432918353);h=h<<13|h>>>19}return()=>{h=Math.imul(h^h>>>16,2246822507);h=Math.imul(h^h>>>13,3266489909);return((h^=h>>>16)>>>0)/4294967296}}
function sshuffle(arr,key){const r=seeded(key);let a;for(let t=0;t<8;t++){a=arr.slice();for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}if(a.length<2||a.some((v,i)=>v!==arr[i]))break}return a}
const PRT={story:true,words:true,quiz:true,key:false};
function printModal(s,st){
  stopAudio();const m=$('#modal');
  const it=[['story','故事全文','連插圖，字體較大'],['words','詞語簿','詞語、解釋和例句'],['quiz','練習工作紙','理解題和排次序'],['key','答案頁','給爸爸媽媽核對']];
  m.innerHTML=`<div class="mbox pbox" role="dialog" aria-label="打印A4版"><h2>打印 A4 版</h2><p class="pm-sub">${esc(st.name)}・${esc(s.title)}</p>
  <div class="pchk">${it.map(([k,t,d])=>`<label><input type="checkbox" data-k="${k}" ${PRT[k]?'checked':''}><span><b>${t}</b><small>${d}</small></span></label>`).join('')}</div>
  <div class="row"><button class="btn" id="pcan">取消</button><button class="btn pri" id="pgo" data-testid="print-go"><svg><use href="#prn"/></svg>打印</button></div></div>`;
  m.hidden=false;
  m.querySelectorAll('[data-k]').forEach(c=>c.onchange=()=>{PRT[c.dataset.k]=c.checked});
  $('#pcan').onclick=closeModal;m.onclick=e=>{if(e.target===m)closeModal()};
  $('#pgo').onclick=()=>{if(!PRT.story&&!PRT.words&&!PRT.quiz&&!PRT.key){toast('請最少揀一項');return}closeModal();doPrint(s,st)};
}
function buildPrint(s,st){
  const head=(sub)=>`<header class="ph"><div class="ph-l"><span class="ph-st">${esc(st.name)}</span><span class="ph-sub">${sub}</span></div><div class="ph-r">姓名：<i></i>日期：<i class="d"></i></div></header><div class="pbody">`;
  const foot=`</div><footer class="pf">三公仔環遊世界列車・${esc(st.name)}・${esc(s.title)}</footer>`;
  const W=new Set(s.words.map(w=>w.w));
  let n=0;const pg=[];
  if(PRT.story){
    pg.push(`<section class="a4p story">${head(esc(s.kind))}<h1 class="pt">${esc(s.title)}</h1>
    <img class="pimg" src="img/${s.img}.webp" alt="">
    <div class="ptxt">${s.paras.map((ids,k)=>`<p><b class="pn">${k+1}</b>${ids.map(i=>markWords(s.sents[i],s,i)).join('')}</p>`).join('')}</div>
    ${s.fact?`<div class="pfact"><img src="${FACE.susu}" alt=""><div><b>小知識</b>${esc(s.fact)}</div></div>`:''}${foot}</section>`);
  }
  if(PRT.words){
    pg.push(`<section class="a4p">${head('詞語簿')}<h1 class="pt">${esc(s.title)}・詞語簿</h1>
    <table class="pw"><thead><tr><th>詞語</th><th>解釋</th><th>例句</th><th>抄一次</th></tr></thead><tbody>
    ${s.words.map(w=>`<tr><td class="w">${esc(w.w)}</td><td>${esc(w.m)}</td><td>${esc(w.ex)}</td><td class="cp">${[...w.w].map(()=>'<span class="grid"></span>').join('')}</td></tr>`).join('')}</tbody></table>${foot}</section>`);
  }
  const L='ABCD';
  if(PRT.quiz){
    const qs=s.quiz.map((q,qi)=>{n++;let b='';
      if(q.kind==='sent'){b=`<div class="pq-note">（請在故事第${q.para+1}段把那一句劃上橫線，再抄在下面。）</div><div class="lines"><i></i><i></i></div>`}
      else if(q.opts){const o=sshuffle(q.opts.map((_,j)=>j),s.id+qi);b=`<ol class="po">${o.map((j,k)=>`<li><span class="bx"></span>${L[k]}. ${esc(q.opts[j])}</li>`).join('')}</ol>`}
      else b=`<div class="lines"><i></i><i></i><i></i></div>`;
      return `<div class="pq"><div class="pq-q"><b>${n}.</b> ${esc(q.q.replace(/請撳出那一句。?/,'請找出那一句。'))}</div>${b}</div>`}).join('');
    const ord=s.order?sshuffle(s.order.map((_,i)=>i),s.id+'o'):[];
    pg.push(`<section class="a4p">${head('練習工作紙')}<h1 class="pt">${esc(s.title)}・理解練習</h1><p class="pfoc">閱讀重點：${esc(s.focus||'')}</p>${qs}
    ${ord.length?`<div class="pq"><div class="pq-q"><b>${++n}.</b> 故事排排隊：請在方格內寫上 1 至 ${ord.length}，排出事情發生的次序。</div><ul class="pord">${ord.map(i=>`<li><span class="bx big"></span>${esc(s.order[i])}</li>`).join('')}</ul></div>`:''}${foot}</section>`);
  }
  if(PRT.key){
    let k=0;const ks=s.quiz.map((q,qi)=>{k++;let a;
      if(q.kind==='sent'){const ids=s.paras[q.para];a=(Array.isArray(q.a)?q.a:[q.a]).map(j=>'「'+esc(s.sents[ids[j]])+'」').join(' 或 ')}
      else if(q.opts){const o=sshuffle(q.opts.map((_,j)=>j),s.id+qi);const p=o.indexOf(0);a=L[p]+'. '+esc(q.opts[0])}
      else a='（自由作答）參考：'+esc(q.sample||'');
      return `<li><b>${k}.</b> ${a}</li>`}).join('');
    const ord=s.order?sshuffle(s.order.map((_,i)=>i),s.id+'o'):[];
    pg.push(`<section class="a4p key">${head('答案頁（家長用）')}<h1 class="pt">${esc(s.title)}・答案</h1><ul class="pkey">${ks}${ord.length?`<li><b>${k+1}.</b> 方格由上至下應填：${ord.map(i=>i+1).join('、')}</li>`:''}</ul>${foot}</section>`);
  }
  return pg.join('');
}
function fitPages(d){
  d.querySelectorAll('.a4p').forEach(pg=>{const b=pg.querySelector('.pbody');let k=pg.classList.contains('story')?1.2:1;pg.style.setProperty('--k',k);
    while(b.scrollHeight>b.clientHeight+1&&k>0.62){k=Math.round((k-0.03)*100)/100;pg.style.setProperty('--k',k)}
    pg.dataset.k=k});
}
async function doPrint(s,st){
  const d=$('#printdoc');d.innerHTML=buildPrint(s,st);
  const imgs=[...d.querySelectorAll('img')];
  await Promise.all(imgs.map(i=>i.complete?1:new Promise(r=>{i.onload=i.onerror=r})));
  try{if(document.fonts&&document.fonts.ready)await document.fonts.ready}catch(e){}
  d.classList.add('measure');fitPages(d);d.classList.remove('measure');
  document.body.classList.add('printing');
  setTimeout(()=>window.print(),200);
}

})();
