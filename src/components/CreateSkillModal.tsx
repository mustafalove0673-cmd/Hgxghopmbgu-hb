import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type {
  CategoryBreakdown,
  SkillCategoryId,
  SkillImpactLevel,
} from '../shared/types';

interface CreateSkillModalProps {
  categories: CategoryBreakdown[];
  onClose: () => void;
  onSubmit: (payload: {
    name: string;
    englishName: string;
    category: SkillCategoryId;
    impact: SkillImpactLevel;
    summary: string;
    rules: string[];
    antiPatterns: string[];
    codePattern: string;
  }) => Promise<void>;
}

export function CreateSkillModal({
  categories,
  onClose,
  onSubmit,
}: CreateSkillModalProps) {
  const [name, setName] = useState('');
  const [englishName, setEnglishName] = useState('');
  const [category, setCategory] = useState<SkillCategoryId>('design-architecture');
  const [impact, setImpact] = useState<SkillImpactLevel>('Yüksek');
  const [summary, setSummary] = useState('');
  const [rulesText, setRulesText] = useState('');
  const [antiText, setAntiText] = useState('');
  const [codePattern, setCodePattern] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    const nextErrors: Record<string, string> = {};
    const trimmedName = name.trim();
    const trimmedSummary = summary.trim();
    const rules = rulesText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const antiPatterns = antiText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    if (trimmedName.length < 3) {
      nextErrors.name = 'Skill adı en az 3 karakter olmalıdır.';
    }
    if (trimmedSummary.length < 10) {
      nextErrors.summary = 'Özet açıklama en az 10 karakter olmalıdır.';
    }
    if (rules.length === 0) {
      nextErrors.rules = 'En az 1 uygulanabilir kural satırı girin.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      await onSubmit({
        name: trimmedName,
        englishName: englishName.trim() || trimmedName,
        category,
        impact,
        summary: trimmedSummary,
        rules,
        antiPatterns,
        codePattern: codePattern.trim(),
      });
      onClose();
    } catch (err) {
      setServerError(
        err instanceof Error ? err.message : 'Yeni skill kurulamadı.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-slate-900/30 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-skill-title"
        className="relative z-10 w-full max-w-xl max-h-[90vh] bg-white border border-slate-200 rounded-xl shadow-2xl flex flex-col overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h2
              id="create-skill-title"
              className="font-display text-lg font-semibold text-slate-900"
            >
              Yeni Skill Kur ve Aktifleştir
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Sunucu diskinde gerçek bir SKILL.md dosyası oluşturulur ve kayıt defterinde anında aktif edilir.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Yeni skill penceresini kapat"
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100"
          >
            <X className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex-1 overflow-y-auto overscroll-contain p-6 space-y-4"
        >
          {serverError && (
            <p
              role="alert"
              className="p-3 text-xs font-medium text-[#B91C1C] bg-red-50 border border-red-200 rounded-lg"
            >
              {serverError}
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="new-skill-name"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Skill Adı (Zorunlu)
              </label>
              <input
                id="new-skill-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                aria-invalid={Boolean(errors.name)}
                placeholder="Örn. Asimetrik Editoryal Kahraman"
                className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/20"
              />
              {errors.name && (
                <p role="alert" className="mt-1 text-xs text-[#B91C1C]">
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="new-skill-en-name"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                İngilizce Teknik Ad (Opsiyonel)
              </label>
              <input
                id="new-skill-en-name"
                type="text"
                value={englishName}
                onChange={(e) => setEnglishName(e.target.value)}
                placeholder="Örn. Asymmetric Editorial Hero"
                className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="new-skill-category"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Kategori
              </label>
              <select
                id="new-skill-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as SkillCategoryId)}
                className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/20"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {String(cat.order).padStart(2, '0')}. {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="new-skill-impact"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Etki Seviyesi
              </label>
              <select
                id="new-skill-impact"
                value={impact}
                onChange={(e) => setImpact(e.target.value as SkillImpactLevel)}
                className="w-full h-10 px-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/20"
              >
                <option value="Kritik">Kritik</option>
                <option value="Yüksek">Yüksek</option>
                <option value="Standart">Standart</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="new-skill-summary"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Amaç ve Özet (Zorunlu)
            </label>
            <textarea
              id="new-skill-summary"
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              aria-invalid={Boolean(errors.summary)}
              placeholder="Bu skillin hangi tasarım veya mühendislik sorununu çözdüğünü tek cümlede yazın."
              className="w-full p-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/20 resize-none"
            />
            {errors.summary && (
              <p role="alert" className="mt-1 text-xs text-[#B91C1C]">
                {errors.summary}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="new-skill-rules"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Uygulama Kuralları — Her satıra bir kural (Zorunlu)
            </label>
            <textarea
              id="new-skill-rules"
              rows={3}
              value={rulesText}
              onChange={(e) => setRulesText(e.target.value)}
              aria-invalid={Boolean(errors.rules)}
              placeholder={'Başlıklar sola yaslı ve en fazla 2 satır olur.\nİkincil butonlar ince çerçeve kullanır.'}
              className="w-full p-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/20"
            />
            {errors.rules && (
              <p role="alert" className="mt-1 text-xs text-[#B91C1C]">
                {errors.rules}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="new-skill-anti"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Yasaklanan Anti-Pattern’ler (Opsiyonel, satır başına bir tane)
            </label>
            <textarea
              id="new-skill-anti"
              rows={2}
              value={antiText}
              onChange={(e) => setAntiText(e.target.value)}
              placeholder="Ortalanmış 5 satırlık metin duvarı ve mor gradyan."
              className="w-full p-3 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/20"
            />
          </div>

          <div>
            <label
              htmlFor="new-skill-code"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Kod Kalıbı (Opsiyonel)
            </label>
            <textarea
              id="new-skill-code"
              rows={2}
              value={codePattern}
              onChange={(e) => setCodePattern(e.target.value)}
              placeholder="grid-cols-1 lg:grid-cols-12 gap-8"
              className="w-full p-3 font-mono text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:border-[#1D4ED8] focus:ring-2 focus:ring-[#1D4ED8]/20"
            />
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 min-h-[40px] text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="tactile-press min-w-[168px] px-4 py-2 min-h-[40px] text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg disabled:opacity-50"
            >
              {submitting ? 'Kuruluyor...' : 'Skili Kur ve Aktifleştir'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
