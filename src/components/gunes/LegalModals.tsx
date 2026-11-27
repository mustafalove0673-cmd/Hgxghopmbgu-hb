import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { Cookie, FileCheck2, Lock, ShieldCheck, X } from 'lucide-react';
import type { SiteBootstrapPayload } from '../../shared/siteTypes';
import { EASE_ARCHITECTURAL } from './MotionPrimitives';

export type LegalDocKey = 'kvkk' | 'gizlilik' | 'cerez' | 'kullanim';

interface LegalModalProps {
  activeDoc: LegalDocKey;
  company: SiteBootstrapPayload['company'];
  onChangeDoc: (doc: LegalDocKey) => void;
  onClose: () => void;
}

const LEGAL_TABS: { key: LegalDocKey; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: 'kvkk', label: 'KVKK Aydınlatma', icon: ShieldCheck },
  { key: 'gizlilik', label: 'Gizlilik Politikası', icon: Lock },
  { key: 'cerez', label: 'Çerez Politikası', icon: Cookie },
  { key: 'kullanim', label: 'Kullanım Koşulları', icon: FileCheck2 },
];

export const LegalModal: React.FC<LegalModalProps> = ({
  activeDoc,
  company,
  onChangeDoc,
  onClose,
}) => {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const year = new Date().getFullYear();

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Yasal Bilgilendirme Metinleri"
      className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-5 bg-black/82 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 10 }}
        transition={{ duration: 0.22, ease: EASE_ARCHITECTURAL }}
        className="w-full max-w-2xl max-h-[88vh] flex flex-col obsidian-glass-card rounded-2xl border border-[#A3E635]/40 shadow-[0_24px_64px_rgba(0,0,0,0.92)] overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-4 sm:px-6 pt-4 pb-3 border-b border-white/12">
          <div>
            <p className="font-mono text-[9.5px] tracking-[0.14em] uppercase text-[#A3E635]">
              YASAL BİLGİLENDİRME · {company.name.toLocaleUpperCase('tr-TR')}
            </p>
            <h3 className="mt-0.5 font-display font-bold text-[18px] sm:text-[21px] text-white">
              {LEGAL_TABS.find((t) => t.key === activeDoc)?.label}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Yasal metin penceresini kapat"
            className="tactile-press shrink-0 w-9 h-9 rounded-full border border-white/15 bg-white/5 hover:border-[#A3E635]/70 text-[#E2E8F0] hover:text-[#A3E635] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Document Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 px-4 sm:px-6 py-2.5 bg-white/[0.02] border-b border-white/10">
          {LEGAL_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = tab.key === activeDoc;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => onChangeDoc(tab.key)}
                aria-pressed={isActive}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-[11px] font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#A3E635]/18 border border-[#A3E635]/70 text-[#ECFCCB]'
                    : 'bg-white/[0.04] border border-white/10 text-[#CBD5E1] hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Scrollable Legal Content */}
        <div className="overflow-y-auto px-4 sm:px-6 py-4 space-y-4 text-[12.5px] sm:text-[13.5px] leading-[1.68] text-[#DCE4EE]">
          {activeDoc === 'kvkk' && (
            <>
              <p>
                <strong className="text-white">{company.name}</strong> olarak, 6698 sayılı Kişisel
                Verilerin Korunması Kanunu (“KVKK”) uyarınca kişisel verilerinizin güvenliğine ve
                gizliliğine önem veriyoruz. Bu aydınlatma metni, web sitemiz üzerinden ilettiğiniz
                keşif, teklif, geri arama ve yorum talepleriniz kapsamında işlenen kişisel
                verilerinize ilişkin bilgilendirme amacıyla hazırlanmıştır.
              </p>
              <div>
                <h4 className="font-display font-bold text-white text-[14px] mb-1">
                  1. Veri Sorumlusu
                </h4>
                <p>
                  Veri Sorumlusu: <strong className="text-white">{company.name}</strong> ·{' '}
                  {company.location} · Telefon: {company.phoneDisplay} · E-posta: {company.email}.
                </p>
              </div>
              <div>
                <h4 className="font-display font-bold text-white text-[14px] mb-1">
                  2. İşlenen Kişisel Veriler ve İşleme Amaçları
                </h4>
                <p>
                  İletişim, ücretsiz keşif ve teklif formları aracılığıyla paylaştığınız{' '}
                  <strong className="text-white">
                    ad soyad, telefon numarası, ilçe/semt bilgisi ve arıza/talep açıklaması
                  </strong>{' '}
                  yalnızca talep ettiğiniz sıhhi tesisat, kanal açma, su kaçağı tespiti veya
                  otomatik sulama hizmetine dair geri dönüş yapmak, keşif planlamak ve fiyat teklifi
                  iletmek amacıyla işlenir.
                </p>
              </div>
              <div>
                <h4 className="font-display font-bold text-white text-[14px] mb-1">
                  3. Hukuki Sebep ve Aktarım
                </h4>
                <p>
                  Kişisel verileriniz KVKK m.5/2-c bendi “bir sözleşmenin kurulması veya ifasıyla
                  doğrudan doğruya ilgili olması” ve m.5/2-f bendi “meşru menfaat” hukuki sebeplerine
                  dayanarak işlenir. Verileriniz reklam veya pazarlama amacıyla üçüncü kişi veya
                  kuruluşlara satılmaz; yalnızca yasal zorunluluk halinde yetkili kamu kurumlarına
                  sunulabilir.
                </p>
              </div>
              <div>
                <h4 className="font-display font-bold text-white text-[14px] mb-1">
                  4. KVKK Madde 11 Kapsamındaki Haklarınız
                </h4>
                <p>
                  KVKK’nın 11. maddesi uyarınca kişisel verilerinizin işlenip işlenmediğini öğrenme,
                  eksik veya yanlış işlenmişse düzeltilmesini, silinmesini veya yok edilmesini talep
                  etme haklarına sahipsiniz. Taleplerinizi{' '}
                  <strong className="text-[#F4C030]">{company.email}</strong> adresine ileterek
                  en geç 30 gün içinde ücretsiz yanıt alabilirsiniz.
                </p>
              </div>
            </>
          )}

          {activeDoc === 'gizlilik' && (
            <>
              <p>
                Bu Gizlilik Politikası, <strong className="text-white">{company.name}</strong> web
                sitesini ziyaret eden ve iletişim/teklif formlarını kullanan ziyaretçilerin
                bilgilerinin nasıl korunduğunu açıklar.
              </p>
              <div>
                <h4 className="font-display font-bold text-white text-[14px] mb-1">
                  1. Toplanan Bilgiler
                </h4>
                <p>
                  Web sitemizi ziyaret ederken yalnızca kendi rızanızla form alanlarına yazdığınız
                  iletişim bilgileri (ad soyad, telefon, ilçe ve talep notu) tarafımıza iletilir.
                  Kredi kartı veya finansal ödeme bilgisi web sitesi üzerinden kesinlikle talep
                  edilmez ve işlenmez.
                </p>
              </div>
              <div>
                <h4 className="font-display font-bold text-white text-[14px] mb-1">
                  2. İletişim ve Veri Güvenliği
                </h4>
                <p>
                  Gönderdiğiniz talepler şifreli HTTPS bağlantısı üzerinden iletilir ve yalnızca
                  servis randevusu oluşturmak üzere yetkili ekip tarafından görüntülenir. İşlem
                  tamamlandıktan sonra talep etmeniz halinde iletişim kaydınız silinir.
                </p>
              </div>
              <div>
                <h4 className="font-display font-bold text-white text-[14px] mb-1">
                  3. Üçüncü Taraf Bağlantılar (WhatsApp &amp; Telefon)
                </h4>
                <p>
                  Sitedeki WhatsApp ve telefon kısayolları, doğrudan cihazınızdaki ilgili iletişim
                  uygulamasını açar. WhatsApp üzerinden paylaştığınız fotoğraf veya konum bilgileri
                  yalnızca arızanın ön tespiti ve adrese ulaşım amacıyla kullanılır.
                </p>
              </div>
            </>
          )}

          {activeDoc === 'cerez' && (
            <>
              <p>
                <strong className="text-white">{company.name}</strong> web sitesi, ziyaretçi
                deneyimini hızlı ve sorunsuz tutmak için yalnızca minimum düzeyde teknik tarayıcı
                depolaması kullanır.
              </p>
              <div>
                <h4 className="font-display font-bold text-white text-[14px] mb-1">
                  1. Kullanılan Depolama Türleri
                </h4>
                <ul className="list-disc pl-5 space-y-1.5">
                  <li>
                    <strong className="text-white">Zorunlu Teknik Depolama:</strong> Sayfa
                    performansı, görsel önbellekleme ve form doğrulama işlevlerinin doğru çalışması
                    için gereklidir.
                  </li>
                  <li>
                    <strong className="text-white">Kullanıcı Tercihi ve Yorum Kaydı:</strong>{' '}
                    Sitede paylaştığınız müşteri yorumlarının ve takip kodlarının tarayıcınızda
                    anında görüntülenmesi için yerel depolama (localStorage) kullanılır.
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="font-display font-bold text-white text-[14px] mb-1">
                  2. Reklam / Takip Çerezi Kullanılmaz
                </h4>
                <p>
                  Web sitemizde üçüncü taraf reklam ağı takip çerezleri veya profilleme araçları
                  bulunmaz. Dilediğiniz zaman tarayıcı ayarlarınızdan çerezleri ve site verilerini
                  temizleyebilirsiniz.
                </p>
              </div>
            </>
          )}

          {activeDoc === 'kullanim' && (
            <>
              <p>
                Bu web sitesini ziyaret ederek aşağıda belirtilen kullanım koşulları ve hizmet
                bilgilendirme esaslarını kabul etmiş sayılırsınız.
              </p>
              <div>
                <h4 className="font-display font-bold text-white text-[14px] mb-1">
                  1. Hizmet Kapsamı ve Keşif Süreci
                </h4>
                <p>
                  Sitede yer alan kanal tıkanıklığı açma, gider açma, su tesisatı, kırmadan su kaçağı
                  tespiti ve otomatik sulama hizmetleri Ankara genelinde sunulmaktadır. Net fiyat,
                  arızanın veya projenin yerinde cihazlı keşfi sonrasında ve işlem başlamadan önce
                  müşteri onayına sunulur.
                </p>
              </div>
              <div>
                <h4 className="font-display font-bold text-white text-[14px] mb-1">
                  2. İşçilik Garantisi ve Bilgilendirme
                </h4>
                <p>
                  Yapılan tesisat onarımları, hat yenilemeleri ve otomatik sulama kurulumları işlem
                  sonrası akış ve basınç testinden geçirilir. Garanti süresi yapılan işlemin türüne
                  ve kullanılan malzemeye göre servis formunda açıkça belirtilir.
                </p>
              </div>
              <div>
                <h4 className="font-display font-bold text-white text-[14px] mb-1">
                  3. Fikri Mülkiyet ve İletişim
                </h4>
                <p>
                  © {year} {company.name}. Sitede yer alan tüm marka, görsel ve metin içerikleri
                  izinsiz kopyalanamaz. Her türlü soru veya talebiniz için{' '}
                  <strong className="text-[#F4C030]">{company.phoneDisplay}</strong> üzerinden 7/24
                  bize ulaşabilirsiniz.
                </p>
              </div>
            </>
          )}
        </div>

        {/* Footer action */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3 border-t border-white/10 bg-[#05080F]">
          <span className="text-[11px] text-[#94A3B8]">
            Güncelleme: {year} · {company.name}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="pistachio-btn-call rounded-full px-5 py-1.5 text-[12px] font-bold whitespace-nowrap shrink-0 cursor-pointer"
          >
            Anladım, Kapat
          </button>
        </div>
      </motion.div>
    </div>
  );
};
