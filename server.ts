import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Vercel's file system is read-only except /tmp, so the SQLite file lives there on Vercel.
const IS_VERCEL = Boolean(process.env.VERCEL);
const INSTANCE_DIR = IS_VERCEL ? '/tmp/shopmate' : path.join(__dirname, 'instance');
fs.mkdirSync(INSTANCE_DIR, { recursive: true });
const DB_PATH = path.join(INSTANCE_DIR, 'shopmate.db');

const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA foreign_keys = ON;');

db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    price REAL NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    image_url TEXT NOT NULL DEFAULT '',
    name_kn TEXT NOT NULL DEFAULT '',
    description_kn TEXT NOT NULL DEFAULT '',
    name_hi TEXT NOT NULL DEFAULT '',
    description_hi TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS generated_contents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL,
    language TEXT NOT NULL DEFAULT 'en',
    product_description TEXT NOT NULL DEFAULT '',
    instagram_caption TEXT NOT NULL DEFAULT '',
    hashtags TEXT NOT NULL DEFAULT '',
    promotional_message TEXT NOT NULL DEFAULT '',
    discount_suggestion TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS activity_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    action TEXT NOT NULL,
    details TEXT NOT NULL,
    language TEXT NOT NULL DEFAULT 'en',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

interface ProductRow {
  id: number;
  name: string;
  category: string;
  price: number;
  description: string;
  image_url: string;
  name_kn: string;
  description_kn: string;
  name_hi: string;
  description_hi: string;
  created_at: string;
}

interface GeneratedRow {
  id: number;
  product_id: number;
  language: string;
  product_description: string;
  instagram_caption: string;
  hashtags: string;
  promotional_message: string;
  discount_suggestion: string;
  created_at: string;
  product_name?: string;
}

interface ActivityRow {
  id: number;
  action: string;
  details: string;
  language: string;
  created_at: string;
}

function seedDemoData(): void {
  const row = db.prepare('SELECT COUNT(*) AS cnt FROM products').get() as { cnt: number };
  if (row.cnt > 0) {
    return;
  }

  const insertProduct = db.prepare(`
    INSERT INTO products (name, category, price, description, image_url)
    VALUES (?, ?, ?, ?, ?)
  `);

  const demoProducts = [
    [
      'Royal Kanjivaram Silk Saree',
      'Ethnic Wear',
      4999,
      'Handwoven mulberry silk saree in deep burgundy with antique gold zari border, tailored for weddings and festive occasions.',
      '',
    ],
    [
      'Ivory Tailored Linen Blazer',
      'Western Wear',
      3299,
      'Breathable structured linen-blend blazer with brushed gold-tone buttons for effortless smart-casual elegance.',
      '',
    ],
    [
      'Champagne Pebbled Leather Tote',
      'Accessories',
      2499,
      'Minimalist pebbled vegan-leather everyday tote with spacious compartments and brushed brass hardware.',
      '',
    ],
    [
      'Chanderi Embroidered Kurta Set',
      'Ethnic Wear',
      2799,
      'Lightweight festive Chanderi silk-cotton kurta paired with matching bottoms and delicate floral threadwork.',
      '',
    ],
    [
      'Strappy Metallic Block Heels',
      'Footwear',
      1899,
      'Cushioned champagne-gold block heels engineered for all-day comfort at evening receptions and celebrations.',
      '',
    ],
  ];

  for (const item of demoProducts) {
    insertProduct.run(item[0], item[1], item[2], item[3], item[4]);
  }

  db.prepare('INSERT INTO activity_logs (action, details, language) VALUES (?, ?, ?)').run(
    'Store Initialized',
    'Loaded 5 curated fashion items for Aura Atelier in SQLite.',
    'en'
  );
}

seedDemoData();

function logActivity(action: string, details: string, language = 'en'): void {
  db.prepare('INSERT INTO activity_logs (action, details, language) VALUES (?, ?, ?)').run(
    action,
    details.slice(0, 280),
    language
  );
}

const LANGUAGE_NAMES: Record<string, string> = {
  en: 'English',
  kn: 'Kannada',
  hi: 'Hindi',
};

// Model names can be changed from environment variables without editing code.
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-4-hydrogen';
const TRANSCRIBE_MODEL = process.env.TRANSCRIBE_MODEL || 'gemini-3.5-transcribe';
const TTS_MODEL = process.env.TTS_MODEL || 'gemini-3.8-flash-lite-tts';

let cachedAi: GoogleGenAI | null = null;
let cachedTtsAi: GoogleGenAI | null = null;

