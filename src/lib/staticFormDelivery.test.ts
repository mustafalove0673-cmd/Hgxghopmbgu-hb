import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildFormSubmitEndpoint,
  buildInquiryFormPayload,
  buildQuoteFormPayload,
  buildReviewFormPayload,
  dispatchStaticFormToGmail,
  isPlaceholderRecipientEmail,
} from './staticFormDelivery.ts';

test('isPlaceholderRecipientEmail detects default placeholder and accepts real Gmail addresses', () => {
  assert.equal(isPlaceholderRecipientEmail('info@gunestesisat.com'), true);
  assert.equal(isPlaceholderRecipientEmail(''), true);
  assert.equal(isPlaceholderRecipientEmail('gunestesisat.ankara@gmail.com'), false);
});

test('buildFormSubmitEndpoint encodes recipient email cleanly', () => {
  assert.equal(
    buildFormSubmitEndpoint('usta.ankara@gmail.com'),
    'https://formsubmit.co/ajax/usta.ankara%40gmail.com'
  );
});

test('buildInquiryFormPayload & buildQuoteFormPayload format structured table payloads', () => {
  const inquiry = buildInquiryFormPayload({
    id: 'inq-1',
    referenceCode: 'GT-MSJ-0001',
    fullName: 'Ali Veli',
    phone: '0532 111 22 33',
    message: 'Mutfak gideri tıkandı',
    source: 'web-contact',
    status: 'received',
    createdAt: '2026-11-27T10:00:00Z',
  });
  assert.equal(inquiry._template, 'table');
  assert.equal(inquiry._captcha, 'false');
  assert.match(inquiry._subject, /GT-MSJ-0001/);

  const quote = buildQuoteFormPayload(
    {
      id: 'qt-1',
      referenceCode: 'GT-TKL-0001',
      fullName: 'Ayşe Yılmaz',
      phone: '0532 444 55 66',
      district: 'Çankaya',
      serviceId: 'su-kacagi-tespiti',
      serviceTitle: 'Kırmadan Su Kaçağı Tespiti',
      urgency: 'urgent-24-7',
      notes: 'Alt kata su sızıyor',
      status: 'received',
      createdAt: '2026-11-27T10:05:00Z',
    },
    'Kırmadan Su Kaçağı Tespiti'
  );
  assert.match(quote._subject, /ACİL/);
  assert.equal(quote['İlçe / Semt'], 'Çankaya');

  const review = buildReviewFormPayload({
    id: 'rev-1',
    name: 'Murat K.',
    role: 'Pursaklar',
    rating: 5,
    comment: 'Çok temiz işçilik',
    avatarUrl: '',
    createdAt: '2026-11-27T10:10:00Z',
  });
  assert.equal(review.Puan, '5 / 5');
});

test('dispatchStaticFormToGmail skips network call when placeholder email is configured', async () => {
  let called = false;
  const fakeFetch = (async () => {
    called = true;
    return new Response('{}', { status: 200 });
  }) as unknown as typeof fetch;

  const result = await dispatchStaticFormToGmail(
    'info@gunestesisat.com',
    { _subject: 'Test', _template: 'table', _captcha: 'false' },
    fakeFetch
  );
  assert.equal(called, false);
  assert.equal(result.provider, 'skipped-placeholder');
});

test('dispatchStaticFormToGmail posts JSON to FormSubmit when a real Gmail is configured', async () => {
  let capturedUrl = '';
  let capturedMethod = '';
  const fakeFetch = (async (url: string | URL | Request, init?: RequestInit) => {
    capturedUrl = String(url);
    capturedMethod = init?.method ?? '';
    return new Response(JSON.stringify({ success: 'true' }), { status: 200 });
  }) as unknown as typeof fetch;

  const result = await dispatchStaticFormToGmail(
    'musteri.tesisat@gmail.com',
    { _subject: 'Yeni Talep', _template: 'table', _captcha: 'false' },
    fakeFetch
  );
  assert.equal(result.delivered, true);
  assert.equal(capturedMethod, 'POST');
  assert.equal(capturedUrl, 'https://formsubmit.co/ajax/musteri.tesisat%40gmail.com');
});
