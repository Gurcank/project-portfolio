---
title: "IDDDergi"
subtitle: "Bir PDF'e *dergi* hissi vermek"
card:
  problem: "Derneğin dergisi bir PDF dosyasında kalıyordu; telefonda okunmuyordu."
  credits: "PRODUCT + KOD · 2026 · GÖNÜLLÜ EKİP"
  highlights:
    hardest: "Sayfaları önceden görsele çevirmek"
    useful: "PDF yerine telefonda okunan dergi"
    learned: "Dar kapsam hız getirir"
liner: "Next.js · React · TypeScript · Tailwind CSS · react-pageflip · react-zoom-pan-pinch · Dergi içeriği: IDD ORG"
---

## A1 · Neden başladım

IDD ORG, COP31 Türkiye için hazırladığı "Shaping the Future of Climate" dergisini sitesine koymak istedi. Elde bir PDF vardı. İndirme linki en kolayıydı ama indirilen dosya genelde açılmıyor, telefonda okumak da zahmet. Emek verilmiş bir dergi bir linkten fazlasını hak ediyordu.

## A2 · Kimin için

Derneğin sitesine çoğunlukla telefondan gelen okur: dergiye göz atmak istiyor, dosya indirmek değil. Bir de dernek ekibi: yeni bir sayıyı kolayca ekleyebilmeli.

## A3 · Başarı neye benzer

Dergi indirmeden okunsun. Sayfa çevirmek basılı dergi gibi hissettirsin. Telefonda yakınlaştırılabilsin. Derginin içeriği ve tasarımı kapsam dışı; onu dernek hazırladı.

## B1 · Kararlar

1. **PDF linki yerine flipbook.** Okur bir dosyayla değil, bir dergiyle karşılaşmalı. Bedeli: biraz daha kod ve ağırlık; hareket azaltma açıkken sayfa çevirme animasyonu kapanıyor.
2. **Sayfalar önceden görsele çevriliyor.** Bir script PDF'i derlemede sayfa görsellerine çeviriyor, tarayıcı yalnız görsel indiriyor; telefonda hızlı açılıyor. Bedeli: her yeni sayıda script yeniden çalışıyor.

## B2 · Ne oldu

Derneğin sitesinde canlı. Ağustos 2026'da 4 günde, 4 commit'le bitti: kısa ve kapsamı net bir iş. Okunma verim yok.

## B3 · Bir dahakine

- **Küçük işte de "neden?" diye sormak işe yarıyor.** İstek "PDF'i koy"du, ihtiyaç "dergiyi okut".
- **Dar kapsam hız getiriyor.** Görüntüleyiciden başka hiçbir şeye dokunmadım.
