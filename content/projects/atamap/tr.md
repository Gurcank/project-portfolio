---
title: "ATAMap"
subtitle: "1881–1938, bir haritada *adım adım*"
card:
  problem: "Atatürk'ün hayatı kronolojilerde parça parça; yolculuğu bir bütün olarak izlenemiyor."
  credits: "PRODUCT + TASARIM + KOD · 2026 · SOLO"
  highlights:
    hardest: "Her olayı iki kaynakla doğrulamak"
    useful: "721 olay tek ekranlık haritada"
    learned: "Veri, arayüzden uzun sürer"
liner: "Preact + TypeScript + Vite · d3-geo + SVG · Vercel · Veri: Natural Earth (kamu malı), CShapes 2.0 (CC BY-NC-SA 4.0), TBMM, MSB, ATAM"
---

## A1 · Neden başladım

Atatürk'e hayranım ve hayatını bir bütün olarak, en azından yolculuğunu izlemek istedim. Kronolojiler tarihi veriyor ama yeri vermiyor; haritalar tek bir dönemde kalıyor. İnternette de kaynaksız, birbiriyle çelişen çok bilgi dolaşıyor.

## A2 · Kimin için

Ön bilgisi olmayan, meraklı bir yetişkin. Ders çalışmıyor, keşfediyor: bir yıl seçip "o sırada neredeydi?" diye bakıyor. Okuduğunun nereden geldiğini görebilmeli; bu üründe güven, özelliğin kendisi.

## A3 · Başarı neye benzer

5 kişiden en az 4'ü yardım almadan, 3 dakikada bir adıma ulaşıp belgenin kaynağını söyleyebilmeli. Her olay en az bir kaynağa bağlı. Yorum ve telifli içerik kapsam dışı.

## B1 · Kararlar

1. **İki kaynak kuralı.** Her tarih ve yer iki bağımsız kaynakla doğrulanıyor; çelişen kayıt siteye girmiyor. Tek bir yanlış tarih bütün sitenin güvenini götürür. Bedeli: bilinen bazı olaylar siteye giremedi.
2. **Telif yok, transkripsiyon yok.** Yalnızca aslı Latin harfli belgelerin tam metni var; Arap harfli belgeler künye kartı olarak duruyor. Yasal riski sıfırlamak, eksiksiz görünmekten önemliydi.

## B2 · Ne oldu

Yayında: 721 olay, 217 belge, 171 seyahat, 113 yer, 398 kaynak; hepsi tek ekranda, dönemin sınırlarıyla. 27 Ekim – 18 Kasım 2026 arasında 110 commit. Henüz yalnızca 1 kişiye gösterdim. Sıradaki adım 5 kişilik test.

## B3 · Bir dahakine

- **Veri, arayüzden uzun sürer.** Zamanın çoğu kaynak taramaya gitti.
- **Kural, karar yükünü azaltır.** İki kaynak kuralıyla her kaydı yeniden tartmadım.
- **Bir kişinin "beğendim"i test değil.** Testi yayından önce yapardım.
