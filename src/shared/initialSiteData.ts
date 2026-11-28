import type {
  CertificationItem,
  DistrictCoverageItem,
  FaqItem,
  ProcessStepItem,
  ProjectItem,
  ServiceItem,
  ServicePackageItem,
  SiteBootstrapPayload,
  TestimonialItem,
  ThermalSpecItem,
} from './siteTypes.ts';
import { COMPANY_CONFIG } from '../config/siteConfig.ts';

export const DEFAULT_COMPANY_INFO: SiteBootstrapPayload['company'] = COMPANY_CONFIG;

export const SEED_SERVICES: ServiceItem[] = [
  {
    id: 'kanal-acma',
    slug: 'kanal-acma',
    iconKey: 'canal',
    title: 'Kanal Görüntüleme & Tıkanıklık Açma',
    mobileTitle: 'Kanal & Tıkanıklık',
    subtitle: 'HD Fiber Kamera & Robotlu Açma',
    summary:
      '50 metrelik HD fiber optik kanal kamerasıyla pimaş ve ana kanal hatlarının içini canlı görüntüleyip kırık, çökme veya tıkanıklık noktasını belirliyor; helezon robot ve yüksek basınçlı su jetiyle kırmadan açıyoruz.',
    highlights: [
      'HD fiber kamera ile canlı boru içi görüntüleme, eğim ve çatlak analizi',
      'Kırmadan robotlu ana kanal, rögar ve pimaş tıkanıklığı açma',
      'Yüksek basınçlı su jeti ile yağ-tortu temizliği ve akış doğrulaması',
    ],
    estimatedResponse: '30 - 45 dk (Acil)',
    warranty: 'Kameralı Rapor & İşçilik Garantisi',
    imageUrl: '/src/assets/images/opt/svc_kanal_goruntuleme-lg.webp',
    mobileImageUrl: '/src/assets/images/opt/svc_kanal_goruntuleme-sm.webp',
    thumbnailUrl: '/src/assets/images/opt/svc_kanal_goruntuleme-thumb.webp',
    imageAlt: 'HD fiber optik kanal görüntüleme kamerası ve robotlu tıkanıklık açma ekipmanı',
  },
  {
    id: 'kombi-tesisati',
    slug: 'kombi-tesisati',
    iconKey: 'radiator',
    title: 'Sıhhi Tesisat & Kombi Tesisatı',
    mobileTitle: 'Kombi & Tesisat',
    subtitle: 'Kombi Montaj, Kollektör & Petek',
    summary:
      'Yoğuşmalı kombi montaj ve yenileme, bakır-PPRC kalorifer ve sıcak su hattı çekimi, pirinç vana-kollektör kurulumu, manyetik tortu tutucu filtre ve tüm daire sıhhi tesisat işlerini temiz işçilikle yapıyoruz.',
    highlights: [
      'Kombi alt bağlantı seti, bakır/PPRC kollektör ve yoğuşma gideri montajı',
      'Petek tesisatı yenileme, termostatik vana ve ısı dengeleme ayarı',
      'Komple daire-villa sıhhi tesisat kurulumu ve 6 bar sızdırmazlık testi',
    ],
    estimatedResponse: 'Aynı Gün Servis',
    warranty: '2 Yıl İşçilik & Basınç Garantisi',
    imageUrl: '/src/assets/images/opt/svc_kombi_tesisat-lg.webp',
    mobileImageUrl: '/src/assets/images/opt/svc_kombi_tesisat-sm.webp',
    thumbnailUrl: '/src/assets/images/opt/svc_kombi_tesisat-thumb.webp',
    imageAlt: 'Yoğuşmalı kombi, bakır kollektör borulaması ve basınç göstergeli sıhhi tesisat kurulumu',
  },
  {
    id: 'otomatik-sulama',
    slug: 'otomatik-sulama',
    iconKey: 'irrigation',
    title: 'Otomatik Sulama Sistemleri',
    mobileTitle: 'Otomatik Sulama',
    subtitle: 'Bahçe, Villa & Peyzaj Sulama',
    summary:
      'Villa bahçeleri, siteler ve yeşil alanlar için zamanlayıcılı pop-up çim fıskiyesi, kök bazlı damla sulama, pirinç selenoid vana kolektörü ve yağmur sensörlü akıllı otomatik sulama sistemleri kuruyoruz.',
    highlights: [
      'Pop-up rotor çim sulama ve bitki kök bazlı damla sulama projelendirme',
      'Akıllı zamanlayıcı ve yağmur sensörü ile %40’a varan su tasarrufu',
      'Pirinç vana kutusu, basınç dengeli hat kurulumu ve mevsimlik bakım',
    ],
    estimatedResponse: 'Aynı Gün Keşif',
    warranty: '3 Yıl Sistem Garantisi',
    imageUrl: '/src/assets/images/opt/svc_otomatik_sulama-lg.webp',
    mobileImageUrl: '/src/assets/images/opt/svc_otomatik_sulama-sm.webp',
    thumbnailUrl: '/src/assets/images/opt/svc_otomatik_sulama-thumb.webp',
    imageAlt: 'Villa bahçesinde gün batımında çalışan pop-up otomatik çim sulama fıskiyesi',
  },
  {
    id: 'su-kacagi-tespiti',
    slug: 'su-kacagi-tespiti',
    iconKey: 'leak',
    title: 'Kırmadan Su Kaçağı Tespiti',
    mobileTitle: 'Kaçak Tespiti',
    subtitle: 'Termal & Akustik Cihazlı',
    summary:
      'FLIR termal görüntüleme kameraları ve dijital akustik dinleme cihazlarıyla fayans, parke ve duvarları kırmadan sıcak-soğuk su kaçağının tam noktasını tespit edip tek noktadan onarıyoruz.',
    highlights: [
      'Termal kamera ile sıcak su ve kalorifer hattı noktasal ısı analizi',
      'Akustik dinleme ile temiz su borusu mikro kaçak tespiti',
      'Yalnızca tek karo altında temiz, hızlı ve garantili onarım',
    ],
    estimatedResponse: '30 - 45 dk (Acil)',
    warranty: 'Noktasal Tespit Garantisi',
    imageUrl: '/src/assets/images/opt/svc_kacak_tespit-lg.webp',
    mobileImageUrl: '/src/assets/images/opt/svc_kacak_tespit-sm.webp',
    thumbnailUrl: '/src/assets/images/opt/svc_kacak_tespit-thumb.webp',
    imageAlt: 'Termal kamera ve akustik dinleme cihazıyla kırmadan banyo su kaçağı tespiti',
  },
  {
    id: 'gider-acma',
    slug: 'gider-acma',
    iconKey: 'drain',
    title: 'Mutfak, Lavabo & Banyo Gider Açma',
    mobileTitle: 'Gider Açma',
    subtitle: 'Robotlu Kırmadan Temizlik',
    summary:
      'Mutfak, lavabo, klozet, duş ve balkon giderlerindeki yağ, kireç ve cisim tıkanıklıklarını seramiklere veya borulara zarar vermeden özel uçlu makinelerle hızla açıyoruz.',
    highlights: [
      'Lavabo, klozet ve duş gideri koruyucu örtü üzerinde kırmadan açma',
      'Mutfak hattı donmuş yağ ve kireç tabakası temizliği',
      'Koku ve geri tepme önleyici sifon ile conta kontrolü',
    ],
    estimatedResponse: '30 - 45 dk (Acil)',
    warranty: '2 Yıl İşçilik Garantisi',
    imageUrl: '/src/assets/images/opt/proj_gider_acma-lg.webp',
    mobileImageUrl: '/src/assets/images/opt/proj_gider_acma-sm.webp',
    thumbnailUrl: '/src/assets/images/opt/proj_gider_acma-thumb.webp',
    imageAlt: 'Banyo ve lavabo giderinde kırmadan robotlu tıkanıklık açma uygulaması',
  },
  {
    id: 'su-tesisati',
    slug: 'su-tesisati',
    iconKey: 'water',
    title: 'Temiz Su Hattı & Hidrofor Tesisatı',
    mobileTitle: 'Su Tesisatı',
    subtitle: 'Yenileme, Vana & Hidrofor',
    summary:
      'Temiz ve pis su boru hattı kurulumu, komple daire ve villa tesisat yenileme, batarya, musluk, gömme rezervuar, basınç düşürücü vana ve paslanmaz hidrofor montajı.',
    highlights: [
      'TSE belgeli PPRC ve bakır temiz su hattı projelendirme & döşeme',
      'Batarya, musluk, ana vana ve gömme rezervuar montaj-onarımı',
      'Basınç regülatörü, hidrofor, genleşme tankı ve arıtma bağlantısı',
    ],
    estimatedResponse: 'Aynı Gün Servis',
    warranty: '2 Yıl İşçilik Garantisi',
    imageUrl: '/src/assets/images/opt/proj_su_tesisati_hat-lg.webp',
    mobileImageUrl: '/src/assets/images/opt/proj_su_tesisati_hat-sm.webp',
    thumbnailUrl: '/src/assets/images/opt/proj_su_tesisati_hat-thumb.webp',
    imageAlt: 'Paslanmaz hidrofor ve basınç göstergeli temiz su dağıtım kollektörü kurulumu',
  },
];

