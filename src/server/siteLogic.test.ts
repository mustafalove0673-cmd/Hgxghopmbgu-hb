import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  generateReferenceCode,
  normalizeTurkishPhone,
  sanitizeText,
  validateInquiryInput,
  validateQuoteInput,
  validateReviewInput,
} from './siteLogic.ts';

describe('siteLogic — Güneş Tesisat validation & formatting', () => {
  it('normalizes valid Turkish phone numbers across formats', () => {
    assert.deepEqual(normalizeTurkishPhone('05321234567'), {
      valid: true,
      normalized: '0532 123 45 67',
    });
    assert.deepEqual(normalizeTurkishPhone('+90 532 123 45 67'), {
      valid: true,
      normalized: '0532 123 45 67',
    });
    assert.deepEqual(normalizeTurkishPhone('532-123-45-67'), {
      valid: true,
      normalized: '0532 123 45 67',
    });
    assert.equal(normalizeTurkishPhone('12345').valid, false);
    assert.equal(normalizeTurkishPhone('').valid, false);
  });

  it('rejects empty or invalid inquiry submissions without silent fallbacks', () => {
    const empty = validateInquiryInput({ fullName: '', phone: '', message: '' });
    assert.equal(empty.ok, false);
    assert.ok(empty.fieldErrors?.fullName);
    assert.ok(empty.fieldErrors?.phone);
    assert.ok(empty.fieldErrors?.message);

    const valid = validateInquiryInput({
      fullName: '  Ayşe   Kara  ',
      phone: '+905339876543',
      message: 'Mutfak lavabosu altında su sızıntısı var, acil kontrol rica ederim.',
      source: 'web-contact',
    });
    assert.equal(valid.ok, true);
    assert.equal(valid.data?.fullName, 'Ayşe Kara');
    assert.equal(valid.data?.phone, '0533 987 65 43');
  });

  it('validates quote requests against known service IDs', () => {
    const services = new Set(['su-tesisati', 'dogalgaz-tesisati']);
    const badService = validateQuoteInput(
      {
        fullName: 'Kemal Arslan',
        phone: '05321234567',
        district: 'Çankaya',
        serviceId: 'bilinmeyen-hizmet',
        urgency: 'urgent-24-7',
        notes: 'Acil doğalgaz kaçak kontrolü',
      },
      services
    );
    assert.equal(badService.ok, false);
    assert.ok(badService.fieldErrors?.serviceId);

    const goodQuote = validateQuoteInput(
      {
        fullName: 'Kemal Arslan',
        phone: '05321234567',
        district: 'Çankaya',
        serviceId: 'dogalgaz-tesisati',
        urgency: 'urgent-24-7',
        notes: 'Kombi bağlantısı ve petek bakımı için fiyat teklifi istiyorum.',
      },
      services
    );
    assert.equal(goodQuote.ok, true);
    assert.equal(goodQuote.data?.urgency, 'urgent-24-7');
  });

  it('validates customer reviews strictly for rating bounds and comment length', () => {
    const bad = validateReviewInput({ name: 'A', rating: 7, comment: 'Kısa' });
    assert.equal(bad.ok, false);
    assert.ok(bad.fieldErrors?.name);
    assert.ok(bad.fieldErrors?.rating);
    assert.ok(bad.fieldErrors?.comment);

    const ok = validateReviewInput({
      name: 'Zeynep Yıldız',
      rating: 5,
      comment: 'Yerden ısıtma kurulumumuz tertemiz ve zamanında teslim edildi.',
    });
    assert.equal(ok.ok, true);
    assert.equal(ok.data?.rating, 5);
  });

  it('strips control characters and creates sequential reference codes', () => {
    assert.equal(sanitizeText('Merhaba\u0000   Dünya', 50), 'Merhaba Dünya');
    assert.equal(generateReferenceCode('GT-MSJ', 7), 'GT-MSJ-0007');
    assert.equal(generateReferenceCode('GT-TKL', 124), 'GT-TKL-0124');
  });
});
