import {frameStyle} from './shop.mjs';
import {scenery,ripples} from './islands.mjs';
import {icons} from './icons.js';
import {homeFeatures,nextDiscovery} from './home.mjs';
import {worlds} from './worlds.mjs';
import {drawCharacter} from './characters.mjs';
import {items} from './adventure-data.mjs';

const symbol=name=>`<svg class="sea-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${name==='shop'?'<path d="M4 10v11h16V10M2 9l3-6h14l3 6q-2 5-7 1-3 4-6 0-5 4-7-1ZM10 21v-6h4v6"/>':icons[name]}</svg>`;
const positions=[[15.3,79,15,64],[33.7,55,38,46],[61.5,80,62,68],[83.3,56,83,45],[69.6,35,69,24],[46,32,42,17]];
const links=[['map','map','Harita'],['tasks','puzzle','Görevler'],['badges','medal','Rozetlerim'],['shop','shop','Mağaza'],['league','trophy','Sıralama']];
let sound=true,context;
try{sound=localStorage.getItem('academy-sound')!=='off';}catch{}
function soundText(){return sound?'Sesi kapat':'Sesi aç';}
export function chime(correct=true){
 if(!sound||!window.AudioContext)return;
 try{
  context??=new AudioContext();
  context.resume().catch(()=>{});
  (correct?[523,659,784]:[392,330]).forEach((note,i)=>{
   const oscillator=context.createOscillator(),gain=context.createGain(),start=context.currentTime+i*.105;
   oscillator.frequency.value=note;
   gain.gain.setValueAtTime(.04,start);
   gain.gain.exponentialRampToValueAtTime(.0001,start+.35);
   oscillator.connect(gain).connect(context.destination);
   oscillator.start(start);
   oscillator.stop(start+.36);
  });
 }catch{}
}
export function bindSound(){
 const button=document.querySelector('[data-sound]');
 if(!button)return;
 button.onclick=()=>{
  sound=!sound;
  try{localStorage.setItem('academy-sound',sound?'on':'off');}catch{}
  button.innerHTML=symbol(sound?'volume-2':'volume-x');
  button.setAttribute('aria-label',soundText());
  chime();
 };
}
export function seaShell(player,view,content,xp){
 const page=view==='home'?'map':view;
 const accessory=items.find(i=>i.id===player?.adventure?.equipped)?.emoji||'';
 const member=`<div class="sea-stats"><span class="sea-xp">${symbol('star')}${xp} XP</span>
 <button class="sea-avatar" ${frameStyle(player?.adventure?.look?.frame)} data-view="profile" aria-label="Profilim">${drawCharacter(player?.avatar||'fox')}<span class="equipped-charm">${accessory}</span></button></div>`;
 const guest='<div class="sea-stats"><button data-login>Giriş yap</button><button class="sea-join" data-join>Hesap oluştur</button></div>';
 return `<div class="sea-shell ${player?'member-home':'guest-home'}">
 <div class="sea-header" role="banner"><button class="sea-logo" data-view="home"><i>${symbol('compass')}</i>Siber Akademi</button>
 <div class="sea-links" role="navigation" aria-label="Ana menü">${links.map(([id,ico,label])=>`<button data-view="${id}" ${id==='map'?'id="open-adventure"':''} ${page===id?'aria-current="page"':''}>${symbol(ico)}${label}</button>`).join('')}</div>
 ${player?member:guest}</div>
 <main tabindex="-1" id="main" class="${page==='map'?'sea-main':'sea-page'}">${content}</main></div>`;
}
export function seaMap(player){
 const next=player?nextDiscovery(player,worlds):worlds[0];
 const cleared=player?.state.cleared||[];
 const started=player&&(player.rewards.claimed.length||player.run||Object.keys(player.runs||{}).length);
 const action=!player?'data-join':next?'data-home-continue':'data-home-feature="final"';
 const label=!next?(player?.adventure?.final&&!player.adventure.final.complete?'Finale devam et':player?.adventure?.finalWon?'Finali tekrar oyna':'Finale başla'):cleared.length===worlds.length?'Tekrar yap':started?'Devam et':'Maceraya başla';
 return `<section class="sea-map" aria-label="Keşif Adaları">
 <div class="sea-intro"><h1>Keşif Adaları</h1><div class="sea-meter"><progress aria-label="Tamamlanan adalar" value="${cleared.length}" max="6"></progress>${cleared.length}/6 ada</div></div>
 <div class="sea-world">${ripples()}
 <svg class="sea-route" viewBox="0 0 880 550" preserveAspectRatio="none" aria-hidden="true"><path d="M187 422 Q296 430 294 306 M325 303 Q385 397 461 416 M623 425 Q765 426 742 307 M726 304 Q796 182 686 176 M544 166 Q504 207 449 150"/></svg>
 ${worlds.map((w,i)=>{
  const [x,y,cx,cy]=positions[i],done=cleared.includes(w.id);
  const open=player?player.state.unlocked.includes(w.id):i===0;
  const restored=player?.studio?.world?.some(v=>v.id===w.id&&v.restored);
  return `<button class="sea-isle ${next?.id===w.id?'now':done?'done':''} ${restored?'island-restored':''}" style="--x:${x}%;--y:${y}%;--cx:${cx}%;--cy:${cy}%" ${player?'data-world="'+w.id+'"':'data-join'} ${open?'':'disabled'} aria-label="${w.name}, ${done?'tamamlandı':open?'başla':'kilitli'}">
  ${scenery(i)}<span class="sea-label"><i>${done?symbol('check'):open?i+1:symbol('lock-keyhole')}</i>${w.name}</span></button>`;
 }).join('')}</div>
 <div class="sea-bottom"><button class="sea-round" data-sound aria-label="${soundText()}">${symbol(sound?'volume-2':'volume-x')}</button>
 <button class="sea-start" ${action}>${symbol(next?'sailboat':'trophy')}${label}${symbol('arrow-right')}</button>
 <button class="sea-round" aria-label="Nasıl oynanır?" data-tour="0">${symbol('circle-help')}</button></div></section>`;
}
export function tasksPage(player){
 const icons={transfer:'puzzle',progress:'rotate-ccw',story:'book-open',team:'shield-check',studio:'pencil',final:'trophy'};
 const a=player?.adventure||{}, labs=player?.learning?.transfers||[];
 const status={
 story:(a.mastered||0)+' / 6 ışık parçası',transfer:labs.filter(t=>t.complete).length+' / '+labs.length+' görev',
 team:a.teamReward?'Ödül alındı':'Takım kur veya katıl',progress:player?.state.review?.length?player.state.review.length+' soru bekliyor':'Konu seç',
 studio:'Olay çöz veya tasarla',final:a.finalWon?'Tamamlandı':a.finalUnlocked?'Hazır':(a.mastered||0)+' / 6 adada ustalaştın'
 };
 const card=id=>{
 const f=homeFeatures.find(x=>x.id===id);
 return `<button data-home-feature="${id}" style="--tint:${f.color}"><i>${symbol(icons[id])}</i><span>${f.title}<small>${status[id]}</small></span>${symbol(id==='final'&&!a.finalUnlocked?'lock-keyhole':'chevron-right')}</button>`;
 };
 const next=player&&nextDiscovery(player,worlds);
 return `<section class="sea-tasks"><h1>Görevler</h1>
 <div class="next-task"><span><small>SIRADAKİ ADIM</small><strong>${next?next.name:a.final&&!a.final.complete?'Finale devam et':a.finalWon?'Finali yeniden oyna':'Final görevi'}</strong></span>
 <button class="primary" ${next?'data-home-continue':'data-next-final'}>${next?'Adaya git':'Finale git'} ${symbol('arrow-right')}</button></div>
 <button class="quest-banner" data-home-feature="quests"><span>${symbol('shield-check')} Özel görevler</span><small>${(player?.learning.quests||[]).filter(t=>t.complete).length}/18 aşama · 6 görev rozeti ${symbol('chevron-right')}</small></button>
 <h2>Alıştırmalar</h2><div class="sea-grid">${['progress','transfer','studio'].map(card).join('')}</div>
 <h2>Macera</h2><div class="sea-grid">${['story','team','final'].map(card).join('')}</div></section>`;
}
