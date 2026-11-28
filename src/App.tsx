import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import type {
  InquiryRecord,
  ProjectItem,
  QuoteRequestRecord,
  ServiceItem,
  SiteBootstrapPayload,
  TestimonialItem,
} from './shared/siteTypes';
import { INITIAL_SITE_BOOTSTRAP } from './shared/initialSiteData';
import { fetchSiteBootstrap } from './lib/siteApi';
import { GunesReplicaPage } from './components/gunes/GunesReplicaPage';
import { MASTER_BACKDROPS, PROJECT_WARM_IMAGES } from './components/gunes/masterArtwork';
import { SeoHead } from './components/gunes/SeoHead';
import type { LegalDocKey } from './components/gunes/LegalModals';

// Code-split modals so initial bundle stays ultra-lean and fast for First Contentful Paint
const LegalModal = lazy(() =>
  import('./components/gunes/LegalModals').then((m) => ({ default: m.LegalModal }))
);
const QuoteModal = lazy(() =>
  import('./components/gunes/InteractiveModals').then((m) => ({ default: m.QuoteModal }))
);
const ServiceDetailModal = lazy(() =>
  import('./components/gunes/InteractiveModals').then((m) => ({ default: m.ServiceDetailModal }))
);
const ProjectDetailModal = lazy(() =>
  import('./components/gunes/InteractiveModals').then((m) => ({ default: m.ProjectDetailModal }))
);
const AboutDetailModal = lazy(() =>
  import('./components/gunes/InteractiveModals').then((m) => ({ default: m.AboutDetailModal }))
);
const EmergencyLocationModal = lazy(() =>
  import('./components/gunes/InteractiveModals').then((m) => ({
    default: m.EmergencyLocationModal,
  }))
);
const ReviewModal = lazy(() =>
  import('./components/gunes/InteractiveModals').then((m) => ({ default: m.ReviewModal }))
);

function mapProjectCategoryToServiceId(category: string): string {
  const lower = category.toLocaleLowerCase('tr-TR');
  if (lower.includes('kanal')) return 'kanal-acma';
  if (lower.includes('kombi')) return 'kombi-tesisati';
  if (lower.includes('gider')) return 'gider-acma';
  if (lower.includes('kaçak') || lower.includes('kacak')) return 'su-kacagi-tespiti';
  if (lower.includes('sulama')) return 'otomatik-sulama';
  return 'su-tesisati';
}

