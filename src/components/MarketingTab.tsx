import { useState } from 'react';
import { Check, Copy, Sparkles } from 'lucide-react';
import type { TranslationDictionary } from '../i18n';
import type { GeneratedMarketing, Product } from '../types';
import { Spinner, btnPrimary, btnSecondary, card, formatDate, inputCls } from './ui';

interface MarketingTabProps {
  t: TranslationDictionary;
  products: Product[];
  selectedProductId: number | '';
  onSelectProduct: (id: number | '') => void;
  onGenerate: () => void | Promise<void>;
  isGenerating: boolean;
  currentResult: GeneratedMarketing | null;
  history: GeneratedMarketing[];
}

function CopyButton({ text, t }: { text: string; t: TranslationDictionary }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback for browsers without the async clipboard API (e.g. non-HTTPS)
      const area = document.createElement('textarea');
      area.value = text;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      area.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }
  return (
    <button type="button" onClick={() => void copy()} className={btnSecondary}>
      {copied ? <Check className="h-3.5 w-3.5 text-[#1F6E58]" /> : <Copy className="h-3.5 w-3.5" />}
      {copied ? t.copiedText : t.btnCopy}
    </button>
  );
}

export function MarketingTab({ t, products, selectedProductId, onSelectProduct, onGenerate, isGenerating, currentResult, history }: MarketingTabProps) {
  const sections = currentResult
    ? [
        { title: t.outDescTitle, text: currentResult.product_description },
        { title: t.outCaptionTitle, text: currentResult.instagram_caption },
        { title: t.outHashtagsTitle, text: currentResult.hashtags },
        { title: t.outPromoTitle, text: currentResult.promotional_message },
        { title: t.outDiscountTitle, text: currentResult.discount_suggestion },
      ].filter((s) => s.text)
    : [];

  return (
    <section className="space-y-6">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold">{t.marketingTitle}</h1>
        <p className="text-sm text-[#6B6862] mt-2 max-w-2xl">{t.marketingDesc}</p>
      </div>

      <div className={`${card} p-5 flex flex-col sm:flex-row sm:items-end gap-4`}>
        <label className="flex-1">
          <span className="block text-xs font-semibold text-[#6B6862] mb-1.5">{t.selectProductLabel}</span>
          <select
            value={selectedProductId === '' ? '' : String(selectedProductId)}
            onChange={(e) => onSelectProduct(e.target.value ? Number(e.target.value) : '')}
            className={inputCls}
          >
            <option value="">—</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} · ₹{p.price}
              </option>
            ))}
          </select>
        </label>
        <button type="button" onClick={() => void onGenerate()} disabled={isGenerating || !selectedProductId} className={btnPrimary}>
          {isGenerating ? <Spinner /> : <Sparkles className="h-4 w-4" />}
          {t.btnGenerateKit}
        </button>
      </div>

      <p className="text-xs text-[#6B6862]">{t.langDisplay}</p>

      {isGenerating && (
        <div className={`${card} p-6 flex items-center gap-3 text-sm text-[#6B6862]`}>
          <Spinner /> {t.generatingText}
        </div>
      )}

      {!isGenerating && sections.length > 0 && (
        <div className="grid md:grid-cols-2 gap-4">
          {sections.map((s) => (
            <div key={s.title} className={`${card} p-5`}>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold">{s.title}</h3>
                <CopyButton text={s.text} t={t} />
              </div>
              <p className="text-sm text-[#16161A] whitespace-pre-wrap leading-relaxed">{s.text}</p>
            </div>
          ))}
        </div>
      )}

      <div className={`${card} p-5`}>
        <h2 className="font-display text-2xl font-bold mb-4">{t.recentKitsTitle}</h2>
        {history.length === 0 ? (
          <p className="text-sm text-[#6B6862]">{t.noKitsYet}</p>
        ) : (
          <ul className="divide-y divide-[#E8E2D8]">
            {history.map((h) => (
              <li key={h.id} className="py-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold">{h.product_name || `#${h.product_id}`}</p>
                  <span className="text-[11px] text-[#9A968F] whitespace-nowrap">
                    {h.language.toUpperCase()} · {formatDate(h.created_at)}
                  </span>
                </div>
                <p className="text-xs text-[#6B6862] mt-1 line-clamp-2">{h.instagram_caption || h.product_description}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
