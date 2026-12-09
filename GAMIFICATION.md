# Oyunlaştırma tasarım notları

Kaynak: Selay Arkün Kocadere, **BTÖ 422 Eğitsel Bilgisayar Oyunları Tasarımı – Eğitsel Oyunlaştırma**, kullanıcının sağladığı 32 sayfalık ders sunumu. Kaynak PDF ve ekran görüntüleri bu depoya kopyalanmamıştır. Örneklerdeki her aracın birebir kullanılması yerine, aynı işlevler 5–6. sınıf Bilişim Teknolojileri ve Yazılım dersinin güvenli internet ve dijital vatandaşlık konusuna uyarlanmıştır.

| PDF'deki ilke / bileşen | Projedeki karşılığı |
| --- | --- |
| Ana hedef ve küçük alt hedefler (s.32) | Her adada açık öğrenme hedefi; Becerilerim ekranında altı beceri ve eksik kararlar. |
| Hikâye, adalar, kazanımlar (s.15–21, 28) | Sis Bulutu anlatısı; 0, 2, 4 ve 6 adada ustalıkla açılan dört hikâye bölümü; altı ışık parçası ve Ortak Kalkan. |
| Oyuncu türleri ve farklı yollar (s.29–32) | İz Sürücü, Ustalık Avcısı, Takım Yoldaşı ve Kendime Rakibim tercihleri. Tercih bir kişilik testi değildir; değiştirilebilir; ipucunun açık gelmesini ve tercih edilen destek ekranına erişimi etkiler. Ada sırası bütün tercihlerde aynıdır. |
| Ulaşılabilir, giderek ilerleyen görevler (s.27,32) | İpucu Avı → Karar Ver → Uygula aşamaları; ardından becerileri birleştiren altı yeni final durumu. |
| Başlangıç desteği ve gelişme fırsatı (s.27,32) | Puanı etkilemeyen isteğe bağlı ısınma turu, her soruda ipucu, açıklamalı dönüt ve tekrar keşif. Isınma, puanlı turdaki kayıtlı noktayı silmez. |
| İçerik açma (s.27–28) | Yeni hikâye bölümleri ve koleksiyon eşyaları ustalıkla açılır; final altı adanın güncel ustalığını gerektirir. Her ada, önceki bütün adalar tamamlandıktan sonra açılır. Kilit, ısınma turları ve kaydedilmiş eski oturumlar için de sunucuda denetlenir. |
| Puan, seviye, statü ve lider tablosu (s.19–21,26–30) | Sunucuda hesaplanan XP, seviyeler, ortak kaşifler ligi; kişisel beceri ilerlemesi ayrıca gösterilir. |
| Koleksiyon ve alışveriş (s.21,27–28) | Sekiz kozmetik eşya. Her yeni doğru karar 5, her yeni ada rozeti 20 ışık taşı sağlar. Satın alma XP harcatmaz; eşyalar cevap doğruluğunu veya zorluğu etkilemez. Rastgele ödül ve gerçek para yoktur. |
| Takım, işbirliği ve hediye (s.28,30) | İsteğe bağlı, kodla katılınan en fazla sekiz kişilik takımlar; en az iki üyeyle toplam 15 öğrenilmiş karar hedefi; tek seferlik 20 taş ödülü; sahip olunan eşyayı takım arkadaşına devretme. |
| Hediye edilen mentor rozeti (s.28) | Takım arkadaşının teşekkürüyle alınan Yol Gösterici unvanı. Teşekkür, öğretmen tarafından doğrulanmış akademik başarı olarak sunulmaz; XP vermez ve aynı kişiye günde bir kez gönderilir. |
| Bölüm sonu canavarı / final (s.21) | Sis Bulutu finali: 6 yeni bütünleştirici soru, en az 5 doğru, Kalkan Muhafızı unvanı ve hesap başına bir kez +90 XP. Yanlış final cevapları puan düşürmez. |
| Görünür ilerleme ve dönüt (s.26–27,32) | Işık parçaları, beceri çubukları, anlık açıklama, konfeti, kazanım ve eksik karar listeleri. |

## Önceki gereksinimlerle uyum

