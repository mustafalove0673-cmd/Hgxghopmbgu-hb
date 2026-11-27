import nodemailer, { type Transporter } from 'nodemailer';
import type {
  EmailDeliveryStatus,
  InquiryRecord,
  QuoteRequestRecord,
  TestimonialItem,
} from '../shared/siteTypes.ts';

export interface GmailConfig {
  user: string;
  appPassword: string;
  to: string;
}

export interface RenderedEmail {
  subject: string;
  text: string;
  html: string;
}

export interface MailDispatchOutcome {
  status: EmailDeliveryStatus;
  targetMasked?: string;
  updatedAt: string;
}

/**
 * Escapes all HTML metacharacters so untrusted form inputs can never inject
 * markup or scripts into notification emails.
 */
export function escapeHtml(value: string): string {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/**
 * Strips CR/LF and control characters from email subjects and headers to
 * prevent SMTP header injection.
 */
export function sanitizeEmailHeader(value: string, maxLength = 160): string {
  return String(value ?? '')
    .replace(/[\r\n\u0000-\u001F\u007F]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

/**
 * Masks an email address for safe status logging without revealing the full address.
 */
export function maskEmailAddress(email: string): string {
  const clean = email.trim();
  const at = clean.indexOf('@');
  if (at <= 1) return '***';
  const local = clean.slice(0, at);
  const domain = clean.slice(at + 1);
  return `${local.slice(0, 2)}***@${domain}`;
}

export function readGmailConfig(env: NodeJS.ProcessEnv = process.env): GmailConfig | null {
  const user = (env.GMAIL_USER ?? '').trim();
  const appPassword = (env.GMAIL_APP_PASSWORD ?? '').replace(/\s+/g, '').trim();
  const to = (env.GMAIL_TO ?? user).trim();

  if (!user || !appPassword || !to) {
    return null;
  }
  return { user, appPassword, to };
}

function digitsOnly(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('0') && digits.length === 11) return `90${digits.slice(1)}`;
  if (digits.length === 10 && digits.startsWith('5')) return `90${digits}`;
  return digits;
}

function formatTrTimestamp(iso: string): string {
  try {
    return new Intl.DateTimeFormat('tr-TR', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'Europe/Istanbul',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function buildInquiryEmail(record: InquiryRecord, companyName: string): RenderedEmail {
  const safeName = escapeHtml(record.fullName);
  const safePhone = escapeHtml(record.phone);
  const safeMessage = escapeHtml(record.message).replace(/\n/g, '<br />');
  const safeRef = escapeHtml(record.referenceCode);
  const safeTime = escapeHtml(formatTrTimestamp(record.createdAt));
  const waDigits = digitsOnly(record.phone);
  const telHref = `tel:+${waDigits || record.phone.replace(/[^\d+]/g, '')}`;
  const waHref = waDigits
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(
        `Merhaba ${record.fullName}, ${companyName} web sitemizden ilettiğiniz ${record.referenceCode} numaralı talebiniz için yazıyoruz.`
      )}`
    : '';

  const subject = sanitizeEmailHeader(
    `[Yeni İletişim Talebi · ${record.referenceCode}] ${record.fullName} — ${record.phone}`
  );

  const text = [
    `${companyName} — Yeni Web İletişim Talebi`,
    `Referans Kodu: ${record.referenceCode}`,
    `Tarih: ${formatTrTimestamp(record.createdAt)}`,
    `Ad Soyad: ${record.fullName}`,
    `Telefon: ${record.phone}`,
    `Kaynak: ${record.source}`,
    '',
    'Müşteri Mesajı:',
    record.message,
  ].join('\n');

  const html = `
  <div style="font-family:Arial,Helvetica,sans-serif;background:#0b1019;color:#f8fafc;padding:24px;">
    <div style="max-width:580px;margin:0 auto;background:#121926;border:1px solid #2b3548;border-radius:14px;overflow:hidden;">
      <div style="background:linear-gradient(90deg,#f59e0b,#eab308);color:#090d14;padding:16px 20px;">
        <div style="font-size:12px;font-weight:700;letter-spacing:1px;text-transform:uppercase;">${escapeHtml(companyName)}</div>
        <h2 style="margin:4px 0 0;font-size:19px;">Yeni Geri Arama / İletişim Talebi</h2>
      </div>
      <div style="padding:20px;">
        <table style="width:100%;border-collapse:collapse;font-size:14px;color:#e2e8f0;">
          <tr><td style="padding:8px 0;color:#94a3b8;width:130px;">Referans Kodu</td><td style="padding:8px 0;font-weight:700;color:#fde047;">${safeRef}</td></tr>
          <tr><td style="padding:8px 0;color:#94a3b8;">Ad Soyad</td><td style="padding:8px 0;font-weight:700;">${safeName}</td></tr>
          <tr><td style="padding:8px 0;color:#94a3b8;">Telefon</td><td style="padding:8px 0;font-weight:700;"><a href="${escapeHtml(telHref)}" style="color:#38bdf8;text-decoration:none;">${safePhone}</a></td></tr>
          <tr><td style="padding:8px 0;color:#94a3b8;">Tarih</td><td style="padding:8px 0;">${safeTime}</td></tr>
        </table>
        <div style="margin-top:16px;padding:14px;background:#0b111c;border:1px solid #233044;border-radius:10px;line-height:1.6;color:#f1f5f9;">
          <div style="font-size:11px;text-transform:uppercase;color:#94a3b8;margin-bottom:6px;">Müşteri Mesajı</div>
          ${safeMessage}
        </div>
        <div style="margin-top:20px;">
          <a href="${escapeHtml(telHref)}" style="display:inline-block;background:#f4c030;color:#090d14;font-weight:700;padding:10px 18px;border-radius:999px;text-decoration:none;font-size:13px;margin-right:10px;">Müşteriyi Ara</a>
          ${
            waHref
              ? `<a href="${escapeHtml(waHref)}" style="display:inline-block;background:#16a34a;color:#ffffff;font-weight:700;padding:10px 18px;border-radius:999px;text-decoration:none;font-size:13px;">WhatsApp’tan Dönüş Yap</a>`
              : ''
          }
        </div>
      </div>
    </div>
  </div>`;

  return { subject, text, html };
}

export function buildQuoteEmail(record: QuoteRequestRecord, companyName: string): RenderedEmail {
  const urgencyLabel = record.urgency === 'urgent-24-7' ? '7/24 ACİL SERVİS' : 'Standart Randevu';
  const safeName = escapeHtml(record.fullName);
  const safePhone = escapeHtml(record.phone);
  const safeDistrict = escapeHtml(record.district);
  const safeService = escapeHtml(record.serviceTitle);
  const safeNotes = escapeHtml(record.notes || 'Ek not belirtilmedi.').replace(/\n/g, '<br />');
  const safeRef = escapeHtml(record.referenceCode);
  const safeTime = escapeHtml(formatTrTimestamp(record.createdAt));
  const waDigits = digitsOnly(record.phone);
  const telHref = `tel:+${waDigits || record.phone.replace(/[^\d+]/g, '')}`;
  const waHref = waDigits
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(
        `Merhaba ${record.fullName}, ${record.serviceTitle} (${record.district}) için oluşturduğunuz ${record.referenceCode} numaralı teklif talebiniz hakkında ulaşıyoruz.`
      )}`
    : '';

  const subject = sanitizeEmailHeader(
    `[${record.urgency === 'urgent-24-7' ? 'ACİL TEKLİF' : 'Yeni Teklif'} · ${record.referenceCode}] ${record.serviceTitle} — ${record.district}`
  );

  const text = [
    `${companyName} — Yeni Keşif / Teklif Talebi`,
    `Referans Kodu: ${record.referenceCode}`,
    `Öncelik: ${urgencyLabel}`,
    `Hizmet: ${record.serviceTitle}`,
    `İlçe / Bölge: ${record.district}`,
    `Ad Soyad: ${record.fullName}`,
    `Telefon: ${record.phone}`,
    `Tarih: ${formatTrTimestamp(record.createdAt)}`,
    '',
    'Talep Detayı:',
    record.notes || 'Ek not belirtilmedi.',
  ].join('\n');

  const html = `
  <div style="font-family:Arial,Helvetica,sans-serif;background:#0b1019;color:#f8fafc;padding:24px;">
    <div style="max-width:580px;margin:0 auto;background:#121926;border:1px solid #2b3548;border-radius:14px;overflow:hidden;">
      <div style="background:${record.urgency === 'urgent-24-7' ? 'linear-gradient(90deg,#ef4444,#f59e0b)' : 'linear-gradient(90deg,#f59e0b,#eab308)'};color:#090d14;padding:16px 20px;">
        <div style="font-size:12px;font-weight:700;letter-spacing:1px;text-transform:uppercase;">${escapeHtml(companyName)} · ${escapeHtml(urgencyLabel)}</div>
        <h2 style="margin:4px 0 0;font-size:19px;">${safeService}</h2>
      </div>
      <div style="padding:20px;">
        <table style="width:100%;border-collapse:collapse;font-size:14px;color:#e2e8f0;">
          <tr><td style="padding:8px 0;color:#94a3b8;width:130px;">Referans Kodu</td><td style="padding:8px 0;font-weight:700;color:#fde047;">${safeRef}</td></tr>
          <tr><td style="padding:8px 0;color:#94a3b8;">Ad Soyad</td><td style="padding:8px 0;font-weight:700;">${safeName}</td></tr>
          <tr><td style="padding:8px 0;color:#94a3b8;">Telefon</td><td style="padding:8px 0;font-weight:700;"><a href="${escapeHtml(telHref)}" style="color:#38bdf8;text-decoration:none;">${safePhone}</a></td></tr>
          <tr><td style="padding:8px 0;color:#94a3b8;">İlçe / Bölge</td><td style="padding:8px 0;font-weight:700;">${safeDistrict}</td></tr>
          <tr><td style="padding:8px 0;color:#94a3b8;">Tarih</td><td style="padding:8px 0;">${safeTime}</td></tr>
        </table>
        <div style="margin-top:16px;padding:14px;background:#0b111c;border:1px solid #233044;border-radius:10px;line-height:1.6;color:#f1f5f9;">
          <div style="font-size:11px;text-transform:uppercase;color:#94a3b8;margin-bottom:6px;">İş Detayı / Not</div>
          ${safeNotes}
        </div>
        <div style="margin-top:20px;">
          <a href="${escapeHtml(telHref)}" style="display:inline-block;background:#f4c030;color:#090d14;font-weight:700;padding:10px 18px;border-radius:999px;text-decoration:none;font-size:13px;margin-right:10px;">Müşteriyi Ara</a>
          ${
            waHref
              ? `<a href="${escapeHtml(waHref)}" style="display:inline-block;background:#16a34a;color:#ffffff;font-weight:700;padding:10px 18px;border-radius:999px;text-decoration:none;font-size:13px;">WhatsApp’tan Yaz</a>`
              : ''
          }
        </div>
      </div>
    </div>
  </div>`;

  return { subject, text, html };
}

export function buildReviewEmail(record: TestimonialItem, companyName: string): RenderedEmail {
  const stars = '★'.repeat(Math.max(1, Math.min(5, record.rating)));
  const subject = sanitizeEmailHeader(
    `[Yeni Müşteri Yorumu · ${record.rating}/5] ${record.name}`
  );
  const text = [
    `${companyName} — Yeni Müşteri Yorumu`,
    `Müşteri: ${record.name}`,
    `Bölge / Hizmet: ${record.role}`,
    `Puan: ${record.rating}/5`,
    '',
    record.comment,
  ].join('\n');

  const html = `
  <div style="font-family:Arial,Helvetica,sans-serif;background:#0b1019;color:#f8fafc;padding:24px;">
    <div style="max-width:540px;margin:0 auto;background:#121926;border:1px solid #2b3548;border-radius:14px;padding:20px;">
      <div style="font-size:12px;color:#f4c030;font-weight:700;text-transform:uppercase;">${escapeHtml(companyName)} · Yeni Yorum</div>
      <h3 style="margin:6px 0 8px;font-size:17px;">${escapeHtml(record.name)} <span style="color:#f4c030;">${stars}</span></h3>
      <div style="font-size:12px;color:#94a3b8;margin-bottom:12px;">${escapeHtml(record.role)}</div>
      <p style="margin:0;line-height:1.6;color:#e2e8f0;">${escapeHtml(record.comment).replace(/\n/g, '<br />')}</p>
    </div>
  </div>`;

  return { subject, text, html };
}

export class GmailBackgroundMailer {
  private cachedConfigKey = '';
  private transporter: Transporter | null = null;

  private getTransporter(config: GmailConfig): Transporter {
    const key = `${config.user}:${config.appPassword.length}`;
    if (!this.transporter || this.cachedConfigKey !== key) {
      this.transporter = nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 465,
        secure: true,
        auth: {
          user: config.user,
          pass: config.appPassword,
        },
        connectionTimeout: 10000,
        greetingTimeout: 10000,
        socketTimeout: 15000,
      });
      this.cachedConfigKey = key;
    }
    return this.transporter;
  }

  isConfigured(env: NodeJS.ProcessEnv = process.env): boolean {
    return readGmailConfig(env) !== null;
  }

  async sendNow(email: RenderedEmail, env: NodeJS.ProcessEnv = process.env): Promise<MailDispatchOutcome> {
    const config = readGmailConfig(env);
    const now = new Date().toISOString();
    if (!config) {
      return {
        status: 'pending_gmail_config',
        updatedAt: now,
      };
    }

    const transporter = this.getTransporter(config);
    const payload = {
      from: `"Güneş Sıhhi Tesisat Web" <${config.user}>`,
      to: config.to,
      subject: email.subject,
      text: email.text,
      html: email.html,
    };

    try {
      await transporter.sendMail(payload);
      return {
        status: 'sent',
        targetMasked: maskEmailAddress(config.to),
        updatedAt: new Date().toISOString(),
      };
    } catch {
      // Single automatic retry after short backoff for transient SMTP blips
      await new Promise((resolve) => setTimeout(resolve, 2000));
      try {
        await transporter.sendMail(payload);
        return {
          status: 'sent',
          targetMasked: maskEmailAddress(config.to),
          updatedAt: new Date().toISOString(),
        };
      } catch {
        return {
          status: 'failed',
          targetMasked: maskEmailAddress(config.to),
          updatedAt: new Date().toISOString(),
        };
      }
    }
  }

  /**
   * Fires email delivery asynchronously in the background so customer form
   * submissions respond immediately without blocking on SMTP round-trips.
   */
  dispatchInBackground(
    email: RenderedEmail,
    onCompleted?: (outcome: MailDispatchOutcome) => Promise<void> | void
  ): void {
    setImmediate(() => {
      void this.sendNow(email)
        .then((outcome) => onCompleted?.(outcome))
        .catch(() => {
          // Swallow background notification errors so server stability is unaffected
        });
    });
  }
}
