# DocVault 📁

A clean, full-stack document management web app. Upload, preview, search, and download files — all in one place.

![DocVault Preview](https://via.placeholder.com/800x400?text=DocVault+Preview)

## Features

- 📤 **Upload** — drag-and-drop or click to upload any file type (up to 50MB, up to 20 at once)
- 📄 **Preview** — inline preview for PDFs, images, and plain text files
- 🔍 **Search** — instantly filter your documents by name
- ⬇️ **Download** — one-click download for any file
- 🗑️ **Delete** — remove files with confirmation
- 💾 **Persistent storage** — files saved on the server, survive restarts

## Tech Stack

| Layer    | Technology                        |
|----------|-----------------------------------|
| Frontend | Vanilla HTML, CSS, JavaScript     |
| Backend  | Node.js + Express                 |
| Uploads  | Multer (disk storage)             |
| Metadata | JSON file (`documents.json`)      |

## Project Structure

```
docvault/
├── public/
│   └── index.html      # Frontend (served statically)
├── uploads/            # Uploaded files (auto-created, git-ignored)
├── server.js           # Express backend + REST API
├── documents.json      # Document metadata (auto-created, git-ignored)
├── package.json
├── .env.example
└── .gitignore
```

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/docvault.git
cd docvault
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment

```bash
cp .env.example .env
# Edit .env if needed (default port is 3000)
```

### 4. Start the server

```bash
# Production
npm start

# Development (auto-reload on file changes)
npm run dev
```

### 5. Open in your browser

```
http://localhost:3000
```

## API Reference

| Method   | Endpoint               | Description                          |
|----------|------------------------|--------------------------------------|
| `POST`   | `/api/upload`          | Upload files (form-data `files[]`)   |
| `GET`    | `/api/documents`       | List all documents (`?q=` for search)|
| `GET`    | `/api/documents/:id`   | Download a specific file             |
| `DELETE` | `/api/documents/:id`   | Delete a specific file               |

### Example: Upload via cURL

```bash
curl -X POST http://localhost:3000/api/upload \
  -F "files=@/path/to/your/file.pdf"
```

### Example: List documents

```bash
curl http://localhost:3000/api/documents
```

### Example: Search documents

```bash
curl "http://localhost:3000/api/documents?q=report"
```

### Example: Download a file

```bash
curl -O -J http://localhost:3000/api/documents/YOUR_FILE_ID
```

## Deployment

### Deploy to Render

1. Push this repo to GitHub
2. Go to [render.com](https://render.com) → **New Web Service**
3. Connect your GitHub repo
4. Set **Build Command**: `npm install`
5. Set **Start Command**: `npm start`
6. Add environment variable: `PORT=10000`
7. Click **Deploy**

### Deploy to Railway

1. Push this repo to GitHub
2. Go to [railway.app](https://railway.app) → **New Project → Deploy from GitHub**
3. Select your repo — Railway auto-detects Node.js
4. Done! Railway sets `PORT` automatically.

> ⚠️ **Note:** The `uploads/` folder is ephemeral on most free hosting platforms. For persistent storage in production, integrate a service like [Cloudinary](https://cloudinary.com), [AWS S3](https://aws.amazon.com/s3/), or [Supabase Storage](https://supabase.com/storage).

## Environment Variables

| Variable          | Default | Description                    |
|-------------------|---------|--------------------------------|
| `PORT`            | `3000`  | Port the server listens on     |
| `MAX_FILE_SIZE_MB`| `50`    | Maximum upload size in MB      |

## License

MIT
