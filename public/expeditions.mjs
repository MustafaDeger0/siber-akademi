// Each chapter has three separately saved decisions. IDs are permanent progress keys.
function chapter(skill,title,badge,steps){
 const tasks=steps.map(([name,text,ask,options,correct,hint,why,extra={}],i)=>({
  id:'quest-'+skill+'-'+(i+1),skill,unlock:skill,from:title,kind:'notice',
  title:name,text,ask,options,correct,hint,why,stage:i+1,
  type:Array.isArray(correct)?'multi':'single',...extra,
  ...(Array.isArray(correct)&&!extra.type?{pick:correct.length}:{})
 }));
 return {skill,title,badge,tasks};
}
export const expeditions=[
 chapter('message','Kütüphaneden gelen mesaj','İz Dedektifi',[
  ['Duyuruyu karşılaştır','Kütüphane panosunda “İade kutusu girişte. Gecikme ücreti yok.” yazıyor. Telefonuna bir hatırlatma geldi.','Hangi iki ifade panodaki bilgilerle çelişiyor?',['Bugün iade günü.','Kitabı dışarıdaki kuryeye bırak.','Gecikme ücretini öde.','Kitap ayracını almayı unutma.'],[1,2],'Teslim yeri ve masrafı karşılaştır.','Kitabın teslim şekli ve ücret bilgisi değişmiş. İkisini de doğrulamak gerekir.'],
  ['Doğru kişiye ulaş','Duyurunun altında bir telefon numarası ve okul logosu var. Sınıftan iki kişi mesajı çoktan iletmiş.','Değişikliği bağımsız olarak nasıl doğrularsın?',['Duyurudaki numarayı ararım.','Okulun kullandığımız mesaj sisteminden öğretmenime sorarım.','Mesajı iletenlerden oy vermelerini isterim.'],1,'Hangi yol şüpheli duyurudan bağımsız?','Okulun bilinen kanalı, aynı mesajın içindeki numaradan bağımsızdır.'],
  ['Grubu uyar','Öğretmenin mesajın sahte olduğunu doğruladı. Bir arkadaşın kitabı kuryeye götürüyor.','Uyarına hangi iki bilgiyi eklersin?',['Kitabı kuryeye vermeyin.','Sahte duyurunun bağlantısını tekrar paylaşayım.','İade kutusu girişte.','Mesajı ileten kişi kesin suçlu.'],[0,2],'Hem riski durdur hem doğru yolu söyle.','Kısa bir uyarı ve doğrulanmış bilgi yeterli. Bağlantıyı yaymaya ya da birini suçlamaya gerek yok.']
 ]),
 chapter('account','Robot kulübünün tableti','Oturum Bekçisi',[
  ['Ekranda başka biri var','Kulüp tabletinde bir önceki öğrencinin hesabı açık. Kendi robot çizimini yükleyeceksin.','İlk kararın ne olur?',['Dosyaları açmadan öğretmene haber veririm.','Çizimimi o hesaba yüklerim.','Kimin hesabı olduğunu mesajlarından bulurum.'],0,'Hesabın açık olması kullanma izni verir mi?','Önceki kişinin dosyalarına dokunmadan görevliye haber vermek gizliliğini korur.'],
  ['Ortak cihazı hazırla','Öğretmenin hesabı kapattı. Kendi hesabınla bir kez giriş yapacaksın.','Ortak tablette hangi ayarları seçersin?',[],[1,0,1],'Başka bir öğrenci tableti senden sonra kullanacak.','Parola ve oturumun kalıcı olmamalı. Ekran kilidi kısa ayrılıklarda da koruma sağlar.',{type:'settings',fields:[{label:'Parolayı kaydet',options:['Evet','Hayır']},{label:'Oturumu açık tut',options:['Hayır','Evet']},{label:'Otomatik ekran kilidi',options:['Kapalı','Açık']}]}],
  ['Teslim kontrolü','Çizimini yükledin. Tabletin dosyalar bölümünde yalnız sana ait bir kopya var. Buluttaki çizimin kalmalı.','Hangi iki işlemi yaparsın?',['Buluttaki projeyi silerim.','Kaydı kontrol edip yalnız yerel kopyamı kaldırırım.','Uygulamayı küçültürüm.','Hesaptan çıkıp giriş ekranını kontrol ederim.'],[1,3],'Tabletteki dosya ve açık hesap iki ayrı izdir.','Yerel kopyayı kaldırmak dosyanı, çıkış yapmak hesabını korur.']
 ]),
 chapter('privacy','Okul radyosu yayında','Ses Editörü',[
  ['Kaydı dinle','Okul radyosu için bir röportaj hazırladın. Konuğun yalnızca takma adıyla yayına izin verdi.','Hangi iki bölümü kesmelisin?',['Konuğun gerçek soyadı','Konuğun seçtiği takma ad','Arka planda okunan telefon numarası','Programın adı'],[0,2],'İzni ve arka plandaki sesi ayrı düşün.','Takma ad izni soyadı kapsamaz. Arka plandaki numara da kişisel bilgidir.'],
  ['Dinleyiciyi seç','Kayıt yalnızca kulüpte dinlenecekti. Müdürlük herkesin erişebildiği okul sayfasında yayımlamayı önerdi.','Ne yaparsın?',['Ses aynı olduğu için hemen yayımlarım.','Sadece başlığı değiştiririm.','Yeni dinleyici kitlesini açıklayıp yeniden izin isterim.'],2,'İlk izin nerede dinlemek için verilmişti?','Herkese açık yayın için önceki sınırlı iznin kapsamını yeniden konuşmalısın.'],
  ['Yayını geri çek','Konuğun yayından vazgeçti. Bağlantıyı sen yönetiyorsun.','Erişimi hemen durduracak şekilde sırala.',['Bağlantının kapandığını kontrol et.','Paylaşımı kapat.','Kontrol sonucunu konuğa özel olarak bildir.'],[1,0,2],'Önce erişimi durdur, ardından sonucu doğrula.','Bağlantıyı kapatıp kontrol etmek ve sonucu bildirmek konuğun isteğine saygı gösterir.',{type:'order',initial:[2,1,0]}]
 ]),
 chapter('kindness','Sınıf gazetesinde kriz','Uzlaşma Elçisi',[
  ['Haberi durdur','Bir arkadaşının sunumda takıldığı anı gösteren bir kare, gazetenin mizah köşesine eklenmiş. Kendisi çok üzgün.','Editör olarak ilk ne yaparsın?',['Okurların tepkisine göre karar veririm.','Yayını durdurup arkadaşımla özel konuşurum.','Sadece adını silerim.'],1,'Yüzünden tanınması mümkün mü?','Yayını durdurmak zararı önler. Özel konuşmak arkadaşına söz hakkı verir.'],
  ['Destek mesajı yaz','Arkadaşın “Herkes benimle dalga geçecek.” diyor.','Hangi iki cümle destek olur?',['Seni dinliyorum.','Bence çok büyütüyorsun.','İstersen öğretmenimizle birlikte konuşalım.','Sen de onların fotoğrafını çek.'],[0,2],'Duygusunu kabul et ve bir seçenek sun.','Dinlemek ve birlikte yardım önermek kararı arkadaşınla paylaşmanı sağlar.'],
  ['Yeni yayın ilkesi','Gazete ekibi benzer bir durumu önlemek istiyor.','Önerileri etkilerine göre sınıflandır.',['Korur','Zararı artırır'],[0,1,1,0],'Çoğunluk birinin yerine izin verebilir mi?','İzin ve özel başvuru yolu öğrenciyi korur. Oylama veya ifşa baskıyı artırır.',{type:'classify',items:['Yayın öncesi izin al','İtiraz edenin adını duyur','İzni sınıf oylamasına bırak','Özel kaldırma talebi al'],itemSymbols:['📝','📢','🗳️','✉️']}]
 ]),
 chapter('truth','Kantin anketinin sırrı','Veri Dedektifi',[
  ['Başlığı sınırla','6/B sınıfından 20 kişi ankete katıldı. 12 kişi ayranı seçti. Gazete “Tüm okul ayran istiyor!” yazdı.','Hangi başlık veriye uygun?',['Ankette 20 kişiden 12’si ayranı seçti.','Okulun tamamı ayranı seçti.','6/B’de herkes ayran seviyor.'],0,'Kimler yanıt verdi, kaç kişi ayran seçti?','Anket sadece katılanların seçimini gösterir. Sonucu tüm okula genelleyemeyiz.'],
  ['İkinci kaynağı incele','İki öğrenci aynı anketin ekran görüntüsünü farklı başlıklarla yayımladı.','Elinde kaç bağımsız anket var?',['İki, çünkü iki hesap var.','Bir, çünkü aynı veriyi kullanıyorlar.','Üç, çünkü asıl dosya da var.'],1,'Paylaşım sayısı ile ölçüm sayısını ayır.','Aynı verinin kopyalanması bağımsız kanıt sayısını artırmaz.'],
  ['Araştırmayı genişlet','Okulun genelinde içecek tercihlerini öğrenmek istiyorsun.','Daha sağlam bir sonuç için iki adımı seç.',['Yalnızca ayran sevenlere sor.','Farklı sınıf seviyelerinden öğrencilere ulaş.','Her öğrencinin tek yanıt vermesini sağla.','Yalnız en beğenilen cevapları say.'],[1,2],'Kimlerin dışarıda kaldığını ve tekrarları düşün.','Farklı gruplara ulaşmak ve tekrar oyları önlemek sonuçları daha güvenilir kılar.']
 ]),
 chapter('gaming','Turnuva öncesi son prova','Takım Kaptanı',[
  ['Odayı düzenle','Takımın kapalı prova yapacak. Sadece davetliler katılsın, mikrofonlar başlangıçta kapalı olsun ve izleyici alınmasın.','Uygun oda ayarlarını seç.',[],[0,1,0],'Üç isteğin her biri ayrı bir ayar.','Davet, mikrofon ve izleyici ayarları farklı erişimleri kontrol eder.',{type:'settings',fields:[{label:'Odaya giriş',options:['Davetle','Herkese açık']},{label:'Başlangıçta mikrofon',options:['Açık','Kapalı']},{label:'İzleyiciler',options:['Kapalı','Açık']}]}],
  ['Prova süresi','Molaya 20 dakika kaldı. Isınma 5 dakika, her tur 8 dakika, son değerlendirme 4 dakika sürüyor.','Hangisi molayı geciktirmeden tüm bölümleri içerir?',['Isınma ve iki tur','İki tur ve değerlendirme','Isınma, bir tur ve değerlendirme'],2,'Üç bölümü topla ve 20 dakika ile karşılaştır.','5 + 8 + 4 = 17 dakika. Üç bölüm de tamamlanır ve molaya üç dakika kalır.'],
  ['Takım kaydını paylaş','Prova videosunda takım konuşmaları duyuluyor ve giriş kodu görünüyor. Bir kişi sesinin paylaşılmasını istemiyor.','Paylaşım öncesi hangi iki düzenleme gerekli?',['Ses kanalını kayıttan çıkar.','Giriş kodunu gizle.','Sadece başlığı değiştir.','Videoyu hızlandır.'],[0,1],'Ses ve görüntüyü ayrı incele.','Konuşmaları kaldırmak oyuncunun tercihine, kodu gizlemek odanın güvenliğine hizmet eder.']
 ])
];
export const questTasks=expeditions.flatMap(e=>e.tasks);
export function questProgress(rows=[]){
 const done=new Set(rows.filter(t=>t.complete).map(t=>t.id));
 return expeditions.map(e=>({...e,count:e.tasks.filter(t=>done.has(t.id)).length,next:e.tasks.find(t=>!done.has(t.id))}));
}

