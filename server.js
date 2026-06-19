/**
 * DocVault — Express Backend Server
 * -----------------------------------
 * Setup:
 *   npm install
 *   cp .env.example .env
 *   node server.js        (production)
 *   npm run dev           (development with auto-reload)
 *
 * API Endpoints:
 *   POST   /api/upload        — Upload one or more files
 *   GET    /api/documents     — List all uploaded documents (?q= for search)
 *   GET    /api/documents/:id — Download a specific file
 *   DELETE /api/documents/:id — Delete a specific file
 */

require('dotenv').config({ path: '.env' });

const express = require('express');
const multer  = require('multer');
const cors    = require('cors');
const path    = require('path');
const fs      = require('fs');
const crypto  = require('crypto');

const app  = express();
const PORT = process.env.PORT || 3000;
const MAX_MB = parseInt(process.env.MAX_FILE_SIZE_MB || '50', 10);

/* ── DIRECTORIES ── */
const UPLOAD_DIR = path.join(__dirname, 'uploads');
const META_FILE  = path.join(__dirname, 'documents.json');

if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

/* ── METADATA STORE ── */
function loadMeta() {
  try { return JSON.parse(fs.readFileSync(META_FILE, 'utf8')); }
  catch { return []; }
}

function saveMeta(docs) {
  fs.writeFileSync(META_FILE, JSON.stringify(docs, null, 2));
}

/* ── MULTER CONFIG ── */
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename:    (req, file, cb) => {
    const id  = crypto.randomBytes(8).toString('hex');
    const ext = path.extname(file.originalname);
    cb(null, `${id}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_MB * 1024 * 1024 },
});

/* ── MIDDLEWARE ── */
app.use(cors());
app.use(express.json());

// Serve the frontend from /public
app.use(express.static(path.join(__dirname, 'public')));

/* ── API ROUTES ── */

// Upload files (up to 20 at once)
app.post('/api/upload', upload.array('files', 20), (req, res) => {
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ error: 'No files provided.' });
  }

  const docs = loadMeta();

  const uploaded = req.files.map(file => {
    const id = path.basename(file.filename, path.extname(file.filename));
    const doc = {
      id,
      name:     file.originalname,
      filename: file.filename,
      size:     file.size,
      type:     file.mimetype,
      date:     new Date().toISOString(),
    };
    docs.unshift(doc);
    return doc;
  });

  saveMeta(docs);

  // Return docs without exposing internal disk filenames
  res.json({ uploaded: uploaded.map(({ filename, ...rest }) => rest) });
});

// List all documents
app.get('/api/documents', (req, res) => {
  const docs = loadMeta();
  const q    = (req.query.q || '').toLowerCase();
  const list = q ? docs.filter(d => d.name.toLowerCase().includes(q)) : docs;
  res.json(list.map(({ filename, ...rest }) => rest));
});

// Download a specific document
app.get('/api/documents/:id', (req, res) => {
  const docs = loadMeta();
  const doc  = docs.find(d => d.id === req.params.id);
  if (!doc) return res.status(404).json({ error: 'Document not found.' });

  const filePath = path.join(UPLOAD_DIR, doc.filename);
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: 'File missing on disk.' });
  }

  res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(doc.name)}"`);
  res.setHeader('Content-Type', doc.type || 'application/octet-stream');
  fs.createReadStream(filePath).pipe(res);
});

// Delete a document
app.delete('/api/documents/:id', (req, res) => {
  let docs = loadMeta();
  const doc = docs.find(d => d.id === req.params.id);
  if (!doc) return res.status(404).json({ error: 'Document not found.' });

  const filePath = path.join(UPLOAD_DIR, doc.filename);
  try {
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  } catch (e) {
    console.error('Could not delete file from disk:', e.message);
  }

  docs = docs.filter(d => d.id !== req.params.id);
  saveMeta(docs);

  res.json({ deleted: req.params.id });
});

// Catch-all: serve frontend for any unmatched route (SPA support)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

/* ── START ── */
app.listen(PORT, () => {
  console.log(`\n  ✓ DocVault server running`);
  console.log(`  → http://localhost:${PORT}\n`);
});
