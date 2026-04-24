# Laptop Price Finder Azerbaijan

A Next.js full-stack application that aggregates and compares laptop prices from 6 Azerbaijani stores: kontakt.az, bakuelectronics.az, irshad.az, notebooks.az, gamenotebaku.az, and deltastore.az.

## Features

- **Bilingual**: Azerbaijani and English
- **Search**: Full-text search across product names
- **Filters**: Brand, price range
- **Sort**: Cheapest first, most expensive, newest, A-Z
- **Price comparison**: Same model shown across multiple stores
- **Auto-sync**: Scrapers run daily via Vercel cron

## Tech Stack

- **Frontend**: Next.js 16 + TypeScript + Tailwind CSS v3
- **Backend**: Next.js API Routes (serverless)
- **Database**: Vercel Postgres + Prisma 5
- **Scraping**: Puppeteer + Cheerio
- **Hosting**: Vercel (free tier)

## Setup

### 1. Clone and install

```bash
npm install
```

### 2. Database setup

Create a free Vercel Postgres database:
1. Go to vercel.com → New Project → Storage → Create Postgres
2. Copy the `DATABASE_URL` connection string
3. Update `.env`:

```env
DATABASE_URL="postgresql://user:password@host:5432/laptop_price_finder?sslmode=require"
```

### 3. Generate Prisma client

```bash
npx prisma generate
npx prisma db push
```

### 4. Run the scraper (one-time populate)

```bash
curl -X POST http://localhost:3000/api/scrape
```

Or scrape individual stores:
```bash
curl -X POST http://localhost:3000/api/scrape -H "Content-Type: application/json" -d '{"store":"kontakt"}'
```

### 5. Run dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Deployment

### Vercel (Recommended)

1. Push to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   ```

2. Connect to Vercel:
   - Import from GitHub
   - Add Vercel Postgres integration
   - `DATABASE_URL` is auto-set

3. Run initial setup:
   ```bash
   npx prisma migrate deploy
   ```

4. Trigger first scrape:
   ```bash
   curl -X POST https://your-project.vercel.app/api/scrape
   ```

## Environment Variables

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | PostgreSQL connection string |
| `NEXT_PUBLIC_SITE_URL` | Site URL (default: http://localhost:3000) |

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/products` | GET | List products with filters |
| `/api/scrape` | POST | Trigger scraper (all or single store) |
| `/api/stores` | GET | List all stores |

### Products API Parameters

```
GET /api/products?search=asus&brand=Asus&minPrice=1000&maxPrice=5000&sort=cheapest&page=1&limit=24
```

### Scrape API

```bash
POST /api/scrape
# Body: { "store": "kontakt" }  // optional, scrapes all if omitted
```

## Project Structure

```
laptop-price-finder/
├── prisma/schema.prisma      # Database schema
├── src/
│   ├── app/
│   │   ├── az/               # Azerbaijani pages
│   │   ├── en/               # English pages
│   │   └── api/              # API routes
│   ├── components/           # React components
│   ├── lib/
│   │   ├── scrapers/         # Store scrapers
│   │   ├── prisma.ts         # DB client
│   │   └── normalize.ts      # Product normalization
│   └── i18n/                 # Translations
├── vercel.json               # Cron config
└── tailwind.config.js
```

## Scraping Notes

- Scraper runs daily at 8:00 AM (UTC) via Vercel cron
- Each store scrapes in sequence to respect rate limits
- Products with invalid specs (extraction failed) are excluded
- Out-of-stock products are not stored (only in-stock prices)
- Vercel free tier: cron max 10s execution; scraper may need multiple cron jobs or background processing

## Troubleshooting

**Build fails on Node.js v24?**
The Prisma WASM has a known issue on Node.js v24. Use `ignoreBuildErrors: true` in next.config.ts (already configured).

**Scrapers return no results?**
Store HTML structures change frequently. Inspect the HTML output and update CSS selectors in the scraper files.

**Puppeteer timeout?**
Increase timeout in `src/lib/scrapers/puppeteer.ts` or switch to fetch-based scraping for simpler sites.