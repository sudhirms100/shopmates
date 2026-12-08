import type { LanguageCode } from './types';

export interface TranslationDictionary {
  brandName: string;
  brandSubtitle: string;
  tabOverview: string;
  tabProducts: string;
  tabMarketing: string;
  tabChat: string;
  overviewTitle: string;
  overviewDesc: string;
  btnAddProduct: string;
  kpiProducts: string;
  kpiProductsMeta: string;
  kpiCategories: string;
  kpiCategoriesMeta: string;
  kpiAiCount: string;
  kpiAiMeta: string;
  kpiCatalogValue: string;
  kpiValueMeta: string;
  featuredTitle: string;
  btnViewAll: string;
  recentActivitiesTitle: string;
  productsTitle: string;
  productsDesc: string;
  btnTranslateAll: string;
  translatingAll: string;
  searchPlaceholder: string;
  allCategories: string;
  marketingTitle: string;
  marketingDesc: string;
  selectProductLabel: string;
  btnGenerateKit: string;
  generatingText: string;
  outDescTitle: string;
  outCaptionTitle: string;
  outHashtagsTitle: string;
  outPromoTitle: string;
  outDiscountTitle: string;
  btnCopy: string;
  copiedText: string;
  recentKitsTitle: string;
  noKitsYet: string;
  chatTitle: string;
  chatDesc: string;
  qp1: string;
  qp2: string;
  qp3: string;
  chatPlaceholder: string;
  btnSend: string;
  modalAddTitle: string;
  modalEditTitle: string;
  labelName: string;
  labelCategory: string;
  labelPrice: string;
  labelDescription: string;
  labelImageUrl: string;
  labelImageUpload: string;
  btnCancel: string;
  btnSave: string;
  deleteTitle: string;
  deleteConfirmText: string;
  btnDelete: string;
  btnEdit: string;
  btnAiKit: string;
  btnTranslate: string;
  translatedNote: string;
  originalNote: string;
  langDisplay: string;
  chatWelcome: string;
  noProducts: string;
  emptyCatalogAction: string;
  sqliteConnected: string;
  micSpeak: string;
  micStop: string;
  micListening: string;
  micTranscribing: string;
  micDenied: string;
  voiceReplyOn: string;
  voiceReplyOff: string;
  listenBtn: string;
  stopAudioBtn: string;
}

