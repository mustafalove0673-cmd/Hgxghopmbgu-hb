import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeCircularScrollGeometry,
  createScrollRevealVariants,
  createStaggerContainerVariants,
  resolveActiveSectionId,
} from './scrollMotion';

test('createScrollRevealVariants defaults to crisp GPU float-up fade-in', () => {
  const variants = createScrollRevealVariants();
  assert.equal(variants.hidden.opacity, 0);
  assert.equal(variants.hidden.y, 14);
  assert.equal(variants.hidden.x, 0);
  assert.equal(variants.hidden.scale, 1);
  assert.equal(variants.visible.opacity, 1);
  assert.equal(variants.visible.y, 0);
  assert.equal(variants.visible.scale, 1);
  assert.equal(variants.visible.transition.duration, 0.28);
});

test('createScrollRevealVariants supports directional offsets and clamps extremes', () => {
  const left = createScrollRevealVariants({ direction: 'left', distance: 999, duration: 5 });
  assert.equal(left.hidden.x, 36);
  assert.equal(left.hidden.y, 0);
  assert.equal(left.visible.transition.duration, 0.65);

  const none = createScrollRevealVariants({ direction: 'none', distance: 20 });
  assert.equal(none.hidden.x, 0);
  assert.equal(none.hidden.y, 0);
});

test('createStaggerContainerVariants clamps stagger cadence safely', () => {
  const container = createStaggerContainerVariants(0.08, 0.05);
  assert.equal(container.visible.transition.staggerChildren, 0.08);
  assert.equal(container.visible.transition.delayChildren, 0.05);
});

test('computeCircularScrollGeometry calculates accurate SVG strokeDashoffset and angle', () => {
  const start = computeCircularScrollGeometry(0, 16);
  assert.equal(start.percentage, 0);
  assert.equal(start.orbitAngleDeg, 0);
  assert.ok(Math.abs(start.dashOffset - start.circumference) < 0.001);

  const half = computeCircularScrollGeometry(0.5, 16);
  assert.equal(half.percentage, 50);
  assert.equal(half.orbitAngleDeg, 180);
  assert.ok(Math.abs(half.dashOffset - half.circumference / 2) < 0.001);

  const clamped = computeCircularScrollGeometry(1.4, 16);
  assert.equal(clamped.percentage, 100);
  assert.equal(clamped.dashOffset, 0);
  assert.equal(clamped.orbitAngleDeg, 360);
});

test('resolveActiveSectionId tracks the section crossing the header offset', () => {
  const rects = [
    { id: 'hizmetlerimiz', top: -400, bottom: 80 },
    { id: 'teknoloji', top: 90, bottom: 600 },
    { id: 'projelerimiz', top: 640, bottom: 1200 },
  ];
  assert.equal(resolveActiveSectionId(rects, 140), 'teknoloji');
  assert.equal(resolveActiveSectionId(rects, 50), 'hizmetlerimiz');
  assert.equal(
    resolveActiveSectionId([{ id: 'hizmetlerimiz', top: 300, bottom: 900 }], 140),
    null
  );
});
