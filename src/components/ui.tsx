import { useState } from 'react';
import type { LanguageCode, Product } from '../types';

export function localizedName(p: Product, lang: LanguageCode): string {
  if (lang === 'kn' && p.name_kn) return p.name_kn;
  if (lang === 'hi' && p.name_hi) return p.name_hi;
  return p.name;
}

export function localizedDescription(p: Product, lang: LanguageCode): string {
  if (lang === 'kn' && p.description_kn) return p.description_kn;
  if (lang === 'hi' && p.description_hi) return p.description_hi;
  return p.description;
}

export function isTranslated(p: Product, lang: LanguageCode): boolean {
  if (lang === 'kn') return Boolean(p.name_kn);
  if (lang === 'hi') return Boolean(p.name_hi);
  return false;
}

export function formatINR(value: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

export function formatDate(value: string): string {
  // SQLite datetime('now') is UTC without a zone marker.
  const d = new Date(value.includes('T') ? value : `${value.replace(' ', 'T')}Z`);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
}

/** Product image with a styled fallback when the URL is empty or broken. */
export function ProductImage({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    const initials = alt
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join('');
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-[#F7F0E2] to-[#E8E2D8] text-[#B68A42] font-display text-3xl font-bold ${className}`}
        aria-label={alt}
      >
        {initials || 'SM'}
      </div>
    );
  }
  return <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className={`object-cover ${className}`} />;
}

export function Spinner({ className = 'h-4 w-4' }: { className?: string }) {
  return <span className={`inline-block animate-spin rounded-full border-2 border-current border-t-transparent ${className}`} aria-hidden="true" />;
}

export const btnPrimary =
  'inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#16161A] text-white text-sm font-semibold hover:bg-black disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer';
export const btnSecondary =
  'inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-[#E8E2D8] bg-white text-[#16161A] text-xs font-semibold hover:border-[#B68A42] disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer';
export const card = 'bg-white border border-[#E8E2D8] rounded-xl';
export const inputCls =
  'w-full px-3 py-2.5 rounded-lg border border-[#E8E2D8] bg-white text-sm focus:outline-none focus:border-[#B68A42] focus:ring-2 focus:ring-[#F7F0E2]';