export const SEED_PROJECTS: ProjectItem[] = [
  {
    id: 'proj-01',
    title: 'Pursaklar & Esenboğa Site Ana Kanal Tıkanıklığı Açma',
    category: 'Kanal Açma',
    location: 'Pursaklar, Ankara',
    year: '2025',
    imageUrl: '/src/assets/images/opt/proj_kanal_acma-lg.webp',
    mobileImageUrl: '/src/assets/images/opt/proj_kanal_acma-sm.webp',
    thumbnailUrl: '/src/assets/images/opt/proj_kanal_acma-thumb.webp',
    summary:
      '48 daireli sitenin ana rögar ve pimaş hattındaki ağır tıkanıklık, zemin kırılmadan kameralı fiber görüntüleme ve yüksek basınçlı yıkama robotuyla 90 dakikada açıldı.',
    deliverables: [
      'HD fiber kamera ile 28 m ana kanal içi tarama',
      'Yüksek basınçlı su jeti ile komple yağ-tortu temizliği',
      'Sıfır kırım ile akış testi ve raporlu teslim',
    ],
  },
  {
    id: 'proj-02',
    title: 'Çankaya Rezidans Kırmadan Banyo & Lavabo Gider Açma',
    category: 'Gider Açma',
    location: 'Çankaya, Ankara',
    year: '2025',
    imageUrl: '/src/assets/images/opt/proj_gider_acma-lg.webp',
    mobileImageUrl: '/src/assets/images/opt/proj_gider_acma-sm.webp',
    thumbnailUrl: '/src/assets/images/opt/proj_gider_acma-thumb.webp',
    summary:
      'Mermer kaplı lüks banyo ve mutfak giderindeki tıkanıklık, koruyucu örtü üzerinde helezon yaylı robot ve endoskopik kamera kullanılarak tertemiz şekilde açıldı.',
    deliverables: [
      'Mermer ve vitrifiyeye zarar vermeden robotlu açma',
      'Endoskopik kamera ile boru içi temizlik doğrulaması',
      'Koku önleyici sifon ve conta yenilemesi',
    ],
  },
  {
    id: 'proj-03',
    title: 'Keçiören Dubleks Kırmadan Termal Su Kaçağı Tespiti',
    category: 'Su Kaçağı',
    location: 'Keçiören, Ankara',
    year: '2025',
    imageUrl: '/src/assets/images/opt/proj_kacak_tespit-lg.webp',
    mobileImageUrl: '/src/assets/images/opt/proj_kacak_tespit-sm.webp',
    thumbnailUrl: '/src/assets/images/opt/proj_kacak_tespit-thumb.webp',
    summary:
      'Alt kata sızan görünmez sıcak su hattı kaçağı, FLIR termal kamera ve akustik dinleme cihazıyla tek seramik arkasında milimetrik olarak bulunup aynı gün onarıldı.',
    deliverables: [
      'Kızılötesi termal görüntüleme ile noktasal tespit',
      'Yalnızca 1 karo açarak temiz PPRC hat onarımı',
      '6 bar dijital basınç testi ile sızdırmazlık onayı',
    ],
  },
  {
    id: 'proj-04',
    title: 'İncek Villa Bahçesi Akıllı Otomatik Sulama Sistemi',
    category: 'Otomatik Sulama',
    location: 'İncek, Ankara',
    year: '2025',
    imageUrl: '/src/assets/images/opt/proj_otomatik_sulama-lg.webp',
    mobileImageUrl: '/src/assets/images/opt/proj_otomatik_sulama-sm.webp',
    thumbnailUrl: '/src/assets/images/opt/proj_otomatik_sulama-thumb.webp',
    summary:
      '650 m² müstakil villa peyzajı için 4 zonlu pop-up çim fıskiyeleri, ağaç dibi damla sulama hattı, pirinç selenoid vana kutusu ve akıllı zamanlayıcı kurulumu.',
    deliverables: [
      '4 bölgeli pop-up rotor sprinkler & damla sulama',
      'Pirinç vana kolektörü ve yağmur sensörü entegrasyonu',
      'Gece-gündüz programlı %40 su tasarruflu sistem',
    ],
  },
  {
    id: 'proj-05',
    title: 'Ümitköy Konut Temiz Su Hattı & Hidrofor Kurulumu',
    category: 'Su Tesisatı',
    location: 'Ümitköy, Ankara',
    year: '2024',
    imageUrl: '/src/assets/images/opt/proj_su_tesisati_hat-lg.webp',
    mobileImageUrl: '/src/assets/images/opt/proj_su_tesisati_hat-sm.webp',
    thumbnailUrl: '/src/assets/images/opt/proj_su_tesisati_hat-thumb.webp',
    summary:
      'Düşük su basıncı ve eskiyen tesisat sorunu yaşayan konutta paslanmaz hidrofor, basınç göstergeli kollektör dağılımı ve izoleli temiz su hattı komple yenilendi.',
    deliverables: [
      'Paslanmaz dikey hidrofor ve genleşme tankı montajı',
      'Hat bazlı vana etiketlemeli dağıtım kollektörü',
      'Analog manometreli 6 bar sızdırmazlık testi',
    ],
  },
  {
    id: 'proj-06',
    title: 'Çankaya Yoğuşmalı Kombi, Bakır Kollektör & Sıhhi Tesisat Kurulumu',
    category: 'Kombi Tesisatı',
    location: 'Çankaya, Ankara',
    year: '2026',
    imageUrl: '/src/assets/images/opt/svc_kombi_tesisat-lg.webp',
    mobileImageUrl: '/src/assets/images/opt/svc_kombi_tesisat-sm.webp',
    thumbnailUrl: '/src/assets/images/opt/svc_kombi_tesisat-thumb.webp',
    summary:
      'Komple yenilenen 4+1 rezidans dairesinde yoğuşmalı kombi montajı, simetrik bakır kollektör dağıtım hattı, manyetik tortu tutucu filtre ve tüm petek bağlantıları basınç testli teslim edildi.',
    deliverables: [
      'Bakır borulu simetrik kombi alt bağlantı & kollektör sistemi',
      'Manyetik pislik tutucu filtre, küresel vana ve manometre',
      'Tüm peteklerde ısı dengeleme ve 6 bar sızdırmazlık onayı',
    ],
  },
];

