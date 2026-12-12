# Pokémon Champions — Reg M-D Command Center

A complete, zero-cost static web app with **Live Battle Team Preview Co-Pilot**, **Meta Hub & Popular Teams**, **66 SP Champions Team Builder**, **Doubles Damage Calculator**, and **Automated Weekly Meta Updates** via GitHub Actions + Netlify / GitHub Pages.

## 1. Run Locally
```bash
npm install
npm run dev
```

## 2. Deploy Free on Netlify (Auto-Updates Every Week)
1. Create a new GitHub repository and push this folder:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Pokemon Champions Command Center"
   git branch -M main
   git remote add origin https://github.com/<your-username>/pokemon-champions-hub.git
   git push -u origin main
   ```
2. Go to **app.netlify.com** → **Add new site** → **Import an existing project** → pick your GitHub repo.
3. Netlify reads `netlify.toml` automatically:
   - Build command: `npm run build`
   - Publish directory: `dist`
4. Click **Deploy site**.

## 3. How Weekly Meta & Matchup Updates Work
- `.github/workflows/weekly-meta-update.yml` runs automatically **every Monday at 06:00 UTC**.
- You can also trigger an update anytime from GitHub → **Actions** → **Weekly Meta & Matchup Update** → **Run workflow** (and switch `regulation` / `format_hint` when Reg M-E launches!).
- `scripts/update_meta.py` fetches:
  1. Latest monthly Smogon Champions chaos usage JSON (`smogon.com/stats/YYYY-MM/chaos/gen9championsvgc2026regmd-*.json`).
  2. Latest Limitless Play public tournament standings & winning teams (`play.limitlesstcg.com/api/tournaments`).
- When `public/data/meta.json` changes, GitHub Actions commits to `main`, which automatically triggers a fresh Netlify production deploy (~4 deploys/month = ~60 Netlify credits, well under Netlify's 300-credit free tier).

## 4. Alternative: 100% Free Hosting on GitHub Pages
If you prefer zero credit limits:
1. Go to GitHub repo **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. `.github/workflows/deploy-gh-pages.yml` is already included and deploys automatically on every push (including weekly meta commits).

## 5. Free Query Hub & Mid-Match Quick Ask (`Ctrl+K`)
- **Zero-Cost Universal Lookup:** Query any of the 900+ moves (power, accuracy, priority, PP, target, secondary effect), 300+ abilities, 1,000+ items, or Pokémon directly via free CORS-enabled **PokéAPI v2** with local browser caching.
- **Champions Dec 2026 Patch Overlays:** Automatically highlights Champions-specific changes (e.g., Rock Slide 95% Acc / 20% Flinch, Flash Fire persisting through Mega, Stalwart bypassing Substitute, Water Compaction Mega Heatran, Special Order Mega Tatsugiri, Contrary Mega Staraptor, Fairy Aura Mega Floette).
- **Offline Doubles Reference:** Instant cheat-sheets for Stat Points (66/32), Priority Brackets, Spread 0.75× math, Weather, Terrain, Status, Trick Room, and Commander.
- **Optional Free AI Mode:** Paste your own free Google AI Studio Gemini key (stored only in your browser's `localStorage`) for open-ended multi-interaction rulings anytime.
