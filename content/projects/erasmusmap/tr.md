---
title: "ErasmusMap"
subtitle: "Bir Erasmus dönemini *unutmamak* için harita"
card:
  problem: "Erasmus'ta gezilen şehirler unutuluyor; deneyim sonraki öğrenciye ulaşmıyor."
  credits: "PRODUCT + TASARIM + KOD · 2026 · SOLO"
  highlights:
    hardest: "Şehirleri NUTS 3 bölgelerine oturtmak"
    useful: "Kayıt ve plan aynı hesapta"
    learned: "Gizlilik kararı en başta alınır"
liner: "Next.js 16 · TypeScript · Tailwind CSS v4 · Mapbox GL · Prisma + Supabase Postgres · NextAuth · Vitest + Playwright · Vercel · Veri: GeoNames (CC BY 4.0), Eurostat NUTS 3 + GADM"
---

## A1 · Neden başladım

Not etmediğim yeri unuturum. Erasmus da kısa ve yoğun: birkaç ayda onlarca şehir. Bu anılar genelde galeride ya da sohbet geçmişinde kalıyor; ne bana düzenli bir hatıra oluyor ne de oraya gidecek bir sonraki öğrenciye bilgi.

## A2 · Kimin için

Erasmus'taki öğrenci: gittiği şehri telefondan birkaç dokunuşla işaretlemek, puanlamak, sonraki geziyi planlamak istiyor. Bir de hazırlanan öğrenci: "orada yaşamış biri ne diyor?" diye soruyor; tek bir yıldız puanı ona yetmiyor.

## A3 · Başarı neye benzer

Bir şehri kaydedip puanlamak 1 dakikadan kısa sürsün. Şehir sayfası 6 kriterde karşılaştırma versin. Kayıt ve plan aynı yerde dursun. Konaklama ve bilet satışı yok.

## B1 · Kararlar

1. **Şehir = NUTS 3 bölgesi.** Noktalar büyük şehirlerin çevresinde üst üste biniyordu; resmî bölgeler her ülkede doğru seviyeyi veriyor. Bedeli: "München, Kreisfreie Stadt" gibi adlar için bir adlandırma kuralı yazmak.
2. **Yalnız Google girişi, fotoğraf yok.** Şifre ve fotoğraf saklamamak güvenlik riskini de moderasyon yükünü de baştan siliyor. Bedeli: Google hesabı olmayanlar ve biraz daha sade profiller.
3. **Önce kayıt ve plan, yorum sonra.** Yorum sitesi, sen bir şey yazana kadar sana bir şey vermiyor; kayıt ve plan ilk günden veriyor. Bedeli: planlayıcı başlı başına bir ürüne dönüştü.

## B2 · Ne oldu

Yayında: 1602 şehir, 6 dil, seyahat planlayıcı ve yorumların tartışıldığı bir "Meydan". Temmuz–Ekim 2026'da 142 commit; her değişiklik testten ve migration denemesinden geçiyor. Kullanım şimdilik çevremle sınırlı. İlk ölçeceğim şey: kayıt olanların kaçı ilk hafta bir şehir puanlıyor.

## B3 · Bir dahakine

- **Kapsamı erken kilitlerdim.** Önce kaydet → puanla akışını çalıştırıp ölçerdim.
- **Dağıtım da ürünün parçası.** İlk 20 kullanıcıyı nereden bulacağımı baştan planlardım.
- **Gizlilik kararı en başta alınır.** Hiç saklamamak, sonradan silmekten çok daha ucuz.