export const SEED_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'rev-01',
    name: 'Ahmet Yılmaz',
    role: 'Pursaklar • Kanal & Gider Açma',
    rating: 5,
    comment:
      'Gece tıkanan bina ana giderimizi kırmadan kameralı robotla yarım saatte tertemiz açtılar. Fiyatı da çok uygundu.',
    avatarUrl: '/src/assets/images/opt/avatar_ahmet_yilmaz.webp',
    createdAt: '2025-02-14T10:00:00.000Z',
  },
  {
    id: 'rev-02',
    name: 'Mehmet Kaya',
    role: 'Çankaya • Kırmadan Su Kaçağı Tespiti',
    rating: 5,
    comment:
      'Banyoda alt kata damlayan kaçağı tek fayans bile boşa kırmadan cihazla bulup hemen tamir ettiler. Çok memnun kaldık.',
    avatarUrl: '/src/assets/images/opt/avatar_mehmet_kaya.webp',
    createdAt: '2025-02-22T14:30:00.000Z',
  },
  {
    id: 'rev-03',
    name: 'Fatma Demir',
    role: 'İncek • Otomatik Sulama Sistemi',
    rating: 5,
    comment:
      'Villa bahçemize kurdukları otomatik sulama sistemi saat gibi çalışıyor. Temiz işçilik ve güler yüzlü ekip, tavsiye ederim.',
    avatarUrl: '/src/assets/images/opt/avatar_fatma_demir.webp',
    createdAt: '2025-03-01T09:15:00.000Z',
  },
  {
    id: 'rev-04',
    name: 'Zeynep Arslan',
    role: 'Yenimahalle • Mutfak Gideri Açma',
    rating: 5,
    comment:
      'Mutfak gideri tamamen tıkanmıştı, aradıktan 30 dakika sonra gelip hiç kirletmeden robotla tertemiz açtılar. Emeğinize sağlık.',
    avatarUrl: '',
    createdAt: '2026-01-18T11:40:00.000Z',
  },
];

