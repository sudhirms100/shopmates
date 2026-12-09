import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { X } from 'lucide-react';
import type { TranslationDictionary } from '../i18n';
import type { Product } from '../types';
import { ProductImage, Spinner, btnPrimary, btnSecondary, inputCls } from './ui';

export interface ProductSavePayload {
  id?: number;
  name: string;
  category: string;
  price: number;
  description: string;
  image_url: string;
}

interface ProductModalProps {
  t: TranslationDictionary;
  isOpen: boolean;
  editingProduct: Product | null;
  onClose: () => void;
  onSave: (payload: ProductSavePayload) => void | Promise<void>;
}

/** Shrinks an uploaded photo so it fits the serverless request size limit. */
function fileToCompressedDataUrl(file: File, maxSize = 900, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported image format.'));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas is not supported.'));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function Backdrop({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white rounded-xl border border-[#E8E2D8] shadow-xl">
        {children}
      </div>
    </div>
  );
}

export function ProductModal({ t, isOpen, editingProduct, onClose, onSave }: ProductModalProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setName(editingProduct?.name ?? '');
    setCategory(editingProduct?.category ?? '');
    setPrice(editingProduct ? String(editingProduct.price) : '');
    setDescription(editingProduct?.description ?? '');
    setImageUrl(editingProduct?.image_url ?? '');
    setError('');
    setSaving(false);
  }, [isOpen, editingProduct]);

  if (!isOpen) return null;

  async function handleFile(file: File | undefined) {
    if (!file) return;
    try {
      setImageUrl(await fileToCompressedDataUrl(file));
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image upload failed.');
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const numericPrice = Number(price);
    if (!name.trim() || !category.trim()) {
      setError(`${t.labelName} / ${t.labelCategory}`);
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice < 0) {
      setError(t.labelPrice);
      return;
    }
    setSaving(true);
    try {
      await onSave({
        id: editingProduct?.id,
        name: name.trim(),
        category: category.trim(),
        price: numericPrice,
        description: description.trim(),
        image_url: imageUrl.trim(),
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Backdrop onClose={onClose}>
      <form onSubmit={(e) => void handleSubmit(e)} className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold">{editingProduct ? t.modalEditTitle : t.modalAddTitle}</h2>
          <button type="button" onClick={onClose} className="p-1 text-[#6B6862] hover:text-[#16161A] cursor-pointer" aria-label={t.btnCancel}>
            <X className="h-5 w-5" />
          </button>
        </div>

        <label className="block">
          <span className="block text-xs font-semibold text-[#6B6862] mb-1.5">{t.labelName}</span>
          <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} required maxLength={120} />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="block text-xs font-semibold text-[#6B6862] mb-1.5">{t.labelCategory}</span>
            <input className={inputCls} value={category} onChange={(e) => setCategory(e.target.value)} required maxLength={60} />
          </label>
          <label className="block">
            <span className="block text-xs font-semibold text-[#6B6862] mb-1.5">{t.labelPrice}</span>
            <input className={inputCls} type="number" min="0" step="1" inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value)} required />
          </label>
        </div>
        <label className="block">
          <span className="block text-xs font-semibold text-[#6B6862] mb-1.5">{t.labelDescription}</span>
          <textarea className={`${inputCls} min-h-24`} value={description} onChange={(e) => setDescription(e.target.value)} maxLength={1000} />
        </label>
        <label className="block">
          <span className="block text-xs font-semibold text-[#6B6862] mb-1.5">{t.labelImageUrl}</span>
          <input
            className={inputCls}
            value={imageUrl.startsWith('data:') ? '' : imageUrl}
            placeholder={imageUrl.startsWith('data:') ? '✓' : 'https://...'}
            onChange={(e) => setImageUrl(e.target.value)}
          />
        </label>
        <label className="block">
          <span className="block text-xs font-semibold text-[#6B6862] mb-1.5">{t.labelImageUpload}</span>
          <input type="file" accept="image/*" onChange={(e) => void handleFile(e.target.files?.[0])} className="block w-full text-xs" />
        </label>
        {imageUrl && <ProductImage src={imageUrl} alt={name || 'preview'} className="w-28 h-28 rounded-lg" />}

        {error && <p className="text-xs font-semibold text-[#B43C3C]">{error}</p>}

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className={btnSecondary}>
            {t.btnCancel}
          </button>
          <button type="submit" disabled={saving} className={btnPrimary}>
            {saving && <Spinner />} {t.btnSave}
          </button>
        </div>
      </form>
    </Backdrop>
  );
}

interface DeleteModalProps {
  t: TranslationDictionary;
  product: Product | null;
  onCancel: () => void;
  onConfirm: () => void | Promise<void>;
}

export function DeleteModal({ t, product, onCancel, onConfirm }: DeleteModalProps) {
  const [busy, setBusy] = useState(false);
  if (!product) return null;
  return (
    <Backdrop onClose={onCancel}>
      <div className="p-6">
        <h2 className="font-display text-2xl font-bold">{t.deleteTitle}</h2>
        <p className="text-sm text-[#6B6862] mt-2">
          {t.deleteConfirmText} <span className="font-semibold text-[#16161A]">{product.name}</span>?
        </p>
        <div className="flex justify-end gap-2 mt-6">
          <button type="button" onClick={onCancel} className={btnSecondary}>
            {t.btnCancel}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                await onConfirm();
              } finally {
                setBusy(false);
              }
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#B43C3C] text-white text-sm font-semibold hover:bg-[#9C3131] disabled:opacity-50 cursor-pointer"
          >
            {busy && <Spinner />} {t.btnDelete}
          </button>
        </div>
      </div>
    </Backdrop>
  );
}
