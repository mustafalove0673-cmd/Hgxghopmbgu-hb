import React from 'react';
import { MotionConfig } from 'motion/react';
import type {
  InquiryRecord,
  ProjectItem,
  ServiceItem,
  SiteBootstrapPayload,
} from '../../shared/siteTypes';
import { ContactQuickBar, FloatingContactDock } from './ContactQuickBar';
import type { LegalDocKey } from './LegalModals';
import { LiquidGlassFilters } from './LiquidGlassFilters';
import { MasterAuthorityAndClosing } from './MasterAuthorityAndClosing';
import { MasterEngineeringBands } from './MasterEngineeringBands';
import { MasterHeroAndServices } from './MasterHeroAndServices';

interface GunesReplicaPageProps {
  siteData: SiteBootstrapPayload;
  onSelectService: (service: ServiceItem) => void;
  onSelectProject: (project: ProjectItem) => void;
  onOpenQuote: (serviceId?: string, district?: string) => void;
  onOpenAbout: () => void;
  onOpenEmergency: () => void;
  onOpenLocation: () => void;
  onOpenReview: () => void;
  onOpenLegal: (doc: LegalDocKey) => void;
  onInquiryCreated?: (record: InquiryRecord) => void;
}

export const GunesReplicaPage: React.FC<GunesReplicaPageProps> = ({
  siteData,
  onSelectService,
  onSelectProject,
  onOpenQuote,
  onOpenAbout,
  onOpenEmergency,
  onOpenLocation,
  onOpenReview,
  onOpenLegal,
  onInquiryCreated,
}) => {
  const scrollToSection = (id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    if (id === 'ana-sayfa') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const header = document.querySelector('header');
    const headerRect = header ? header.getBoundingClientRect() : null;
    const headerOffset = headerRect
      ? Math.min(92, Math.round(headerRect.height + Math.max(8, headerRect.top)) + 10)
      : 74;
    const rect = target.getBoundingClientRect();
    const destination = Math.max(0, window.scrollY + rect.top - headerOffset);
    window.scrollTo({
      top: destination,
      behavior: 'smooth',
    });
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative w-full overflow-x-clip bg-[#06070A] text-[#F5F2EB]">
        <LiquidGlassFilters />
        <MasterHeroAndServices
          data={siteData}
          onSelectService={onSelectService}
          onOpenQuote={onOpenQuote}
          onOpenAbout={onOpenAbout}
          onOpenEmergency={onOpenEmergency}
          onScrollToSection={scrollToSection}
        />

        <ContactQuickBar
          company={siteData.company}
          badge="7/24 HIZLI MÜDAHALE HATTI"
          headline="Tıkanıklık veya su kaçağı mı var? Fotoğraf atın, 30 dk’da gelelim."
          whatsappText="Merhaba, acil tıkanıklık veya su kaçağı desteği için yazıyorum. Hızlı servis alabilir miyim?"
          serviceId="kanal-acma"
          onOpenQuote={onOpenQuote}
        />

        <main>
          <MasterEngineeringBands
            data={siteData}
            onSelectProject={onSelectProject}
            onOpenQuote={onOpenQuote}
          />

          <ContactQuickBar
            company={siteData.company}
            badge="ÜCRETSİZ KEŞİF & NET FİYAT"
            headline="Projeniz veya arızanız için WhatsApp’tan anında fiyat alın."
            whatsappText="Merhaba, işimizle ilgili fiyat teklifi ve keşif bilgisi almak istiyorum."
            onOpenQuote={onOpenQuote}
          />

          <MasterAuthorityAndClosing
            data={siteData}
            onOpenQuote={onOpenQuote}
            onOpenEmergency={onOpenEmergency}
            onOpenLocation={onOpenLocation}
            onOpenReview={onOpenReview}
            onOpenLegal={onOpenLegal}
            onInquiryCreated={onInquiryCreated}
            onScrollToSection={scrollToSection}
          />
        </main>

        <FloatingContactDock company={siteData.company} onOpenQuote={onOpenQuote} />
      </div>
    </MotionConfig>
  );
};