export const SEED_FAQS: FaqItem[] = [
  {
    id: 'faq-01',
    question: 'Kanal ve gider tıkanıklığı kırmadan nasıl açılıyor?',
    answer:
      'Robotlu helezon yaylı makineler ve yüksek basınçlı yıkama sistemiyle borulara veya fayanslara hiç zarar vermeden tıkanıklığı açıyor, ardından fiber kamera ile boru içini kontrol ediyoruz.',
    featured: true,
  },
  {
    id: 'faq-02',
    question: 'Kırmadan su kaçağı tespiti gerçekten tek noktadan mı yapılıyor?',
    answer:
      'Evet. Termal kamera ve dijital akustik dinleme cihazlarıyla sıcak-soğuk temiz su ve gider hatlarındaki kaçağın yerini santimetrik olarak belirleyip yalnızca arızalı tek noktaya müdahale ediyoruz.',
    featured: true,
  },
  {
    id: 'faq-03',
    question: 'Bahçe otomatik sulama sistemi kurulumu ne kadar sürer?',
    answer:
      'Ücretsiz yerinde keşif sonrası bahçenizin alanına ve su basıncına göre proje çıkarılır. Ortalama bir villa veya site bahçesinin otomatik sulama kurulumu 1 ila 2 gün içinde anahtar teslim tamamlanır.',
    featured: true,
  },
  {
    id: 'faq-04',
    question: 'Ankara içi acil servis süreniz ve fiyatlandırmanız nasıl?',
    answer:
      'Ankara’nın tüm ilçelerine ortalama 30-45 dakikada mobil servis ulaştırıyoruz. İşlem öncesinde net ve uygun fiyat bilgisi verilir, onayınız olmadan hiçbir ek ücret çıkarılmaz.',
    featured: true,
  },
  {
    id: 'faq-05',
    question: 'Kameralı gider görüntüleme her tıkanıklıkta gerekli mi?',
    answer:
      'Özellikle tekrarlayan tıkanıklıklarda boruda çökme, eğim hatası veya kırık olup olmadığını görmek için kameralı görüntüleme büyük kolaylık sağlar ve gereksiz kırım masrafını önler.',
    featured: false,
  },
  {
    id: 'faq-06',
    question: 'Hafta sonu ve gece acil durumlarda hizmet veriyor musunuz?',
    answer:
      'Evet, su patlağı, kanal taşması veya acil gider tıkanıklıklarında hafta sonu ve gece dahil 7 gün 24 saat hızlı çözüm sunuyoruz.',
    featured: false,
  },
  {
    id: 'faq-07',
    question: 'Sıhhi tesisat ve kombi tesisatı kurulumunda hangi işlemler yapılıyor?',
    answer:
      'Yoğuşmalı kombi montajı, bakır veya PPRC kollektör bağlantıları, manyetik tortu tutucu filtre, yoğuşma gideri, petek hattı yenileme ve 6 bar basınç testini tek elden garantili şekilde tamamlıyoruz.',
    featured: false,
  },
];