export function missionBadges(player){
 const chapters=questProgress(player.learning.quests);
 const cases=player.studio.cases.map(c=>!!(c.run?.complete||c.run?.previousReport));
 const completed=chapters.filter(c=>!c.next).length;
 const badge=(id,name,rule,earned)=>({id,name,rule,earned});
 return [
  ...chapters.map(c=>badge('quest-'+c.skill,c.badge,c.title+' · '+c.count+'/3 aşama',!c.next)),
  badge('luna','Luna’nın Dostu','Arkadaşından gelen tuhaf hediye olayını çöz.',cases[0]),
  badge('club','İzin Elçisi','Kulüp fotoğrafındaki sır olayını çöz.',cases[1]),
  badge('offer','Detay Ustası','Parlayan teklifin küçük yazısı olayını çöz.',cases[2]),
  badge('cases','Vaka Uzmanı','Üç olay dosyasını da çöz.',cases.length===3&&cases.every(Boolean)),
  badge('labs','Uygulama Ustası','8 görsel görevi de tamamla.',player.learning.transfers.filter(t=>t.complete).length===8),
  badge('quests','Altı Ada Rehberi','6 özel görevi tamamla. '+completed+'/6',completed===6)
 ];
}

// Independent activities available before the first island.
export const workshops=[
 {id:'permissions',title:'İzin kontrolü',symbol:'🎛️',icon:'lock-keyhole',color:'#e5ecff',tag:'Uygulama izinlerini ayarla'},
 {id:'news',title:'Haber dedektifi',symbol:'🔍',icon:'compass',color:'#dcf1ff',tag:'İddiayı kanıtlarla incele'},
 {id:'dialogue',title:'Sohbet koçu',symbol:'💬',icon:'lightbulb',color:'#f1eaff',tag:'Konuşmanın devamını seç'}
];
const task=(group,id,skill,title,text,ask,options,correct,hint,why,extra)=>({
 group,id:group+'-'+id,skill,title,text,ask,options,correct,hint,why,kind:'notice',from:workshops.find(w=>w.id===group).title,...extra
});
const settings=(id,title,text,labels,answer,hint,why)=>task('permissions',id,'privacy',title,text,'İşini görecek en az izinle ayarları yap.',[],answer,hint,why,
 {type:'settings',fields:labels.map(label=>({label,options:['İzin verme','Kullanırken izin ver']}))});
