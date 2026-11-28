import type { SiteBootstrapPayload } from '../shared/siteTypes.ts';

/**
 * TEK MERKEZİ İLETİŞİM VE STATİK FORM AYARI
 * -----------------------------------------------------------------------------
 * GitHub -> Vercel / Netlify statik yayını için HİÇBİR sunucu, şifre veya Secret
 * gerekmez. Aşağıdaki bilgileri müşterinizin gerçek bilgileriyle değiştirmeniz
 * yeterlidir; sitedeki tüm Ara, WhatsApp, Adres butonları ve otomatik Gmail form
 * iletimi anında bu bilgilerle çalışır.
 *
 * Not: Formlar FormSubmit üzerinden (https://formsubmit.co) doğrudan aşağıdaki
 * e-posta adresine iletilir. Yeni bir Gmail adresi girildiğinde ilk form
 * gönderiminde o Gmail'e tek seferlik 1 tık onay bağlantısı gelir; onaylandıktan
 * sonra tüm talepler otomatik olarak Gmail gelen kutusuna düşer.
 */
export const COMPANY_CONFIG: SiteBootstrapPayload['company'] = {
  name: 'Güneş Sıhhi Tesisat',
  phoneDisplay: '0507 642 02 17',
  phoneHref: 'tel:+905076420217',
  whatsappNumber: '905076420217',
  email: 'info@gunestesisat.com',
  location: 'Ankara Geneli / Türkiye',
  addressDetail: 'Ankara Geneli 7/24 Mobil Sıhhi Tesisat & Kanal Açma Servisi',
  workingHours: '7/24 Acil Sıhhi Tesisat, Kanal Açma & Kaçak Tespiti',
};

/**
 * Formların otomatik iletileceği Gmail adresi.
 * Varsayılan olarak COMPANY_CONFIG.email kullanılır; isterseniz buraya farklı bir
 * Gmail adresi de yazabilirsiniz.
 */
export const FORM_RECIPIENT_EMAIL: string = COMPANY_CONFIG.email;
