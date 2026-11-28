import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_SITE_BOOTSTRAP } from '../shared/initialSiteData';
import {
  buildStructuredDataGraph,
  computeAggregateRating,
  normalizeCanonicalUrl,
  SEO_DEFAULTS,
} from './seoManager';

test('SEO_DEFAULTS keeps title and meta description within optimal snippet lengths', () => {
  assert.ok(SEO_DEFAULTS.title.length >= 30 && SEO_DEFAULTS.title.length <= 65);
  assert.ok(SEO_DEFAULTS.description.length >= 120 && SEO_DEFAULTS.description.length <= 165);
});

test('normalizeCanonicalUrl strips duplicate slashes cleanly', () => {
  assert.equal(normalizeCanonicalUrl('https://gunestesisat.com/', '/'), 'https://gunestesisat.com/');
  assert.equal(
    normalizeCanonicalUrl('https://gunestesisat.com', '//hizmetler'),
    'https://gunestesisat.com/hizmetler'
  );
});

test('computeAggregateRating calculates mean rating accurately', () => {
  const result = computeAggregateRating(INITIAL_SITE_BOOTSTRAP.testimonials);
  assert.equal(result.ratingValue, '5.0');
  assert.equal(result.reviewCount, INITIAL_SITE_BOOTSTRAP.testimonials.length);
});

test('buildStructuredDataGraph outputs valid Plumber, WebSite, and FAQPage JSON-LD', () => {
  const graph = buildStructuredDataGraph(INITIAL_SITE_BOOTSTRAP, 'https://gunestesisat.com/');
  assert.equal(graph['@context'], 'https://schema.org');

  const nodes = graph['@graph'] as Array<Record<string, unknown>>;
  assert.equal(nodes.length, 3);

  const plumber = nodes.find((n) => n['@type'] === 'Plumber');
  assert.ok(plumber);
  assert.equal(plumber.name, INITIAL_SITE_BOOTSTRAP.company.name);
  assert.equal(INITIAL_SITE_BOOTSTRAP.company.phoneDisplay, '0507 642 02 17');
  assert.equal(INITIAL_SITE_BOOTSTRAP.company.phoneHref, 'tel:+905076420217');
  assert.equal(INITIAL_SITE_BOOTSTRAP.company.whatsappNumber, '905076420217');
  assert.equal(plumber.telephone, '+905076420217');

  const faq = nodes.find((n) => n['@type'] === 'FAQPage');
  assert.ok(faq);
  assert.equal(
    (faq.mainEntity as unknown[]).length,
    INITIAL_SITE_BOOTSTRAP.faqs.length
  );
});

test('service catalog covers canal camera, combi plumbing, and irrigation with responsive images', () => {
  const ids = INITIAL_SITE_BOOTSTRAP.services.map((s) => s.id);
  assert.ok(ids.includes('kanal-acma'));
  assert.ok(ids.includes('kombi-tesisati'));
  assert.ok(ids.includes('otomatik-sulama'));
  assert.equal(new Set(ids).size, ids.length);
  for (const service of INITIAL_SITE_BOOTSTRAP.services) {
    assert.ok(service.thumbnailUrl && service.thumbnailUrl.endsWith('.webp'));
    assert.ok(service.mobileImageUrl && service.mobileImageUrl.endsWith('.webp'));
    assert.ok(service.imageUrl && service.imageUrl.endsWith('.webp'));
  }
});
