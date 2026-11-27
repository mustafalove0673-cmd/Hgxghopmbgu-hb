import React, { useEffect } from 'react';
import {
  buildStructuredDataGraph,
  normalizeCanonicalUrl,
  SEO_DEFAULTS,
} from '../../lib/seoManager';
import type { SiteBootstrapPayload } from '../../shared/siteTypes';

interface SeoHeadProps {
  data: SiteBootstrapPayload;
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

/**
 * Keeps canonical URL, OpenGraph/Twitter URLs, and live Schema.org JSON-LD
 * (Plumber LocalBusiness + OfferCatalog + FAQPage + AggregateRating) synchronized
 * with COMPANY_CONFIG and live customer reviews.
 */
export const SeoHead: React.FC<SeoHeadProps> = ({ data }) => {
  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    const canonicalUrl = normalizeCanonicalUrl(
      window.location.origin,
      window.location.pathname
    );
    const ogImageUrl = `${window.location.origin}${SEO_DEFAULTS.ogImagePath}`;

    document.title = SEO_DEFAULTS.title;

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);

    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', ogImageUrl);
    upsertMeta('name', 'twitter:image', ogImageUrl);

    const schemaId = 'gunes-schema-jsonld';
    let scriptEl = document.getElementById(schemaId) as HTMLScriptElement | null;
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = schemaId;
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }
    scriptEl.textContent = JSON.stringify(buildStructuredDataGraph(data, canonicalUrl));
  }, [data]);

  return null;
};
