export const homeFeatures=[
 {id:'story',symbol:'✨',title:'Ada hikâyesi',color:'#eee8ff',tag:'Maceranın nedenini keşfet'},
 {id:'progress',symbol:'🌱',title:'Tekrar yap',color:'#e5f3df',tag:'Bir konuyu yeniden dene'},
 {id:'transfer',symbol:'🔎',title:'Görsel görevler',color:'#e1f1f7',tag:'Görseldeki ipuçlarını bul'},
 {id:'team',symbol:'🤝',title:'Takım görevleri',color:'#fff0d9',tag:'Birlikte düşün'},
 {id:'studio',symbol:'🔎',title:'Olaylar ve atölye',color:'#e5edf9',tag:'Bir olayı çöz, kendi çalışmanı hazırla'},
 {id:'final',symbol:'🛡️',title:'Final görevi',color:'#e4efe9',tag:'Altı adadan sonra açılır'}
];
export function nextDiscovery(player,worlds){return worlds.find(w=>player.state.unlocked.includes(w.id)&&!player.state.cleared.includes(w.id))||worlds.find(w=>player.state.unlocked.includes(w.id)&&w.questions.some((_,i)=>player.state.review.includes(w.id+':'+i)))||null;}
export function tourPage(step,{portrait,islandArt,worlds,icon,member}){
 const pages=[
  {title:'Önce hikâyeye katıl.',text:'Sis Bulutu altı adanın ışığını gizledi. Her adada öğrendiğin bir beceri, Ortak Kalkan’ın bir parçasını aydınlatacak.',art:islandArt(worlds[0]),body:'<div class="tour-pills"><span>💬 Mesaj</span><span>🔐 Hesap</span><span>🌸 Gizlilik</span><span>🤝 Saygı</span><span>🔎 Bilgi</span><span>⛵ Oyun</span></div><p>5–6. sınıf Bilişim Teknolojileri ve Yazılım · Güvenli internet ve dijital vatandaşlık</p>'},
  {title:'Dur. Düşün. Keşfet.',text:'Haritadan ilk adayı aç. Önce örnek durumu incele, sonra kararını ver. Her adada beş karar var; tamamladıkça sıradaki ada açılır.',art:portrait('guide'),body:'<ol class="tour-steps"><li><b>İncele</b><span>Mesajı veya örnek ekranı oku. İhtiyacın varsa ipucu aç.</span></li><li><b>Karar ver</b><span>Seç, eşleştir ya da sırala. Sonuç açıklamasından öğren.</span></li><li><b>Güçlen</b><span>Yanlışta XP kaybetmezsin. Eksik kararları yeniden deneyebilirsin.</span></li></ol>'},
  {title:'Görevlerini seç.',text:'Haritadan bir ada seç veya Görevler bölümünü aç.',art:portrait('pilot'),body:'<div class="tour-sections">'+homeFeatures.map(f=>'<span><i aria-hidden="true">'+f.symbol+'</i><b>'+f.title+'</b><small>'+f.tag+'</small></span>').join('')+'</div><p>Rozetlerini topla. Mağazada XP harcayarak profilini süsle. Sıralamadaki puanın değişmez.</p>'}
 ];
 const p=pages[step];return `<div class="modal-top"><b>Macerayı tanı · ${step+1} / 3</b><button class="close-button" id="tour-close" aria-label="Tanıtımı kapat">${icon('close')}</button></div><div class="tour-content"><div class="tour-visual" aria-hidden="true">${p.art}</div><div class="tour-copy"><h2 tabindex="-1" id="tour-title">${p.title}</h2><p>${p.text}</p>${p.body}</div></div><footer class="tour-footer"><button class="secondary" id="tour-back" ${step===0?'disabled':''}>Geri</button><div class="tour-dots" aria-label="Adım ${step+1} / 3">${[0,1,2].map(i=>`<i class="${i===step?'current':''}"></i>`).join('')}</div><button class="primary" id="tour-next">${step<2?'Devam et':member?'Ana sayfaya dön':'Kaşifimi oluştur'} ${icon('arrow')}</button></footer>`;
}
