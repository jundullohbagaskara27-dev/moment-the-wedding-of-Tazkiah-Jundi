import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, 'data');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const DB_FILE = path.join(DATA_DIR, 'db.json');

interface EventConfig {
  coupleNames: string;
  monogram: string;
  subtitle: string;
  eventDate: string;
  venue: string;
  coverPhotoUrl: string | null;
  qrCardShape: 'klasik-emas' | 'arch-kubah' | 'modern' | 'kartu-meja';
  qrCardColor: 'maroon' | 'pink-nude' | 'floral' | 'emerald' | 'navy' | 'hitam' | 'cream';
}

interface GuestSubmission {
  id: string;
  guestName: string;
  wish: string;
  framedImageUrl: string;
  filterId: string;
  frameThemeId: string;
  layoutMode?: string;
  voiceNoteUrl: string | null;
  voiceDurationSec: number;
  createdAt: string;
}

interface DatabaseShape {
  config: EventConfig;
  submissions: GuestSubmission[];
}

const DEFAULT_DB: DatabaseShape = {
  config: {
    coupleNames: 'Tazkiah & Jundi',
    monogram: 'T & J',
    subtitle: 'Abadikan momen berharga ini bersama kami',
    eventDate: '26 Desember 2026',
    venue: 'The Wedding Reception',
    coverPhotoUrl: null,
    qrCardShape: 'klasik-emas',
    qrCardColor: 'maroon',
  },
  submissions: [],
};

function ensureStorage() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify(DEFAULT_DB, null, 2), 'utf8');
  }
}

function readDb(): DatabaseShape {
  ensureStorage();
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<DatabaseShape>;
    return {
      config: { ...DEFAULT_DB.config, ...(parsed.config || {}) },
      submissions: Array.isArray(parsed.submissions) ? parsed.submissions : [],
    };
  } catch {
    return structuredClone(DEFAULT_DB);
  }
}

