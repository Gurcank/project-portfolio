---
title: "İklim Krizi · IDD ORG"
subtitle: "Soyut bir krizi *gündelik* örneklerle anlatmak"
card:
  problem: "İklim krizi raporlarda soyut kalıyor; okur kendi hayatıyla bağ kuramıyor."
  credits: "PRODUCT + TASARIM + KOD · 2026 · IDD TEKNOLOJİ EKİBİ"
  highlights:
    hardest: "Raporu belgesel akışına çevirmek"
    useful: "Build adımı olmadan siteye uyum"
    learned: "Başkasının sisteminde çalışmak bir beceri"
liner: "HTML · CSS · JavaScript · Laravel Blade · GSAP · Lenis · Veri: NASA, Türkiye çevre göstergeleri · Ana site: IDD ORG teknoloji ekibi"
---

## A1 · Neden başladım

Gönüllüsü olduğum İklim Değişmeden Değiş derneği (IDD ORG) sitesi için bir proje istedi. O sıralar _Breaking Boundaries_ belgeselini izlemiştim. İklim krizi genelde eğriler ve uzun raporlarla anlatılıyor; rakamlar doğru ama kimsenin gündelik hayatına değmiyor. "1,5 derece" bir şey ifade etmiyorsa kriz de uzak kalıyor.

## A2 · Kimin için

Derneğin sitesine gelen, iklim uzmanı olmayan okur. Krizi anlamak istiyor ama rapor okumayacak; kendi hayatından bir örnek görmesi lazım. Bir de dernek ekibi: sayfayı beni beklemeden kendi sitelerinde yaşatabilmeli.

## A3 · Başarı neye benzer

Okur sayfanın sonunda sıcaklık, deniz seviyesi, yangınlar ve emisyonlar arasındaki bağı ve atabileceği adımları bilsin. Ekip sayfayı yardımsız siteye ekleyebilsin. Bağış ve form kapsam dışı.

## B1 · Kararlar

1. **Rapor yerine belgesel akışı.** Buzul videosuyla açılan, NASA ve Türkiye verileriyle ilerleyen, çözümlerle biten bir kaydırma anlatısı. Her rakam okurun hayatından bir örnekle eşleşiyor. Bedeli: ağır bir sayfa; hareket azaltma ve JS'siz içerik ekledim.
2. **Siteye uyum, build adımı yok.** Sayfa derneğin Laravel şablonunu genişletiyor; eklemek dört küçük değişiklik. Gönüllü bir ekipte sayfa beni beklememeli. Bedeli: tek bir JS ve CSS dosyasıyla çalışmak.
3. **Her görsel lisanslı ve künyeli.** Köşedeki düğme kaynağı ve lisansı açıyor. Böyle bir konuda güven, gösterdiğin her şeyin kaynağına bağlı. Bedeli: daha az seçenek.

## B2 · Ne oldu

Sayfa iklimkrizi.vercel.app'te önizlemede ve derneğin sitesine eklenmeye hazır. Haziran–Ekim 2026'da 43 commit. Okur tarafını ölçmedim; ilk bakacağım şey, gelenlerin kaçının çözüm adımlarına kadar indiği. Bilinen bir eksik: videolar için görünür bir durdur düğmesi yok.

## B3 · Bir dahakine

- **Brief'i kendim yazdım.** "bir şey yap" isteği, önce problemi tanımlamamı gerektirdi.
- **Başkasının sisteminde çalışmak ayrı bir beceri.** Doğru araç, ekibin devralabileceği araçtı.
- **Animasyon bir maliyet.** Her hareketin erişilebilirlik karşılığını da yazmak gerekiyor.