export const SEED_PACKAGES: ServicePackageItem[] = [
  {
    id: 'pkg-acil',
    tier: '7/24 ACİL MÜDAHALE',
    title: 'Kanal Görüntüleme & Tıkanıklık Açma',
    priceLabel: 'Uygun & Şeffaf Fiyat',
    cadence: '30-45 dk mobil ekip',
    serviceId: 'kanal-acma',
    featured: false,
    items: [
      'HD fiber kamera ile canlı boru içi görüntüleme & arıza tespiti',
      'Kırmadan robotlu mutfak, banyo & ana kanal tıkanıklığı açma',
      'Temiz işçilik, yüksek basınçlı yıkama ve akış testi',
    ],
  },
  {
    id: 'pkg-kacak',
    tier: 'EN ÇOK TERCİH EDİLEN',
    title: 'Kırmadan Su Kaçağı & Kombi Tesisatı',
    priceLabel: 'Noktasal Tespit & Montaj',
    cadence: 'Aynı gün kesin çözüm',
    serviceId: 'kombi-tesisati',
    featured: true,
    items: [
      'Kombi alt bağlantı seti, bakır/PPRC kollektör ve petek hattı kurulumu',
      'Termal kamera + akustik dinleme ile kırmadan su kaçağı tespiti',
      'Dijital 6 bar basınç testi ve 2 yıl yazılı işçilik garantisi',
    ],
  },
  {
    id: 'pkg-sulama',
    tier: 'ANAHTAR TESLİM',
    title: 'Otomatik Sulama & Sıhhi Tesisat',
    priceLabel: 'Ücretsiz Keşif & Proje',
    cadence: '1-2 gün hızlı kurulum',
    serviceId: 'otomatik-sulama',
    featured: false,
    items: [
      'Pop-up çim fıskiyesi & damla sulama projelendirme',
      'Akıllı zamanlayıcı, yağmur sensörü & pirinç vana kolektörü',
      'Temiz su hattı, hidrofor ve 3 yıl sistem garantisi',
    ],
  },
];