export const TRANSLATIONS: Record<LanguageCode, TranslationDictionary> = {
  en: {
    brandName: 'ShopMate AI',
    brandSubtitle: 'Aura Atelier · Retail & Fashion Marketing Studio',
    tabOverview: 'Dashboard',
    tabProducts: 'Products',
    tabMarketing: 'AI Marketing',
    tabChat: 'AI Chatbot',
    overviewTitle: 'Atelier Performance Overview',
    overviewDesc: 'Live SQLite inventory metrics, generated AI campaigns, and recent store activity.',
    btnAddProduct: 'Add Product',
    kpiProducts: 'Total Products',
    kpiProductsMeta: 'Active items in SQLite',
    kpiCategories: 'Total Categories',
    kpiCategoriesMeta: 'Curated collections',
    kpiAiCount: 'AI Content Generated',
    kpiAiMeta: 'Campaign kits created',
    kpiCatalogValue: 'Catalog Value',
    kpiValueMeta: 'Combined retail price',
    featuredTitle: 'Featured Collection',
    btnViewAll: 'Manage All',
    recentActivitiesTitle: 'Recent Activities',
    productsTitle: 'Product Catalog Management',
    productsDesc: 'Add, edit, remove, or translate items while preserving original product records.',
    btnTranslateAll: 'Translate All',
    translatingAll: 'Translating...',
    searchPlaceholder: 'Search products by name, category, or description...',
    allCategories: 'All Categories',
    marketingTitle: 'AI Marketing Studio',
    marketingDesc: 'Create boutique descriptions, Instagram captions, hashtags, promos, and discount offers.',
    selectProductLabel: 'Select Product',
    btnGenerateKit: 'Generate Marketing Kit',
    generatingText: 'Crafting luxury retail marketing copy with Gemini...',
    outDescTitle: 'Product Description',
    outCaptionTitle: 'Instagram Caption',
    outHashtagsTitle: 'Hashtags',
    outPromoTitle: 'Promotional Message',
    outDiscountTitle: 'Discount Suggestion',
    btnCopy: 'Copy',
    copiedText: 'Copied',
    recentKitsTitle: 'Recently Saved Marketing Kits',
    noKitsYet: 'Select any product above and generate your first AI marketing kit.',
    chatTitle: 'ShopMate AI Store Assistant',
    chatDesc: 'Searches your live SQLite inventory—never invents products or prices.',
    qp1: 'What products are under ₹3000?',
    qp2: 'Show all Ethnic Wear items and prices',
    qp3: 'Suggest a festive bundle offer using our catalog',
    chatPlaceholder: 'Ask about products, prices, or marketing ideas...',
    btnSend: 'Send',
    modalAddTitle: 'Add New Product',
    modalEditTitle: 'Edit Product',
    labelName: 'Product Name',
    labelCategory: 'Category',
    labelPrice: 'Price (₹)',
    labelDescription: 'Description',
    labelImageUrl: 'Image URL or Asset Path',
    labelImageUpload: 'Or Upload Product Photo',
    btnCancel: 'Cancel',
    btnSave: 'Save Product',
    deleteTitle: 'Delete Product',
    deleteConfirmText: 'Are you sure you want to remove',
    btnDelete: 'Delete',
    btnEdit: 'Edit',
    btnAiKit: 'AI Kit',
    btnTranslate: 'Translate',
    translatedNote: 'Saved translation',
    originalNote: 'Original',
    langDisplay: 'Output language: English',
    chatWelcome: 'Welcome to Aura Atelier. Ask me about our catalog prices, categories, or marketing campaign ideas.',
    noProducts: 'No matching products found in the catalog.',
    emptyCatalogAction: 'Add First Product',
    sqliteConnected: 'SQLite items linked',
    micSpeak: 'Speak',
    micStop: 'Stop',
    micListening: 'Listening in English... Tap Stop when finished.',
    micTranscribing: 'Converting your voice to text...',
    micDenied: 'Microphone permission was denied. Please allow mic access in browser settings.',
    voiceReplyOn: 'Voice Reply: On',
    voiceReplyOff: 'Voice Reply: Off',
    listenBtn: 'Listen',
    stopAudioBtn: 'Stop Audio',
  },
  kn: {
    brandName: 'ShopMate AI',
    brandSubtitle: 'ಔರಾ ಅಟೆಲಿಯರ್ · ರಿಟೇಲ್ ಮತ್ತು ಫ್ಯಾಷನ್ ಮಾರ್ಕೆಟಿಂಗ್ ಸ್ಟುಡಿಯೋ',
    tabOverview: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
    tabProducts: 'ಉತ್ಪನ್ನಗಳು',
    tabMarketing: 'AI ಮಾರ್ಕೆಟಿಂಗ್',
    tabChat: 'AI ಚಾಟ್‌ಬಾಟ್',
    overviewTitle: 'ಅಂಗಡಿ ಕಾರ್ಯಕ್ಷಮತೆ ಅವಲೋಕನ',
    overviewDesc: 'ಲೈವ್ SQLite ಕ್ಯಾಟಲಾಗ್ ಅಂಕಿಅಂಶಗಳು, AI ಅಭಿಯಾನಗಳು ಮತ್ತು ಇತ್ತೀಚಿನ ಚಟುವಟಿಕೆಗಳು.',
    btnAddProduct: 'ಉತ್ಪನ್ನ ಸೇರಿಸಿ',
    kpiProducts: 'ಒಟ್ಟು ಉತ್ಪನ್ನಗಳು',
    kpiProductsMeta: 'SQLite ನಲ್ಲಿ ಸಕ್ರಿಯ ವಸ್ತುಗಳು',
    kpiCategories: 'ಒಟ್ಟು ವಿಭಾಗಗಳು',
    kpiCategoriesMeta: 'ಆಯ್ದ ಸಂಗ್ರಹಗಳು',
    kpiAiCount: 'AI ವಿಷಯ ರಚಿಸಲಾಗಿದೆ',
    kpiAiMeta: 'ರಚಿಸಿದ ಮಾರ್ಕೆಟಿಂಗ್ ಕಿಟ್‌ಗಳು',
    kpiCatalogValue: 'ಕ್ಯಾಟಲಾಗ್ ಮೌಲ್ಯ',
    kpiValueMeta: 'ಒಟ್ಟು ಸಂಗ್ರಹ ಬೆಲೆ',
    featuredTitle: 'ವಿಶೇಷ ಸಂಗ್ರಹ',
    btnViewAll: 'ಎಲ್ಲವನ್ನು ನೋಡಿ',
    recentActivitiesTitle: 'ಇತ್ತೀಚಿನ ಚಟುವಟಿಕೆಗಳು',
    productsTitle: 'ಉತ್ಪನ್ನ ಕ್ಯಾಟಲಾಗ್ ನಿರ್ವಹಣೆ',
    productsDesc: 'ಮೂಲ ಮಾಹಿತಿಯನ್ನು ಉಳಿಸಿಕೊಂಡು ಸೇರಿಸಿ, ತಿದ್ದುಪಡಿ ಮಾಡಿ, ಅಳಿಸಿ ಅಥವಾ ಅನುವಾದಿಸಿ.',
    btnTranslateAll: 'ಎಲ್ಲವನ್ನು ಅನುವಾದಿಸಿ',
    translatingAll: 'ಅನುವಾದಿಸಲಾಗುತ್ತಿದೆ...',
    searchPlaceholder: 'ಹೆಸರು, ವಿಭಾಗ ಅಥವಾ ವಿವರಣೆಯಿಂದ ಹುಡುಕಿ...',
    allCategories: 'ಎಲ್ಲಾ ವಿಭಾಗಗಳು',
    marketingTitle: 'AI ಮಾರ್ಕೆಟಿಂಗ್ ಸ್ಟುಡಿಯೋ',
    marketingDesc: 'ಉತ್ಪನ್ನ ವಿವರಣೆ, ಇನ್‌ಸ್ಟಾಗ್ರಾಮ್ ಕ್ಯಾಪ್ಷನ್, ಹ್ಯಾಶ್‌ಟ್ಯಾಗ್, ಪ್ರಚಾರ ಸಂದೇಶ ಮತ್ತು ರಿಯಾಯಿತಿ ಸಲಹೆ ರಚಿಸಿ.',
    selectProductLabel: 'ಉತ್ಪನ್ನವನ್ನು ಆಯ್ಕೆಮಾಡಿ',
    btnGenerateKit: 'ಮಾರ್ಕೆಟಿಂಗ್ ಕಿಟ್ ರಚಿಸಿ',
    generatingText: 'Gemini AI ಮೂಲಕ ಕನ್ನಡ ಮಾರ್ಕೆಟಿಂಗ್ ವಿಷಯವನ್ನು ರಚಿಸಲಾಗುತ್ತಿದೆ...',
    outDescTitle: 'ಉತ್ಪನ್ನ ವಿವರಣೆ',
    outCaptionTitle: 'ಇನ್‌ಸ್ಟಾಗ್ರಾಮ್ ಕ್ಯಾಪ್ಷನ್',
    outHashtagsTitle: 'ಹ್ಯಾಶ್‌ಟ್ಯಾಗ್‌ಗಳು',
    outPromoTitle: 'ಪ್ರಚಾರ ಸಂದೇಶ',
    outDiscountTitle: 'ರಿಯಾಯಿತಿ ಸಲಹೆ',
    btnCopy: 'ಕಾಪಿ',
    copiedText: 'ಕಾಪಿ ಆಗಿದೆ',
    recentKitsTitle: 'ಇತ್ತೀಚೆಗೆ ಉಳಿಸಿದ ಮಾರ್ಕೆಟಿಂಗ್ ಕಿಟ್‌ಗಳು',
    noKitsYet: 'ಮೇಲಿನ ಉತ್ಪನ್ನವನ್ನು ಆಯ್ಕೆಮಾಡಿ ಮತ್ತು ನಿಮ್ಮ ಮೊದಲ AI ಮಾರ್ಕೆಟಿಂಗ್ ಕಿಟ್ ರಚಿಸಿ.',
    chatTitle: 'ShopMate AI ಅಂಗಡಿ ಸಹಾಯಕ',
    chatDesc: 'ನಿಮ್ಮ ಲೈವ್ SQLite ಕ್ಯಾಟಲಾಗ್‌ನಿಂದ ಮಾತ್ರ ಉತ್ತರಿಸುತ್ತದೆ—ಸುಳ್ಳು ಮಾಹಿತಿ ನೀಡುವುದಿಲ್ಲ.',
    qp1: '₹3000 ಒಳಗಿನ ಉತ್ಪನ್ನಗಳು ಯಾವುವು?',
    qp2: 'ಎಲ್ಲಾ Ethnic Wear ಉತ್ಪನ್ನಗಳು ಮತ್ತು ಬೆಲೆ ತೋರಿಸಿ',
    qp3: 'ನಮ್ಮ ಕ್ಯಾಟಲಾಗ್‌ಗೆ ಹಬ್ಬದ ಬಂಡಲ್ ಆಫರ್ ಸೂಚಿಸಿ',
    chatPlaceholder: 'ಉತ್ಪನ್ನಗಳು, ಬೆಲೆಗಳು ಅಥವಾ ಮಾರ್ಕೆಟಿಂಗ್ ಸಲಹೆಗಳನ್ನು ಕೇಳಿ...',
    btnSend: 'ಕಳುಹಿಸಿ',
    modalAddTitle: 'ಹೊಸ ಉತ್ಪನ್ನ ಸೇರಿಸಿ',
    modalEditTitle: 'ಉತ್ಪನ್ನ ತಿದ್ದುಪಡಿ ಮಾಡಿ',
    labelName: 'ಉತ್ಪನ್ನದ ಹೆಸರು',
    labelCategory: 'ವಿಭಾಗ',
    labelPrice: 'ಬೆಲೆ (₹)',
    labelDescription: 'ವಿವರಣೆ',
    labelImageUrl: 'ಚಿತ್ರದ URL ಅಥವಾ ಪಥ',
    labelImageUpload: 'ಅಥವಾ ಉತ್ಪನ್ನದ ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ',
    btnCancel: 'ರದ್ದುಮಾಡಿ',
    btnSave: 'ಉಳಿಸಿ',
    deleteTitle: 'ಉತ್ಪನ್ನ ಅಳಿಸಿ',
    deleteConfirmText: 'ನೀವು ಖಚಿತವಾಗಿ ಅಳಿಸಲು ಬಯಸುವಿರಾ',
    btnDelete: 'ಅಳಿಸಿ',
    btnEdit: 'ತಿದ್ದುಪಡಿ',
    btnAiKit: 'AI ಕಿಟ್',
    btnTranslate: 'ಅನುವಾದಿಸಿ',
    translatedNote: 'ಉಳಿಸಿದ ಅನುವಾದ',
    originalNote: 'ಮೂಲ',
    langDisplay: 'ಔಟ್‌ಪುಟ್ ಭಾಷೆ: ಕನ್ನಡ',
    chatWelcome: 'Aura Atelier ಗೆ ಸ್ವಾಗತ. ನಮ್ಮ ಉತ್ಪನ್ನಗಳ ಬೆಲೆ, ವಿಭಾಗಗಳು ಅಥವಾ ಮಾರ್ಕೆಟಿಂಗ್ ಆಲೋಚನೆಗಳ ಬಗ್ಗೆ ಕೇಳಿ.',
    noProducts: 'ಯಾವುದೇ ಹೊಂದಾಣಿಕೆಯ ಉತ್ಪನ್ನಗಳು ಕಂಡುಬಂದಿಲ್ಲ.',
    emptyCatalogAction: 'ಮೊದಲ ಉತ್ಪನ್ನ ಸೇರಿಸಿ',
    sqliteConnected: 'SQLite ಉತ್ಪನ್ನಗಳು ಸಂಪರ್ಕಗೊಂಡಿವೆ',
    micSpeak: 'ಮಾತನಾಡಿ',
    micStop: 'ನಿಲ್ಲಿಸಿ',
    micListening: 'ಕನ್ನಡದಲ್ಲಿ ಆಲಿಸುತ್ತಿದ್ದೇನೆ... ಮುಗಿದ ಮೇಲೆ ನಿಲ್ಲಿಸಿ ಒತ್ತಿ.',
    micTranscribing: 'ನಿಮ್ಮ ಧ್ವನಿಯನ್ನು ಪಠ್ಯಕ್ಕೆ ಬದಲಾಯಿಸಲಾಗುತ್ತಿದೆ...',
    micDenied: 'ಮೈಕ್ರೋಫೋನ್ ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ. ದಯವಿಟ್ಟು ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಮೈಕ್ ಅನುಮತಿಸಿ.',
    voiceReplyOn: 'ಧ್ವನಿ ಉತ್ತರ: ಆನ್',
    voiceReplyOff: 'ಧ್ವನಿ ಉತ್ತರ: ಆಫ್',
    listenBtn: 'ಕೇಳಿ',
    stopAudioBtn: 'ಆಡಿಯೋ ನಿಲ್ಲಿಸಿ',
  },
  hi: {
    brandName: 'ShopMate AI',
    brandSubtitle: 'ऑरा एटेलियर · रिटेल और फैशन मार्केटिंग स्टूडियो',
    tabOverview: 'डैशबोर्ड',
    tabProducts: 'उत्पाद',
    tabMarketing: 'AI मार्केटिंग',
    tabChat: 'AI चैटबॉट',
    overviewTitle: 'स्टोर प्रदर्शन अवलोकन',
    overviewDesc: 'लाइव SQLite कैटलॉग आँकड़े, AI अभियान और हाल की स्टोर गतिविधियाँ।',
    btnAddProduct: 'उत्पाद जोड़ें',
    kpiProducts: 'कुल उत्पाद',
    kpiProductsMeta: 'SQLite में सक्रिय आइटम',
    kpiCategories: 'कुल श्रेणियाँ',
    kpiCategoriesMeta: 'क्यूरेटेड कलेक्शन',
    kpiAiCount: 'AI सामग्री निर्मित',
    kpiAiMeta: 'तैयार मार्केटिंग किट',
    kpiCatalogValue: 'कैटलॉग मूल्य',
    kpiValueMeta: 'कुल खुदरा कीमत',
    featuredTitle: 'प्रमुख कलेक्शन',
    btnViewAll: 'सभी देखें',
    recentActivitiesTitle: 'हाल की गतिविधियाँ',
    productsTitle: 'उत्पाद कैटलॉग प्रबंधन',
    productsDesc: 'मूल उत्पाद रिकॉर्ड सुरक्षित रखते हुए जोड़ें, संपादित करें, हटाएँ या अनुवाद करें।',
    btnTranslateAll: 'सभी का अनुवाद करें',
    translatingAll: 'अनुवाद हो रहा है...',
    searchPlaceholder: 'नाम, श्रेणी या विवरण से उत्पाद खोजें...',
    allCategories: 'सभी श्रेणियाँ',
    marketingTitle: 'AI मार्केटिंग स्टूडियो',
    marketingDesc: 'उत्पाद विवरण, इंस्टाग्राम कैप्शन, हैशटैग, प्रमोशन और डिस्काउंट ऑफर बनाएँ।',
    selectProductLabel: 'उत्पाद चुनें',
    btnGenerateKit: 'मार्केटिंग किट बनाएँ',
    generatingText: 'Gemini AI से हिंदी में मार्केटिंग सामग्री तैयार की जा रही है...',
    outDescTitle: 'उत्पाद विवरण',
    outCaptionTitle: 'इंस्टाग्राम कैप्शन',
    outHashtagsTitle: 'हैशटैग्स',
    outPromoTitle: 'प्रमोशनल संदेश',
    outDiscountTitle: 'डिस्काउंट सुझाव',
    btnCopy: 'कॉपी',
    copiedText: 'कॉपी हो गया',
    recentKitsTitle: 'हाल ही में सहेजे गए मार्केटिंग किट',
    noKitsYet: 'ऊपर से कोई उत्पाद चुनें और अपनी पहली AI मार्केटिंग किट बनाएँ।',
    chatTitle: 'ShopMate AI स्टोर सहायक',
    chatDesc: 'आपके लाइव SQLite डेटाबेस से जुड़ा—कभी नकली उत्पाद या कीमतें नहीं बनाता।',
    qp1: '₹3000 से कम कीमत वाले कौन से उत्पाद हैं?',
    qp2: 'सभी Ethnic Wear उत्पाद और उनकी कीमत दिखाएँ',
    qp3: 'हमारे कैटलॉग के लिए फेस्टिव बंडल ऑफर सुझाएँ',
    chatPlaceholder: 'उत्पादों, कीमतों या मार्केटिंग विचारों के बारे में पूछें...',
    btnSend: 'भेजें',
    modalAddTitle: 'नया उत्पाद जोड़ें',
    modalEditTitle: 'उत्पाद संपादित करें',
    labelName: 'उत्पाद का नाम',
    labelCategory: 'श्रेणी',
    labelPrice: 'कीमत (₹)',
    labelDescription: 'विवरण',
    labelImageUrl: 'इमेज URL या एसेट पथ',
    labelImageUpload: 'या उत्पाद फोटो अपलोड करें',
    btnCancel: 'रद्द करें',
    btnSave: 'सहेजें',
    deleteTitle: 'उत्पाद हटाएँ',
    deleteConfirmText: 'क्या आप वाकई हटाना चाहते हैं',
    btnDelete: 'हटाएँ',
    btnEdit: 'संपादित',
    btnAiKit: 'AI किट',
    btnTranslate: 'अनुवाद करें',
    translatedNote: 'सहेजा गया अनुवाद',
    originalNote: 'मूल',
    langDisplay: 'आउटपुट भाषा: हिन्दी',
    chatWelcome: 'Aura Atelier में आपका स्वागत है। कैटलॉग की कीमतों, श्रेणियों या मार्केटिंग विचारों के बारे में पूछें।',
    noProducts: 'कैटलॉग में कोई मेल खाने वाला उत्पाद नहीं मिला।',
    emptyCatalogAction: 'पहला उत्पाद जोड़ें',
    sqliteConnected: 'SQLite उत्पाद जुड़े हैं',
    micSpeak: 'बोलें',
    micStop: 'रोकें',
    micListening: 'हिन्दी में सुन रहा हूँ... बोलने के बाद रोकें दबाएँ।',
    micTranscribing: 'आपकी आवाज़ को टेक्स्ट में बदला जा रहा है...',
    micDenied: 'माइक्रोफ़ोन की अनुमति नहीं मिली। कृपया ब्राउज़र में माइक की अनुमति दें।',
    voiceReplyOn: 'आवाज़ में उत्तर: चालू',
    voiceReplyOff: 'आवाज़ में उत्तर: बंद',
    listenBtn: 'सुनें',
    stopAudioBtn: 'ऑडियो रोकें',
  },
};
