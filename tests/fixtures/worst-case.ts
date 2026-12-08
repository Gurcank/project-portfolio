/*
 * Worst-case data for the D1 sections (/break-ui). Shaped exactly like content/ output, so it enters
 * through the same boundary as the real copy. Every value is plausible or sits at the schema limit
 * in velite.config.ts; fields with no limit are marked "unbounded".
 */
import type { Profile, ProjectView, SiteCopy } from "@/lib/content";

/*
 * Shelf worst case, mixed across tapes as real data would be (only the first tapes change; the rest
 * stay real so the page still reads). Limits from velite.config.ts: title 40, subtitle 70 visible,
 * problem 90, credits 60, result 60.
 */
export function worstProjects(base: ProjectView[]): ProjectView[] {
  return base.map((project, index) => {
    const study = project.study;
    switch (index) {
      case 0:
        return {
          ...project,
          study: {
            ...study,
            title: "Erasmus Şehir Rehberi ve Gezi Planlayıcı",
            subtitle: "Bir Erasmus dönemini, döndükten yıllar sonra bile *unutmamak* için",
            card: {
              problem:
                "Erasmus'ta gezilen onlarca şehir birkaç ay içinde unutuluyor; deneyim kimseye ulaşmıyor.",
              credits: "PRODUCT + TASARIM + KOD + ARAŞTIRMA · 2026 · GÖNÜLLÜ EKİP",
              highlights: {
                hardest: "Şehirleri NUTS 3 bölgelerine oturtmak ve adlandırmak",
                useful: "Kayıt, plan ve yorum aynı hesapta, tek ekranda",
                learned: "Gizlilik kararı en başta, ilk satırdan önce alınır",
              },
            },
          },
        };
      case 1:
        // Shortest realistic title, and no links at all (both optional)
        return { ...project, links: {}, study: { ...study, title: "Ek" } };
      case 2:
        // One unbreakable Turkish word at the 40-character title limit
        return { ...project, study: { ...study, title: "Afyonkarahisarlılaştıramadıklarımızdan" } };
      default:
        return project;
    }
  });
}

export const worstProfile: Profile = {
  // name ≤ 60; one long Turkish surname with no break opportunity
  name: "Gürcan Yıldırımoğulları",
  // plus-addressing + university subdomain; unbreakable
  email: "gurcan.karadag+portfolio@ogrenci.okan.edu.tr",
  linkedin: "https://www.linkedin.com/in/gurcankaradag",
  github: "https://github.com/Gurcank",
};