function getGeminiClient(): { ai: GoogleGenAI | null; error: string | null } {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return {
      ai: null,
      error:
        'GEMINI_API_KEY is not configured. Please add a valid Gemini API key in Settings > Secrets.',
    };
  }
  if (!cachedAi) {
    cachedAi = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return { ai: cachedAi, error: null };
}

function getTtsClient(): { ttsAi: GoogleGenAI | null; error: string | null } {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return {
      ttsAi: null,
      error:
        'GEMINI_API_KEY is not configured. Please add a valid Gemini API key in Settings > Secrets.',
    };
  }
  if (!cachedTtsAi) {
    cachedTtsAi = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return { ttsAi: cachedTtsAi, error: null };
}

function getAllProducts(): ProductRow[] {
  return db.prepare('SELECT * FROM products ORDER BY id DESC').all() as unknown as ProductRow[];
}

const app = express();
app.use(express.json({ limit: '4mb' })); // Vercel caps request bodies at 4.5 MB

app.get('/api/dashboard', (_req: Request, res: Response) => {
  const products = getAllProducts();
  const categories = Array.from(
    new Set(products.map((p) => p.category.trim()).filter(Boolean))
  ).sort();
  const aiRow = db.prepare('SELECT COUNT(*) AS cnt FROM generated_contents').get() as {
    cnt: number;
  };
  const activities = db
    .prepare('SELECT * FROM activity_logs ORDER BY id DESC LIMIT 8')
    .all() as unknown as ActivityRow[];
  const catalogValue = products.reduce((sum, p) => sum + Number(p.price || 0), 0);

  res.json({
    stats: {
      total_products: products.length,
      total_categories: categories.length,
      ai_generated_count: aiRow.cnt,
      catalog_value: Math.round(catalogValue * 100) / 100,
    },
    categories,
    products,
    recent_activities: activities,
  });
});

app.get('/api/products', (req: Request, res: Response) => {
  const search = String(req.query.search || '').trim();
  const category = String(req.query.category || '').trim();

  let sql = 'SELECT * FROM products WHERE 1=1';
  const params: Array<string> = [];

  if (category && category.toLowerCase() !== 'all') {
    sql += ' AND category = ?';
    params.push(category);
  }
  if (search) {
    const like = `%${search}%`;
    sql +=
      ' AND (name LIKE ? OR category LIKE ? OR description LIKE ? OR name_kn LIKE ? OR name_hi LIKE ?)';
    params.push(like, like, like, like, like);
  }
  sql += ' ORDER BY id DESC';

  const products = db.prepare(sql).all(...params) as unknown as ProductRow[];
  res.json({ products });
});

app.post('/api/products', (req: Request, res: Response) => {
  const body = req.body || {};
  const name = String(body.name || '').trim();
  const category = String(body.category || '').trim();
  const description = String(body.description || '').trim();
  const imageUrl =
    String(body.image_url || '').trim() ||
    '';
  const language = String(body.language || 'en').trim();
  const price = Number(body.price);

  if (!name || !category || !Number.isFinite(price) || price <= 0) {
    res.status(400).json({
      error: 'Product name, category, and a positive price are required.',
    });
    return;
  }

  const result = db
    .prepare(
      'INSERT INTO products (name, category, price, description, image_url) VALUES (?, ?, ?, ?, ?)'
    )
    .run(name, category, Math.round(price * 100) / 100, description, imageUrl);

  const product = db
    .prepare('SELECT * FROM products WHERE id = ?')
    .get(Number(result.lastInsertRowid)) as unknown as ProductRow;

  logActivity('Product Added', `Added "${name}" (₹${price.toLocaleString('en-IN')}) in ${category}.`, language);
  res.status(201).json({ product });
});

app.put('/api/products/:id', (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as unknown as
    | ProductRow
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }

  const body = req.body || {};
  const name = String(body.name ?? existing.name).trim();
  const category = String(body.category ?? existing.category).trim();
  const description = String(body.description ?? existing.description).trim();
  const imageUrl = String(body.image_url ?? existing.image_url).trim() || existing.image_url;
  const language = String(body.language || 'en').trim();
  const price = Number(body.price ?? existing.price);

  if (!name || !category || !Number.isFinite(price) || price <= 0) {
    res.status(400).json({
      error: 'Product name, category, and a positive price are required.',
    });
    return;
  }

  const textChanged = name !== existing.name || description !== existing.description;
  const nameKn = textChanged ? '' : existing.name_kn;
  const descKn = textChanged ? '' : existing.description_kn;
  const nameHi = textChanged ? '' : existing.name_hi;
  const descHi = textChanged ? '' : existing.description_hi;

  db.prepare(
    `UPDATE products
     SET name = ?, category = ?, price = ?, description = ?, image_url = ?,
         name_kn = ?, description_kn = ?, name_hi = ?, description_hi = ?
     WHERE id = ?`
  ).run(
    name,
    category,
    Math.round(price * 100) / 100,
    description,
    imageUrl,
    nameKn,
    descKn,
    nameHi,
    descHi,
    id
  );

  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as unknown as ProductRow;
  logActivity('Product Updated', `Updated "${name}" (₹${price.toLocaleString('en-IN')}).`, language);
  res.json({ product });
});