Yanlış cevapta XP kesilmez; açıklama ve yeniden deneme desteklenir. Ana görevlerde yeni doğru cevap ödülleri korunur. Uyarlanan tekrar ve uygulama görevleri puansızdır. Kullanıcı adı, avatar, geçmiş XP, rozet ve soru ödülleri korunur. Final ve koleksiyon harcamaları sunucuda doğrulanır; istemcinin gönderdiği puan veya bakiye dikkate alınmaz.

Takımda gerçek ad veya iletişim bilgisi istenmez. Açık sohbet ve dış mesajlaşma yerine yapılandırılmış teşekkür, ortak hedef ve hediye akışları kullanılır. Öğrenci oturum anahtarları ekip yanıtlarında paylaşılmaz. Hediye aktarımı işlem bütünlüğüyle yapılır; aynı işlem tekrar gönderildiğinde çift aktarım oluşmaz.

## Ekran düzeni

Profil, eski karşılama sayfasını yeniden kullanmaz. Masaüstünde ekran yüksekliğine göre başlık, profil formu ve sıfırlama alanı ayrı satırlara yerleşir. Maceram penceresi Hikâyem, Uygula, Takımım, Becerilerim ve Final sekmelerinden oluşur. Koleksiyon ve takım üyeleri sayfalanır. Küçük ekranlarda veya büyütülmüş yazılarda içeriği kesmek yerine kaydırma kullanılabilir.

## Öğrenme odaklı iyileştirmeler

- Maceram, Becerilerim ile açılır. Koleksiyon ikincil bir bağlantıdır.
- Son altı yanıtın en az ikisinde hata varsa destekli örnek; hatasız üç bağımsız başarıda birden fazla koşul içeren görev önerilir. Bu kural tabanlı destek, standartlaştırılmış öğrenci yeteneği ölçümü değildir.
- Ada ustalığından bir gün sonra ilk hatırlama; zamanında ve ipucusuz başarıda 3, 7, 14 günlük aralıklar. İpucuyla başarı veya hata ertesi güne döner. Erken çalışma aralığı ilerletmez. Eski kayıtlarda geçmiş hatırlama başarısı varsayılmaz; ilk kontrol önerilir. Takvim yalnızca uygulama içinde görünür.
- Ayar simülasyonu ve mesaj üzerinde kanıt işaretleme, bilgiyi örnek bir ekranda uygulamayı ister. Bunlar gerçek hesap ayarlarını değiştirmez; sınıf dışı davranış değişikliğini tek başına kanıtlamaz.
- Ortak görevde kanıt, eylem planı ve güvenli paylaşım rolleri vardır. En az iki üyenin her biri kendi parçasını çözer ve herkes birleşen planı onaylar. Üyelik değişirse yeni ortak plan başlar. Puan toplama hedefi bu görevden ayrıdır.
- Yönetici 500 karaktere kadar gözlem/öneri kaydeder. Öğrenci Becerilerim ekranında okur. Not sıfırlamada korunur; öğretmen silebilir. Uygulama, hatırlama ve ortak çözüm göstergeleri yönetim panelindedir.
- Çeldiriciler yaygın yanlış akıl yürütmelere yaklaştırılmıştır. Güçlük için gerçek öğrenci pilotu ve madde analizi hâlâ gereklidir. Mevcut soru bankası sonludur; uyarlama yeni soru üretmez.

## Görsel karar verme

Temel adalardaki otuz karar korunarak sekiz sunum/etkileşim biçimine geçildi: tekli seçim, çoklu seçim, sıralama, eşleştirme, doğru/yanlış, görsel alan seçimi, sınıflandırma ve çizgi roman üzerinden karar. Çizgi romanın yanıtı tekli seçimdir; farkı, sosyal durumu art arda gelen görsel karelerden yorumlamaktır. Sınıflandırmada her karta bir kategori atanır; sürükleme zorunlu değildir.

Uygula bölümündeki iki görev, altı yeni görevle sekize çıkarıldı. Sırasıyla ödül mesajındaki kanıt, hesap koruma alışkanlıkları, fotoğrafta kişisel bilgi, zarar yaymadan arkadaş desteği, kaynakların niteliği ve yenilenen ödeme koşulları uygulanır. Görseller dikkat dağıtan ödül animasyonu yerine karar için gerekli bağlamı taşır. İşaretlenecek alanlara metinli alternatif ve klavye erişimi sağlanır. Yönetim panelindeki uygulama paydası güncel görev sayısını kullanır.

