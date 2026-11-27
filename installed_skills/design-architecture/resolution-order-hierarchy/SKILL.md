---
name: "resolution-order-hierarchy"
code: "DS-01"
title: "Öncelik Çözümleme Hiyerarşisi"
category: "design-architecture"
impact: "Kritik"
active: true
lineage: "Universal Frontend Design Constitution"
updatedAt: "2026-11-27T08:59:10.656Z"
---

# DS-01 · Öncelik Çözümleme Hiyerarşisi

> Order of Resolution Hierarchy — Tasarım Mimarisi (Design Architecture & Visual Systems)

## Amaç ve İlke

Çakışan tasarım kararlarını İşlev -> Okunabilirlik -> Düzen -> Uzamsal Matematik -> Estetik sırasıyla çözer.

## Uygulama Kuralları

1. Hiçbir estetik tercih çalışma işlevini, klavye odak halkasını veya 4.5:1 kontrast oranını bozamaz.
2. Her tıklanabilir kontrol gerçek bir durum değişikliği veya sunucu isteği tetikler.
3. Alt seviye görsel süsleme için üst seviye düzen bütünlüğü asla feda edilmez.

## Yasaklanan Anti-Pattern Kalıpları

- Estetik uğruna düşük kontrastlı gri metin (#94A3B8 üzerinde beyaz) kullanmak.
- Sırf başlığı dolu göstermek için işlevsiz ikon veya sahte bildirim zili koymak.

## Üretim Kodu ve Kalıp

```tsx
/* Öncelik: İşlev > WCAG AA (4.5:1) > Layout > Math > Estetik */
button:focus-visible { outline: 2px solid #1D4ED8; outline-offset: 2px; }
```

## Doğrulama Kontrol Listesi

- [x] Tüm etkileşimli öğelerin çalışan bir işleyicisi var mı?
- [x] Metin kontrastı normal metinde >= 4.5:1, büyük metinde >= 3:1 mi?
