import type { InquiryInput, QuoteRequestInput, ReviewInput } from '../shared/siteTypes.ts';

export interface ValidationResult<T> {
  ok: boolean;
  data?: T;
  fieldErrors?: Record<string, string>;
  error?: string;
}

export function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

export function normalizeTurkishPhone(raw: unknown): { valid: boolean; normalized: string } {
  const cleaned = typeof raw === 'string' ? raw.replace(/[^\d+]/g, '') : '';
  let digits = cleaned.replace(/\D/g, '');

  if (digits.startsWith('90') && digits.length === 12) {
    digits = '0' + digits.slice(2);
  } else if (digits.length === 10 && digits.startsWith('5')) {
    digits = '0' + digits;
  }

  const valid = /^0[2-8]\d{9}$/.test(digits);
  if (!valid) {
    return { valid: false, normalized: sanitizeText(raw, 24) };
  }

  const formatted = `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7, 9)} ${digits.slice(9, 11)}`;
  return { valid: true, normalized: formatted };
}

export function generateReferenceCode(prefix: 'GT-MSJ' | 'GT-TKL', sequence: number): string {
  const padded = String(Math.max(1, sequence)).padStart(4, '0');
  return `${prefix}-${padded}`;
}

export function validateInquiryInput(raw: Partial<InquiryInput>): ValidationResult<InquiryInput> {
  const fieldErrors: Record<string, string> = {};

  const fullName = sanitizeText(raw.fullName, 80);
  if (fullName.length < 2) {
    fieldErrors.fullName = 'Lütfen adınızı ve soyadınızı en az 2 karakter olarak girin.';
  }

  const phoneCheck = normalizeTurkishPhone(raw.phone);
  if (!phoneCheck.valid) {
    fieldErrors.phone = 'Geçerli bir Türkiye telefon numarası girin (ör. 0507 642 02 17).';
  }

  const message = sanitizeText(raw.message, 1200);
  if (message.length < 8) {
    fieldErrors.message = 'Mesajınız en az 8 karakter olmalıdır.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    const firstError = Object.values(fieldErrors)[0];
    return { ok: false, fieldErrors, error: firstError };
  }

  const source = raw.source === 'mobile-contact' ? 'mobile-contact' : 'web-contact';
  return {
    ok: true,
    data: {
      fullName,
      phone: phoneCheck.normalized,
      message,
      source,
    },
  };
}

export function validateQuoteInput(
  raw: Partial<QuoteRequestInput>,
  validServiceIds: ReadonlySet<string>
): ValidationResult<QuoteRequestInput> {
  const fieldErrors: Record<string, string> = {};

  const fullName = sanitizeText(raw.fullName, 80);
  if (fullName.length < 2) {
    fieldErrors.fullName = 'Ad soyad alanı en az 2 karakter olmalıdır.';
  }

  const phoneCheck = normalizeTurkishPhone(raw.phone);
  if (!phoneCheck.valid) {
    fieldErrors.phone = 'Geçerli bir telefon numarası girin (ör. 0507 642 02 17).';
  }

  const district = sanitizeText(raw.district, 60);
  if (district.length < 2) {
    fieldErrors.district = 'Lütfen ilçe veya semt bilgisini girin (ör. Çankaya).';
  }

  const serviceId = sanitizeText(raw.serviceId, 50);
  if (!serviceId || !validServiceIds.has(serviceId)) {
    fieldErrors.serviceId = 'Lütfen geçerli bir tesisat hizmeti seçin.';
  }

  const urgency = raw.urgency === 'urgent-24-7' ? 'urgent-24-7' : 'normal';
  const notes = sanitizeText(raw.notes, 1000);
  if (notes.length < 5) {
    fieldErrors.notes = 'Kısa bir iş açıklaması girin (en az 5 karakter).';
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      fieldErrors,
      error: Object.values(fieldErrors)[0],
    };
  }

  return {
    ok: true,
    data: {
      fullName,
      phone: phoneCheck.normalized,
      district,
      serviceId,
      urgency,
      notes,
    },
  };
}

export function validateReviewInput(raw: Partial<ReviewInput>): ValidationResult<ReviewInput> {
  const fieldErrors: Record<string, string> = {};

  const name = sanitizeText(raw.name, 60);
  if (name.length < 2) {
    fieldErrors.name = 'Adınız en az 2 karakter olmalıdır.';
  }

  const role = sanitizeText(raw.role || 'Ankara Müşterisi', 60) || 'Ankara Müşterisi';

  const ratingNum = typeof raw.rating === 'number' ? raw.rating : Number(raw.rating);
  if (!Number.isInteger(ratingNum) || ratingNum < 1 || ratingNum > 5) {
    fieldErrors.rating = 'Puan 1 ile 5 arasında tam sayı olmalıdır.';
  }

  const comment = sanitizeText(raw.comment, 320);
  if (comment.length < 10) {
    fieldErrors.comment = 'Yorumunuz en az 10 karakter olmalıdır.';
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      fieldErrors,
      error: Object.values(fieldErrors)[0],
    };
  }

  return {
    ok: true,
    data: {
      name,
      role,
      rating: ratingNum,
      comment,
    },
  };
}
