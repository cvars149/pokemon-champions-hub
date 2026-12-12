import React, { useState } from 'react';
import {
  Search, Sparkles, BookOpen, ExternalLink, Key, Shield,
  Zap, CheckCircle2, Info, Flame, Loader2, X
} from 'lucide-react';
import { TYPE_COLORS } from '../engine/battleEngine';
import { runFreeQuery, askGeminiFreeKey, MECHANICS_KB } from '../engine/queryEngine';

const GEMINI_KEY_STORAGE = 'champions_optional_gemini_key_v1';

const QUICK_EXAMPLES = [
  'Rock Slide',
  'Water Compaction',
  'Special Order',
  'Stalwart',
  'Flash Fire',
  'Mega Heatran weaknesses',
  'Priority brackets',
  'How do Stat Points work?',
  'Assault Vest',
  'Fake Out',
  'Unburden',
  'Spread move reduction',
];

function TypePill({ type }) {
  return (
    <span className={`px-1.5 py-0.5 text-[10px] font-semibold uppercase rounded border ${TYPE_COLORS[type] || 'bg-slate-800 text-slate-300 border-slate-700'}`}>
      {type}
    </span>
  );
}

export default function QueryHub({ pokedex, compact = false, onClose = null }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('auto');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [lastQuery, setLastQuery] = useState('');
  const [history, setHistory] = useState(['Rock Slide', 'Water Compaction', 'Priority brackets']);

  // Optional Free Gemini BYOK state
  const [geminiKey, setGeminiKey] = useState(() => localStorage.getItem(GEMINI_KEY_STORAGE) || '');
  const [showKeyBox, setShowKeyBox] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiAnswer, setAiAnswer] = useState('');
  const [aiError, setAiError] = useState('');

  const executeSearch = async (text = query, cat = category) => {
    const clean = text.trim();
    if (!clean) return;
    setQuery(clean);
    setLastQuery(clean);
    setLoading(true);
    setAiAnswer('');
    setAiError('');
    setHistory((prev) => [clean, ...prev.filter((h) => h.toLowerCase() !== clean.toLowerCase())].slice(0, 8));
    try {
      const out = await runFreeQuery(clean, cat, pokedex);
      setResults(out.results || []);
    } finally {
      setLoading(false);
    }
  };

  const handleAskAI = async () => {
    const qText = (query || lastQuery).trim();
    if (!qText) return;
    if (!geminiKey.trim()) {
      setShowKeyBox(true);
      return;
    }
    setAiLoading(true);
    setAiError('');
    try {
      const reply = await askGeminiFreeKey(qText, geminiKey.trim());
      setAiAnswer(reply);
    } catch (e) {
      setAiError(e.message);
    } finally {
      setAiLoading(false);
    }
  };

  const saveGeminiKey = (val) => {
    setGeminiKey(val);
    if (val.trim()) localStorage.setItem(GEMINI_KEY_STORAGE, val.trim());
    else localStorage.removeItem(GEMINI_KEY_STORAGE);
  };

  return (
    <div className={compact ? 'space-y-4' : 'space-y-5'}>
      {/* Header & Search Input */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-cyan-300 flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              Free Query Hub — Moves, Abilities, Items, Types & Champions Rules
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              100% free & instant: Offline Champions Reg M-D rules + Live PokéAPI v2 (all 900+ moves, 300+ abilities, 1,000+ Pokémon/items, zero API key needed).
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowKeyBox((s) => !s)}
              className={`px-2.5 py-1 text-[11px] rounded-lg border flex items-center gap-1.5 transition ${
                geminiKey
                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
              }`}
              title="Optional: Add your own free Google AI Studio key for open-ended AI answers"
            >
              <Key className="w-3 h-3" />
              {geminiKey ? 'Free AI Key Active' : 'Optional Free AI Key'}
            </button>
            {onClose && (
              <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-100">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Optional BYOK Free Gemini Config */}
        {showKeyBox && (
          <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-200">Optional: Bring Your Own Free Gemini API Key</span>
              <a
                href="https://aistudio.google.com/app/apikey"
                target="_blank"
                rel="noreferrer"
                className="text-cyan-400 hover:underline flex items-center gap-1"
              >
                Get free key at Google AI Studio <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <p className="text-slate-400 text-[11px]">
              Saved only in your browser&apos;s localStorage. Enables free-form Q&A for complex multi-interaction rulings (everything else works 100% free without a key!).
            </p>
            <div className="flex gap-2">
              <input
                type="password"
                value={geminiKey}
                onChange={(e) => saveGeminiKey(e.target.value)}
                placeholder="Paste AIza... key (optional)"
                className="flex-1 bg-slate-900 border border-slate-700 rounded px-2.5 py-1.5 font-mono text-xs"
              />
              {geminiKey && (
                <button
                  onClick={() => saveGeminiKey('')}
                  className="px-2.5 py-1 rounded bg-rose-500/15 text-rose-300 border border-rose-500/30"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        )}

        {/* Search Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            executeSearch(query, category);
          }}
          className="flex flex-wrap gap-2"
        >
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
            <input
              autoFocus={compact}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask anything: 'Rock Slide accuracy', 'how does Unburden work', 'Mega Heatran weaknesses', 'priority order'..."
              className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-cyan-400"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold text-xs flex items-center gap-1.5 transition"
          >
            {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
            Query
          </button>
          <button
            type="button"
            onClick={handleAskAI}
            disabled={aiLoading || (!query.trim() && !lastQuery)}
            className="px-3 py-2 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 text-purple-200 border border-purple-500/40 font-semibold text-xs flex items-center gap-1.5 transition"
            title="Ask Gemini Flash (uses your optional free key)"
          >
            {aiLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            Ask AI
          </button>
        </form>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          {[
            ['auto', 'Auto Detect'],
            ['move', 'Move'],
            ['ability', 'Ability'],
            ['item', 'Item'],
            ['pokemon', 'Pokémon'],
            ['mechanics', 'Doubles Rules'],
          ].map(([id, label]) => (
            <button
              key={id}
              onClick={() => {
                setCategory(id);
                if (query.trim()) executeSearch(query, id);
              }}
              className={`px-2.5 py-1 rounded-md border transition ${
                category === id
                  ? 'bg-cyan-500/20 text-cyan-200 border-cyan-500/40 font-semibold'
                  : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Quick Examples */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          <span className="text-[11px] text-slate-500 self-center mr-1">Try:</span>
          {QUICK_EXAMPLES.slice(0, compact ? 6 : 12).map((ex) => (
            <button
              key={ex}
              onClick={() => executeSearch(ex, 'auto')}
              className="px-2 py-0.5 text-[11px] rounded bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700/70 transition"
            >
              {ex}
            </button>
          ))}
        </div>
      </div>

      {/* Optional AI Answer Card */}
      {(aiAnswer || aiError) && (
        <div className={`rounded-xl p-4 border text-xs space-y-2 ${
          aiError ? 'bg-rose-950/30 border-rose-500/40 text-rose-200' : 'bg-purple-950/25 border-purple-500/40 text-slate-100'
        }`}>
          <div className="font-bold text-purple-300 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4" /> AI Ruling & Explanation (Gemini Flash Free Tier)
          </div>
          <div className="whitespace-pre-wrap leading-relaxed">{aiError || aiAnswer}</div>
        </div>
      )}

      {/* Structured Query Results */}
      {results.length > 0 && (
        <div className="space-y-3">
          {results.map((card, idx) => (
            <div key={idx} className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
              {/* MOVE CARD */}
              {card.kind === 'move' && (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        Move
                      </span>
                      <h3 className="text-base font-bold text-slate-100">{card.name}</h3>
                      <TypePill type={card.type} />
                      <span className="px-2 py-0.5 text-[10px] rounded bg-slate-800 text-slate-300 border border-slate-700">
                        {card.category}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-500">{card.source}</span>
                  </div>

                  {card.championsPatch && (
                    <div className="p-2.5 rounded-lg bg-amber-950/40 border border-amber-500/40 text-amber-200 text-xs flex items-center gap-2">
                      <Flame className="w-4 h-4 shrink-0 text-amber-400" />
                      <span><strong>Champions Patch Update:</strong> {card.championsPatch}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center">
                    {[
                      ['Base Power', card.power],
                      ['Accuracy', typeof card.accuracy === 'number' ? `${card.accuracy}%` : card.accuracy],
                      ['PP', card.pp],
                      ['Priority', card.priority > 0 ? `+${card.priority}` : card.priority],
                      ['Secondary %', card.effectChance ? `${card.effectChance}%` : '—'],
                    ].map(([label, val]) => (
                      <div key={label} className="bg-slate-950 border border-slate-800 rounded-lg p-2">
                        <div className="text-[10px] text-slate-400 uppercase">{label}</div>
                        <div className="font-mono font-bold text-sm text-emerald-300 mt-0.5">{val}</div>
                      </div>
                    ))}
                  </div>

                  <div className="text-xs text-cyan-300">
                    <strong>Targeting:</strong> {card.target}
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed">{card.effect || card.shortEffect}</p>
                </>
              )}

              {/* ABILITY CARD */}
              {card.kind === 'ability' && (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                        Ability
                      </span>
                      <h3 className="text-base font-bold text-slate-100">{card.name}</h3>
                    </div>
                    <span className="text-[11px] text-slate-500">{card.source}</span>
                  </div>

                  {card.championsPatch && (
                    <div className="p-2.5 rounded-lg bg-amber-950/40 border border-amber-500/40 text-amber-200 text-xs flex items-center gap-2">
                      <Flame className="w-4 h-4 shrink-0 text-amber-400" />
                      <span>{card.championsPatch}</span>
                    </div>
                  )}

                  <div className="text-sm font-medium text-emerald-300">{card.shortEffect}</div>
                  {card.effect !== card.shortEffect && (
                    <p className="text-xs text-slate-300 leading-relaxed">{card.effect}</p>
                  )}
                  {card.notableUsers?.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <span className="text-[11px] text-slate-400">Notable Users:</span>
                      {card.notableUsers.map((u) => (
                        <span key={u} className="px-2 py-0.5 text-[11px] rounded bg-slate-950 border border-slate-800 text-slate-200">
                          {u}
                        </span>
                      ))}
                    </div>
                  )}
                </>
              )}

              {/* ITEM CARD */}
              {card.kind === 'item' && (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {card.sprite && <img src={card.sprite} alt={card.name} className="w-6 h-6" />}
                      <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        Item
                      </span>
                      <h3 className="text-base font-bold text-slate-100">{card.name}</h3>
                      <span className="text-xs text-slate-400 capitalize">({card.category})</span>
                    </div>
                    <span className="text-[11px] text-slate-500">{card.source}</span>
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed">{card.effect || card.shortEffect}</p>
                </>
              )}

              {/* POKEMON CARD */}
              {card.kind === 'pokemon' && (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
                        Pokémon
                      </span>
                      <h3 className="text-base font-bold text-slate-100">{card.name}</h3>
                      {card.types.map((t) => <TypePill key={t} type={t} />)}
                      <span className="text-xs font-mono text-slate-400">BST {card.bst}</span>
                    </div>
                    <span className="text-[11px] text-slate-500">{card.source}</span>
                  </div>

                  <div className="text-xs text-slate-300">
                    <strong>Abilities:</strong> {card.abilities.join(' / ')} &nbsp;•&nbsp;
                    <strong>Lv.50 Speed (0 / 32 / +32 SP):</strong>{' '}
                    <span className="font-mono text-amber-300">
                      {card.speedRange.min} / {card.speedRange.maxNeutral} / {card.speedRange.maxPositive}
                    </span>
                  </div>

                  {/* Base Stat Bars */}
                  <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                    {Object.entries(card.base).map(([stat, val]) => (
                      <div key={stat} className="bg-slate-950 border border-slate-800 rounded-lg p-2">
                        <div className="flex justify-between text-[11px] font-mono">
                          <span className="uppercase text-slate-400">{stat}</span>
                          <span className="font-bold text-slate-100">{val}</span>
                        </div>
                        <div className="h-1.5 bg-slate-800 rounded-full mt-1 overflow-hidden">
                          <div
                            className={`h-full ${val >= 120 ? 'bg-emerald-400' : val >= 85 ? 'bg-cyan-400' : 'bg-amber-400'}`}
                            style={{ width: `${Math.min(100, (val / 180) * 100)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Weaknesses & Resistances */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <div className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 space-y-1.5">
                      <div className="font-semibold text-rose-300">Weaknesses</div>
                      <div className="flex flex-wrap gap-1">
                        {card.matchups.weak4.map((t) => <span key={t} className="px-1.5 py-0.5 rounded bg-rose-600/30 text-rose-200 border border-rose-500/50 text-[10px] font-bold">4× {t}</span>)}
                        {card.matchups.weak2.map((t) => <span key={t} className="px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-300 border border-rose-500/30 text-[10px]">2× {t}</span>)}
                      </div>
                    </div>
                    <div className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 space-y-1.5">
                      <div className="font-semibold text-emerald-300">Resistances & Immunities</div>
                      <div className="flex flex-wrap gap-1">
                        {card.matchups.immune.map((t) => <span key={t} className="px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-200 border border-cyan-500/40 text-[10px] font-bold">0× {t}</span>)}
                        {card.matchups.resistQuarter.map((t) => <span key={t} className="px-1.5 py-0.5 rounded bg-emerald-600/25 text-emerald-200 border border-emerald-500/40 text-[10px]">¼× {t}</span>)}
                        {card.matchups.resistHalf.map((t) => <span key={t} className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 text-[10px]">½× {t}</span>)}
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* TYPE CHECK CARD */}
              {card.kind === 'type-check' && (
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs text-slate-400">Type Effectiveness Check</div>
                    <div className="text-lg font-bold mt-0.5">{card.title}</div>
                    <div className="text-sm font-semibold text-emerald-300 mt-0.5">{card.verdict}</div>
                  </div>
                  <span className="text-[11px] text-slate-500">{card.source}</span>
                </div>
              )}

              {/* MECHANICS KB CARD */}
              {card.kind === 'mechanics' && (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                        Champions Rule
                      </span>
                      <h3 className="text-base font-bold text-slate-100">{card.title}</h3>
                    </div>
                    <span className="text-[11px] text-slate-500">{card.source}</span>
                  </div>
                  <p className="text-xs font-medium text-cyan-200">{card.summary}</p>
                  <ul className="space-y-1.5 text-xs text-slate-300 list-disc pl-5">
                    {card.details.map((line, i) => <li key={i}>{line}</li>)}
                  </ul>
                </>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Fallback Deep Links if user queried something unusual */}
      {lastQuery && !loading && results.length === 0 && (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3 text-xs">
          <div className="flex items-center gap-2 text-amber-300 font-semibold">
            <Info className="w-4 h-4" />
            No exact single Dex entry matched &ldquo;{lastQuery}&rdquo;.
          </div>
          <p className="text-slate-400">
            Try searching by exact move/ability/item name (e.g., <code className="text-cyan-300">Make It Rain</code>, <code className="text-cyan-300">Clear Amulet</code>), click <strong>Ask AI</strong> (with an optional free Gemini key), or jump straight to community wikis:
          </p>
          <div className="flex flex-wrap gap-2">
            <a
              href={`https://bulbapedia.bulbagarden.net/w/index.php?search=${encodeURIComponent(lastQuery)}`}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 flex items-center gap-1.5"
            >
              Search Bulbapedia <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href={`https://dex.pokemonshowdown.com/search/${encodeURIComponent(lastQuery)}`}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 flex items-center gap-1.5"
            >
              Search Showdown Dex <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href={`https://www.serebii.net/search.shtml?q=${encodeURIComponent(lastQuery)}`}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 flex items-center gap-1.5"
            >
              Search Serebii <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      )}

      {/* Built-in Quick Reference Cheat-Sheet Cards (when idle on full tab) */}
      {!compact && results.length === 0 && !lastQuery && (
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
            Instant Champions & Doubles Reference Cards (Click to Expand)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {MECHANICS_KB.map((m) => (
              <button
                key={m.id}
                onClick={() => executeSearch(m.title, 'mechanics')}
                className="bg-slate-900 hover:bg-slate-800/80 border border-slate-800 hover:border-cyan-500/40 rounded-xl p-3.5 text-left transition"
              >
                <div className="font-bold text-sm text-slate-100">{m.title}</div>
                <p className="text-xs text-slate-400 mt-1 line-clamp-2">{m.summary}</p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
