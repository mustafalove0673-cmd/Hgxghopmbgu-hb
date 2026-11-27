import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { SiteStore } from './src/server/siteStore.ts';
import { SlidingWindowRateLimiter } from './src/server/security.ts';
import {
  GmailBackgroundMailer,
  buildInquiryEmail,
  buildQuoteEmail,
  buildReviewEmail,
} from './src/server/gmailMailer.ts';

function getClientKey(req: Request): string {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  return ip.trim();
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT || 3000);
  const siteStore = new SiteStore(process.cwd());
  const gmailMailer = new GmailBackgroundMailer();

  const publicFormLimiter = new SlidingWindowRateLimiter({
    maxRequests: 10,
    windowMs: 10 * 60 * 1000, // 10 submissions per 10 minutes per IP
  });

  await siteStore.init();

  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '128kb' }));

  // Clean JSON error response for malformed JSON request bodies
  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (
      err &&
      typeof err === 'object' &&
      'status' in err &&
      (err as { status?: number }).status === 400
    ) {
      res.status(400).json({ error: 'Geçersiz JSON istek gövdesi.' });
      return;
    }
    next(err);
  });

  // Security headers compatible with iframe preview (no X-Frame-Options)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    next();
  });

  const rateLimit =
    (limiter: SlidingWindowRateLimiter, errorMessage: string) =>
    (req: Request, res: Response, next: NextFunction) => {
      const check = limiter.check(getClientKey(req));
      if (!check.allowed) {
        res.setHeader('Retry-After', String(check.retryAfterSeconds));
        res.status(429).json({
          error: errorMessage,
          retryAfterSeconds: check.retryAfterSeconds,
        });
        return;
      }
      next();
    };

  const api = express.Router();

  api.use((_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  // =========================================================================
  // PUBLIC HEALTH, BOOTSTRAP & AUTOMATIC BACKGROUND GMAIL FORM ROUTES
  // =========================================================================
  api.get('/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'gunes-sihhi-tesisat',
      gmailForwardingReady: gmailMailer.isConfigured(),
      timestamp: new Date().toISOString(),
    });
  });

  api.get('/site/bootstrap', (_req, res) => {
    try {
      res.json(siteStore.getBootstrap());
    } catch {
      res.status(500).json({ error: 'Site verileri yüklenemedi.' });
    }
  });

  api.post(
    '/site/inquiries',
    rateLimit(
      publicFormLimiter,
      'Çok fazla iletişim talebi gönderdiniz. Lütfen birkaç dakika sonra tekrar deneyin.'
    ),
    async (req, res) => {
      try {
        const result = await siteStore.createInquiry(req.body ?? {});
        if (!result.ok) {
          res.status(result.status).json({ error: result.error, fieldErrors: result.fieldErrors });
          return;
        }

        const company = siteStore.getCompanyInfo();
        const emailPayload = buildInquiryEmail(result.inquiry, company.name);
        gmailMailer.dispatchInBackground(emailPayload, async (outcome) => {
          await siteStore.updateInquiryEmailDelivery(result.inquiry.id, outcome);
        });

        res.status(201).json({
          inquiry: result.inquiry,
          totalInquiries: result.totalInquiries,
        });
      } catch {
        res.status(500).json({ error: 'Mesajınız kaydedilirken sunucu hatası oluştu.' });
      }
    }
  );

  api.post(
    '/site/quotes',
    rateLimit(
      publicFormLimiter,
      'Çok fazla teklif talebi gönderdiniz. Lütfen birkaç dakika sonra tekrar deneyin.'
    ),
    async (req, res) => {
      try {
        const result = await siteStore.createQuote(req.body ?? {});
        if (!result.ok) {
          res.status(result.status).json({ error: result.error, fieldErrors: result.fieldErrors });
          return;
        }

        const company = siteStore.getCompanyInfo();
        const emailPayload = buildQuoteEmail(result.quote, company.name);
        gmailMailer.dispatchInBackground(emailPayload, async (outcome) => {
          await siteStore.updateQuoteEmailDelivery(result.quote.id, outcome);
        });

        res.status(201).json({
          quote: result.quote,
          totalQuotes: result.totalQuotes,
        });
      } catch {
        res.status(500).json({ error: 'Teklif talebiniz kaydedilirken sunucu hatası oluştu.' });
      }
    }
  );

  api.post(
    '/site/reviews',
    rateLimit(
      publicFormLimiter,
      'Çok fazla yorum gönderdiniz. Lütfen birkaç dakika sonra tekrar deneyin.'
    ),
    async (req, res) => {
      try {
        const result = await siteStore.createReview(req.body ?? {});
        if (!result.ok) {
          res.status(result.status).json({ error: result.error, fieldErrors: result.fieldErrors });
          return;
        }

        const company = siteStore.getCompanyInfo();
        const emailPayload = buildReviewEmail(result.review, company.name);
        gmailMailer.dispatchInBackground(emailPayload);

        res.status(201).json({
          review: result.review,
          testimonials: result.testimonials,
        });
      } catch {
        res.status(500).json({ error: 'Müşteri yorumu kaydedilirken hata oluştu.' });
      }
    }
  );

  api.use((_req, res) => {
    res.status(404).json({ error: 'API uç noktası bulunamadı.' });
  });

  app.use('/api', api);

  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(process.cwd(), 'dist');
  const optImagesDir = path.resolve(
    process.cwd(),
    isProd && fs.existsSync(path.join(distDir, 'src/assets/images/opt'))
      ? 'dist/src/assets/images/opt'
      : 'src/assets/images/opt'
  );

  // Serve pre-optimized WebP assets directly with immutable long-term browser caching
  if (fs.existsSync(optImagesDir)) {
    app.use(
      '/src/assets/images/opt',
      express.static(optImagesDir, {
        maxAge: '365d',
        immutable: true,
        etag: true,
        dotfiles: 'deny',
      })
    );
  }

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(
      '/assets',
      express.static(path.join(distDir, 'assets'), {
        maxAge: '365d',
        immutable: true,
        etag: true,
        dotfiles: 'deny',
      })
    );
    app.use(
      express.static(distDir, {
        maxAge: '1h',
        etag: true,
        dotfiles: 'deny',
      })
    );
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Güneş Sıhhi Tesisat sunucusu http://0.0.0.0:${PORT} adresinde hazır.`);
  });
}

startServer().catch((err) => {
  console.error('Sunucu başlatma hatası:', err);
  process.exit(1);
});
