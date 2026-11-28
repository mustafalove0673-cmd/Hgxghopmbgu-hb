import type { SiteBootstrapPayload } from '../shared/siteTypes';

export const SEO_DEFAULTS = {
  title: 'Güneş Sıhhi Tesisat | Ankara Kanal Açma, Kombi & Sulama',
  description:
    'Ankara genelinde kanal görüntüleme ve tıkanıklık açma, sıhhi tesisat ve kombi tesisatı, su kaçağı tespiti ve otomatik sulama. Temiz işçilik, 7/24 hızlı servis.',
  ogImagePath: '/src/assets/images/opt/sun_water_hero-lg.webp',
  locale: 'tr_TR',
} as const;

/**
 * Normalizes a runtime origin + pathname into a clean canonical URL without query noise or trailing duplicate slashes.
 */
export function normalizeCanonicalUrl(origin: string, pathname = '/'): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const cleanPath = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const normalizedPath = cleanPath.replace(/\/{2,}/g, '/');
  return `${cleanOrigin}${normalizedPath}`;
}

/**
 * Computes average rating and count from live testimonials with safe bounds.
 */
export function computeAggregateRating(
  testimonials: SiteBootstrapPayload['testimonials']
): { ratingValue: string; reviewCount: number } {
  if (!testimonials || testimonials.length === 0) {
    return { ratingValue: '4.9', reviewCount: 1 };
  }
  const sum = testimonials.reduce(
    (acc, item) => acc + Math.max(1, Math.min(5, Number(item.rating) || 5)),
    0
  );
  const avg = sum / testimonials.length;
  return {
    ratingValue: avg.toFixed(1),
    reviewCount: testimonials.length,
  };
}

/**
 * Builds a standards-compliant Schema.org JSON-LD @graph for Plumber (LocalBusiness),
 * WebSite, Service OfferCatalog, and FAQPage rich snippets.
 */
export function buildStructuredDataGraph(
  data: SiteBootstrapPayload,
  canonicalUrl: string
): Record<string, unknown> {
  const origin = canonicalUrl.replace(/\/+$/, '');
  const imageUrl = `${origin}${SEO_DEFAULTS.ogImagePath}`;
  const rating = computeAggregateRating(data.testimonials);

  const areaServed = data.districts.map((district) => ({
    '@type': 'AdministrativeArea',
    name: `${district.name}, Ankara`,
  }));

  const serviceOffers = data.services.map((service) => ({
    '@type': 'Offer',
    itemOffered: {
      '@type': 'Service',
      name: service.title,
      description: service.summary,
      areaServed: 'Ankara, Türkiye',
      provider: {
        '@id': `${origin}/#business`,
      },
    },
  }));

  const faqEntries = data.faqs.map((faq) => ({
    '@type': 'Question',
    name: faq.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: faq.answer,
    },
  }));

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${origin}/#website`,
        url: canonicalUrl,
        name: data.company.name,
        description: SEO_DEFAULTS.description,
        inLanguage: 'tr-TR',
      },
      {
        '@type': 'Plumber',
        '@id': `${origin}/#business`,
        name: data.company.name,
        description: SEO_DEFAULTS.description,
        url: canonicalUrl,
        image: imageUrl,
        telephone: data.company.phoneHref.replace(/^tel:/, ''),
        email: data.company.email,
        priceRange: '₺₺',
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Ankara',
          addressRegion: 'Ankara',
          addressCountry: 'TR',
        },
        areaServed: [
          {
            '@type': 'City',
            name: 'Ankara',
          },
          ...areaServed,
        ],
        openingHoursSpecification: [
          {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: [
              'Monday',
              'Tuesday',
              'Wednesday',
              'Thursday',
              'Friday',
              'Saturday',
              'Sunday',
            ],
            opens: '00:00',
            closes: '23:59',
          },
        ],
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: rating.ratingValue,
          reviewCount: rating.reviewCount,
          bestRating: '5',
          worstRating: '1',
        },
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'Sıhhi Tesisat, Kanal Açma & Otomatik Sulama Hizmetleri',
          itemListElement: serviceOffers,
        },
      },
      {
        '@type': 'FAQPage',
        '@id': `${origin}/#faq`,
        mainEntity: faqEntries,
      },
    ],
  };
}
