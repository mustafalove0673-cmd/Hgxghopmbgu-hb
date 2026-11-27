import { useEffect, useState } from 'react';
import { Check, Copy, Trash2, X } from 'lucide-react';
import type { SkillDetail } from '../shared/types';
import { copyTextSafely } from '../lib/api';

interface SkillInspectorDrawerProps {
  detail: SkillDetail | null;
  loading: boolean;
  error: string | null;
  onClose: () => void;
  onToggle: (slug: string) => void;
  onSaveMarkdown: (slug: string, markdown: string) => Promise<void>;
  onDeleteCustom: (slug: string) => Promise<void>;
}

function SafeMarkdownView({ markdown }: { markdown: string }) {
  const lines = markdown.split(/\r?\n/);
  const blocks: Array<
    | { type: 'h1' | 'h2' | 'h3'; text: string }
    | { type: 'quote'; text: string }
    | { type: 'code'; text: string }
    | { type: 'list'; items: string[] }
    | { type: 'para'; text: string }
  > = [];

  let i = 0;
  // Skip YAML frontmatter block in preview
  if (lines[0]?.trim() === '---') {
    i = 1;
    while (i < lines.length && lines[i].trim() !== '---') {
      i += 1;
    }
    i += 1;
  }

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    if (trimmed.startsWith('```')) {
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      blocks.push({ type: 'code', text: codeLines.join('\n') });
      i += 1;
      continue;
    }

    if (trimmed.startsWith('### ')) {
      blocks.push({ type: 'h3', text: trimmed.slice(4) });
      i += 1;
      continue;
    }
    if (trimmed.startsWith('## ')) {
      blocks.push({ type: 'h2', text: trimmed.slice(3) });
      i += 1;
      continue;
    }
    if (trimmed.startsWith('# ')) {
      blocks.push({ type: 'h1', text: trimmed.slice(2) });
      i += 1;
      continue;
    }
    if (trimmed.startsWith('> ')) {
      blocks.push({ type: 'quote', text: trimmed.slice(2) });
      i += 1;
      continue;
    }

    if (/^(\d+\.\s+|-\s+)/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^(\d+\.\s+|-\s+)/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^(\d+\.\s+|-\s+)/, ''));
        i += 1;
      }
      blocks.push({ type: 'list', items });
      continue;
    }

    blocks.push({ type: 'para', text: trimmed });
    i += 1;
  }

  return (
    <div className="space-y-4 max-w-[65ch]">
      {blocks.map((block, idx) => {
        if (block.type === 'h1') {
          return (
            <h3
              key={idx}
              className="font-display text-xl font-semibold text-slate-900 tracking-tight"
            >
              {block.text}
            </h3>
          );
        }
        if (block.type === 'h2') {
          return (
            <h4
              key={idx}
              className="pt-2 font-display text-sm font-semibold text-slate-900 border-t border-slate-100"
            >
              {block.text}
            </h4>
          );
        }
        if (block.type === 'h3') {
          return (
            <h5 key={idx} className="text-sm font-semibold text-slate-800">
              {block.text}
            </h5>
          );
        }
        if (block.type === 'quote') {
          return (
            <p key={idx} className="text-xs text-slate-500">
              {block.text}
            </p>
          );
        }
        if (block.type === 'code') {
          return (
            <pre
              key={idx}
              className="font-mono text-xs leading-relaxed bg-[#0F172A] text-[#F1F5F9] tracking-[0.01em] p-4 rounded-lg overflow-x-auto"
            >
              <code>{block.text}</code>
            </pre>
          );
        }
        if (block.type === 'list') {
          const isChecklist = block.items.every((item) => /^\[[x ]\]\s+/i.test(item));
          if (isChecklist) {
            return (
              <ul key={idx} className="space-y-2 text-sm text-slate-700 leading-relaxed">
                {block.items.map((item, j) => {
                  const checked = /^\[x\]/i.test(item);
                  const cleanText = item.replace(/^\[[x ]\]\s+/i, '');
                  return (
                    <li key={j} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 w-4 h-4 rounded-sm border inline-flex items-center justify-center shrink-0 ${
                          checked
                            ? 'bg-[#15803D]/10 border-[#15803D]/40 text-[#15803D]'
                            : 'border-slate-300 text-transparent'
                        }`}
                      >
                        <Check className="w-3 h-3" strokeWidth={2.2} />
                      </span>
                      <span>{cleanText}</span>
                    </li>
                  );
                })}
              </ul>
            );
          }
          return (
            <ul key={idx} className="space-y-1.5 text-sm text-slate-700 leading-relaxed list-disc pl-5">
              {block.items.map((item, j) => (
                <li key={j}>{item}</li>
              ))}
            </ul>
          );
        }
        return (
          <p key={idx} className="text-sm text-slate-700 leading-relaxed">
            {block.text}
          </p>
        );
      })}
    </div>
  );
}

export function SkillInspectorDrawer({
  detail,
  loading,
  error,
  onClose,
  onToggle,
  onSaveMarkdown,
  onDeleteCustom,
}: SkillInspectorDrawerProps) {
  const [mode, setMode] = useState<'preview' | 'edit'>('preview');
  const [draft, setDraft] = useState('');
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (detail) {
      setDraft(detail.markdown);
      setConfirmDelete(false);
    }
  }, [detail]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const isDirty = detail !== null && draft !== detail.markdown;

  const handleCopy = async () => {
    if (!detail) return;
    const ok = await copyTextSafely(draft);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleSave = async () => {
    if (!detail || !isDirty) return;
    setSaving(true);
    try {
      await onSaveMarkdown(detail.slug, draft);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!detail) return;
    setDeleting(true);
    try {
      await onDeleteCustom(detail.slug);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <div
        className="fixed inset-0 bg-slate-900/25 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="inspector-drawer-title"
        className="relative z-10 w-full max-w-[600px] bg-white h-full border-l border-slate-200 shadow-2xl flex flex-col"
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-xs text-slate-500 min-w-0">
              <span className="font-mono font-medium text-slate-700 whitespace-nowrap shrink-0 tabular-nums">
                {detail?.code ?? '...'}
              </span>
              <span aria-hidden="true" className="shrink-0">·</span>
              <span className="font-mono truncate min-w-0">
                {detail?.filePath ?? 'Yükleniyor'}
              </span>
            </div>
            <h2
              id="inspector-drawer-title"
              className="mt-1 font-display text-lg font-semibold text-slate-900 truncate"
            >
              {detail?.name ?? 'SKILL.md Yükleniyor'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="SKILL.md denetleyicisini kapat"
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 tactile-press shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8]"
          >
            <X className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>

        {loading ? (
          <div className="p-6 space-y-4">
            <div className="h-5 w-48 bg-slate-100 rounded" />
            <div className="h-4 w-full bg-slate-100 rounded" />
            <div className="h-4 w-5/6 bg-slate-100 rounded" />
            <div className="h-32 w-full bg-slate-100 rounded-lg" />
          </div>
        ) : error ? (
          <div className="p-6">
            <p role="alert" className="text-sm text-[#B91C1C]">
              {error}
            </p>
          </div>
        ) : detail ? (
          <>
            <div className="px-6 py-3 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 bg-slate-50/60">
              <div
                role="group"
                aria-label="SKILL.md görünüm modu"
                className="inline-flex p-1 bg-slate-200/70 rounded-[10px]"
              >
                <button
                  type="button"
                  aria-pressed={mode === 'preview'}
                  onClick={() => setMode('preview')}
                  className={`px-3 py-1 text-xs font-medium rounded-[6px] transition-colors ${
                    mode === 'preview'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Önizleme
                </button>
                <button
                  type="button"
                  aria-pressed={mode === 'edit'}
                  onClick={() => setMode('edit')}
                  className={`px-3 py-1 text-xs font-medium rounded-[6px] transition-colors ${
                    mode === 'edit'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  SKILL.md Düzenle
                </button>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="tactile-press min-w-[116px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white text-slate-700 border border-slate-300 hover:border-slate-400 rounded-lg"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#15803D]" strokeWidth={2} aria-hidden="true" />
                      <span>Kopyalandı</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                      <span>Kopyala</span>
                    </>
                  )}
                </button>

                <div className="inline-flex items-center gap-2">
                  <span
                    className={`text-xs font-medium ${
                      detail.active ? 'text-[#15803D]' : 'text-slate-400'
                    }`}
                  >
                    {detail.active ? 'Aktif' : 'Pasif'}
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={detail.active}
                    aria-label={`${detail.name} aktivasyon durumu`}
                    onClick={() => onToggle(detail.slug)}
                    className={`relative inline-flex h-6 w-10 items-center rounded-full p-0.5 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2 ${
                      detail.active ? 'bg-[#1D4ED8]' : 'bg-slate-200'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`block h-5 w-5 rounded-full bg-white shadow-xs transition-transform duration-150 ${
                        detail.active ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain p-6">
              {mode === 'preview' ? (
                <SafeMarkdownView markdown={draft} />
              ) : (
                <div className="space-y-2 h-full flex flex-col">
                  <label
                    htmlFor="skill-md-editor"
                    className="text-xs font-medium text-slate-600"
                  >
                    Gerçek Disk İçeriği ({detail.filePath})
                  </label>
                  <textarea
                    id="skill-md-editor"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    spellCheck={false}
                    className="flex-1 min-h-[420px] w-full font-mono text-xs leading-relaxed p-4 bg-[#0F172A] text-[#F1F5F9] rounded-lg border border-slate-700 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] resize-none"
                  />
                </div>
              )}
            </div>

            <div className="px-6 py-4 border-t border-slate-200 bg-white flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-slate-500">
                {detail.diskExists
                  ? 'Diskte doğrulandı'
                  : 'Disk senkronizasyonu bekliyor'}
                {isDirty && (
                  <>
                    <span aria-hidden="true"> · </span>
                    <span className="text-[#B45309] font-medium">
                      Kaydedilmemiş değişiklik var
                    </span>
                  </>
                )}
              </div>

              <div className="flex items-center gap-2">
                {detail.isCustom &&
                  (confirmDelete ? (
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        disabled={deleting}
                        onClick={handleDelete}
                        className="tactile-press px-3 py-1.5 text-xs font-medium bg-[#B91C1C] hover:bg-[#991B1B] text-white rounded-lg"
                      >
                        {deleting ? 'Kaldırılıyor...' : 'Silmeyi Onayla'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(false)}
                        className="px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900"
                      >
                        Vazgeç
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(true)}
                      className="tactile-press inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#B91C1C] border border-red-200 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                      <span>Kaldır</span>
                    </button>
                  ))}

                {isDirty && (
                  <button
                    type="button"
                    onClick={() => setDraft(detail.markdown)}
                    className="px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg"
                  >
                    Sıfırla
                  </button>
                )}

                {mode === 'edit' && (
                  <button
                    type="button"
                    disabled={!isDirty || saving}
                    onClick={handleSave}
                    className="tactile-press min-w-[132px] px-4 py-2 text-xs font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {saving ? 'Kaydediliyor...' : 'Diske Kaydet'}
                  </button>
                )}
              </div>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