app.delete('/api/products/:id', (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as unknown as
    | ProductRow
    | undefined;
  if (!existing) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }

  db.prepare('DELETE FROM products WHERE id = ?').run(id);
  logActivity('Product Deleted', `Removed "${existing.name}" from catalog.`, 'en');
  res.json({ message: 'Product deleted successfully.' });
});

async function translateProductWithGemini(
  ai: GoogleGenAI,
  name: string,
  description: string,
  targetLang: string
): Promise<{ name: string; description: string }> {
  const langName = LANGUAGE_NAMES[targetLang] || 'English';
  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: JSON.stringify({ name, description }),
    config: {
      systemInstruction: `You are a professional retail and luxury fashion translator. Translate the provided product name and description accurately into ${langName}, keeping fashion craftsmanship tone natural. Return JSON only.`,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: `Product name in ${langName}` },
          description: { type: Type.STRING, description: `Product description in ${langName}` },
        },
        required: ['name', 'description'],
      },
    },
  });

  const parsed = JSON.parse((response.text || '{}').trim()) as {
    name?: string;
    description?: string;
  };
  return {
    name: (parsed.name || name).trim(),
    description: (parsed.description || description).trim(),
  };
}

app.post('/api/products/:id/translate', async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as unknown as
    | ProductRow
    | undefined;
  if (!product) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }

  const targetLang = String(req.body?.language || 'kn').trim();
  if (targetLang !== 'kn' && targetLang !== 'hi') {
    res.status(400).json({ error: 'Target language must be Kannada (kn) or Hindi (hi).' });
    return;
  }

  const { ai, error } = getGeminiClient();
  if (!ai) {
    res.status(503).json({ error });
    return;
  }

  try {
    const translated = await translateProductWithGemini(
      ai,
      product.name,
      product.description,
      targetLang
    );

    if (targetLang === 'kn') {
      db.prepare('UPDATE products SET name_kn = ?, description_kn = ? WHERE id = ?').run(
        translated.name,
        translated.description,
        id
      );
    } else {
      db.prepare('UPDATE products SET name_hi = ?, description_hi = ? WHERE id = ?').run(
        translated.name,
        translated.description,
        id
      );
    }

    const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(id) as unknown as ProductRow;
    logActivity(
      'Product Translated',
      `Translated "${product.name}" to ${LANGUAGE_NAMES[targetLang]} and saved.`,
      targetLang
    );
    res.json({ product: updated });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Translation request failed.';
    res.status(502).json({ error: `Gemini translation error: ${msg}` });
  }
});

app.post('/api/products/translate-all', async (req: Request, res: Response) => {
  const targetLang = String(req.body?.language || 'kn').trim();
  if (targetLang !== 'kn' && targetLang !== 'hi') {
    res.status(400).json({ error: 'Select Kannada or Hindi to translate products.' });
    return;
  }

  const { ai, error } = getGeminiClient();
  if (!ai) {
    res.status(503).json({ error });
    return;
  }

  const products = getAllProducts();
  let translatedCount = 0;

  try {
    for (const product of products) {
      const hasTranslation =
        targetLang === 'kn' ? Boolean(product.name_kn.trim()) : Boolean(product.name_hi.trim());
      if (hasTranslation) continue;

      const translated = await translateProductWithGemini(
        ai,
        product.name,
        product.description,
        targetLang
      );

      if (targetLang === 'kn') {
        db.prepare('UPDATE products SET name_kn = ?, description_kn = ? WHERE id = ?').run(
          translated.name,
          translated.description,
          product.id
        );
      } else {
        db.prepare('UPDATE products SET name_hi = ?, description_hi = ? WHERE id = ?').run(
          translated.name,
          translated.description,
          product.id
        );
      }
      translatedCount += 1;
    }

    if (translatedCount > 0) {
      logActivity(
        'Catalog Translated',
        `Translated ${translatedCount} item(s) into ${LANGUAGE_NAMES[targetLang]}.`,
        targetLang
      );
    }
    res.json({ translated_count: translatedCount, products: getAllProducts() });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Batch translation failed.';
    res.status(502).json({ error: `Gemini translation error: ${msg}` });
  }
});