## 29 Kasım 2026: uluslararası örneklerden uygulama kararları

Bu, bütün dünyayı kapsadığı iddia edilen bir tarama değil, altı temsilî ürünün resmî kaynaklarından seçilmiş bir tasarım karşılaştırmasıdır. Ürünlerin pazarlama iddiaları uygulamamız için etkililik kanıtı sayılmaz.

| Örnek ve birincil kaynak | Alınan ilke | Siber Akademi karşılığı |
|---|---|---|
| [Duolingo](https://blog.duolingo.com/time-spent-learning-well/) | XP toplamından çok öğrenmeye bağlı görevler | Yeni: kullanıcı seçimiyle son yedi günde 1/3/5 çalışma günü hedefi. Gün kaçırma cezası yok. |
| [Khan Academy](https://support.khanacademy.org/hc/en-us/articles/360037494231-What-are-Mastery-Challenges) | Öğrenilmiş becerilere geri dönme ve ustalık takibi | Mevcut zamanlı tekrara ek olarak öğrenme/uygulama/ipucusuz hatırlamayı ayıran yeni beceri pasaportu. |
| [ClassDojo](https://www.classdojo.com/en-us/points/) | Belirli beceriye olumlu geri bildirim | Mevcut öğretmen notları ve hata sonrası açıklama korunur. Sonuçlar artık varsayılan olarak öğrencinin devam düğmesini bekler. |
| [Minecraft Education](https://education.minecraft.net/en-us/discover/what-is-minecraft) | Ortak üretim, uygulama ve erişilebilirlik | Mevcut rol paylaşmalı ortak plan ve uygulama ekranları korunur; sakin mod ve okunabilir alan seçimi eklenir. |
| [Code.org](https://support.code.org/hc/en-us/articles/26001058366093-Teaching-Computer-Science-Fundamentals-Courses-A-F) | Küçük görevden daha karmaşık uygulamaya ilerleme | Mevcut sıralı ada kilitleri ve farklı soru biçimleri korunur. |
| [SuperBetter](https://superbetter.zendesk.com/hc/en-us/articles/13566227442075-What-is-a-Challenge) | Temalı küçük görev kümeleri | Mevcut ada temaları ve görsel görevler tek rota içinde tutulur; sağlık veya terapi sonucu vaat edilmez. |

Haftalık gösterge yalnızca bu sürümden sonra sunucunun kaydettiği öğrenme günlerini sayar. Aynı gün tekrar yapmak gün sayısını artırmaz. Eski kayıtlara uydurma çalışma günleri eklenmez. Son 60 günlük tarih anahtarları tutulur; konum veya gerçek ad toplanmaz. Hedef tercihi XP ya da ödül değiştirmez.

Numaralı görsel kontrolleri görselden ayrı bir şeride taşındı. Böylece telefon genişliği veya metin büyütme sırasında metnin üzerine sayı rozeti gelmez. Metinli seçenekler ve görselin metin dökümü korunur. Sakin mod animasyonları kapatır; bütün cevaplarda otomatik geçiş isteğe bağlıdır.

Gerçek sınıfta pilot uygulama, madde güçlüğü analizi ve öğrenme/kalıcılık değerlendirmesi hâlâ gerekir. Bu değişiklikler 'en iyi' veya pedagojik etkisi kanıtlanmış ürün iddiası oluşturmaz.

## 9 Aralık 2026: karar, gerekçe, üretim ve dünyanın değişimi

Bu sürüm önerilen 1, 2, 3 ve 5. geliştirmeleri uygular. Deneysel ön test/son test paneli veya gerçek sınıf pilotu bu sürümün kapsamında değildir.

| Tasarım | Öğrencinin yaptığı | Öğretmenin inceleyebildiği kanıt |
|---|---|---|
| Dallanan olay dosyası | Bir seçimin sonucuna göre değişen sahneyi inceler; hatadan sonra güvenli plana döner | Sahne, seçim, sonuç ve çıkarılan güvenlik ilkesi |
| Eminlik ve gerekçe | Her adanın son kararında, doğru yanıt gösterilmeden önce eminliğini ve nedenini belirtir | Öğrencinin kendi ifadesi, cevap doğruluğu, eminlik ve öğretmen yorumu |
| Üretim atölyesi | Öğrendiğini kurgusal bir mesaj, rehber, afiş, sahne veya plana dönüştürür | Üç alandan oluşan ürün, sürümü ve ölçütlere göre öğretmen değerlendirmesi |
| Dünyada görünür katkı | Adaları ve ortak takım görevini tamamlar | Sunucunun gerçek tamamlanma kaydından türeyen dünya değişimi |

Üç olay: arkadaş hesabından gelen ödül mesajı (Mesaj Feneri sonrasında), fotoğraf izni ve arkadaş desteği (Dostluk Köprüsü sonrasında), yenilenen oyun aboneliği ve kaynak kontrolü (Oyun Limanı sonrasında). Bunlar gerçek bağlantı açmayan, şifre/ödeme almayan güvenli simülasyonlardır. Seçimler sonraki sahneyi değiştirir; hata sonrası onarma yolları vardır. Dosya kaldığı sahneden devam eder; tamamlanmış dosyada bütün kararların sonuçları okunur. Tekrar başlatınca önceki son rapor sunucuda sınırlı biçimde korunur. Olay döngüsü, geçersiz seçim, sahne atlama ve tekrar isteği sunucuda kontrol edilir.

Altı atölye görevi ilgili ada tamamlanınca açılır. Görevler: şüpheli mesaj kartı, hesap koruma rehberi, güvenli paylaşım afişi, dostluk sahnesi, doğrulama rehberi ve bilinçli oyun planı. Üç adımlı editörde öğrenci kendi metnini yazar; görsel kartı metinden oluşturulur. Mobilde önizleme isteğe bağlı açılır. Kaydetme ve gönderme düğmeleri görünür alt alanda kalır. Taslak kaydı ile öğretmene gönderim ayrıdır. Ürünler herkese açık değildir; öğrenci ve yetkili yönetici görebilir.

Ürün değerlendirmesinde doğruluk, gerekçe/kanıt ve uygulanabilirlik için 0, 1, 2 düzeyleri kullanılır. Düzeylerin açıklamaları öğrenciye önceden sunulur. Gerekçeler ayrıca açıklık ve kanıtla bağlantı açısından değerlendirilebilir. Açık uçlu metinlere otomatik doğruluk veya yapay zekâ notu verilmez. Öğretmen geri bildirimi portfolyoda görünür. Metin değişince sürüm yükselir; önceki değerlendirme eski sürüme ait olarak işaretlenir. Eski sürümün öğretmen ekranından değerlendirilmesi sunucuda reddedilir. Tekrar gönderme XP üretmez ve ada kilitlerini değiştirmez.

Dünya restorasyonu tamamlanan adanın kalıcı kaydını kullanır: fener ışıkları, kale kalkanı, bahçe çiçekleri, onarılmış köprü, mercek ışığı ve liman bayrağı. Sonradan yapılan bir tekrar hatası dünyayı geri karartmaz. Ortak fener, gerçek rol paylaşmalı takım görevi tamamlandığında görünür. Karakter sözleri hangi güvenli davranışın dünyadaki değişime karşılık geldiğini açıklar.

Eminlik, öğrencinin kendi beyanıdır; tek başına psikometrik ölçüm sayılmaz. Her adanın son kararı kısa ayrı bir ekranda gerekçelendirilir; tüm sorulara yazı yükü eklenmez. Son gerekçe ada başına saklanır; bütün geçmiş yanıtların saklandığı iddia edilmez. Eski tarayıcıların açık oturumlarını bitirebilmesi için önceki API biçimi uyumludur; yeni arayüz son kararda gerekçe adımını kullanır. Genel öğretmen notu mevcut sıfırlama davranışıyla korunur; öğrenci sıfırlamayı açıkça onaylarsa olay/ürün/gerekçe kayıtları da sıfırlanır.

Doğrulama: 61 Node testi; önceki uçtan uca akışlar; yeni stüdyoda kapalı ada önkoşulları, olay devamı, taslak/gönderim/değerlendirme/revizyon, metin güvenliği ve 320/390/1536 px görünüm kontrolleri. Bu kontroller yazılım davranışını sınar; öğrenme etkililiği veya ders notu garantisi oluşturmaz.