export const SEED_PROCESS_STEPS: ProcessStepItem[] = [
  {
    step: '01',
    title: 'Hızlı Ulaşım & Keşif',
    duration: '30 dk',
    description: 'Acil çağrınızla en yakın Ankara mobil ekibimiz tam donanımlı cihazlarla adresinize ulaşır.',
  },
  {
    step: '02',
    title: 'Cihazlı Nokta Analiz',
    duration: 'Kırmadan',
    description: 'Termal kamera, akustik dinleme veya kanal kamerasıyla sorun %100 netleştirilir.',
  },
  {
    step: '03',
    title: 'Temiz & Hızlı Uygulama',
    duration: 'Aynı Gün',
    description: 'Etrafa zarar vermeden, uygun fiyat onayınızla robotlu açma, onarım veya kurulum yapılır.',
  },
  {
    step: '04',
    title: 'Test & Garanti Teslimi',
    duration: 'Garantili',
    description: 'Akış ve basınç testleri tamamlanarak temiz çalışma alanı ve işçilik güvencesiyle teslim edilir.',
  },
];

export const SEED_CERTIFICATIONS: CertificationItem[] = [
  {
    id: 'cert-tse',
    code: 'TSE-HYB',
    title: 'Sıhhi Tesisat Hizmet Yeterlilik',
    issuer: 'Standartlara Uygun Uygulama',
    validity: 'Aktif · 2026',
  },
  {
    id: 'cert-cihaz',
    code: 'CİHAZ-01',
    title: 'Termal & Akustik Tespit Parkuru',
    issuer: 'FLIR & Fiber Optik Kamera',
    validity: 'Kırmadan Tespit',
  },
  {
    id: 'cert-sulama',
    code: 'SULAMA-03',
    title: '3 Yıl Otomatik Sulama Garantisi',
    issuer: 'Pirinç Vana & Akıllı Kontrol',
    validity: 'Yazılı Güvence',
  },
  {
    id: 'cert-iscilik',
    code: 'GAR-02Y',
    title: 'Temiz İşçilik & Müşteri Memnuniyeti',
    issuer: 'Güneş Sıhhi Tesisat Güvencesi',
    validity: '7/24 Destekli',
  },
];