app.post('/api/marketing/generate', async (req: Request, res: Response) => {
  const productId = Number(req.body?.product_id);
  const language = String(req.body?.language || 'en').trim();
  const safeLang = LANGUAGE_NAMES[language] ? language : 'en';
  const targetLangName = LANGUAGE_NAMES[safeLang];

  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(productId) as unknown as
    | ProductRow
    | undefined;
  if (!product) {
    res.status(400).json({ error: 'Please select a valid product.' });
    return;
  }

  const { ai, error } = getGeminiClient();
  if (!ai) {
    res.status(503).json({ error });
    return;
  }

  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: `Generate a complete retail marketing kit in ${targetLangName} for:
Product Name: ${product.name}
Category: ${product.category}
Price: ₹${product.price}
Existing Details: ${product.description}

Keep all 5 fields tailored to this exact item and price.`,
      config: {
        systemInstruction: `You are a senior retail and luxury fashion marketing copywriter for Aura Atelier. Write ALL output fields naturally in ${targetLangName}. Return structured JSON only.`,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            product_description: {
              type: Type.STRING,
              description: `Refined 2-3 sentence boutique product description in ${targetLangName}.`,
            },
            instagram_caption: {
              type: Type.STRING,
              description: `Engaging Instagram caption with call-to-action in ${targetLangName}.`,
            },
            hashtags: {
              type: Type.STRING,
              description: '8 to 10 relevant fashion and retail hashtags separated by spaces.',
            },
            promotional_message: {
              type: Type.STRING,
              description: `Short WhatsApp/SMS broadcast promotional message in ${targetLangName}.`,
            },
            discount_suggestion: {
              type: Type.STRING,
              description: `Practical seasonal or bundle discount offer tailored to ₹${product.price} in ${targetLangName}.`,
            },
          },
          required: [
            'product_description',
            'instagram_caption',
            'hashtags',
            'promotional_message',
            'discount_suggestion',
          ],
        },
      },
    });

    const parsed = JSON.parse((response.text || '{}').trim()) as Partial<GeneratedRow>;
    const insertResult = db
      .prepare(
        `INSERT INTO generated_contents
         (product_id, language, product_description, instagram_caption, hashtags, promotional_message, discount_suggestion)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        product.id,
        safeLang,
        String(parsed.product_description || '').trim(),
        String(parsed.instagram_caption || '').trim(),
        String(parsed.hashtags || '').trim(),
        String(parsed.promotional_message || '').trim(),
        String(parsed.discount_suggestion || '').trim()
      );

    const content = db
      .prepare('SELECT * FROM generated_contents WHERE id = ?')
      .get(Number(insertResult.lastInsertRowid)) as unknown as GeneratedRow;

    logActivity(
      'AI Marketing Generated',
      `Created campaign kit for "${product.name}" (${safeLang.toUpperCase()}).`,
      safeLang
    );
    res.json({ content, product });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Marketing generation failed.';
    res.status(502).json({ error: `Gemini API error: ${msg}` });
  }
});

app.get('/api/marketing/history', (_req: Request, res: Response) => {
  const history = db
    .prepare(
      `SELECT g.*, p.name AS product_name
       FROM generated_contents g
       LEFT JOIN products p ON p.id = g.product_id
       ORDER BY g.id DESC
       LIMIT 6`
    )
    .all() as unknown as GeneratedRow[];
  res.json({ history });
});

app.post('/api/chat', async (req: Request, res: Response) => {
  const message = String(req.body?.message || '').trim();
  const language = String(req.body?.language || 'en').trim();
  const safeLang = LANGUAGE_NAMES[language] ? language : 'en';
  const targetLangName = LANGUAGE_NAMES[safeLang];

  if (!message) {
    res.status(400).json({ error: 'Please enter a message.' });
    return;
  }

  const { ai, error } = getGeminiClient();
  if (!ai) {
    res.status(503).json({ error });
    return;
  }

  const catalog = getAllProducts();
  const tokens = message
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length >= 3)
    .slice(0, 5);

  let matchedProducts: ProductRow[] = [];
  if (tokens.length > 0) {
    const clauses = tokens.map(
      () => '(LOWER(name) LIKE ? OR LOWER(category) LIKE ? OR LOWER(description) LIKE ?)'
    );
    const params: Array<string> = [];
    for (const tok of tokens) {
      const pattern = `%${tok}%`;
      params.push(pattern, pattern, pattern);
    }
    matchedProducts = db
      .prepare(`SELECT * FROM products WHERE ${clauses.join(' OR ')}`)
      .all(...params) as unknown as ProductRow[];
  }

  const catalogText =
    catalog.length > 0
      ? catalog
          .map(
            (p) =>
              `- ID ${p.id}: ${p.name} | Category: ${p.category} | Price: ₹${p.price} | Details: ${p.description}`
          )
          .join('\n')
      : 'The store currently has 0 products in SQLite.';

  const searchHint =
    matchedProducts.length > 0
      ? `\nDirect SQLite keyword matches for this query:\n${matchedProducts
          .map((m) => `* ${m.name} (₹${m.price})`)
          .join('\n')}`
      : '';

  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: message,
      config: {
        systemInstruction: `You are ShopMate AI, the retail & fashion store assistant for Aura Atelier.
Always respond naturally and clearly in ${targetLangName}.
STRICT DATABASE GROUNDING RULES:
1. Only cite product names, categories, and exact prices present in the LIVE SQLITE STORE CATALOG below.
2. NEVER invent products, stock counts, sizes, colors, or prices not explicitly in the catalog.
3. If the user asks about a product not found in the catalog, clearly state it is not currently in the store inventory and suggest relevant items from the catalog instead.
4. When asked for marketing suggestions, propose concrete promotions, bundles, or captions specifically using the real catalog items.

LIVE SQLITE STORE CATALOG:
${catalogText}${searchHint}`,
      },
    });

    const reply = (response.text || '').trim();
    if (!reply) {
      res.status(502).json({ error: 'Received an empty response from Gemini.' });
      return;
    }

    logActivity('AI Chatbot Query', `Answered: "${message.slice(0, 64)}"`, safeLang);
    res.json({ reply, catalog_count: catalog.length });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Chatbot request failed.';
    res.status(502).json({ error: `Gemini chatbot error: ${msg}` });
  }
});

app.post('/api/audio/transcribe', async (req: Request, res: Response) => {
  const audioBase64 = String(req.body?.audioBase64 || '').trim();
  const mimeType = String(req.body?.mimeType || 'audio/webm').trim();
  const language = String(req.body?.language || 'en').trim();
  const safeLang = LANGUAGE_NAMES[language] ? language : 'en';
  const targetLangName = LANGUAGE_NAMES[safeLang];

  if (!audioBase64) {
    res.status(400).json({ error: 'No audio recording received.' });
    return;
  }

  const { ai, error } = getGeminiClient();
  if (!ai) {
    res.status(503).json({ error });
    return;
  }

  try {
    const response = await ai.models.generateContent({
      model: TRANSCRIBE_MODEL,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType,
              data: audioBase64,
            },
          },
          {
            text: `Transcribe the spoken retail store question accurately in ${targetLangName} script. Output only the clean spoken sentence with no extra commentary.`,
          },
        ],
      },
    });

    const text = (response.text || '').trim();
    if (!text) {
      res.status(422).json({ error: 'Could not detect clear speech. Please speak again.' });
      return;
    }

    res.json({ text });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Audio transcription failed.';
    res.status(502).json({ error: `Gemini transcription error: ${msg}` });
  }
});

app.post('/api/audio/speak', async (req: Request, res: Response) => {
  const text = String(req.body?.text || '').trim();
  const language = String(req.body?.language || 'en').trim();
  const safeLang = LANGUAGE_NAMES[language] ? language : 'en';
  const targetLangName = LANGUAGE_NAMES[safeLang];

  if (!text) {
    res.status(400).json({ error: 'No text provided for speech synthesis.' });
    return;
  }

  const { ttsAi, error } = getTtsClient();
  if (!ttsAi) {
    res.status(503).json({ error });
    return;
  }

  try {
    const response = await ttsAi.models.generateContent({
      model: TTS_MODEL,
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: text.slice(0, 1200),
              speechMetadata: {
                style: `Warm, clear, friendly ${targetLangName} retail store assistant`,
              },
            },
          ],
        },
      ],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      res.status(502).json({ error: 'Speech audio was not returned by Gemini.' });
      return;
    }

    res.json({ audioBase64: base64Audio, mimeType: 'audio/wav' });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Speech synthesis failed.';
    res.status(502).json({ error: `Gemini speech error: ${msg}` });
  }
});

async function startServer(): Promise<void> {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`ShopMate AI server listening on http://0.0.0.0:${port}`);
  });
}

// On Vercel, api/index.ts imports this app as a serverless function, so no listen() there.
if (!IS_VERCEL) {
  startServer().catch((err) => {
    console.error('Failed to start ShopMate AI server:', err);
    process.exit(1);
  });
}

export default app;
