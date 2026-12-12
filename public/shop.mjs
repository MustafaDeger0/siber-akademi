import {items} from './adventure-data.mjs';
import {drawCharacter} from './characters.mjs';

const get=id=>items.find(i=>i.id===id);
const escapeName=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const categories={accessory:'Aksesuar',frame:'Çerçeve',ink:'İsim rengi',title:'Unvan'};
export function frameStyle(id){
 const frame=get(id);
 return frame?`style="--ring:${frame.color};--shine:${frame.accent}"`:'';
}
export function identityCard(p,look=p.adventure?.look||p.look||{}){
 const ink=get(look.ink),title=get(look.title),charm=get(look.accessory);
 return `<span class="styled-user"><span class="styled-face" ${frameStyle(look.frame)}>${drawCharacter(p.avatar)}<i>${charm?.emoji||''}</i></span>
 <span class="styled-label"><b style="color:${ink?.color||'#14395b'}">${escapeName(p.username)}</b>${title?`<span style="color:${title.color}">✦ ${title.name}</span>`:''}</span></span>`;
}
export function createShop({read,write,render,api,active}){
 let filter='all',preview=null,working=false,notice='';
 function reset(scope='all'){filter=scope;preview=null;notice='';}
 function page(){
  const p=read(),a=p.adventure,bag=a.inventory,balance=a.balance;
  const selected=get(preview);
  const canBuy=i=>a.mastered>=i.unlock&&balance>=i.cost&&!bag.includes(i.id);
  const visible=items.filter(i=>filter==='all'||filter===i.slot||(filter==='owned'&&bag.includes(i.id))||(filter==='ready'&&canBuy(i)));
  const button=(attr,label,disabled=false,cls='primary')=>`<button class="${cls}" ${attr} ${working||disabled?'disabled':''}>${label}</button>`;
  function card(i){
   const owned=bag.includes(i.id),equipped=a.look[i.slot]===i.id;
   const sample=i.slot==='accessory'?i.emoji:i.slot==='frame'?`<span class="frame-demo" ${frameStyle(i.id)}>${drawCharacter(p.avatar)}</span>`:i.slot==='ink'?'Aa':`<span class="title-demo">✦ ${i.name}</span>`;
   const state=owned?equipped?'Takılı':'Çantanda':a.mastered<i.unlock?i.unlock+' adada ustalaş':balance<i.cost?(i.cost-balance)+' XP eksik':'Alabilirsin';
   return `<article style="--paint:${i.color}"><small>${categories[i.slot]}</small><i aria-hidden="true">${sample}</i>
    <h3>${i.name}</h3><strong>${owned?state:i.cost+' XP'}</strong><small>${owned?'Sende':state}</small>
    ${owned?button('data-equip="'+i.id+'"',equipped?'Çıkar':'Tak',false,equipped?'secondary':'primary'):button('data-buy="'+i.id+'"','Ön izle',false,canBuy(i)?'primary':'secondary')}</article>`;
  }
  function detail(i){
   const text=a.mastered<i.unlock?`Önce ${i.unlock} adada ustalaş.`:balance<i.cost?`${i.cost-balance} XP daha kazanmalısın.`:`Satın alınca ${balance-i.cost} XP kalacak.`;
   return `<section class="purchase">${identityCard(p,{...a.look,[i.slot]:i.id})}<h2>${i.name} · ${i.cost} XP</h2><p>${text}</p><div>${button('id="shop-back"','Geri',false,'secondary')} ${button('id="shop-confirm"','Satın al',!canBuy(i))}</div></section>`;
  }
  return `<section class="market" data-section="collection"><div class="market-heading"><h1>Mağaza</h1><strong>Harcanabilir <b>${balance} XP</b></strong></div>
   <div class="shop-head">${identityCard(p)}<div><b>Toplam ${p.rewards.total} XP</b><p>Alışveriş sıralama puanını düşürmez.${a.teamReward?' Takım bonusun +20 XP.':''}</p></div></div>
   <p role="status" class="shop-status">${escapeName(notice)}</p>
   ${selected?detail(selected):`<div class="shop-filters">${Object.entries({all:'Tümü',...categories,ready:'Alabileceklerim',owned:'Çantam ('+bag.length+')'}).map(([id,name])=>button('data-filter="'+id+'" aria-pressed="'+(filter===id)+'"',name,false,'')).join('')}</div>
   <div class="shop-grid">${visible.map(card).join('')||'<p>'+(filter==='owned'?'Çantan boş. Tümü bölümünden bir eşya seç.':'Şimdilik alabileceğin bir eşya yok. Adaları tamamlayarak XP kazan.')+'</p>'}</div>
   <details class="special-skills"><summary>Özel unvanlarım</summary><div><span>Yol Gösterici · ${a.thanks?a.thanks+' teşekkür':'Arkadaşından teşekkür al'}</span><span>Kalkan Muhafızı · ${a.finalWon?'Kazanıldı':'Finali tamamla'}</span></div></details>`}</section>`;
 }
 function show(){render();window.scrollTo({top:0});}
 async function act(action,message){
  if(working)return;
  const current=read();working=true;notice='';render();
  try{
   const result=await api('/api/game',action);
   if(current!==read())return;
   write(result.player);
   if(action.type==='buy')reset('owned');
   notice=message;
  }catch(e){notice=e.message;}
  finally{working=false;if(active())render();}
 }
 function bind(){
  const root=document.querySelector('.market');if(!root)return;
  root.onclick=e=>{
   const b=e.target.closest('button');if(!b||working||b.disabled)return;
   const {filter:next,buy,equip}=b.dataset;
   if(next){reset(next);show();}
   if(buy){preview=buy;notice='';show();}
   if(b.id==='shop-back'){const id=preview;preview=null;notice='';show();document.querySelector('[data-buy="'+id+'"]')?.focus();}
   if(b.id==='shop-confirm')act({type:'buy',item:preview},'Çantana eklendi. Profilinde göstermek için Tak düğmesine bas.');
   if(equip){
    const slot=get(equip).slot,off=read().adventure.look[slot]===equip;
    act({type:'equip',mode:slot,item:off?null:equip},off?'Çıkarıldı.':'Profilin güncellendi.');
   }
  };
 }
 return {page,bind,reset};
}
