import { useCallback, useEffect, useRef, useState } from 'react';
import { ChatbotTab } from './components/ChatbotTab';
import { MarketingTab } from './components/MarketingTab';
import { OverviewTab } from './components/OverviewTab';
import { DeleteModal, ProductModal } from './components/ProductModals';
import { ProductsTab } from './components/ProductsTab';
import { TRANSLATIONS } from './i18n';
import type {
  ActiveTab,
  ActivityLogItem,
  ChatMessage,
  DashboardPayload,
  DashboardStats,
  GeneratedMarketing,
  LanguageCode,
  Product,
} from './types';

interface ToastState {
  id: number;
  text: string;
  isError: boolean;
}

export default function App() {
  const [lang, setLang] = useState<LanguageCode>('en');
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [activities, setActivities] = useState<ActivityLogItem[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    total_products: 0,
    total_categories: 0,
    ai_generated_count: 0,
    catalog_value: 0,
  });

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [translatingId, setTranslatingId] = useState<number | null>(null);
  const [translatingAll, setTranslatingAll] = useState(false);

  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);

  const [selectedMarketingProductId, setSelectedMarketingProductId] = useState<number | ''>('');
  const [isGeneratingMarketing, setIsGeneratingMarketing] = useState(false);
  const [currentMarketing, setCurrentMarketing] = useState<GeneratedMarketing | null>(null);
  const [marketingHistory, setMarketingHistory] = useState<GeneratedMarketing[]>([]);

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { id: 'welcome', role: 'assistant', text: TRANSLATIONS.en.chatWelcome },
  ]);
  const [isChatSending, setIsChatSending] = useState(false);
  const [voiceReplyEnabled, setVoiceReplyEnabled] = useState(true);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);

  const [toasts, setToasts] = useState<ToastState[]>([]);
  const t = TRANSLATIONS[lang];

  const notify = useCallback((text: string, isError = false) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, text, isError }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3500);
  }, []);

  const loadDashboard = useCallback(async () => {
    try {
      const res = await fetch('/api/dashboard');
      if (!res.ok) throw new Error('Dashboard load failed');
      const data = (await res.json()) as DashboardPayload;
      setProducts(data.products || []);
      setCategories(data.categories || []);
      setActivities(data.recent_activities || []);
      setStats(data.stats);
      setSelectedMarketingProductId((prev) => {
        if (prev && (data.products || []).some((p) => p.id === prev)) return prev;
        return data.products?.[0]?.id ?? '';
      });
    } catch {
      notify('Unable to load store dashboard.', true);
    }
  }, [notify]);

  const loadMarketingHistory = useCallback(async () => {
    try {
      const res = await fetch('/api/marketing/history');
      if (!res.ok) return;
      const data = (await res.json()) as { history: GeneratedMarketing[] };
      setMarketingHistory(data.history || []);
    } catch {
      // Ignore silent background history refresh errors
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
    void loadMarketingHistory();
  }, [loadDashboard, loadMarketingHistory]);

  function handleLanguageChange(nextLang: LanguageCode) {
    setLang(nextLang);
    setChatMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'welcome') {
        return [{ id: 'welcome', role: 'assistant', text: TRANSLATIONS[nextLang].chatWelcome }];
      }
      return prev;
    });
  }

  async function handleSaveProduct(payload: {
    id?: number;
    name: string;
    category: string;
    price: number;
    description: string;
    image_url: string;
  }) {
    const isEdit = Boolean(payload.id);
    const url = isEdit ? `/api/products/${payload.id}` : '/api/products';
    const method = isEdit ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...payload, language: lang }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      notify(data.error || 'Could not save product.', true);
      return;
    }
    setProductModalOpen(false);
    setEditingProduct(null);
    notify(isEdit ? 'Product updated.' : 'Product added.');
    await loadDashboard();
  }

  async function handleConfirmDelete() {
    if (!deletingProduct) return;
    const res = await fetch(`/api/products/${deletingProduct.id}`, { method: 'DELETE' });
    const data = (await res.json()) as { error?: string };
    setDeletingProduct(null);
    if (!res.ok) {
      notify(data.error || 'Could not delete product.', true);
      return;
    }
    notify('Product removed.');
    await loadDashboard();
  }

  async function handleTranslateOne(product: Product) {
    if (lang === 'en') return;
    setTranslatingId(product.id);
    try {
      const res = await fetch(`/api/products/${product.id}/translate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language: lang }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        notify(data.error || 'Translation failed.', true);
        return;
      }
      notify('Translation saved to SQLite.');
      await loadDashboard();
    } finally {
      setTranslatingId(null);
    }
  }

  async function handleTranslateAll() {
    if (lang === 'en') return;
    setTranslatingAll(true);
    try {
      const res = await fetch('/api/products/translate-all', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language: lang }),
      });
      const data = (await res.json()) as { translated_count?: number; error?: string };
      if (!res.ok) {
        notify(data.error || 'Batch translation failed.', true);
        return;
      }
      notify(`Translated ${data.translated_count ?? 0} item(s).`);
      await loadDashboard();
    } finally {
      setTranslatingAll(false);
    }
  }

  async function handleGenerateMarketing() {
    if (!selectedMarketingProductId) {
      notify('Please select a product first.', true);
      return;
    }
    setIsGeneratingMarketing(true);
    try {
      const res = await fetch('/api/marketing/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product_id: selectedMarketingProductId, language: lang }),
      });
      const data = (await res.json()) as { content?: GeneratedMarketing; error?: string };
      if (!res.ok || !data.content) {
        notify(data.error || 'Marketing generation failed.', true);
        return;
      }
      setCurrentMarketing(data.content);
      notify('Marketing kit generated.');
      await loadDashboard();
      await loadMarketingHistory();
    } finally {
      setIsGeneratingMarketing(false);
    }
  }

  const stopSpeaking = useCallback(() => {
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
      audioPlayerRef.current.currentTime = 0;
      audioPlayerRef.current = null;
    }
    setSpeakingMessageId(null);
  }, []);

  const speakMessage = useCallback(
    async (messageId: string, text: string) => {
      stopSpeaking();
      setSpeakingMessageId(messageId);
      try {
        const res = await fetch('/api/audio/speak', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text, language: lang }),
        });
        const data = (await res.json()) as {
          audioBase64?: string;
          mimeType?: string;
          error?: string;
        };
        if (!res.ok || !data.audioBase64) {
          setSpeakingMessageId(null);
          notify(data.error || 'Voice playback failed.', true);
          return;
        }
        const audio = new Audio(
          `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`
        );
        audioPlayerRef.current = audio;
        audio.onended = () => {
          setSpeakingMessageId(null);
          audioPlayerRef.current = null;
        };
        audio.onerror = () => {
          setSpeakingMessageId(null);
          audioPlayerRef.current = null;
        };
        await audio.play();
      } catch {
        setSpeakingMessageId(null);
        notify('Unable to play voice response.', true);
      }
    },
    [lang, notify, stopSpeaking]
  );

  async function handleSendChat(text: string) {
    stopSpeaking();
    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text,
    };
    setChatMessages((prev) => [...prev, userMsg]);
    setIsChatSending(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, language: lang }),
      });
      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        setChatMessages((prev) => [
          ...prev,
          {
            id: `e_${Date.now()}`,
            role: 'assistant',
            text: data.error || 'Unable to respond right now.',
            isError: true,
          },
        ]);
        return;
      }
      const assistantId = `a_${Date.now()}`;
      const replyText = data.reply || '';
      setChatMessages((prev) => [
        ...prev,
        { id: assistantId, role: 'assistant', text: replyText },
      ]);
      await loadDashboard();
      if (voiceReplyEnabled && replyText) {
        void speakMessage(assistantId, replyText);
      }
    } catch {
      setChatMessages((prev) => [
        ...prev,
        {
          id: `e_${Date.now()}`,
          role: 'assistant',
          text: 'Network error while contacting ShopMate AI.',
          isError: true,
        },
      ]);
    } finally {
      setIsChatSending(false);
    }
  }

  const navTabs: Array<{ id: ActiveTab; label: string }> = [
    { id: 'overview', label: t.tabOverview },
    { id: 'products', label: t.tabProducts },
    { id: 'marketing', label: t.tabMarketing },
    { id: 'chat', label: t.tabChat },
  ];

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#16161A]">
      {/* Strictly 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#E8E2D8]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#overview"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('overview');
            }}
            className="font-display text-2xl font-bold tracking-tight text-[#16161A] whitespace-nowrap shrink-0"
          >
            {t.brandName}
          </a>

          <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
            {navTabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-2 text-sm font-semibold whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                    active
                      ? 'border-[#B68A42] text-[#16161A]'
                      : 'border-transparent text-[#6B6862] hover:text-[#16161A]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          <div
            className="inline-flex items-center p-1 bg-[#F3EFE8] border border-[#E8E2D8] rounded-lg shrink-0"
            role="group"
            aria-label="Language switcher"
          >
            {(
              [
                { code: 'en', label: 'English' },
                { code: 'kn', label: 'ಕನ್ನಡ' },
                { code: 'hi', label: 'हिन्दी' },
              ] as const
            ).map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => handleLanguageChange(item.code)}
                className={`px-3 py-1 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  lang === item.code
                    ? 'bg-[#16161A] text-white'
                    : 'text-[#6B6862] hover:text-[#16161A]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Mobile navigation row */}
        <nav
          className="md:hidden border-t border-[#E8E2D8] px-4 flex items-center gap-4 overflow-x-auto"
          aria-label="Mobile navigation"
        >
          {navTabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`py-2.5 text-xs font-semibold whitespace-nowrap shrink-0 border-b-2 ${
                  active
                    ? 'border-[#B68A42] text-[#16161A]'
                    : 'border-transparent text-[#6B6862]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-5 sm:px-8 py-8 sm:py-10">
        {activeTab === 'overview' && (
          <OverviewTab
            t={t}
            lang={lang}
            stats={stats}
            products={products}
            activities={activities}
            onQuickAdd={() => {
              setActiveTab('products');
              setEditingProduct(null);
              setProductModalOpen(true);
            }}
            onViewAllProducts={() => setActiveTab('products')}
            onOpenAiForProduct={(id) => {
              setSelectedMarketingProductId(id);
              setActiveTab('marketing');
            }}
          />
        )}

        {activeTab === 'products' && (
          <ProductsTab
            t={t}
            lang={lang}
            products={products}
            categories={categories}
            search={search}
            selectedCategory={selectedCategory}
            translatingId={translatingId}
            translatingAll={translatingAll}
            onSearchChange={setSearch}
            onCategoryChange={setSelectedCategory}
            onOpenAdd={() => {
              setEditingProduct(null);
              setProductModalOpen(true);
            }}
            onOpenEdit={(p) => {
              setEditingProduct(p);
              setProductModalOpen(true);
            }}
            onOpenDelete={(p) => setDeletingProduct(p)}
            onTranslateOne={handleTranslateOne}
            onTranslateAll={handleTranslateAll}
            onOpenAiKit={(id) => {
              setSelectedMarketingProductId(id);
              setActiveTab('marketing');
            }}
          />
        )}

        {activeTab === 'marketing' && (
          <MarketingTab
            t={t}
            products={products}
            selectedProductId={selectedMarketingProductId}
            onSelectProduct={(id) => setSelectedMarketingProductId(id)}
            onGenerate={handleGenerateMarketing}
            isGenerating={isGeneratingMarketing}
            currentResult={currentMarketing}
            history={marketingHistory}
          />
        )}

        {activeTab === 'chat' && (
          <ChatbotTab
            t={t}
            lang={lang}
            catalogCount={products.length}
            messages={chatMessages}
            isSending={isChatSending}
            voiceReplyEnabled={voiceReplyEnabled}
            speakingMessageId={speakingMessageId}
            onToggleVoiceReply={() => {
              if (voiceReplyEnabled) stopSpeaking();
              setVoiceReplyEnabled((prev) => !prev);
            }}
            onSendMessage={handleSendChat}
            onSpeakMessage={(id, text) => void speakMessage(id, text)}
            onStopSpeaking={stopSpeaking}
            onAudioError={(msg) => notify(msg, true)}
          />
        )}
      </main>

      <ProductModal
        t={t}
        isOpen={productModalOpen}
        editingProduct={editingProduct}
        onClose={() => {
          setProductModalOpen(false);
          setEditingProduct(null);
        }}
        onSave={handleSaveProduct}
      />

      <DeleteModal
        t={t}
        product={deletingProduct}
        onCancel={() => setDeletingProduct(null)}
        onConfirm={handleConfirmDelete}
      />

      {/* Toast stack */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className={`px-4 py-3 rounded-lg text-xs font-semibold border ${
              toast.isError
                ? 'bg-[#FCECEC] text-[#B43C3C] border-[#F2CACA]'
                : 'bg-[#16161A] text-white border-[#16161A]'
            }`}
          >
            {toast.isError ? `Error: ${toast.text}` : toast.text}
          </div>
        ))}
      </div>
    </div>
  );
}
