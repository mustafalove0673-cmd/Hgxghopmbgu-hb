import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import type {
  EmailDeliveryMeta,
  InquiryInput,
  InquiryRecord,
  QuoteRequestInput,
  QuoteRequestRecord,
  ReviewInput,
  ServiceItem,
  SiteBootstrapPayload,
  TestimonialItem,
} from '../shared/siteTypes.ts';
import {
  DEFAULT_COMPANY_INFO,
  SEED_CERTIFICATIONS,
  SEED_DISTRICTS,
  SEED_FAQS,
  SEED_PACKAGES,
  SEED_PROCESS_STEPS,
  SEED_PROJECTS,
  SEED_SERVICES,
  SEED_TESTIMONIALS,
  SEED_THERMAL_SPECS,
} from '../shared/initialSiteData.ts';
import {
  generateReferenceCode,
  validateInquiryInput,
  validateQuoteInput,
  validateReviewInput,
} from './siteLogic.ts';

const MAX_INQUIRIES = 2000;
const MAX_QUOTES = 2000;
const MAX_REVIEWS = 500;

interface PersistedSiteData {
  version: number;
  inquiries: InquiryRecord[];
  quotes: QuoteRequestRecord[];
  testimonials: TestimonialItem[];
}

const SEED_TESTIMONIAL_MAP = new Map(SEED_TESTIMONIALS.map((t) => [t.id, t]));

function resolveCompanyInfo(env: NodeJS.ProcessEnv = process.env): SiteBootstrapPayload['company'] {
  const envPhone = (env.COMPANY_PHONE ?? '').trim();
  const envWhatsapp = (env.COMPANY_WHATSAPP ?? '').replace(/\D/g, '').trim();
  const envEmail = (env.COMPANY_EMAIL ?? '').trim();
  const envAddress = (env.COMPANY_ADDRESS ?? '').trim();

  const phoneDigits = envPhone.replace(/\D/g, '');
  const normalizedTelDigits =
    phoneDigits.startsWith('0') && phoneDigits.length === 11
      ? `90${phoneDigits.slice(1)}`
      : phoneDigits.length === 10 && phoneDigits.startsWith('5')
        ? `90${phoneDigits}`
        : phoneDigits;

  return {
    ...DEFAULT_COMPANY_INFO,
    phoneDisplay: envPhone || DEFAULT_COMPANY_INFO.phoneDisplay,
    phoneHref: normalizedTelDigits ? `tel:+${normalizedTelDigits}` : DEFAULT_COMPANY_INFO.phoneHref,
    whatsappNumber: envWhatsapp || normalizedTelDigits || DEFAULT_COMPANY_INFO.whatsappNumber,
    email: envEmail || DEFAULT_COMPANY_INFO.email,
    addressDetail: envAddress || DEFAULT_COMPANY_INFO.addressDetail,
  };
}

export class SiteStore {
  private readonly dbPath: string;
  private data: PersistedSiteData = {
    version: 2,
    inquiries: [],
    quotes: [],
    testimonials: [...SEED_TESTIMONIALS],
  };
  private writeQueue: Promise<void> = Promise.resolve();
  private readonly serviceMap = new Map<string, ServiceItem>(
    SEED_SERVICES.map((service) => [service.id, service])
  );
  private readonly validServiceIds = new Set<string>(SEED_SERVICES.map((s) => s.id));

  constructor(rootDir: string) {
    this.dbPath = path.join(rootDir, 'data', 'gunes-tesisat-db.json');
  }