export default function App() {
  // Hydrate immediately with bundled initial data so Frame 0 paints hero & all images with zero spinner delay.
  const [siteData, setSiteData] = useState<SiteBootstrapPayload>(INITIAL_SITE_BOOTSTRAP);

  const [quoteModalState, setQuoteModalState] = useState<{
    open: boolean;
    serviceId?: string;
    district?: string;
  }>({ open: false });
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [aboutModalOpen, setAboutModalOpen] = useState(false);
  const [emergencyModalMode, setEmergencyModalMode] = useState<'emergency' | 'location' | null>(
    null
  );
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [activeLegalDoc, setActiveLegalDoc] = useState<LegalDocKey | null>(null);

  const loadBootstrap = useCallback(async () => {
    try {
      const data = await fetchSiteBootstrap();
      setSiteData(data);
    } catch {
      // Keep bundled INITIAL_SITE_BOOTSTRAP active cleanly.
    }
  }, []);

  useEffect(() => {
    void loadBootstrap();
  }, [loadBootstrap]);

  // Gently warm below-the-fold WebP images 1-by-1 across idle slices so scroll FPS stays locked at 60fps.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let cancelled = false;
    let timerId = 0;
    let idleId = 0;

    const isMobile = window.innerWidth <= 768;
    const queue = [
      ...Object.values(MASTER_BACKDROPS).map((item) => (isMobile ? item.sm : item.lg)),
      ...(isMobile ? PROJECT_WARM_IMAGES.sm : PROJECT_WARM_IMAGES.lg),
    ];

    const idleWindow = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    const scheduleNext = (index: number) => {
      if (cancelled || index >= queue.length) return;
      const runStep = () => {
        if (cancelled) return;
        const img = new Image();
        img.decoding = 'async';
        const onSettled = () => {
          if (!cancelled) {
            timerId = window.setTimeout(() => scheduleNext(index + 1), 60);
          }
        };
        img.onload = onSettled;
        img.onerror = onSettled;
        img.src = queue[index];
      };

      if (typeof idleWindow.requestIdleCallback === 'function') {
        idleId = idleWindow.requestIdleCallback(runStep, { timeout: 1200 });
      } else {
        timerId = window.setTimeout(runStep, 120);
      }
    };

    timerId = window.setTimeout(() => scheduleNext(0), 650);

    return () => {
      cancelled = true;
      if (timerId) window.clearTimeout(timerId);
      if (idleId) idleWindow.cancelIdleCallback?.(idleId);
    };
  }, []);

  const handleSelectService = useCallback((service: ServiceItem) => {
    setSelectedService(service);
  }, []);

  const handleSelectProject = useCallback((project: ProjectItem) => {
    setSelectedProject(project);
  }, []);

  const handleOpenQuote = useCallback((serviceId?: string, district?: string) => {
    setQuoteModalState({ open: true, serviceId, district });
  }, []);

  const handleOpenAbout = useCallback(() => setAboutModalOpen(true), []);
  const handleOpenEmergency = useCallback(() => setEmergencyModalMode('emergency'), []);
  const handleOpenLocation = useCallback(() => setEmergencyModalMode('location'), []);
  const handleOpenReview = useCallback(() => setReviewModalOpen(true), []);
  const handleOpenLegal = useCallback((doc: LegalDocKey) => setActiveLegalDoc(doc), []);

  const handleReviewCreated = useCallback((updatedTestimonials: TestimonialItem[]) => {
    setSiteData((prev) => ({ ...prev, testimonials: updatedTestimonials }));
  }, []);

  const handleInquiryCreated = useCallback((_record: InquiryRecord) => {
    setSiteData((prev) => ({
      ...prev,
      stats: { ...prev.stats, totalInquiries: prev.stats.totalInquiries + 1 },
    }));
  }, []);

  const handleQuoteCreated = useCallback((_record: QuoteRequestRecord) => {
    setSiteData((prev) => ({
      ...prev,
      stats: {
        ...prev.stats,
        totalQuotes: prev.stats.totalQuotes + 1,
        completedProjects: prev.stats.completedProjects + 1,
      },
    }));
  }, []);

  return (
    <div className="min-h-screen bg-[#05080D] text-[#F8FAFC] overflow-x-clip">
      <SeoHead data={siteData} />

      <GunesReplicaPage
        siteData={siteData}
        onSelectService={handleSelectService}
        onSelectProject={handleSelectProject}
        onOpenQuote={handleOpenQuote}
        onOpenAbout={handleOpenAbout}
        onOpenEmergency={handleOpenEmergency}
        onOpenLocation={handleOpenLocation}
        onOpenReview={handleOpenReview}
        onOpenLegal={handleOpenLegal}
        onInquiryCreated={handleInquiryCreated}
      />

      <Suspense fallback={null}>
        {quoteModalState.open && (
          <QuoteModal
            company={siteData.company}
            services={siteData.services}
            initialServiceId={quoteModalState.serviceId}
            initialDistrict={quoteModalState.district}
            onClose={() => setQuoteModalState({ open: false })}
            onOpenLegal={handleOpenLegal}
            onCreated={handleQuoteCreated}
          />
        )}

        {selectedService && (
          <ServiceDetailModal
            service={selectedService}
            onClose={() => setSelectedService(null)}
            onRequestQuote={(serviceId) => {
              setSelectedService(null);
              setQuoteModalState({ open: true, serviceId });
            }}
          />
        )}

        {selectedProject && (
          <ProjectDetailModal
            project={selectedProject}
            onClose={() => setSelectedProject(null)}
            onRequestQuote={() => {
              const matchedServiceId = mapProjectCategoryToServiceId(selectedProject.category);
              setSelectedProject(null);
              setQuoteModalState({ open: true, serviceId: matchedServiceId });
            }}
          />
        )}

        {aboutModalOpen && (
          <AboutDetailModal
            stats={siteData.stats}
            onClose={() => setAboutModalOpen(false)}
            onOpenQuote={() => {
              setAboutModalOpen(false);
              setQuoteModalState({ open: true });
            }}
          />
        )}

        {emergencyModalMode && (
          <EmergencyLocationModal
            company={siteData.company}
            mode={emergencyModalMode}
            onClose={() => setEmergencyModalMode(null)}
            onOpenQuote={() => {
              setEmergencyModalMode(null);
              setQuoteModalState({ open: true });
            }}
          />
        )}

        {reviewModalOpen && (
          <ReviewModal
            onClose={() => setReviewModalOpen(false)}
            onOpenLegal={handleOpenLegal}
            onCreated={handleReviewCreated}
          />
        )}

        {activeLegalDoc && (
          <LegalModal
            activeDoc={activeLegalDoc}
            company={siteData.company}
            onChangeDoc={setActiveLegalDoc}
            onClose={() => setActiveLegalDoc(null)}
          />
        )}
      </Suspense>
    </div>
  );
}
