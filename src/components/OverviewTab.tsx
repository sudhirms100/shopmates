import { Package, Layers, Sparkles, IndianRupee, Plus, ArrowRight, Wand2, Activity } from 'lucide-react';
import type { TranslationDictionary } from '../i18n';
import type { ActivityLogItem, DashboardStats, LanguageCode, Product } from '../types';
import { ProductImage, btnPrimary, btnSecondary, card, formatDate, formatINR, localizedName } from './ui';

interface OverviewTabProps {
  t: TranslationDictionary;
  lang: LanguageCode;
  stats: DashboardStats;
  products: Product[];
  activities: ActivityLogItem[];
  onQuickAdd: () => void;
  onViewAllProducts: () => void;
  onOpenAiForProduct: (id: number) => void;
}

export function OverviewTab({ t, lang, stats, products, activities, onQuickAdd, onViewAllProducts, onOpenAiForProduct }: OverviewTabProps) {
  const kpis = [
    { label: t.kpiProducts, value: String(stats.total_products), meta: t.kpiProductsMeta, Icon: Package },
    { label: t.kpiCategories, value: String(stats.total_categories), meta: t.kpiCategoriesMeta, Icon: Layers },
    { label: t.kpiAiCount, value: String(stats.ai_generated_count), meta: t.kpiAiMeta, Icon: Sparkles },
    { label: t.kpiCatalogValue, value: formatINR(stats.catalog_value), meta: t.kpiValueMeta, Icon: IndianRupee },
  ];
  const featured = products.slice(0, 4);

  return (
    <section className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#B68A42]">{t.brandSubtitle}</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold mt-1">{t.overviewTitle}</h1>
          <p className="text-sm text-[#6B6862] mt-2 max-w-2xl">{t.overviewDesc}</p>
        </div>
        <button type="button" onClick={onQuickAdd} className={btnPrimary}>
          <Plus className="h-4 w-4" /> {t.btnAddProduct}
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map(({ label, value, meta, Icon }) => (
          <div key={label} className={`${card} p-5`}>
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-[#6B6862]">{label}</p>
              <span className="h-8 w-8 rounded-lg bg-[#F7F0E2] text-[#B68A42] flex items-center justify-center">
                <Icon className="h-4 w-4" />
              </span>
            </div>
            <p className="font-display text-3xl font-bold mt-3">{value}</p>
            <p className="text-xs text-[#6B6862] mt-1">{meta}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className={`${card} p-5 lg:col-span-2`}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-2xl font-bold">{t.featuredTitle}</h2>
            <button type="button" onClick={onViewAllProducts} className={btnSecondary}>
              {t.btnViewAll} <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
          {featured.length === 0 ? (
            <div className="text-center py-10">
              <p className="text-sm text-[#6B6862]">{t.noProducts}</p>
              <button type="button" onClick={onQuickAdd} className={`${btnPrimary} mt-4`}>
                {t.emptyCatalogAction}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {featured.map((p) => (
                <div key={p.id} className="group">
                  <ProductImage src={p.image_url} alt={p.name} className="w-full aspect-[3/4] rounded-lg" />
                  <p className="text-sm font-semibold mt-2 line-clamp-2">{localizedName(p, lang)}</p>
                  <p className="text-xs text-[#6B6862]">{formatINR(p.price)}</p>
                  <button
                    type="button"
                    onClick={() => onOpenAiForProduct(p.id)}
                    className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#B68A42] hover:text-[#9A7232] cursor-pointer"
                  >
                    <Wand2 className="h-3 w-3" /> {t.btnAiKit}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className={`${card} p-5`}>
          <h2 className="font-display text-2xl font-bold mb-4">{t.recentActivitiesTitle}</h2>
          {activities.length === 0 ? (
            <p className="text-sm text-[#6B6862]">—</p>
          ) : (
            <ul className="space-y-4">
              {activities.map((a) => (
                <li key={a.id} className="flex gap-3">
                  <span className="mt-0.5 h-7 w-7 shrink-0 rounded-full bg-[#F3EFE8] text-[#6B6862] flex items-center justify-center">
                    <Activity className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">{a.action}</p>
                    <p className="text-xs text-[#6B6862] break-words">{a.details}</p>
                    <p className="text-[11px] text-[#9A968F] mt-0.5">{formatDate(a.created_at)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