export const SEED_DISTRICTS: DistrictCoverageItem[] = [
  { id: 'pursaklar', name: 'Pursaklar & Esenboğa', etaMinutes: 20, activeTeams: 3, zone: 'Kuzey Merkez' },
  { id: 'kecioren', name: 'Keçiören & Etlik', etaMinutes: 25, activeTeams: 2, zone: 'Kuzey Hattı' },
  { id: 'cankaya', name: 'Çankaya & Yıldız', etaMinutes: 30, activeTeams: 3, zone: 'Merkez Bölge' },
  { id: 'yenimahalle', name: 'Yenimahalle & Batıkent', etaMinutes: 30, activeTeams: 2, zone: 'Kuzey-Batı' },
  { id: 'umitkoy', name: 'Ümitköy & Çayyolu', etaMinutes: 35, activeTeams: 2, zone: 'Batı Hattı' },
  { id: 'incek', name: 'İncek & Gölbaşı', etaMinutes: 35, activeTeams: 2, zone: 'Villa & Bahçe Hattı' },
];

export const SEED_THERMAL_SPECS: ThermalSpecItem[] = [
  {
    id: 'spec-precision',
    metric: '0.1 mm',
    label: 'Noktasal Tespit',
    detail: 'Akustik & termal kaçak analizi',
  },
  {
    id: 'spec-zero-break',
    metric: '%0',
    label: 'Gereksiz Kırım',
    detail: 'Fayans ve duvar korumalı çalışma',
  },
  {
    id: 'spec-camera',
    metric: '30 m',
    label: 'HD Kanal Kamerası',
    detail: 'Canlı pimaş ve rögar içi tarama',
  },
  {
    id: 'spec-response',
    metric: '30 dk',
    label: 'Hızlı Müdahale',
    detail: 'Ankara geneli 7/24 mobil servis',
  },
];

export const INITIAL_SITE_BOOTSTRAP: SiteBootstrapPayload = {
  company: DEFAULT_COMPANY_INFO,
  services: SEED_SERVICES,
  projects: SEED_PROJECTS,
  testimonials: SEED_TESTIMONIALS,
  faqs: SEED_FAQS,
  packages: SEED_PACKAGES,
  processSteps: SEED_PROCESS_STEPS,
  certifications: SEED_CERTIFICATIONS,
  districts: SEED_DISTRICTS,
  thermalSpecs: SEED_THERMAL_SPECS,
  stats: {
    completedProjects: 1480,
    yearsExperience: 18,
    totalInquiries: 0,
    totalQuotes: 0,
  },
};
