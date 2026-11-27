import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GmailBackgroundMailer,
  buildInquiryEmail,
  buildQuoteEmail,
  buildReviewEmail,
  escapeHtml,
  maskEmailAddress,
  readGmailConfig,
  sanitizeEmailHeader,
} from './gmailMailer.ts';

test('escapeHtml neutralizes HTML and script injection payloads', () => {
  const malicious = '<script>alert("xss")</script>&"quotes"\'single\'';
  const escaped = escapeHtml(malicious);
  assert.equal(
    escaped,
    '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;&amp;&quot;quotes&quot;&#39;single&#39;'
  );
  assert.ok(!escaped.includes('<script>'));
});

test('sanitizeEmailHeader removes CR/LF characters to prevent SMTP header injection', () => {
  const injected = 'Normal Konu\r\nBcc: attacker@evil.com\nX-Test: 1';
  const cleaned = sanitizeEmailHeader(injected);
  assert.ok(!cleaned.includes('\r'));
  assert.ok(!cleaned.includes('\n'));
  assert.equal(cleaned, 'Normal Konu Bcc: attacker@evil.com X-Test: 1');
});

test('readGmailConfig requires GMAIL_USER and GMAIL_APP_PASSWORD and defaults GMAIL_TO', () => {
  assert.equal(readGmailConfig({}), null);
  assert.equal(readGmailConfig({ GMAIL_USER: 'test@gmail.com' }), null);

  const cfg = readGmailConfig({
    GMAIL_USER: 'firma@gmail.com',
    GMAIL_APP_PASSWORD: 'abcd efgh ijkl mnop',
  });
  assert.ok(cfg);
  assert.equal(cfg.user, 'firma@gmail.com');
  assert.equal(cfg.appPassword, 'abcdefghijklmnop');
  assert.equal(cfg.to, 'firma@gmail.com');

  const cfgCustomTo = readGmailConfig({
    GMAIL_USER: 'sender@gmail.com',
    GMAIL_APP_PASSWORD: 'secretapppassword',
    GMAIL_TO: 'owner@gmail.com',
  });
  assert.equal(cfgCustomTo?.to, 'owner@gmail.com');
});

test('buildInquiryEmail escapes user content and builds valid click-to-call & WhatsApp links', () => {
  const email = buildInquiryEmail(
    {
      id: '1',
      referenceCode: 'GT-MSJ-2026-0001',
      fullName: 'Ali <b>Veli</b>',
      phone: '0532 111 22 33',
      message: 'Mutfak gideri tıkandı <img src=x onerror=alert(1)>',
      source: 'web-contact',
      createdAt: '2026-11-27T10:00:00.000Z',
      status: 'received',
    },
    'Güneş Sıhhi Tesisat'
  );

  assert.ok(email.subject.includes('GT-MSJ-2026-0001'));
  assert.ok(!email.html.includes('<img src=x'));
  assert.ok(email.html.includes('&lt;img src=x onerror=alert(1)&gt;'));
  assert.ok(email.html.includes('tel:+905321112233'));
  assert.ok(email.html.includes('https://wa.me/905321112233'));
});

test('buildQuoteEmail and buildReviewEmail produce safe formatted payloads', () => {
  const quoteMail = buildQuoteEmail(
    {
      id: '2',
      referenceCode: 'GT-TKL-2026-0002',
      fullName: 'Ayşe Kaya',
      phone: '0533 222 33 44',
      district: 'Pursaklar',
      serviceId: 'su-kacagi-tespiti',
      serviceTitle: 'Kırmadan Su Kaçağı Tespiti',
      urgency: 'urgent-24-7',
      notes: 'Alt kata su damlıyor',
      createdAt: '2026-11-27T10:00:00.000Z',
      status: 'received',
    },
    'Güneş Sıhhi Tesisat'
  );
  assert.ok(quoteMail.subject.includes('ACİL TEKLİF'));
  assert.ok(quoteMail.html.includes('Pursaklar'));

  const reviewMail = buildReviewEmail(
    {
      id: '3',
      name: 'Mehmet Öz',
      role: 'Çankaya • Gider Açma',
      rating: 5,
      comment: 'Çok hızlı ve temiz işçilik.',
      avatarUrl: '',
      createdAt: '2026-11-27T10:00:00.000Z',
    },
    'Güneş Sıhhi Tesisat'
  );
  assert.ok(reviewMail.subject.includes('5/5'));
  assert.ok(reviewMail.html.includes('Mehmet Öz'));
});

test('GmailBackgroundMailer returns pending_gmail_config gracefully when env vars are unset', async () => {
  const mailer = new GmailBackgroundMailer();
  const outcome = await mailer.sendNow(
    { subject: 'Test', text: 'Body', html: '<p>Body</p>' },
    {}
  );
  assert.equal(outcome.status, 'pending_gmail_config');
  assert.equal(maskEmailAddress('ornek@gmail.com'), 'or***@gmail.com');
});
