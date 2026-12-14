import {realmArt} from './visual-scenes.mjs';
import {questionMarkup,initialResponse,readyResponse,bindQuestion} from './question-ui.mjs';
import {questProgress,workshopTasks,workshops} from './expeditions.mjs';
import {drawBadge} from './badge-art.mjs';
import {items,objectives,finalQuestions} from './adventure-data.mjs';
import {worlds} from './worlds.mjs';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function createAdventureUI(ctx){
 const {getPlayer,setPlayer,api,modal,icon,portrait,render,onWorld,onFinal,onLearning,onLeague,onHome,onMap,onStudio}=ctx;
 let tab='story',transferPageIndex=0,page=0,crew=null,loading=false,error='',working=false,confirmation=null;
 let teamMode='project',projectChoice=null,projectKey='';
 const $=s=>modal.querySelector(s),av=()=>getPlayer().adventure||{};
 const progress=w=>w.questions.filter((_,i)=>getPlayer().rewards.claimed.includes(w.id+':'+i)&&!getPlayer().state.review?.includes(w.id+':'+i)).length;
 const actions=async(fn,success)=>{if(working)return;working=true;error='';draw();try{await fn();if(success)error=success;}catch(e){error=e.message;}finally{working=false;render();draw();}};
 async function game(body){const r=await api('/api/game',body);setPlayer(r.player);return r;}
 function weeklyGoal(){const experience=getPlayer().learning.experience;return '<span class="weekly-goal"><b>'+experience.activeDays+'/'+experience.goal+'</b><label>Son 7 günde çalışma<select id="weekly-goal" aria-label="Haftalık çalışma günü hedefin">'+[1,3,5].map(n=>'<option value="'+n+'" '+(n===experience.goal?'selected':'')+'>'+n+' gün hedefle</option>').join('')+'</select></label></span>';}
 function story(){
  const a=av(),n=a.mastered,next=worlds.find(w=>progress(w)<5);
  return `<section class="story-chapter"><div class="story-orb" aria-hidden="true">${a.finalWon?'🛡️':'✨'}</div><div><span class="eyebrow">ORTAK KALKAN · ${n}/6 IŞIK PARÇASI</span><h2>${a.finalWon?'Ortak Kalkan parlıyor!':a.chapter.title}</h2><p>${a.finalWon?'Sis dağıldı. Altı adayı korudun! Şimdi özel görevlerde ada sakinlerine yardım edebilirsin.':a.chapter.text}</p></div></section>
  <div class="light-fragments" aria-label="Altı ışık parçası">${worlds.map(w=>`<span class="${progress(w)===5?'lit':''}"><i aria-hidden="true">◆</i><b>${w.name} · ${progress(w)}/5</b></span>`).join('')}</div>
  <div class="studio-entry-links">${a.finalWon?'<button class="primary" data-journey="quests">Özel görevleri aç</button>':next?`<button class="primary" id="story-next">${next.name} adasına git</button>`:'<button class="primary" data-journey="final">Finale git</button>'}<button class="secondary" data-open-studio="world">Canlanan dünyam</button><button class="secondary" data-open-studio="cases">Olay dosyalarım</button></div>`;
 }
 function questPage(){
  const rows=getPlayer().learning.quests,missions=questProgress(rows);
  return `<div class="quest-intro"><b>${rows.filter(t=>t.complete).length}/18 aşama</b> · Her adayı bitirince bir görev açılır. Üç aşamayı tamamla, rozeti kazan.</div>
  <div class="quest-grid">${missions.map((c,i)=>{
   const task=c.next||c.tasks[0],unlocked=rows.some(r=>r.id===task.id&&r.open);
   return `<article class="quest-card"><div class="quest-art">${drawBadge('quest-'+c.skill,!!c.next)}</div>
    <div><small>${worlds[i].name} · ${c.count}/3</small><h3>${c.title}</h3>
    <p>${!unlocked?'Önce bu adayı tamamla.':c.next?task.title:'✓ '+c.badge+' rozetini kazandın!'}</p></div>
    <button class="secondary" data-transfer="${task.id}" ${!unlocked||working?'disabled':''}>${!unlocked?'Kilitli':!c.next?'Tekrar çöz':c.count?'Devam et':'Başla'}</button></article>`;
  }).join('')}</div>`;
 }
 function team(){
  if(loading)return '<p class="center-message">Takımın geliyor…</p>';
  if(confirmation)return `<section class="gift-confirm"><h2>${confirmation.type==='leave'?'Takımından ayrılsın mı?':confirmation.type==='thanks'?'Arkadaşına teşekkür et':'Bir parçanı hediye et'}</h2><p>${confirmation.type==='leave'?'XP, rozet ve koleksiyonun sende kalır.':confirmation.type==='thanks'?`Bir ipucunu birlikte konuştuğun ${esc(confirmation.to)} için “Yol Gösterici” teşekkürü gönderilecek. Bu işlem XP kazandırmaz.`:`${esc(items.find(i=>i.id===confirmation.item)?.name)} çantandan çıkıp ${esc(confirmation.to)} adlı takım arkadaşına geçecek.`}</p><div class="reward-actions"><button class="secondary" id="cancel-social">Vazgeç</button><button class="primary" id="confirm-social" ${working?'disabled':''}>${working?'Kaydediliyor…':'Onayla'}</button></div></section>`;
  if(!crew)return `<section class="team-welcome"><div class="team-art" aria-hidden="true">🧩</div><h2>Birlikte düşün, birlikte güçlen.</h2><p>Aynı sınıftaki arkadaşlarınla en fazla 8 kişilik bir takım kur. Bir ipucunu konuşun, birbirinize teşekkür edin ve ortak hedefi tamamlayın.</p><button class="primary" id="create-crew" ${working?'disabled':''}>Yeni takım kur</button><form id="join-crew"><label for="crew-code">Arkadaşının takım kodu</label><div><input id="crew-code" maxlength="8" minlength="8" pattern="[A-Fa-f0-9]{8}" required autocomplete="off" placeholder="8 karakterli kod"><button class="secondary" ${working?'disabled':''}>Katıl</button></div></form><small>Kodu yalnızca tanıdığın arkadaşlarınla paylaş. Gerçek ad, adres veya iletişim bilgisi gerekmez.</small></section>`;
  if(teamMode==='project')return projectPage();
  const a=av(),others=crew.members.filter(p=>!p.isMe),maxPages=Math.max(1,Math.ceil(crew.members.length/4));page=Math.min(page,maxPages-1);
  return `<div class="team-switch"><button class="secondary" data-team-mode="project">Ortak görev</button><button class="secondary" id="refresh-crew">Yenile</button></div><div class="team-top"><div><h2>Işık Takımı</h2><p>Takım kodun: <strong class="crew-code">${crew.code}</strong> · ${crew.members.length} / 8 kaşif</p></div><button class="text-button" id="leave-crew">Takımdan ayrıl</button></div><section class="team-goal"><div><b>Birlikte 15 karar keşfedin</b><span>${crew.goal.count} / 15 · En az 2 takım arkadaşı</span><progress max="15" value="${Math.min(15,crew.goal.count)}" aria-label="Takım hedefi"></progress></div><button class="${a.teamReward?'secondary':'primary'}" id="claim-team" ${!crew.goal.ready||a.teamReward||working?'disabled':''}>${a.teamReward?'20 mağaza XP’si kazanıldı':'+20 mağaza XP’si'}</button></section><div class="crew-members">${crew.members.slice(page*4,(page+1)*4).map(p=>`<article>${portrait(p.avatar)}<span><b>${esc(p.username)} ${p.isMe?'(sen)':''}</b><small>${p.learned} karar · ${p.thanks} teşekkür</small></span>${p.isMe?'':`<button class="secondary" data-thanks="${esc(p.username)}" ${working?'disabled':''}>Teşekkür et</button>`}</article>`).join('')}</div>${maxPages>1?`<div class="adventure-pagination"><button class="secondary" id="members-prev" ${page===0?'disabled':''}>←</button><span>${page+1} / ${maxPages}</span><button class="secondary" id="members-next" ${page===maxPages-1?'disabled':''}>→</button></div>`:''}<form id="gift-form" class="gift-form"><label>Koleksiyondan hediye<select name="item" required><option value="">Bir parça seç</option>${items.filter(i=>a.inventory?.includes(i.id)).map(i=>`<option value="${i.id}">${i.emoji} ${i.name}</option>`).join('')}</select></label><label>Takım arkadaşın<select name="to" required><option value="">Bir arkadaş seç</option>${others.map(p=>`<option value="${esc(p.username)}">${esc(p.username)}</option>`).join('')}</select></label><button class="primary" ${!others.length||!a.inventory?.length||working?'disabled':''}>Hediyeyi hazırla</button></form><p class="adventure-note">Teşekkür rozetini arkadaşların verir. Takım hedefi ödülü hesap başına bir kez kazanılır; hediyeler XP kazandırmaz.</p>`;
 }
 function projectPage(){const p=crew.project,q=p.mine.question,key=q.id+':'+crew.code;if(projectKey!==key){projectChoice=initialResponse(q);projectKey=key;}return '<div class="team-switch"><button class="secondary" data-team-mode="members">Arkadaşlar ve paylaşım</button><button class="secondary" id="refresh-crew">Yenile</button></div><h2>'+esc(p.title)+'</h2><p>Takım kodu: <b>'+crew.code+'</b> · Her üye kendi görevini çözer, ardından ortak planı onaylar.</p><div class="project-members">'+p.members.map(m=>'<span>'+esc(m.username)+' · '+esc(m.role)+' '+(m.approved?'✓ Onayladı':m.contributed?'✓ Çözdü':'· Bekleniyor')+'</span>').join('')+'</div>'+(!p.ready?'<p>Ortak çözüm için en az iki kişi gerekli. Arkadaşlar ve paylaşım bölümünden kodunu paylaş.</p>':p.complete?'<section class="learning-coach"><h3>Ortak planınız hazır! 🤝</h3><p>Her üye çözümün bir parçasını oluşturdu ve planı onayladı. Bu başarı beceri kaydınıza eklendi.</p></section>':!p.mine.contributed?'<section class="project-task"><h3>'+esc(p.mine.role)+' · '+esc(q.title)+'</h3><p>'+esc(q.text)+'</p><b>'+esc(q.ask)+'</b><details><summary>İpucu</summary><p>'+esc(q.hint)+'</p></details><div id="project-question">'+questionMarkup(q,projectChoice,working)+'</div><button class="primary" id="contribute-project" '+(working||!readyResponse(q,projectChoice)?'disabled':'')+'>Görev parçamı tamamla</button></section>':p.allContributed?'<section><h3>Birleştirdiğiniz planı incele</h3><ol>'+p.plan.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol><button class="primary" id="approve-project" '+(working||p.mine.approved?'disabled':'')+'>'+(p.mine.approved?'Onayladın · Arkadaşların bekleniyor':'Ortak planı onaylıyorum')+'</button></section>':'<p>Görev parçan hazır. Diğer üyeler bitirdiğinde ortak plan açılacak. Yenile ile durumu kontrol edebilirsin.</p>');}
 function progressPage(){
  const learning=getPlayer().learning;
  const topics={message:'Şüpheli mesajlar',account:'Güvenli parolalar',privacy:'Kişisel bilgiler',kindness:'İnternette saygı',truth:'Bilgiyi doğrulama',gaming:'Güvenli oyun'};
  const next=learning.recommended;
  const practice=next?`<div class="learning-coach"><h2>${topics[next.id]}</h2><p>${next.guided?'İstersen ipucunu açabilirsin.':'Bir soruyla tekrar et.'}</p><button class="primary" data-review="${next.id}">Tekrar sorusunu çöz</button></div>`:'';
  const rows=learning.passport.map(skill=>{
   const unlocked=getPlayer().state.unlocked.includes(skill.id);
   return `<div class="recall-row"><b>${topics[skill.id]}</b><span>${unlocked?'5 ada sorusundan '+skill.learned+' doğru':'Ada henüz kapalı'}</span>${unlocked?`<button class="text-button" data-review="${skill.id}" aria-label="${topics[skill.id]} konusunda tekrar yap">Tekrar yap</button>`:''}</div>`;
  }).join('');
  const note=learning.teacherNote;
  return practice+`<details class="skill-passport"><summary>Başka bir konu seç</summary>${rows}</details><details class="skill-passport"><summary>Haftalık çalışma hedefim</summary>${weeklyGoal()}</details>`+(note?'<details class="teacher-note"><summary>Öğretmenimin notu</summary><p>'+esc(note.text)+'</p></details>':'');
 }
 function transferPage(){const l=getPlayer().learning,format={hotspot:'Görselde bul',classify:'Kartları grupla',comic:'Çizgi roman',settings:'Ayar simülasyonu',evidence:'Kanıt seç'},pages=Math.ceil(l.transfers.length/4);return '<div class="progress-intro"><h2>Görsel görevler</h2><p>'+l.transfers.length+' görev · Görseli incele, kartları grupla, hikâyenin kararını ver.</p></div><div class="transfer-grid visual-lab-grid">'+l.transfers.slice(transferPageIndex*4,transferPageIndex*4+4).map(t=>'<article><div class="lab-art" aria-hidden="true">'+realmArt(t.skill||'privacy')+'</div><div class="lab-card-copy"><span class="lab-format">'+(format[t.type]||'Uygula')+'</span><h3>'+esc(t.title)+'</h3><p>'+(t.complete?'✓ Tamamlandı · Yeniden deneyebilirsin':t.open?'Örnek ekranda becerini göster.':'Önce '+esc(t.unlockName)+' adasını tamamla.')+'</p></div><button class="primary" data-transfer="'+t.id+'" '+(!t.open||working?'disabled':'')+'>'+(t.complete?'Yeniden uygula':t.open?'Görevi aç':'Ada tamamlanınca açılır')+'</button></article>').join('')+'</div><div class="adventure-pagination"><button class="secondary" id="labs-prev" '+(transferPageIndex===0?'disabled':'')+' aria-label="Önceki görsel görevler">← Önceki</button><span>'+(transferPageIndex+1)+' / '+pages+'</span><button class="secondary" id="labs-next" '+(transferPageIndex>=pages-1?'disabled':'')+' aria-label="Sonraki görsel görevler">Sonraki →</button></div>';}

 function finalPage(){const a=av(),r=a.final;return `<section class="final-intro"><div class="final-cloud" aria-hidden="true">${a.finalWon?'🛡️':'☁️'}</div><span class="eyebrow">BÜYÜK FİNAL</span><h2>${a.finalWon?'Ortak Kalkan parlıyor!':'Sis Bulutu’nu dağıt'}</h2><p>Finalde 6 soru var. En az 5 doğruyla Kalkan Muhafızı rozetini ve bir kez +90 XP kazan.</p><div class="final-gates">${worlds.map(w=>`<span class="${progress(w)===5?'ready':''}">${progress(w)===5?'✓':'○'} ${w.name}</span>`).join('')}</div>${r?.complete?`<p class="final-score"><b>${r.score} / 6 doğru</b> · ${r.passed?'Finali tamamladın!':'Yeni ipuçları öğrendin; tekrar deneyebilirsin.'}</p>${!r.passed?`<div class="final-review">${r.results.map((result,i)=>!result.correct?`<span>↻ ${finalQuestions[i].title}</span>`:'').join('')}</div>`:''}`:''}<button class="primary" id="start-final" ${!a.finalUnlocked||working?'disabled':''}>${!a.finalUnlocked?'Önce 6 ışık parçasını tamamla':r&&!r.complete?'Finale kaldığım yerden devam':a.finalWon?'Finali yeniden keşfet':'Finale başla'} →</button><small>Finalde yanlış cevap XP düşürmez. Her kararın ardından açıklama görürsün; yeniden denemek serbest.</small></section>`;}
 const startLearning=async(body,kind)=>{if(working)return;working=true;draw();try{const r=await game(body);working=false;render();onLearning(kind,r.player.learning[kind+'Run']);}catch(e){working=false;error=e.message;draw();}};
 function workshopPage(group){
  const done=new Set(getPlayer().learning.workshops.filter(t=>t.complete&&t.group===group.id).map(t=>t.id));
  return `<div class="quest-intro"><b>${done.size}/4 tamamlandı</b> · ${group.tag}. İstediğin karttan başla.</div><div class="quest-grid">${workshopTasks.filter(t=>t.group===group.id).map((t,i)=>`<article class="quest-card workshop-card"><span class="work-step">${done.has(t.id)?'✓':i+1}</span><div><h3>${t.title}</h3><p>${t.text}</p></div><button class="secondary" data-transfer="${t.id}" ${working?'disabled':''}>${done.has(t.id)?'Tekrar çöz':'Başla'}</button></article>`).join('')}</div>`;
 }
 function draw(){
  const p=getPlayer(),labels={quests:'Özel görevler',story:'Ada hikâyesi',transfer:'Görsel görevler',progress:'Tekrar yap',team:'Takım görevleri',final:'Final görevi'};
  const pages={quests:questPage,story,transfer:transferPage,team,progress:progressPage,final:finalPage};
  const group=workshops.find(w=>w.id===tab);
  const title=group?.title||labels[tab],body=group?workshopPage(group):pages[tab]();
  const scroll=$('#adventure-content')?.scrollTop||0;
  modal.setAttribute('aria-label',title);
  modal.className='adventure-dialog journey-dialog solo';
  modal.innerHTML=`<div class="modal-top journey-top"><b>${title}</b><button class="close-button" id="close-adventure" aria-label="Kapat">${icon('close')}</button></div>
  <div class="journey-main"><section id="adventure-content" data-section="${tab}" class="adventure-content">${body}</section>
  <footer class="adventure-footer">${tab==='progress'?'<button id="calm-experience" class="text-button" aria-pressed="'+p.learning.experience.calm+'">'+(p.learning.experience.calm?'☁ Sakin mod açık':'☁ Sakin mod')+'</button>':''}<p class="adventure-status" role="status">${esc(error)}</p></footer></div>`;
  if($('#story-next'))$('#story-next').onclick=()=>onWorld(worlds.find(w=>progress(w)<5).id);
  modal.querySelectorAll('[data-journey]').forEach(b=>b.onclick=()=>open(b.dataset.journey));
  modal.querySelectorAll('[data-open-studio]').forEach(b=>b.onclick=()=>onStudio(b.dataset.openStudio));$('#close-adventure').onclick=()=>modal.close();if($('#weekly-goal'))$('#weekly-goal').onchange=e=>actions(()=>game({type:'experience-settings',mode:e.target.value}));if($('#calm-experience'))$('#calm-experience').onclick=()=>actions(()=>game({type:'experience-settings',mode:getPlayer().learning.experience.calm?'lively':'calm'}));if($('#overview-map'))$('#overview-map').onclick=()=>onMap?.();modal.querySelectorAll('[data-overview-world]').forEach(b=>b.onclick=()=>onWorld(b.dataset.overviewWorld));if($('#labs-prev'))$('#labs-prev').onclick=()=>{transferPageIndex--;draw();};if($('#labs-next'))$('#labs-next').onclick=()=>{transferPageIndex++;draw();};

 modal.querySelectorAll('[data-review]').forEach(b=>b.onclick=()=>startLearning({type:'review-start',mission:b.dataset.review},'review'));
 modal.querySelectorAll('[data-transfer]').forEach(b=>b.onclick=()=>startLearning({type:'transfer-start',item:b.dataset.transfer},'transfer'));



  if($('#members-prev'))$('#members-prev').onclick=()=>{page--;draw();};if($('#members-next'))$('#members-next').onclick=()=>{page++;draw();};
  modal.querySelectorAll('[data-skill]').forEach(b=>b.onclick=()=>onWorld(b.dataset.skill));if($('#personal-league'))$('#personal-league').onclick=()=>{modal.close();onLeague();};
  const social=body=>actions(async()=>{const r=await api('/api/crew',{...body,requestId:crypto.randomUUID()});crew=r.crew;setPlayer(r.player);confirmation=null;},'Takımın güncellendi.');
  modal.querySelectorAll('[data-team-mode]').forEach(b=>b.onclick=()=>{teamMode=b.dataset.teamMode;draw();});
  if($('#refresh-crew'))$('#refresh-crew').onclick=()=>open('team');
  if($('#project-question'))bindQuestion($('#project-question'),crew.project.mine.question,{get:()=>projectChoice,set:v=>{projectChoice=v;},repaint:draw,submitReady:()=>{$('#contribute-project').disabled=working||!readyResponse(crew.project.mine.question,projectChoice);}});
  if($('#contribute-project'))$('#contribute-project').onclick=()=>social({type:'project-contribute',option:projectChoice});
  if($('#approve-project'))$('#approve-project').onclick=()=>social({type:'project-approve'});
  if($('#create-crew'))$('#create-crew').onclick=()=>social({type:'create'});
  if($('#join-crew'))$('#join-crew').onsubmit=e=>{e.preventDefault();social({type:'join',code:$('#crew-code').value});};
  if($('#leave-crew'))$('#leave-crew').onclick=()=>{confirmation={type:'leave'};draw();};if($('#claim-team'))$('#claim-team').onclick=()=>social({type:'claim'});
  modal.querySelectorAll('[data-thanks]').forEach(b=>b.onclick=()=>{confirmation={type:'thanks',to:b.dataset.thanks};draw();});
  if($('#gift-form'))$('#gift-form').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);confirmation={type:'gift',item:f.get('item'),to:f.get('to')};draw();};
  if($('#cancel-social'))$('#cancel-social').onclick=()=>{confirmation=null;draw();};if($('#confirm-social'))$('#confirm-social').onclick=()=>social(confirmation);
  if($('#start-final'))$('#start-final').onclick=async()=>{if(working)return;working=true;draw();try{const r=await game({type:'final-start'});working=false;render();onFinal(r.player.adventure.final);}catch(e){working=false;error=e.message;draw();}};
  // Final opening replaces this dialog with the quiz; avoid drawing over it.
 }
 async function open(next='map'){if(next==='map'){onMap();return;}tab=next;page=0;confirmation=null;error='';loading=next==='team';draw();if(!modal.open)modal.showModal();if(next==='team'){try{const r=await api('/api/crew');crew=r.crew;setPlayer(r.player);}catch(e){error=e.message;}finally{loading=false;if(tab==='team'&&modal.open&&$('#adventure-content'))draw();}}else if(!av().introduced){try{await game({type:'intro'});render();}catch{}}}
 async function finishFinal(runId){await game({type:'final-complete',runId});render();await open('final');}
 function practiceReward(world){modal.className='reward-dialog';modal.innerHTML=`<div class="modal-top"><b>Isınma turu tamamlandı</b><button class="close-button" id="practice-close" aria-label="Isınma sonucunu kapat">${icon('close')}</button></div><div class="reward-screen">${portrait(getPlayer().avatar)}<h2>Artık biraz daha hazırsın!</h2><p>Bu turda ipuçlarını denedin. XP, rozet ve kayıtlı keşif ilerlemen değişmedi.</p><div class="reward-actions"><button class="primary" id="practice-real">${world.name} keşfine dön →</button></div></div>`;$('#practice-close').onclick=()=>modal.close();$('#practice-real').onclick=()=>onWorld(world.id);}
 return {open,finishFinal,practiceReward,finishLearning:async kind=>{
  const run=getPlayer().learning.transferRun;
  if(kind==='transfer'&&run?.question.group)return open(run.question.group);
  if(kind!=='transfer'||!run?.question.stage)return open(kind==='transfer'?'transfer':'progress');
  const mission=questProgress(getPlayer().learning.quests).find(c=>c.skill===run.skill);
  const ok=run.results[0].correct,stage=run.question.stage;
  const next=mission.tasks[ok?stage:stage-1];
  if(next)return startLearning({type:'transfer-start',item:next.id},'transfer');
  await open('quests');
  $('#adventure-content').innerHTML=`<div class="quest-result">${drawBadge('quest-'+mission.skill)}<h2>${mission.badge} rozetini kazandın!</h2><p>${mission.title} · ${mission.count}/3</p><button class="secondary" id="back-quests">Özel görevlere dön</button></div>`;
  $('#back-quests').onclick=draw;
 }};
}
