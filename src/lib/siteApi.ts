import type {
  InquiryInput,
  InquiryRecord,
  QuoteRequestInput,
  QuoteRequestRecord,
  ReviewInput,
  SiteBootstrapPayload,
  TestimonialItem,
} from '../shared/siteTypes';
import { INITIAL_SITE_BOOTSTRAP } from '../shared/initialSiteData';
import { FORM_RECIPIENT_EMAIL } from '../config/siteConfig';
import {
  generateReferenceCode,
  validateInquiryInput,
  validateQuoteInput,
  validateReviewInput,
} from '../server/siteLogic';
import {
  buildInquiryFormPayload,
  buildQuoteFormPayload,
  buildReviewFormPayload,
  dispatchStaticFormToGmail,
} from './staticFormDelivery';

const STORAGE_KEY = 'gunes_tesisat_static_state_v1';

interface StaticLocalState {
  testimonials: TestimonialItem[];
  inquirySeq: number;
  quoteSeq: number;
  completedProjectsOffset: number;
}

export class ApiValidationError extends Error {
  fieldErrors: Record<string, string>;
  status: number;

  constructor(message: string, fieldErrors: Record<string, string> = {}, status = 400) {
    super(message);
    this.name = 'ApiValidationError';
    this.fieldErrors = fieldErrors;
    this.status = status;
  }
}

function readLocalState(): StaticLocalState {
  const fallback: StaticLocalState = {
    testimonials: [],
    inquirySeq: 0,
    quoteSeq: 0,
    completedProjectsOffset: 0,
  };
  if (typeof window === 'undefined') return fallback;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<StaticLocalState>;
    return {
      testimonials: Array.isArray(parsed.testimonials) ? parsed.testimonials : [],
      inquirySeq: typeof parsed.inquirySeq === 'number' ? parsed.inquirySeq : 0,
      quoteSeq: typeof parsed.quoteSeq === 'number' ? parsed.quoteSeq : 0,
      completedProjectsOffset:
        typeof parsed.completedProjectsOffset === 'number' ? parsed.completedProjectsOffset : 0,
    };
  } catch {
    return fallback;
  }
}

function writeLocalState(state: StaticLocalState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota / private-browsing errors cleanly.
  }
}

function mergeTestimonials(localTestimonials: TestimonialItem[]): TestimonialItem[] {
  const seen = new Set<string>();
  const combined: TestimonialItem[] = [];
  for (const item of [...localTestimonials, ...INITIAL_SITE_BOOTSTRAP.testimonials]) {
    if (!seen.has(item.id)) {
      seen.add(item.id);
      combined.push(item);
    }
  }
  return combined;
}

/**
 * 100% Static-ready bootstrap loader (GitHub -> Vercel / Netlify).
 * Zero backend requests, zero secrets, instant load.
 */
export async function fetchSiteBootstrap(): Promise<SiteBootstrapPayload> {
  const local = readLocalState();
  return {
    ...INITIAL_SITE_BOOTSTRAP,
    testimonials: mergeTestimonials(local.testimonials),
    stats: {
      ...INITIAL_SITE_BOOTSTRAP.stats,
      completedProjects:
        INITIAL_SITE_BOOTSTRAP.stats.completedProjects + local.completedProjectsOffset,
      totalInquiries: local.inquirySeq,
      totalQuotes: local.quoteSeq,
    },
  };
}

export async function submitInquiry(
  input: InquiryInput
): Promise<{ inquiry: InquiryRecord; totalInquiries: number }> {
  const check = validateInquiryInput(input);
  if (!check.ok || !check.data) {
    throw new ApiValidationError(
      check.error || 'Lütfen form alanlarını kontrol edin.',
      check.fieldErrors || {},
      400
    );
  }

  const local = readLocalState();
  const nextSeq = local.inquirySeq + 1;
  const record: InquiryRecord = {
    id: `inq-${Date.now()}-${nextSeq}`,
    referenceCode: generateReferenceCode('GT-MSJ', nextSeq),
    fullName: check.data.fullName,
    phone: check.data.phone,
    message: check.data.message,
    source: check.data.source || 'web-contact',
    status: 'received',
    createdAt: new Date().toISOString(),
  };

  local.inquirySeq = nextSeq;
  writeLocalState(local);

  // Fire-and-forget static FormSubmit Gmail dispatch (no backend or secret needed)
  void dispatchStaticFormToGmail(FORM_RECIPIENT_EMAIL, buildInquiryFormPayload(record));

  return {
    inquiry: record,
    totalInquiries: nextSeq,
  };
}

export async function submitQuoteRequest(
  input: QuoteRequestInput
): Promise<{ quote: QuoteRequestRecord; totalQuotes: number }> {
  const validServiceIds = new Set(INITIAL_SITE_BOOTSTRAP.services.map((s) => s.id));
  const check = validateQuoteInput(input, validServiceIds);
  if (!check.ok || !check.data) {
    throw new ApiValidationError(
      check.error || 'Lütfen teklif bilgilerini kontrol edin.',
      check.fieldErrors || {},
      400
    );
  }

  const matchedService = INITIAL_SITE_BOOTSTRAP.services.find(
    (s) => s.id === check.data!.serviceId
  );
  const serviceTitle = matchedService?.title || check.data.serviceId;

  const local = readLocalState();
  const nextSeq = local.quoteSeq + 1;
  const record: QuoteRequestRecord = {
    id: `qt-${Date.now()}-${nextSeq}`,
    referenceCode: generateReferenceCode('GT-TKL', nextSeq),
    fullName: check.data.fullName,
    phone: check.data.phone,
    district: check.data.district,
    serviceId: check.data.serviceId,
    serviceTitle,
    urgency: check.data.urgency,
    notes: check.data.notes,
    status: 'received',
    createdAt: new Date().toISOString(),
  };

  local.quoteSeq = nextSeq;
  local.completedProjectsOffset += 1;
  writeLocalState(local);

  void dispatchStaticFormToGmail(
    FORM_RECIPIENT_EMAIL,
    buildQuoteFormPayload(record, serviceTitle)
  );

  return {
    quote: record,
    totalQuotes: nextSeq,
  };
}

export async function submitCustomerReview(
  input: ReviewInput
): Promise<{ review: TestimonialItem; testimonials: TestimonialItem[] }> {
  const check = validateReviewInput(input);
  if (!check.ok || !check.data) {
    throw new ApiValidationError(
      check.error || 'Lütfen yorum alanlarını kontrol edin.',
      check.fieldErrors || {},
      400
    );
  }

  const review: TestimonialItem = {
    id: `rev-${Date.now()}`,
    name: check.data.name,
    role: check.data.role || 'Ankara Müşterisi',
    rating: check.data.rating,
    comment: check.data.comment,
    avatarUrl: '',
    createdAt: new Date().toISOString(),
  };

  const local = readLocalState();
  local.testimonials = [review, ...local.testimonials].slice(0, 20);
  writeLocalState(local);

  void dispatchStaticFormToGmail(FORM_RECIPIENT_EMAIL, buildReviewFormPayload(review));

  return {
    review,
    testimonials: mergeTestimonials(local.testimonials),
  };
}
