import { useMemo } from 'react';
import { Languages, Pencil, Plus, Search, Trash2, Wand2 } from 'lucide-react';
import type { TranslationDictionary } from '../i18n';
import type { LanguageCode, Product } from '../types';
import {
  ProductImage,
  Spinner,
  btnPrimary,
  btnSecondary,
  card,
  formatINR,
  inputCls,
  isTranslated,
  localizedDescription,
  localizedName,
} from './ui';

interface ProductsTabProps {
  t: TranslationDictionary;
  lang: LanguageCode;
  products: Product[];
  categories: string[];
  search: string;
  selectedCategory: string;
  translatingId: number | null;
  translatingAll: boolean;
  onSearchChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onOpenAdd: () => void;
  onOpenEdit: (product: Product) => void;
  onOpenDelete: (product: Product) => void;
  onTranslateOne: (product: Product) => void | Promise<void>;
  onTranslateAll: () => void | Promise<void>;
  onOpenAiKit: (id: number) => void;
}

export function ProductsTab(props: ProductsTabProps) {
  const { t, lang, products, categories, search, selectedCategory, translatingId, translatingAll } = props;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;
      if (!q) return true;
      return [p.name, p.category, p.description, p.name_kn, p.name_hi, p.description_kn, p.description_hi]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [products, search, selectedCategory]);

  const canTranslate = lang !== 'en';

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">{t.productsTitle}</h1>
          <p className="text-sm text-[#6B6862] mt-2 max-w-2xl">{t.productsDesc}</p>
        </div>
        <div className="flex gap-2 shrink-0">
          {canTranslate && (
            <button type="button" onClick={() => void props.onTranslateAll()} disabled={translatingAll} className={btnSecondary}>
              {translatingAll ? <Spinner className="h-3.5 w-3.5" /> : <Languages className="h-3.5 w-3.5" />}
              {translatingAll ? t.translatingAll : t.btnTranslateAll}
            </button>
          )}
          <button type="button" onClick={props.onOpenAdd} className={btnPrimary}>
            <Plus className="h-4 w-4" /> {t.btnAddProduct}
          </button>
        </div>
      </div>

      <div className={`${card} p-4 flex flex-col sm:flex-row gap-3`}>
        <label className="relative flex-1">
          <span className="sr-only">{t.searchPlaceholder}</span>
          <Search className="h-4 w-4 text-[#6B6862] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => props.onSearchChange(e.target.value)}
            placeholder={t.searchPlaceholder}
            className={`${inputCls} pl-9`}
          />
        </label>
        <select
          value={selectedCategory}
          onChange={(e) => props.onCategoryChange(e.target.value)}
          className={`${inputCls} sm:w-56`}
          aria-label={t.labelCategory}
        >
          <option value="all">{t.allCategories}</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className={`${card} p-10 text-center`}>
          <p className="text-sm text-[#6B6862]">{t.noProducts}</p>
          {products.length === 0 && (
            <button type="button" onClick={props.onOpenAdd} className={`${btnPrimary} mt-4`}>
              {t.emptyCatalogAction}
            </button>
          )}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((p) => {
            const translated = isTranslated(p, lang);
            return (
              <article key={p.id} className={`${card} overflow-hidden flex flex-col`}>
                <ProductImage src={p.image_url} alt={p.name} className="w-full aspect-[4/3]" />
                <div className="p-4 flex flex-col flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#B68A42]">{p.category}</p>
                      <h3 className="text-base font-semibold mt-0.5">{localizedName(p, lang)}</h3>
                    </div>
                    <p className="font-display text-xl font-bold whitespace-nowrap">{formatINR(p.price)}</p>
                  </div>
                  <p className="text-xs text-[#6B6862] mt-2 line-clamp-3 flex-1">{localizedDescription(p, lang)}</p>
                  {canTranslate && (
                    <p className={`text-[11px] mt-2 font-semibold ${translated ? 'text-[#1F6E58]' : 'text-[#9A968F]'}`}>
                      {translated ? t.translatedNote : t.originalNote}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-2 mt-4">
                    <button type="button" onClick={() => props.onOpenAiKit(p.id)} className={btnSecondary}>
                      <Wand2 className="h-3.5 w-3.5" /> {t.btnAiKit}
                    </button>
                    {canTranslate && (
                      <button
                        type="button"
                        onClick={() => void props.onTranslateOne(p)}
                        disabled={translatingId === p.id || translatingAll}
                        className={btnSecondary}
                      >
                        {translatingId === p.id ? <Spinner className="h-3.5 w-3.5" /> : <Languages className="h-3.5 w-3.5" />}
                        {t.btnTranslate}
                      </button>
                    )}
                    <button type="button" onClick={() => props.onOpenEdit(p)} className={btnSecondary} aria-label={`${t.btnEdit} ${p.name}`}>
                      <Pencil className="h-3.5 w-3.5" /> {t.btnEdit}
                    </button>
                    <button
                      type="button"
                      onClick={() => props.onOpenDelete(p)}
                      className={`${btnSecondary} text-[#B43C3C] hover:border-[#B43C3C]`}
                      aria-label={`${t.btnDelete} ${p.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
