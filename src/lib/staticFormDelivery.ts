import type {
  InquiryRecord,
  QuoteRequestRecord,
  TestimonialItem,
} from '../shared/siteTypes.ts';

export interface StaticFormSubmitPayload {
  _subject: string;
  _template: 'table';
  _captcha: 'false';
  [key: string]: string;
}

export interface StaticDeliveryResult {
  delivered: boolean;
  provider: 'formsubmit' | 'skipped-placeholder';
  reason?: string;
}

const PLACEHOLDER_EMAILS = new Set([
  'info@gunestesisat.com',
  'example@example.com',
  'ornek@gmail.com',
]);

export function isPlaceholderRecipientEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  if (!normalized || !normalized.includes('@')) return true;
  return PLACEHOLDER_EMAILS.has(normalized);
}

export function buildFormSubmitEndpoint(recipientEmail: string): string {
  return `https://formsubmit.co/ajax/${encodeURIComponent(recipientEmail.trim())}`;
}

export function buildInquiryFormPayload(record: InquiryRecord): StaticFormSubmitPayload {
  return {
    _subject: `[Güneş Tesisat] Yeni İletişim Talebi (${record.referenceCode}) - ${record.fullName}`,
    _template: 'table',
    _captcha: 'false',
    'Takip Kodu': record.referenceCode,
    'Ad Soyad': record.fullName,
    Telefon: record.phone,
    Mesaj: record.message,
    Kaynak: record.source,
    Tarih: record.createdAt,
  };
}

export function buildQuoteFormPayload(
  record: QuoteRequestRecord,
  serviceTitle: string
): StaticFormSubmitPayload {
  return {
    _subject: `[Güneş Tesisat] ${record.urgency === 'urgent-24-7' ? 'ACİL ' : ''}Teklif Talebi (${record.referenceCode}) - ${record.district}`,
    _template: 'table',
    _captcha: 'false',
    'Takip Kodu': record.referenceCode,
    Hizmet: serviceTitle,
    Aciliyet: record.urgency === 'urgent-24-7' ? '7/24 Acil Müdahale' : 'Normal Planlama',
    'Ad Soyad': record.fullName,
    Telefon: record.phone,
    'İlçe / Semt': record.district,
    Açıklama: record.notes,
    Tarih: record.createdAt,
  };
}

export function buildReviewFormPayload(review: TestimonialItem): StaticFormSubmitPayload {
  return {
    _subject: `[Güneş Tesisat] Yeni Müşteri Yorumu (${review.rating}/5) - ${review.name}`,
    _template: 'table',
    _captcha: 'false',
    'Müşteri Adı': review.name,
    'Konum / Rol': review.role,
    Puan: `${review.rating} / 5`,
    Yorum: review.comment,
    Tarih: review.createdAt,
  };
}

/**
 * Dispatches a form payload straight from the static browser app to Gmail via
 * FormSubmit (no backend server, no API key, no secret required).
 */
export async function dispatchStaticFormToGmail(
  recipientEmail: string,
  payload: StaticFormSubmitPayload,
  fetchImpl: typeof fetch = fetch
): Promise<StaticDeliveryResult> {
  if (isPlaceholderRecipientEmail(recipientEmail)) {
    return {
      delivered: false,
      provider: 'skipped-placeholder',
      reason: 'Recipient email is still placeholder; update src/config/siteConfig.ts before launch.',
    };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6500);

  try {
    const response = await fetchImpl(buildFormSubmitEndpoint(recipientEmail), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (!response.ok) {
      return {
        delivered: false,
        provider: 'formsubmit',
        reason: `HTTP ${response.status}`,
      };
    }

    return {
      delivered: true,
      provider: 'formsubmit',
    };
  } catch (err) {
    return {
      delivered: false,
      provider: 'formsubmit',
      reason: err instanceof Error ? err.message : 'Network error',
    };
  } finally {
    clearTimeout(timeout);
  }
}