export const worstCopy: SiteCopy = {
  locale: "tr",
  meta: { title: "Gürcan Karadağ · Product Manager adayı", description: "—" },
  // ≤ 16 characters, ≤ 3 words
  nav: {
    work: "Seçtiğim işlerim",
    principles: "Karar ilkelerim",
    about: "Benim hakkımda",
    colophon: "Site nasıl yapıldı",
    contact: "Benimle iletişim",
  },
  hero: {
    // 57 visible characters, limit 60
    role: "Karmaşık süreçleri *anlaşılabilir* ürünlere dönüştürüyorum.",
    // 74 characters, limit 80; two cities and a Polish capital
    label: "PRODUCT MANAGER ADAYI · İSTANBUL / ŁÓDŹ · ● ŞUBAT 2027'DEN İTİBAREN MÜSAİT",
    // 23 characters (limit 24), 3 words
    primaryCta: "Benimle iletişime geçin",
    // 136 and 132 characters, limit 140
    whoami: [
      "Ben Gürcan Karadağ. Şu an Erasmus+ programıyla Łódź'dayım; Şubat 2027'de İstanbul'a dönüp ürün yönetiminde tam zamanlı çalışmak isterim.",
      "Doğa yürüyüşleri, psikoloji, sinema, retro objeler ve müzik: ürünlere bakışım, kullanıcıyı dinleme alışkanlığım hep buradan geliyor.",
    ],
    // 59 characters, limit 60
    desk: {
      notification: "Vercel · Production deployment ready",
      terminal: [
        "$ claude --continue",
        "> portfolyoyu güncelle lütfen",
        "✓ 196 testin hepsi geçti",
      ],
      thinking: "Düşünüyor, az kaldı…", // 20, the limit
      egg: "hire gurcan karadag ✓",
    },
    dossier: { tab: "GİZLİ DOSYA", stamp: "ÇOK GİZLİ", fields: ["ROL", "KONUM", "DURUM"] },
  },
  // 36 and 38 visible characters, limit 40
  sections: {
    work: "Odamın rafında duran *yedi* eski kaset",
    principles: "Zor anlarda nasıl *karar* veriyorum",
    about: "Kısaca ben, nereden gelip nereye",
    // 40 characters, limit 40
    colophon: "Bu site adım adım nasıl ve neden yapıldı",
    contact: "Yeni bir fırsat için *mesaj* atman yeter",
  },
  // Four long labels at the limit (24)
  colophonStats: [
    { value: "123456", label: "incelenen portfolyo site" },
    { value: "29", label: "havuza konan farklı fikir" },
    { value: "1", label: "seçilen tek konsept fikri" },
    { value: "212", label: "uçtan uca tarayıcı testi" },
  ],
  // ~245 words (limit 250): one long paragraph, the colophon's worst case
  colophon:
    "Bu site de bir ürün gibi yapıldı ve her adımı yazılı bir kararla ilerledi. Bu site de bir ürün gibi yapıldı ve her adımı yazılı bir kararla ilerledi. Bu site de bir ürün gibi yapıldı ve her adımı yazılı bir kararla ilerledi. Bu site de bir ürün gibi yapıldı ve her adımı yazılı bir kararla ilerledi. Bu site de bir ürün gibi yapıldı ve her adımı yazılı bir kararla ilerledi. Bu site de bir ürün gibi yapıldı ve her adımı yazılı bir kararla ilerledi. Bu site de bir ürün gibi yapıldı ve her adımı yazılı bir kararla ilerledi. Bu site de bir ürün gibi yapıldı ve her adımı yazılı bir kararla ilerledi. Bu site de bir ürün gibi yapıldı ve her adımı yazılı bir kararla ilerledi. Bu site de bir ürün gibi yapıldı ve her adımı yazılı bir kararla ilerledi. Bu site de bir ürün gibi yapıldı ve her adımı yazılı bir kararla ilerledi. Bu site de bir ürün gibi yapıldı ve her adımı yazılı bir kararla ilerledi. Bu site de bir ürün gibi yapıldı ve her adımı yazılı bir kararla ilerledi. Bu site de bir ürün gibi yapıldı ve her adımı yazılı bir kararla ilerledi. Bu site de bir ürün gibi yapıldı ve her adımı yazılı bir kararla ilerledi. Bu site de bir ürün gibi yapıldı ve her adımı yazılı bir kararla ilerledi. Bu site de bir ürün gibi yapıldı ve her adımı yazılı bir kararla ilerledi..",
  credits: {
    heading: "Kaynaklar ve krediler",
    // three words each, the longest Turkish labels a group could plausibly get
    groups: {
      font: "Kullanılan yazı tipleri",
      photo: "Arşiv fotoğrafları (kamu)",
      art: "Kamu malı tablolar",
      ai: "Yapay zekâ araçları",
      asset: "Hazır görsel paketleri",
      data: "Veri kaynakları listesi",
    },
  },
  // 89 characters, limit 90
  principlesOpening:
    "Ne yaptığımdan çok, belirsizlik içinde nasıl karar verdiğim ve neden vazgeçtiğim anlatır.",
  // 16 characters each, the limit
  principleLabels: {
    when: "Hangi durumlarda",
    action: "Ne yapıyorum ben",
  },
  about: {
    // ~118 words as read (limit 120); four chips, one of them two words with a dotless ı
    story:
      "Ben Gürcan. İstanbul Okan Üniversitesi'nde Bilişim Sistemleri ve Teknolojileri son sınıftayım; bu dönem Erasmus+ ile Łódź'dayım ve dönüşte mezun olacağım. Ürün tarafına bir soruyla geldim: hangi rol gerçekten bana uygun, hangisi yalnızca kulağa hoş geliyor? Cevabı bulmak için yedi rolün yolunu adım adım çizdim [SeeYourNextStep](#seeyournextstep) ve sonunda Product Manager'da karar kıldım. O günden beri dağınık, eksik ve çelişkili bilgiyi dokunulabilir ürünlere çeviriyorum: Erasmus şehirleri için bir harita [ErasmusMap](#erasmusmap), Atatürk'ün yolculuğu için bir başkası [ATAMap](#atamap), iklim krizini anlatan bir belgesel [İklim Krizi](#iklim-krizi). Tasarlıyor ve kodluyorum, çünkü bir ürünü uçtan uca anlamanın en kısa ve en dürüst yolu bu. Yürüyüşte değilsem muhtemelen film izliyorumdur.",
    // Four notes, 60 characters each (limit 60), each bound to a phrase of the story
    notes: [
      {
        target: "yedi rolün yolunu adım adım çizdim",
        text: "ilk kullanıcısı bendim, ikinci kullanıcısı da annemdi ↑ ↑",
      },
      {
        target: "Erasmus şehirleri için bir harita",
        text: "1602 şehir; hepsini gezmedim, gezeceğim de demiyorum (henüz)",
      },
      {
        target: "Tasarlıyor ve kodluyorum",
        text: "ikisini aynı gün yapınca akşam hiçbir şey yapamıyorum, inan",
      },
      {
        target: "Yürüyüşte değilsem muhtemelen film izliyorumdur",
        text: "ikisi aynı anda olmuyor, denedim; yokuşta film izlenmiyor :)",
      },
    ],
    // 158 characters, limit 160; one unbreakable segment
    education: {
      heading: "Eğitim ve değişim",
      stops: [
        {
          name: "İstanbul Okan Üniversitesi, Bilişim Sistemleri ve Teknolojileri",
          place: "Kuşadası üzerinden İstanbul",
          dates: "Eylül 2023 – Haziran 2027",
          code: "ADB",
        },
        {
          name: "Erasmus+ Łódź Teknik Üniversitesi",
          place: "Łódź, Polonya",
          dates: "Ekim 2026 – Şubat 2027",
          code: "LCJ",
        },
      ],
      fields: ["NEREDEYDİM", "NE OKUDUM", "NE ZAMANDI"],
    },
    goalsHeading: "Kısaca hedeflerim",
    roadmap: [
      "Şimdi · Łódź'da Erasmus+ ve bir portfolyo",
      "Şubat 2027 · İstanbul'da uzun dönem bir Product stajı",
      "Uzun vade · Gerçek kullanıcısı olan bir ürünün PM'i olmak",
    ],
    // Near every limit of the posting
    posting: {
      kicker: "Aranan stajyer",
      role: "Product intern / ürün stajyeri",
      meta: "İstanbul, Kadıköy veya Levent · Şubat 2027'den itibaren · Tam zamanlı, uzun dönem; yaz boyunca da devam edebilirim",
      bring: {
        heading: "Ekibe getirebileceklerim",
        items: [
          "Rafımda yedi proje var; birinde kodu bilerek bırakıp ürünü baştan sona yönettim ve çok şey öğrendim",
          "Gereksinim analizi, kapsam ve kabul kriterleri, teknik dokümantasyon, kullanıcı hikâyeleri",
          "Geliştiriciyle aynı dili konuşurum: Next.js, TypeScript, SQL, PostgreSQL, Prisma ve Git",
          "Erişilebilirlik ve mobil öncelikli tasarım: her ekranı 375, 768 ve 1280 pikselde denerim",
        ],
      },
      learn: {
        heading: "Ekipte öğrenmek istediklerim",
        text: "Kullanıcıyla konuşmak, önceliklendirmek, ödünleşimleri yazmak ve gerçek bir ekipte sonuçları olan kararlar vermek",
      },
      longTerm: {
        heading: "Uzun vadede nereye",
        text: "Gerçekten kullanıcısı olan ve her gün açılan bir ürünün PM'i olmak",
      },
      apply: "Başvuru için: hemen bana yaz",
    },
    // Near the schema limits (label ≤ 32, items ≤ 140): 29 and 137 characters
    skills: {
      heading: "Beceriler",
      groups: [
        {
          label: "Ürün, proje ve süreç yönetimi",
          items:
            "Ürün yönetimi, proje yönetimi, gereksinim analizi, kullanıcı araştırması, önceliklendirme, Agile, Scrum, Kanban, Jira, Confluence, Notion",
        },
        { label: "Dil", items: "İngilizce (B2)" },
      ],
    },
    github: {
      heading: "GitHub hareketlerim",
      summary: "Son on iki ayda GitHub'da toplam {count} katkı yaptım",
    },
    // 12 tools, the limit
    tools: {
      heading: "Kullandığım araçlar",
      tidy: "Masayı toparla",
      shuffle: "Yeniden karıştır",
      hint: "Parçaları sürükle ve birbirine tak, bitir.",
      items: [
        "Jira",
        "Figma",
        "Miro",
        "React",
        "Next.js",
        "TypeScript",
        "Supabase",
        "Vercel",
        "Claude",
        "Jira",
        "Figma",
        "Miro",
      ],
    },
    // 119 characters, limit 120
    portraitCaption:
      "Mustafa Kemal Atatürk, 1922. Fotoğraf: Agence Meurisse · Kaynak: Bibliothèque nationale de France (Gallica, 2158 A)",
  },
  microcopy: {
    // buttons and labels: ≤ 3 words each
    highlights: { hardest: "En zor kısım", useful: "En işe yarayan", learned: "Öğrendiğim" },
    skipToContent: "Ana içeriğe geç",
    languageSwitch: { label: "EN", accessibleName: "Switch to English" },
    contact: {
      copyEmail: "E-posta adresini kopyala",
      copied: "Adres panoya kopyalandı",
      // 10 words (CONTENT §0 budget: ≤ 15)
      copyFailed: "Tarayıcın panoya erişime izin vermedi; adresi seçip elle kopyalayabilirsin.",
      linkedin: "LinkedIn",
      github: "GitHub",
    },
    cassette: { open: "{project} kasetinin case study'sini aç", pill: "▶ Hemen aç" },
    indicator: { current: "Şu an buradasın: {section}" },
    // Schema limits: label 60, heading 3 words, name 20, short 4, note 40
    dock: {
      label: "Sitenin bütün bölümleri",
      intro: "Giriş ekranı",
      clock: {
        label: "Yerel saat: İstanbul ile Łódź, iki şehrin şu anki saati",
        heading: "İki şehrimin saati",
        cities: [
          { name: "İstanbul", short: "İST", note: "evim", timeZone: "Europe/Istanbul" },
          {
            name: "Łódź",
            short: "ŁDZ",
            note: "Erasmus+ dönemi, Şubat 2027'ye kadar",
            timeZone: "Europe/Warsaw",
          },
        ],
      },
    },
    walkman: {
      label: "Televizyon: bu akşamın rastgele film ya da şarkı önerisi",
      heading: "Bu ziyaretin önerisi",
      result: "▶ Öneri: {title} ({year}) · {kind}",
      kinds: { film: "uzun film", song: "şarkı önerisi" },
      empty: "Bu akşam televizyonda hiçbir şey yayında değil.",
    },
    motion: { pause: "Bütün hareketi durdur", resume: "Hareketi yeniden başlat" },
    overlay: {
      sideA: "A yüzü",
      sideB: "B yüzü",
      close: "Kapat (Esc)",
      readTime: "{time} okuma süresi",
      live: "Canlı siteyi aç",
      source: "Kaynak kodu gör",
      newTab: "(bağlantı yeni bir sekmede açılır)",
      next: "Sıradaki kaset: {project}",
      back: "Rafa geri dön",
      credits: { role: "Rol", year: "Yıl", team: "Ekip" },
      tracklist: "Parça listesi",
      liner: "Liner notes",
    },
  },
  notFound: { title: "—", body: "—", cta: "—" },
  footer: {
    copyright: "© 2026 Gürcan Yıldırımoğulları",
    // 79 characters, limit 80
    madeIn: "İstanbul ile Łódź arasında, çoğunlukla gece yarısından sonra bir yerde yapıldı.",
    credits: "Bütün krediler",
  },
};