  async init(): Promise<void> {
    await fs.mkdir(path.dirname(this.dbPath), { recursive: true });
    try {
      const raw = await fs.readFile(this.dbPath, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<PersistedSiteData>;
      let needsPersist = parsed.version !== 2;

      const loadedTestimonials =
        Array.isArray(parsed.testimonials) && parsed.testimonials.length > 0
          ? parsed.testimonials.map((item) => {
              const upgradedSeed = SEED_TESTIMONIAL_MAP.get(item.id);
              if (upgradedSeed && parsed.version !== 2) {
                needsPersist = true;
                return upgradedSeed;
              }
              return item;
            })
          : [...SEED_TESTIMONIALS];

      this.data = {
        version: 2,
        inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
        quotes: Array.isArray(parsed.quotes) ? parsed.quotes : [],
        testimonials: loadedTestimonials,
      };
      if (needsPersist) {
        await this.persist();
      }
    } catch {
      await this.persist();
    }
  }

  private async persist(): Promise<void> {
    const payload = JSON.stringify(this.data, null, 2);
    this.writeQueue = this.writeQueue.then(async () => {
      const tmpPath = `${this.dbPath}.${crypto.randomBytes(4).toString('hex')}.tmp`;
      await fs.writeFile(tmpPath, payload, 'utf-8');
      await fs.rename(tmpPath, this.dbPath);
    });
    return this.writeQueue;
  }

  getCompanyInfo(): SiteBootstrapPayload['company'] {
    return resolveCompanyInfo(process.env);
  }

  getBootstrap(): SiteBootstrapPayload {
    return {
      company: this.getCompanyInfo(),
      services: SEED_SERVICES,
      projects: SEED_PROJECTS,
      testimonials: this.data.testimonials,
      faqs: SEED_FAQS,
      packages: SEED_PACKAGES,
      processSteps: SEED_PROCESS_STEPS,
      certifications: SEED_CERTIFICATIONS,
      districts: SEED_DISTRICTS,
      thermalSpecs: SEED_THERMAL_SPECS,
      stats: {
        completedProjects: 1480 + this.data.quotes.length,
        yearsExperience: 18,
        totalInquiries: this.data.inquiries.length,
        totalQuotes: this.data.quotes.length,
      },
    };
  }

  async createInquiry(raw: Partial<InquiryInput>) {
    const check = validateInquiryInput(raw);
    if (!check.ok || !check.data) {
      return {
        ok: false as const,
        status: 400,
        error: check.error || 'Form alanlarını kontrol edin.',
        fieldErrors: check.fieldErrors || {},
      };
    }

    const sequence = this.data.inquiries.length + 1;
    const now = new Date().toISOString();
    const record: InquiryRecord = {
      id: crypto.randomUUID(),
      referenceCode: generateReferenceCode('GT-MSJ', sequence),
      fullName: check.data.fullName,
      phone: check.data.phone,
      message: check.data.message,
      source: check.data.source || 'web-contact',
      createdAt: now,
      status: 'received',
      emailDelivery: {
        status: 'queued',
        updatedAt: now,
      },
    };

    this.data.inquiries.push(record);
    if (this.data.inquiries.length > MAX_INQUIRIES) {
      this.data.inquiries = this.data.inquiries.slice(-MAX_INQUIRIES);
    }
    await this.persist();

    return {
      ok: true as const,
      inquiry: record,
      totalInquiries: this.data.inquiries.length,
    };
  }

  async updateInquiryEmailDelivery(id: string, meta: EmailDeliveryMeta): Promise<void> {
    const target = this.data.inquiries.find((item) => item.id === id);
    if (!target) return;
    target.emailDelivery = meta;
    await this.persist();
  }

  async createQuote(raw: Partial<QuoteRequestInput>) {
    const check = validateQuoteInput(raw, this.validServiceIds);
    if (!check.ok || !check.data) {
      return {
        ok: false as const,
        status: 400,
        error: check.error || 'Teklif formu alanlarını kontrol edin.',
        fieldErrors: check.fieldErrors || {},
      };
    }

    const service = this.serviceMap.get(check.data.serviceId)!;
    const sequence = this.data.quotes.length + 1;
    const now = new Date().toISOString();
    const record: QuoteRequestRecord = {
      id: crypto.randomUUID(),
      referenceCode: generateReferenceCode('GT-TKL', sequence),
      fullName: check.data.fullName,
      phone: check.data.phone,
      district: check.data.district,
      serviceId: service.id,
      serviceTitle: service.title,
      urgency: check.data.urgency,
      notes: check.data.notes,
      createdAt: now,
      status: 'received',
      emailDelivery: {
        status: 'queued',
        updatedAt: now,
      },
    };

    this.data.quotes.push(record);
    if (this.data.quotes.length > MAX_QUOTES) {
      this.data.quotes = this.data.quotes.slice(-MAX_QUOTES);
    }
    await this.persist();

    return {
      ok: true as const,
      quote: record,
      totalQuotes: this.data.quotes.length,
    };
  }

  async updateQuoteEmailDelivery(id: string, meta: EmailDeliveryMeta): Promise<void> {
    const target = this.data.quotes.find((item) => item.id === id);
    if (!target) return;
    target.emailDelivery = meta;
    await this.persist();
  }

  async createReview(raw: Partial<ReviewInput>) {
    const check = validateReviewInput(raw);
    if (!check.ok || !check.data) {
      return {
        ok: false as const,
        status: 400,
        error: check.error || 'Yorum bilgilerini kontrol edin.',
        fieldErrors: check.fieldErrors || {},
      };
    }

    const record: TestimonialItem = {
      id: crypto.randomUUID(),
      name: check.data.name,
      role: check.data.role || 'Ankara Müşterisi',
      rating: check.data.rating,
      comment: check.data.comment,
      avatarUrl: '',
      createdAt: new Date().toISOString(),
    };

    this.data.testimonials = [...this.data.testimonials, record].slice(-MAX_REVIEWS);
    await this.persist();

    return {
      ok: true as const,
      review: record,
      testimonials: this.data.testimonials,
    };
  }
}