function writeDb(data: DatabaseShape) {
  ensureStorage();
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function saveDataUrlToUpload(dataUrl: string, prefix: string): string | null {
  const match = dataUrl.match(/^data:([a-zA-Z0-9/+.-]+)(?:;[^,]*)?;base64,(.+)$/);
  if (!match) return null;

  const mime = match[1].toLowerCase();
  const base64Data = match[2];

  let ext = 'bin';
  if (mime.includes('png')) ext = 'png';
  else if (mime.includes('jpeg') || mime.includes('jpg')) ext = 'jpg';
  else if (mime.includes('webp')) ext = 'webp';
  else if (mime.includes('webm')) ext = 'webm';
  else if (mime.includes('mp4') || mime.includes('m4a')) ext = 'm4a';
  else if (mime.includes('ogg')) ext = 'ogg';
  else if (mime.includes('wav')) ext = 'wav';

  const id = crypto.randomUUID();
  const filename = `${prefix}-${id}.${ext}`;
  const filePath = path.join(UPLOADS_DIR, filename);
  fs.writeFileSync(filePath, Buffer.from(base64Data, 'base64'));
  return `/uploads/${filename}`;
}

async function startServer() {
  ensureStorage();

  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '25mb' }));

  app.use('/uploads', express.static(UPLOADS_DIR));

  app.get('/api/config', (_req, res) => {
    const db = readDb();
    res.json({ config: db.config });
  });

  app.put('/api/config', (req, res) => {
    const body = req.body as Partial<EventConfig & { coverPhotoDataUrl?: string | null }>;
    const db = readDb();

    if (typeof body.coupleNames === 'string' && body.coupleNames.trim()) {
      db.config.coupleNames = body.coupleNames.trim().slice(0, 80);
    }
    if (typeof body.monogram === 'string' && body.monogram.trim()) {
      db.config.monogram = body.monogram.trim().slice(0, 12);
    }
    if (typeof body.subtitle === 'string') {
      db.config.subtitle = body.subtitle.trim().slice(0, 140);
    }
    if (typeof body.eventDate === 'string') {
      db.config.eventDate = body.eventDate.trim().slice(0, 60);
    }
    if (typeof body.venue === 'string') {
      db.config.venue = body.venue.trim().slice(0, 100);
    }
    if (
      body.qrCardShape === 'klasik-emas' ||
      body.qrCardShape === 'arch-kubah' ||
      body.qrCardShape === 'modern' ||
      body.qrCardShape === 'kartu-meja'
    ) {
      db.config.qrCardShape = body.qrCardShape;
    }
    if (
      body.qrCardColor === 'maroon' ||
      body.qrCardColor === 'pink-nude' ||
      body.qrCardColor === 'floral' ||
      body.qrCardColor === 'emerald' ||
      body.qrCardColor === 'navy' ||
      body.qrCardColor === 'hitam' ||
      body.qrCardColor === 'cream'
    ) {
      db.config.qrCardColor = body.qrCardColor;
    }

    if (body.coverPhotoDataUrl === null) {
      db.config.coverPhotoUrl = null;
    } else if (typeof body.coverPhotoDataUrl === 'string' && body.coverPhotoDataUrl.startsWith('data:image/')) {
      const savedUrl = saveDataUrlToUpload(body.coverPhotoDataUrl, 'cover');
      if (savedUrl) {
        db.config.coverPhotoUrl = savedUrl;
      }
    }

    writeDb(db);
    res.json({ config: db.config });
  });

  app.get('/api/submissions', (_req, res) => {
    const db = readDb();
    res.json({ submissions: db.submissions });
  });

  app.post('/api/submissions', (req, res) => {
    const body = req.body as {
      guestName?: string;
      wish?: string;
      framedImageDataUrl?: string;
      filterId?: string;
      frameThemeId?: string;
      layoutMode?: string;
      voiceNoteDataUrl?: string | null;
      voiceDurationSec?: number;
    };

    const guestName = typeof body.guestName === 'string' ? body.guestName.trim() : '';
    if (!guestName) {
      res.status(400).json({ error: 'Nama Anda wajib diisi.' });
      return;
    }

    if (typeof body.framedImageDataUrl !== 'string' || !body.framedImageDataUrl.startsWith('data:image/')) {
      res.status(400).json({ error: 'Foto tidak valid.' });
      return;
    }

    const framedImageUrl = saveDataUrlToUpload(body.framedImageDataUrl, 'photo');
    if (!framedImageUrl) {
      res.status(400).json({ error: 'Gagal menyimpan berkas foto.' });
      return;
    }

    let voiceNoteUrl: string | null = null;
    if (typeof body.voiceNoteDataUrl === 'string' && body.voiceNoteDataUrl.startsWith('data:audio/')) {
      voiceNoteUrl = saveDataUrlToUpload(body.voiceNoteDataUrl, 'voice');
    }

    const submission: GuestSubmission = {
      id: crypto.randomUUID(),
      guestName: guestName.slice(0, 80),
      wish: typeof body.wish === 'string' ? body.wish.trim().slice(0, 500) : '',
      framedImageUrl,
      filterId: typeof body.filterId === 'string' ? body.filterId.slice(0, 30) : 'asli',
      frameThemeId: typeof body.frameThemeId === 'string' ? body.frameThemeId.slice(0, 30) : 'happy-wedding',
      layoutMode:
        body.layoutMode === 'grid-9-16' ||
        body.layoutMode === 'single-4-5' ||
        body.layoutMode === 'single-4-3'
          ? body.layoutMode
          : 'single-4-5',
      voiceNoteUrl,
      voiceDurationSec:
        typeof body.voiceDurationSec === 'number' && Number.isFinite(body.voiceDurationSec)
          ? Math.max(0, Math.round(body.voiceDurationSec))
          : 0,
      createdAt: new Date().toISOString(),
    };

    const db = readDb();
    db.submissions.unshift(submission);
    writeDb(db);

    res.status(201).json({ submission });
  });

  app.delete('/api/submissions/:id', (req, res) => {
    const id = req.params.id;
    const db = readDb();
    const target = db.submissions.find((item) => item.id === id);
    if (!target) {
      res.status(404).json({ error: 'Data tidak ditemukan.' });
      return;
    }

    db.submissions = db.submissions.filter((item) => item.id !== id);
    writeDb(db);

    const filesToDelete = [target.framedImageUrl, target.voiceNoteUrl].filter(
      (u): u is string => typeof u === 'string' && u.startsWith('/uploads/')
    );
    for (const rel of filesToDelete) {
      const fullPath = path.join(UPLOADS_DIR, path.basename(rel));
      if (fs.existsSync(fullPath)) {
        try {
          fs.unlinkSync(fullPath);
        } catch {
          // ignore cleanup failure
        }
      }
    }

    res.json({ ok: true });
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use('/moment-the-wedding-of-Tazkiah-Jundi', express.static(distDir));
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
