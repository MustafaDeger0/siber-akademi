import {realmArt} from './visual-scenes.mjs';
import {questProgress,workshopTasks,workshops} from './expeditions.mjs';
import {drawBadge} from './badge-art.mjs';
import {finalQuestions} from './adventure-data.mjs';
import {worlds} from './worlds.mjs';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function createAdventureUI(ctx){
 const {getPlayer,setPlayer,api,modal,icon,portrait,render,onWorld,onFinal,onLearning,onLeague,onHome,onMap,onStudio}=ctx;
 let tab='story',transferPageIndex=0,error='',working=false;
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
  const p=getPlayer(),labels={quests:'Özel görevler',story:'Ada hikâyesi',transfer:'Görsel görevler',progress:'Tekrar yap',final:'Final görevi'};
  const pages={quests:questPage,story,transfer:transferPage,progress:progressPage,final:finalPage};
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
  modal.querySelectorAll('[data-skill]').forEach(b=>b.onclick=()=>onWorld(b.dataset.skill));if($('#personal-league'))$('#personal-league').onclick=()=>{modal.close();onLeague();};
  if($('#start-final'))$('#start-final').onclick=async()=>{if(working)return;working=true;draw();try{const r=await game({type:'final-start'});working=false;render();onFinal(r.player.adventure.final);}catch(e){working=false;error=e.message;draw();}};
  // Final opening replaces this dialog with the quiz; avoid drawing over it.
 }
 async function open(next='map'){if(next==='map'){onMap();return;}tab=next;error='';draw();if(!modal.open)modal.showModal();if(!av().introduced){try{await game({type:'intro'});render();}catch{}}}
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