const report=(id,title,text,options,answer,hint,why)=>task('news',id,'truth',title,text,'İddiayla çelişen iki kanıtı seç.',options,answer,hint,why,{type:'evidence',pick:2});
const talk=(id,title,a,b,options,correct,hint,why)=>task('dialogue',id,'kindness',title,a,'Ne yazarsın?',options,correct,hint,why,
 {type:'comic',kind:'chat',panels:[{speaker:'Ece',avatar:'cat',text:a},{speaker:'Deniz',avatar:'fox',text:b},{speaker:'Sen',avatar:'pilot',text:'…'}]});
export const workshopTasks=[
 settings('sketch','Kâğıttan ekrana','Çizimini uygulamanın kamerasıyla tarayacaksın. Ses kaydı veya konum etiketi gerekmiyor.',['Kamera','Mikrofon','Konum'],[1,0,0],'Çizimi görüntülemek için hangi araç gerekli?','Kamera çizimi tarar. Mikrofon ve konum tarama için gereksiz.'),
 settings('music','Gitar akordu','Uygulama gitarın sesini dinleyip teli ayarlamana yardım edecek.',['Kişiler','Kamera','Mikrofon'],[0,0,1],'Uygulama hangi duyunu taklit ediyor?','Ses için mikrofon yeterli. Kişilerin ve görüntün bu işlemde kullanılmıyor.'),
 settings('stars','Gökyüzü haritası','Uygulama bulunduğun noktaya göre yıldız haritasını otomatik gösterecek. Kamera görüntüsü kullanmayacaksın.',['Mikrofon','Konum','Kamera'],[0,1,0],'Haritanın hangi noktadan gösterileceğini düşün.','Otomatik yer belirleme için kullanım sırasında konum yeterli.'),
 settings('clock','Kum saati','Çevrim dışı bir sayaçla kitap okuma süreni tutacaksın. Başlat ve durdur düğmeleri var.',['Kamera','Mikrofon','Konum'],[0,0,0],'Bir izin istendiğinde kabul etmek zorunda mısın?','Sayaç cihazın saatini kullanır. Bu üç izne de ihtiyacı yok.'),
 report('ice','Ağustosta kar mı?','Bir paylaşım “Bu görüntü bugün Ankara’da çekildi” diyor. Bugün 5 Ağustos.',['Aynı video üç yıl önce de yayımlanmış.','Paylaşım çok yorum almış.','Orijinal kayıtta şehir Erzurum.','Görüntüde kar var.'],[0,2],'Hem yeri hem zamanı kontrol et.','Eski kayıt bugünkü çekim iddiasıyla, kaynakta belirtilen şehir de Ankara iddiasıyla çelişiyor.'),
 report('science','Bilim fuarı ertelendi mi?','Sınıfa gelen mesaj “Bugünkü bilim fuarı iptal edildi” diyor.',['Geçen yıl fuar iptal edilmiş.','Okul bugün fuarın başladığını duyurdu.','Arkadaşın mesajı iki kez iletti.','Öğretmenin şu an fuardan canlı yayın yapıyor.'],[1,3],'Bugün yaşananları gösteren kaynakları bul.','Güncel duyuru ve canlı yayın fuarın gerçekleştiğini gösterir.'),
 report('animal','Hayvanat bahçesi haberi','Bir başlık “Bu hayvanat bahçesinde ilk kez panda doğdu” diyor.',['Parkın arşivinde 2018’de burada doğan panda var.','Veteriner bu doğumun parkta üçüncü olduğunu açıkladı.','Haberde yavrunun fotoğrafı var.','Yavruya isim aranıyor.'],[0,1],'Başlıktaki “ilk kez” ifadesine odaklan.','Daha önce gerçekleşen doğumlar ve veterinerin açıklaması bunun ilk doğum olmadığını gösteriyor.'),
 report('bus','Ücretsiz servis söylentisi','Bir paylaşım “Bu hafta tüm müze servisleri herkese ücretsiz” diyor.',['Servisler sabah dokuzda kalkıyor.','Müze bu hafta yalnız öğrencilere ücretsiz diyor.','Bugünkü resmî tarifede yetişkin ücreti var.','Servislerde boş yer var.'],[1,2],'Herkes mi, belirli bir grup mu?','İki kaynak da ücretsiz yolculuğun herkes için geçerli olmadığını gösteriyor.'),
 talk('voice','Herkes söz alsın','Sesli mesajları duyamıyorum.','Kararı ses kaydında anlattık.',['Kaydı biraz daha yüksek sesle gönderelim.','Kararı yazayım, senin fikrini de alalım.','Oylamayı senin yerine yapalım.'],1,'Ece hangi yolla konuşmayı takip edebilir?','Yazılı özet ve cevap verme fırsatı herkesin karara katılmasını sağlar.'),
 talk('name','Bir harf hatası','Sunumda adımı yanlış yazmışsınız.','Şimdi değiştirmek zor.',['Doğru yazımını bana iletir misin? Sunumu düzelteyim.','Herkes seni tanıyor, sorun olmaz.','Sonraki ödevde düzeltiriz.'],0,'Sorunu şimdi çözmek mümkün mü?','Doğru yazımı sormak ve düzeltmek arkadaşına ve emeğine saygı gösterir.'),
 talk('pause','Cevap gelmedi','Mert mesajımı gördü ama yazmadı.','Herkes onu etiketlesin!',['Bir kez de ben arayayım.','Onu gruptan çıkaralım.','Acil bir konu değil, uygun olduğunda yanıtlasın.'],2,'Görüldü işareti müsait olduğu anlamına gelir mi?','Bir mesajı görmek hemen yanıt verebilmek anlamına gelmez. Israrcı etiketler baskı yaratır.'),
 talk('review','Yapıcı yorum','Afişimi nasıl buldunuz?','Renkler kötü olmuş.',['Ben de beğenmedim.','Başlık dikkat çekiyor. Yazıyı koyulaştırırsan daha rahat okurum.','Kimse üzülmesin, her şey mükemmel.'],1,'Hangi yorum hem saygılı hem uygulanabilir?','Somut bir öneri, kişinin emeğini küçümsemeden çalışmasını geliştirmesine yardım eder.')
];
