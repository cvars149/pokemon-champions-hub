import React, { useEffect, useMemo, useState } from 'react';
import {
  Swords, Shield, Calculator, Trophy, RefreshCw, Plus, Trash2,
  Copy, Download, Upload, AlertTriangle, Zap, CheckCircle2, Search,
  ArrowLeftRight, Clock, Sparkles, ChevronRight, BookOpen
} from 'lucide-react';
import QueryHub from './components/QueryHub';
import {
  ALL_TYPES, TYPE_COLORS, NATURES, MOVES_DB,
  calcChampionsStats, calculateDamage, analyzeMatchup,
  getEffectiveness, exportPokepaste, importPokepaste
} from './engine/battleEngine';

const STORAGE_TEAMS_KEY = 'champions_regmd_teams_v1';
const STORAGE_META_CACHE = 'champions_regmd_meta_cache_v1';

const DEFAULT_USER_TEAMS = [
  {
    id: 'my-rampardos-tailwind',
    name: 'Tailwind Staraptor + Rampardos HO',
    mons: [
      { species: 'Mega Staraptor', item: 'Staraptorite', ability: 'Contrary', nature: 'Jolly', sp: { hp: 2, atk: 32, def: 0, spa: 0, spd: 0, spe: 32 }, moves: ['Brave Bird', 'Close Combat', 'Tailwind', 'Protect'] },
      { species: 'Whimsicott', item: 'Focus Sash', ability: 'Prankster', nature: 'Timid', sp: { hp: 2, atk: 0, def: 0, spa: 32, spd: 0, spe: 32 }, moves: ['Tailwind', 'Moonblast', 'Encore', 'Helping Hand'] },
      { species: 'Rampardos', item: 'Life Orb', ability: 'Sheer Force', nature: 'Adamant', sp: { hp: 6, atk: 32, def: 0, spa: 0, spd: 0, spe: 28 }, moves: ['Rock Slide', 'Head Smash', 'Zen Headbutt', 'Protect'] },
      { species: 'Sylveon', item: 'Throat Spray', ability: 'Pixilate', nature: 'Modest', sp: { hp: 28, atk: 0, def: 10, spa: 28, spd: 0, spe: 0 }, moves: ['Hyper Voice', 'Quick Attack', 'Yawn', 'Protect'] },
      { species: 'Incineroar', item: 'Safety Goggles', ability: 'Intimidate', nature: 'Careful', sp: { hp: 32, atk: 0, def: 16, spa: 0, spd: 14, spe: 4 }, moves: ['Fake Out', 'Flare Blitz', 'Knock Off', 'Parting Shot'] },
      { species: 'Rillaboom', item: 'Assault Vest', ability: 'Grassy Surge', nature: 'Adamant', sp: { hp: 24, atk: 20, def: 6, spa: 0, spd: 12, spe: 4 }, moves: ['Fake Out', 'Grassy Glide', 'Wood Hammer', 'U-turn'] },
    ],
  },
  {
    id: 'my-grassy-heatran',
    name: 'Grassy Terrain + Mega Heatran',
    mons: [
      { species: 'Rillaboom', item: 'Assault Vest', ability: 'Grassy Surge', nature: 'Adamant', sp: { hp: 24, atk: 20, def: 6, spa: 0, spd: 12, spe: 4 }, moves: ['Fake Out', 'Grassy Glide', 'Wood Hammer', 'U-turn'] },
      { species: 'Sneasler', item: 'Grassy Seed', ability: 'Unburden', nature: 'Adamant', sp: { hp: 6, atk: 32, def: 0, spa: 0, spd: 0, spe: 28 }, moves: ['Dire Claw', 'Close Combat', 'Acrobatics', 'Protect'] },
      { species: 'Mega Heatran', item: 'Heatranite', ability: 'Water Compaction', nature: 'Modest', sp: { hp: 32, atk: 0, def: 2, spa: 32, spd: 0, spe: 0 }, moves: ['Heat Wave', 'Earth Power', 'Flash Cannon', 'Protect'] },
      { species: 'Primarina', item: 'Throat Spray', ability: 'Liquid Voice', nature: 'Modest', sp: { hp: 22, atk: 0, def: 12, spa: 28, spd: 0, spe: 4 }, moves: ['Hyper Voice', 'Moonblast', 'Haze', 'Protect'] },
      { species: 'Incineroar', item: 'Safety Goggles', ability: 'Intimidate', nature: 'Careful', sp: { hp: 32, atk: 0, def: 16, spa: 0, spd: 14, spe: 4 }, moves: ['Fake Out', 'Flare Blitz', 'Knock Off', 'Parting Shot'] },
      { species: 'Farigiraf', item: 'Throat Spray', ability: 'Armor Tail', nature: 'Quiet', sp: { hp: 32, atk: 0, def: 14, spa: 16, spd: 4, spe: 0 }, moves: ['Trick Room', 'Hyper Voice', 'Psychic', 'Helping Hand'] },
    ],
  },
];

function TypeBadge({ type }) {
  return (
    <span className={`px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide rounded border ${TYPE_COLORS[type] || 'bg-slate-800 text-slate-300 border-slate-700'}`}>
      {type}
    </span>
  );
}

export default function App() {
  const [tab, setTab] = useState('live');
  const [meta, setMeta] = useState(null);
  const [metaLoading, setMetaLoading] = useState(true);
  const [metaNotice, setMetaNotice] = useState('');

  const [teams, setTeams] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_TEAMS_KEY);
      return saved ? JSON.parse(saved) : DEFAULT_USER_TEAMS;
    } catch {
      return DEFAULT_USER_TEAMS;
    }
  });
  const [selectedTeamId, setSelectedTeamId] = useState(teams[0]?.id || DEFAULT_USER_TEAMS[0].id);

  // Live Battle state
  const [oppTeam, setOppTeam] = useState([]);
  const [oppQuery, setOppQuery] = useState('');
  const [liveField, setLiveField] = useState({
    weather: 'None', terrain: 'None', trickRoom: false, myTailwind: false, oppTailwind: false, unburden: false,
  });

  // Meta Hub state
  const [bracket, setBracket] = useState('limitless');
  const [metaSearch, setMetaSearch] = useState('');
  const [showSyncModal, setShowSyncModal] = useState(false);
  const [quickAskOpen, setQuickAskOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setQuickAskOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setQuickAskOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
  const [chaosPaste, setChaosPaste] = useState('');

  // Team Builder state
  const [editingSlot, setEditingSlot] = useState(0);
  const [pasteModal, setPasteModal] = useState(false);
  const [pasteText, setPasteText] = useState('');

  // Damage Calc state
  const [calcAtk, setCalcAtk] = useState(null);
  const [calcDef, setCalcDef] = useState(null);
  const [calcMove, setCalcMove] = useState('Heat Wave');
  const [calcField, setCalcField] = useState({
    weather: 'None', terrain: 'None', doublesSpread: true, helpingHand: false, screens: false, burned: false, crit: false, atkStage: 0, defStage: 0,
  });

  const loadMetaJson = async (force = false) => {
    setMetaLoading(true);
    try {
      const url = `./data/meta.json${force ? `?t=${Date.now()}` : ''}`;
      const res = await fetch(url, { cache: force ? 'no-store' : 'default' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setMeta(data);
      localStorage.setItem(STORAGE_META_CACHE, JSON.stringify(data));
      if (force) setMetaNotice(`Synced live meta.json (${data.version})`);
    } catch (err) {
      const cached = localStorage.getItem(STORAGE_META_CACHE);
      if (cached) {
        setMeta(JSON.parse(cached));
        setMetaNotice('Offline mode: loaded cached meta snapshot');
      } else {
        setMetaNotice(`Failed to load meta.json: ${err.message}`);
      }
    } finally {
      setMetaLoading(false);
    }
  };

  useEffect(() => { loadMetaJson(false); }, []);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_TEAMS_KEY, JSON.stringify(teams)); } catch {}
  }, [teams]);

  // Initialize default opponent & calc mons once meta arrives
  useEffect(() => {
    if (!meta) return;
    if (oppTeam.length === 0) {
      const firstPop = meta.popularTeams[0];
      if (firstPop) {
        setOppTeam(firstPop.mons.map((sp) => ({ species: sp, ...meta.pokedex[sp].defaultSet })));
      }
    }
    if (!calcAtk && meta.pokedex['Mega Heatran']) {
      setCalcAtk({ species: 'Mega Heatran', ...meta.pokedex['Mega Heatran'].defaultSet });
      setCalcDef({ species: 'Rillaboom', ...meta.pokedex['Rillaboom'].defaultSet });
      setCalcMove('Heat Wave');
    }
  }, [meta]);

  const pokedex = meta?.pokedex || {};
  const speciesList = useMemo(() => Object.keys(pokedex).sort(), [pokedex]);
  const activeTeam = teams.find((t) => t.id === selectedTeamId) || teams[0];

  const matchup = useMemo(() => {
    if (!meta || !activeTeam || oppTeam.length === 0) return null;
    return analyzeMatchup(activeTeam.mons, oppTeam, pokedex, liveField);
  }, [meta, activeTeam, oppTeam, pokedex, liveField]);

  const addOppMon = (species) => {
    if (!pokedex[species] || oppTeam.length >= 6) return;
    setOppTeam((prev) => [...prev, { species, ...structuredClone(pokedex[species].defaultSet) }]);
    setOppQuery('');
  };

  const loadPopIntoOpp = (popTeam) => {
    setOppTeam(popTeam.mons.filter((m) => pokedex[m]).map((m) => ({ species: m, ...structuredClone(pokedex[m].defaultSet) })));
    setTab('live');
  };

  const clonePopToMyTeams = (popTeam) => {
    const newTeam = {
      id: `team-${Date.now()}`,
      name: popTeam.name,
      mons: popTeam.mons.filter((m) => pokedex[m]).map((m) => ({ species: m, ...structuredClone(pokedex[m].defaultSet) })),
    };
    setTeams((prev) => [newTeam, ...prev]);
    setSelectedTeamId(newTeam.id);
    setTab('builder');
  };

  const handleChaosImport = () => {
    try {
      const parsed = JSON.parse(chaosPaste);
      const data = parsed.data || parsed;
      const updated = structuredClone(meta);
      let count = 0;
      Object.entries(data).forEach(([rawName, entry]) => {
        const clean = rawName.endsWith('-Mega') ? `Mega ${rawName.slice(0, -5)}` : rawName;
        if (updated.pokedex[clean] && entry.usage !== undefined) {
          updated.pokedex[clean].usage.s1630 = Number((entry.usage * 100).toFixed(1));
          count++;
        }
      });
      updated.updatedAt = new Date().toISOString();
      setMeta(updated);
      localStorage.setItem(STORAGE_META_CACHE, JSON.stringify(updated));
      setMetaNotice(`Imported Smogon Chaos JSON (${count} species updated locally)`);
      setShowSyncModal(false);
      setChaosPaste('');
    } catch (e) {
      alert('Invalid JSON format. Paste a Smogon /chaos/*.json payload.');
    }
  };

  const openPairInCalc = (atkMon, defMon, move) => {
    setCalcAtk(structuredClone(atkMon));
    setCalcDef(structuredClone(defMon));
    if (move && MOVES_DB[move]) setCalcMove(move);
    setTab('calc');
  };

  const updateActiveTeamMon = (slotIdx, updater) => {
    setTeams((prev) => prev.map((t) => {
      if (t.id !== activeTeam.id) return t;
      const mons = [...t.mons];
      mons[slotIdx] = typeof updater === 'function' ? updater(mons[slotIdx]) : updater;
      return { ...t, mons };
    }));
  };

  if (metaLoading && !meta) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-300">
        <div className="flex items-center gap-3">
          <RefreshCw className="w-5 h-5 animate-spin text-emerald-400" />
          <span>Loading Pokémon Champions Reg M-D Meta Data...</span>
        </div>
      </div>
    );
  }

  const filteredOppSuggestions = oppQuery.trim()
    ? speciesList.filter((s) => s.toLowerCase().includes(oppQuery.toLowerCase())).slice(0, 8)
    : [];

  const calcResult = calcAtk && calcDef && pokedex[calcAtk.species] && pokedex[calcDef.species]
    ? calculateDamage({ dex: pokedex[calcAtk.species], set: calcAtk }, { dex: pokedex[calcDef.species], set: calcDef }, calcMove, calcField)
    : null;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Top Bar */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Swords className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-base tracking-tight">Pokémon Champions Command Center</h1>
                <span className="px-2 py-0.5 text-[11px] font-mono rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  {meta?.regulation || 'Regulation M-D'}
                </span>
              </div>
              <div className="text-xs text-slate-400 flex items-center gap-2">
                <Clock className="w-3 h-3" />
                <span>Meta synced: {meta?.updatedAt ? new Date(meta.updatedAt).toLocaleDateString() : 'Local'}</span>
                <span className="text-slate-600">•</span>
                <span className="text-cyan-400">Auto-updates Mondays 06:00 UTC</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setQuickAskOpen(true)}
              className="px-2.5 py-1.5 text-xs rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 flex items-center gap-1.5 transition"
              title="Quick Ask anything mid-match (Ctrl+K)"
            >
              <Search className="w-3.5 h-3.5" />
              Quick Ask <kbd className="hidden sm:inline px-1 py-0.5 text-[10px] rounded bg-slate-900 text-slate-400 border border-slate-700">Ctrl+K</kbd>
            </button>
            <button
              onClick={() => loadMetaJson(true)}
              className="px-2.5 py-1.5 text-xs rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 flex items-center gap-1.5 transition"
              title="Fetch latest public/data/meta.json without cache"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${metaLoading ? 'animate-spin' : ''}`} />
              Refresh Meta
            </button>
            <button
              onClick={() => setShowSyncModal(true)}
              className="px-2.5 py-1.5 text-xs rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 flex items-center gap-1.5 transition"
            >
              <Upload className="w-3.5 h-3.5" />
              Import Smogon JSON
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-7xl mx-auto px-4 flex gap-1 overflow-x-auto">
          {[
            { id: 'live', label: 'Live Battle Co-Pilot', icon: Swords },
            { id: 'meta', label: 'Meta Hub & Popular Teams', icon: Trophy },
            { id: 'builder', label: 'Team Builder (66 SP)', icon: Shield },
            { id: 'calc', label: 'Doubles Damage Calc', icon: Calculator },
            { id: 'query', label: 'Quick Query & Dex', icon: BookOpen },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`px-4 py-2.5 text-sm font-medium border-b-2 flex items-center gap-2 whitespace-nowrap transition ${
                tab === id
                  ? 'border-emerald-400 text-emerald-300 bg-emerald-500/5'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>
      </header>

      {metaNotice && (
        <div className="bg-emerald-950/60 border-b border-emerald-800/50 px-4 py-1.5 text-xs text-emerald-300 flex items-center justify-between max-w-7xl mx-auto w-full">
          <span>{metaNotice}</span>
          <button onClick={() => setMetaNotice('')} className="text-emerald-400 hover:underline">Dismiss</button>
        </div>
      )}

      <main className="max-w-7xl mx-auto w-full px-4 py-5 flex-1">
        {/* ================= TAB 1: LIVE BATTLE CO-PILOT ================= */}
        {tab === 'live' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* My Built Team */}
              <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-semibold text-emerald-300 uppercase tracking-wider">My Active Team</h2>
                  <select
                    value={activeTeam?.id}
                    onChange={(e) => setSelectedTeamId(e.target.value)}
                    className="bg-slate-800 border border-slate-700 text-xs rounded-lg px-2.5 py-1.5 text-slate-100"
                  >
                    {teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {activeTeam?.mons.map((m, idx) => (
                    <div key={idx} className="bg-slate-950/70 border border-slate-800 rounded-lg p-2.5">
                      <div className="font-semibold text-xs truncate">{m.species}</div>
                      <div className="text-[11px] text-slate-400 truncate">{m.item}</div>
                      <div className="flex gap-1 mt-1.5 flex-wrap">
                        {(pokedex[m.species]?.types || []).map((tp) => <TypeBadge key={tp} type={tp} />)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Opponent 6 Fast Input */}
              <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <h2 className="text-sm font-semibold text-rose-300 uppercase tracking-wider">
                    Opponent Team Preview ({oppTeam.length}/6)
                  </h2>
                  <div className="flex items-center gap-2">
                    <select
                      onChange={(e) => {
                        const found = meta?.popularTeams.find((p) => p.id === e.target.value);
                        if (found) loadPopIntoOpp(found);
                      }}
                      defaultValue=""
                      className="bg-slate-800 border border-slate-700 text-xs rounded-lg px-2 py-1 text-slate-200"
                    >
                      <option value="" disabled>Load Meta Team...</option>
                      {meta?.popularTeams.map((pt) => <option key={pt.id} value={pt.id}>{pt.name}</option>)}
                    </select>
                    <button
                      onClick={() => setOppTeam([])}
                      className="px-2 py-1 text-xs rounded bg-rose-500/15 text-rose-300 hover:bg-rose-500/25 border border-rose-500/30"
                    >
                      Clear
                    </button>
                  </div>
                </div>

                {/* Fuzzy Search Input */}
                <div className="relative mb-3">
                  <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    value={oppQuery}
                    onChange={(e) => setOppQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && filteredOppSuggestions[0]) addOppMon(filteredOppSuggestions[0]);
                    }}
                    placeholder="Type opponent Pokémon (e.g., 'heatran', 'rilla', 'froslass', 'dozo') and press Enter..."
                    className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
                  />
                  {filteredOppSuggestions.length > 0 && (
                    <div className="absolute z-20 left-0 right-0 mt-1 bg-slate-900 border border-slate-700 rounded-lg shadow-xl overflow-hidden">
                      {filteredOppSuggestions.map((sp) => (
                        <button
                          key={sp}
                          onClick={() => addOppMon(sp)}
                          className="w-full px-3 py-2 text-left text-sm hover:bg-slate-800 flex items-center justify-between"
                        >
                          <span className="font-medium">{sp}</span>
                          <span className="text-xs text-slate-400">
                            {pokedex[sp].defaultSet.item} • {pokedex[sp].usage.limitless}% usage
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {oppTeam.map((m, idx) => {
                    const dex = pokedex[m.species];
                    return (
                      <div key={idx} className="bg-slate-950/70 border border-slate-800 rounded-lg p-2.5 relative group">
                        <button
                          onClick={() => setOppTeam((prev) => prev.filter((_, i) => i !== idx))}
                          className="absolute top-1.5 right-1.5 text-slate-500 hover:text-rose-400 text-xs"
                        >
                          ×
                        </button>
                        <div className="font-semibold text-xs pr-4 truncate">{m.species}</div>
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {(dex?.itemOdds || [[m.item, 100]]).slice(0, 2).map(([it, pct]) => (
                            <button
                              key={it}
                              onClick={() => setOppTeam((prev) => prev.map((o, i) => i === idx ? { ...o, item: it } : o))}
                              className={`text-[10px] px-1.5 py-0.5 rounded border transition ${
                                m.item === it
                                  ? 'bg-cyan-500/20 text-cyan-200 border-cyan-500/40'
                                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-600'
                              }`}
                            >
                              {it} {pct}%
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Field Condition Strip */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 flex flex-wrap items-center gap-3 text-xs">
              <span className="font-semibold text-slate-400 uppercase tracking-wider">Field Sim:</span>
              <select
                value={liveField.weather}
                onChange={(e) => setLiveField((f) => ({ ...f, weather: e.target.value }))}
                className="bg-slate-800 border border-slate-700 rounded px-2 py-1"
              >
                {['None', 'Sun', 'Rain', 'Sand', 'Snow'].map((w) => <option key={w} value={w}>Weather: {w}</option>)}
              </select>
              <select
                value={liveField.terrain}
                onChange={(e) => setLiveField((f) => ({ ...f, terrain: e.target.value }))}
                className="bg-slate-800 border border-slate-700 rounded px-2 py-1"
              >
                {['None', 'Grassy', 'Psychic', 'Electric', 'Misty'].map((t) => <option key={t} value={t}>Terrain: {t}</option>)}
              </select>
              {[
                ['myTailwind', 'My Tailwind'],
                ['oppTailwind', 'Opp Tailwind'],
                ['trickRoom', 'Trick Room'],
                ['unburden', 'Unburden Active'],
              ].map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setLiveField((f) => ({ ...f, [key]: !f[key] }))}
                  className={`px-2.5 py-1 rounded border transition ${
                    liveField[key]
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                      : 'bg-slate-800 text-slate-400 border-slate-700'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Matchup Verdict & Lead Recommender */}
            {matchup && (
              <>
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  {/* Overall Score + Recommended Bring-4 */}
                  <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="text-xs text-slate-400 uppercase tracking-wider">Overall Matchup Evaluation</div>
                        <div className="flex items-center gap-3 mt-1">
                          <span className={`text-3xl font-bold font-mono ${
                            matchup.rating >= 62 ? 'text-emerald-400' : matchup.rating <= 44 ? 'text-rose-400' : 'text-amber-300'
                          }`}>
                            {matchup.rating}/100
                          </span>
                          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-800 border border-slate-700">
                            {matchup.verdict}
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {matchup.archetypes.map((a) => (
                          <span key={a} className="px-2 py-1 text-xs rounded-lg bg-purple-500/15 text-purple-300 border border-purple-500/30">
                            Opp: {a}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="bg-emerald-950/30 border border-emerald-500/30 rounded-lg p-3">
                        <div className="text-xs font-semibold text-emerald-300 uppercase mb-1.5 flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5" /> Recommended Lead 2
                        </div>
                        <div className="font-bold text-base">
                          {matchup.primaryLead.map((m) => m.species).join(' + ')}
                        </div>
                        <p className="text-xs text-slate-300 mt-1">
                          Maximizes offensive coverage across opponent 6 while avoiding shared lead OHKOs.
                        </p>
                      </div>

                      <div className="bg-slate-950/70 border border-slate-800 rounded-lg p-3">
                        <div className="text-xs font-semibold text-cyan-300 uppercase mb-1.5">Recommended Back 2</div>
                        <div className="font-bold text-base">
                          {matchup.backTwo.map((m) => m.species).join(' + ') || 'Select full team'}
                        </div>
                        <div className="text-xs text-slate-400 mt-1">
                          Alt Lead: <span className="text-slate-200">{matchup.altLead.map((m) => m.species).join(' + ')}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Key Watchouts */}
                  <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-xl p-4">
                    <h3 className="text-sm font-semibold text-amber-300 uppercase tracking-wider mb-3 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4" /> Key Watchouts
                    </h3>
                    <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                      {matchup.watchouts.length === 0 ? (
                        <div className="text-xs text-emerald-300 flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4" /> No immediate lead OHKO or surprise Scarf traps detected.
                        </div>
                      ) : matchup.watchouts.map((w, idx) => (
                        <div
                          key={idx}
                          className={`p-2.5 rounded-lg border text-xs ${
                            w.severity === 'critical'
                              ? 'bg-rose-950/40 border-rose-500/40 text-rose-100'
                              : w.severity === 'high'
                                ? 'bg-amber-950/40 border-amber-500/40 text-amber-100'
                                : 'bg-slate-950 border-slate-800 text-slate-200'
                          }`}
                        >
                          <div className="font-semibold">{w.title}</div>
                          <div className="text-[11px] opacity-85 mt-0.5">{w.detail}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Speed Order Strip */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                  <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-amber-400" />
                    Turn Order ({liveField.trickRoom ? 'Slowest First — Trick Room' : 'Fastest First'})
                  </h3>
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {matchup.speedOrder.map((entry, idx) => (
                      <div
                        key={idx}
                        className={`shrink-0 px-3 py-1.5 rounded-lg border text-xs ${
                          entry.side === 'my'
                            ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200'
                            : 'bg-rose-500/10 border-rose-500/40 text-rose-200'
                        }`}
                      >
                        <div className="font-semibold">{entry.species}</div>
                        <div className="font-mono text-[11px] opacity-80">{entry.spe} Spe</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 6x6 Damage Matrix */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 overflow-x-auto">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-slate-200">6×6 Matchup Matrix (Click any cell to open in Damage Calc)</h3>
                    <span className="text-xs text-slate-400">Top: Your Best Hit • Bottom: Opp Worst Hit</span>
                  </div>
                  <table className="w-full text-xs border-collapse min-w-[700px]">
                    <thead>
                      <tr>
                        <th className="p-2 text-left text-slate-400 border-b border-slate-800">My Team \ Opp</th>
                        {oppTeam.map((o, j) => (
                          <th key={j} className="p-2 text-center border-b border-slate-800 text-rose-300 font-semibold">
                            {o.species}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {matchup.matrix.map((row, i) => (
                        <tr key={i} className="border-b border-slate-800/60">
                          <td className="p-2 font-semibold text-emerald-300 whitespace-nowrap">{activeTeam.mons[i].species}</td>
                          {row.map((cell, j) => {
                            const bg = cell.score >= 1.2
                              ? 'bg-emerald-500/15 hover:bg-emerald-500/25 border-emerald-500/30'
                              : cell.score <= -1.2
                                ? 'bg-rose-500/15 hover:bg-rose-500/25 border-rose-500/30'
                                : 'bg-slate-950/60 hover:bg-slate-800 border-slate-800';
                            return (
                              <td key={j} className="p-1">
                                <button
                                  onClick={() => openPairInCalc(cell.mine, cell.opp, cell.bestOff.move)}
                                  className={`w-full p-2 rounded border text-left transition ${bg}`}
                                >
                                  <div className="font-mono text-[11px] text-emerald-300 truncate">
                                    → {cell.bestOff.maxPct}% ({cell.bestOff.move})
                                  </div>
                                  <div className="font-mono text-[11px] text-rose-300 truncate mt-0.5">
                                    ← {cell.worstDef.maxPct}% ({cell.worstDef.move})
                                  </div>
                                </button>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        )}

        {/* ================= TAB 2: META HUB & POPULAR TEAMS ================= */}
        {tab === 'meta' && (
          <div className="space-y-6">
            {/* Auto-Update Status Banner */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-sm font-bold text-slate-100">Automated Weekly Meta Pipeline</h2>
                <p className="text-xs text-slate-400 mt-1">
                  GitHub Actions runs <code className="text-cyan-300">scripts/update_meta.py</code> every Monday at 06:00 UTC to pull Limitless Play weekly tournaments and Smogon chaos usage stats, pushing fresh <code className="text-emerald-300">public/data/meta.json</code> directly to Netlify.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {meta?.sources?.map((s, idx) => (
                  <div key={idx} className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs">
                    <div className="font-semibold text-slate-200">{s.name}</div>
                    <div className="text-[11px] text-emerald-400">{s.sample}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Popular & Tournament Teams */}
            <div>
              <h3 className="text-base font-bold mb-3">Popular & Tournament-Winning Teams ({meta?.regulation})</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {meta?.popularTeams.map((pt) => (
                  <div key={pt.id} className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="font-bold text-sm text-slate-100">{pt.name}</h4>
                          <div className="text-xs text-emerald-400 mt-0.5">{pt.placement}</div>
                        </div>
                        <span className="px-2 py-0.5 text-[10px] rounded bg-slate-800 text-slate-300 border border-slate-700 shrink-0">
                          {pt.bracket}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-2">{pt.notes}</p>
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {pt.mons.map((m) => (
                          <span key={m} className="px-2 py-1 text-xs rounded bg-slate-950 border border-slate-800 font-medium">
                            {m}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-4 pt-3 border-t border-slate-800">
                      <button
                        onClick={() => loadPopIntoOpp(pt)}
                        className="px-3 py-1.5 text-xs rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 flex items-center gap-1"
                      >
                        Test vs in Live Mode <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => clonePopToMyTeams(pt)}
                        className="px-3 py-1.5 text-xs rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30"
                      >
                        Clone to My Teams
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Usage Rankings Table */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="flex flex-wrap gap-1.5">
                  {[
                    ['limitless', 'Limitless Weekly'],
                    ['s1500', 'Showdown 1500–1600'],
                    ['s1630', 'Showdown 1630+'],
                    ['ingame', 'Ultra / Master Ball'],
                  ].map(([k, label]) => (
                    <button
                      key={k}
                      onClick={() => setBracket(k)}
                      className={`px-3 py-1.5 text-xs rounded-lg border transition ${
                        bracket === k
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 font-semibold'
                          : 'bg-slate-950 text-slate-400 border-slate-800'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <input
                  value={metaSearch}
                  onChange={(e) => setMetaSearch(e.target.value)}
                  placeholder="Filter Pokémon..."
                  className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-xs w-48"
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="text-slate-400 border-b border-slate-800">
                    <tr>
                      <th className="py-2 px-2">#</th>
                      <th className="py-2 px-2">Pokémon</th>
                      <th className="py-2 px-2">Usage</th>
                      <th className="py-2 px-2">Weekly Δ</th>
                      <th className="py-2 px-2">Top Items</th>
                      <th className="py-2 px-2">Common Moves</th>
                      <th className="py-2 px-2">Base Spe</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {Object.entries(pokedex)
                      .filter(([name]) => name.toLowerCase().includes(metaSearch.toLowerCase()))
                      .sort((a, b) => (b[1].usage[bracket] || 0) - (a[1].usage[bracket] || 0))
                      .map(([name, d], idx) => (
                        <tr key={name} className="hover:bg-slate-800/40">
                          <td className="py-2.5 px-2 font-mono text-slate-500">{idx + 1}</td>
                          <td className="py-2.5 px-2">
                            <div className="font-semibold text-slate-100">{name}</div>
                            <div className="flex gap-1 mt-0.5">{d.types.map((t) => <TypeBadge key={t} type={t} />)}</div>
                          </td>
                          <td className="py-2.5 px-2 font-mono font-bold text-emerald-300">{d.usage[bracket]}%</td>
                          <td className={`py-2.5 px-2 font-mono ${d.delta > 0 ? 'text-emerald-400' : d.delta < 0 ? 'text-rose-400' : 'text-slate-500'}`}>
                            {d.delta > 0 ? `▲ +${d.delta}%` : d.delta < 0 ? `▼ ${d.delta}%` : '0.0%'}
                          </td>
                          <td className="py-2.5 px-2 text-slate-300">
                            {(d.itemOdds || []).slice(0, 2).map(([it, p]) => `${it} (${p}%)`).join(', ')}
                          </td>
                          <td className="py-2.5 px-2 text-slate-400">
                            {(d.topMoves || []).slice(0, 4).map(([mv]) => mv).join(' · ')}
                          </td>
                          <td className="py-2.5 px-2 font-mono text-amber-300">{d.base.spe}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 3: TEAM BUILDER (66 SP NATIVE) ================= */}
        {tab === 'builder' && activeTeam && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 border border-slate-800 rounded-xl p-4">
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={activeTeam.id}
                  onChange={(e) => { setSelectedTeamId(e.target.value); setEditingSlot(0); }}
                  className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-sm font-semibold"
                >
                  {teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
                <button
                  onClick={() => {
                    const id = `team-${Date.now()}`;
                    const fresh = { id, name: `New Reg M-D Team ${teams.length + 1}`, mons: [structuredClone(DEFAULT_USER_TEAMS[0].mons[0])] };
                    setTeams((prev) => [fresh, ...prev]);
                    setSelectedTeamId(id);
                    setEditingSlot(0);
                  }}
                  className="px-3 py-1.5 text-xs rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> New Team
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(exportPokepaste(activeTeam.mons));
                    setMetaNotice('Copied team Poképaste to clipboard!');
                  }}
                  className="px-3 py-1.5 text-xs rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 flex items-center gap-1.5"
                >
                  <Copy className="w-3.5 h-3.5" /> Export Poképaste
                </button>
                <button
                  onClick={() => { setPasteText(''); setPasteModal(true); }}
                  className="px-3 py-1.5 text-xs rounded-lg bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" /> Import Poképaste
                </button>
                {teams.length > 1 && (
                  <button
                    onClick={() => {
                      const next = teams.filter((t) => t.id !== activeTeam.id);
                      setTeams(next);
                      setSelectedTeamId(next[0].id);
                    }}
                    className="px-2.5 py-1.5 text-xs rounded-lg bg-rose-500/15 text-rose-300 border border-rose-500/30"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* 6 Slot Selector */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {Array.from({ length: 6 }).map((_, idx) => {
                const mon = activeTeam.mons[idx];
                return (
                  <button
                    key={idx}
                    onClick={() => {
                      if (!mon) {
                        const fallback = speciesList[0] || 'Rillaboom';
                        updateActiveTeamMon(idx, { species: fallback, ...structuredClone(pokedex[fallback].defaultSet) });
                      }
                      setEditingSlot(idx);
                    }}
                    className={`p-3 rounded-xl border text-left transition ${
                      editingSlot === idx
                        ? 'bg-emerald-500/15 border-emerald-400'
                        : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {mon ? (
                      <>
                        <div className="font-bold text-xs truncate">{mon.species}</div>
                        <div className="text-[11px] text-slate-400 truncate mt-0.5">{mon.item}</div>
                        <div className="text-[10px] font-mono text-emerald-400 mt-1">
                          {Object.values(mon.sp || {}).reduce((a, b) => a + b, 0)}/66 SP
                        </div>
                      </>
                    ) : (
                      <div className="text-xs text-slate-500 flex items-center gap-1 py-2">
                        <Plus className="w-3.5 h-3.5" /> Add Slot {idx + 1}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Active Slot Editor */}
            {activeTeam.mons[editingSlot] && (() => {
              const mon = activeTeam.mons[editingSlot];
              const dex = pokedex[mon.species];
              const stats = dex ? calcChampionsStats(dex.base, mon.sp, mon.nature) : null;
              const spUsed = Object.values(mon.sp || {}).reduce((a, b) => a + b, 0);
              return (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[11px] text-slate-400">Pokémon</label>
                        <select
                          value={mon.species}
                          onChange={(e) => {
                            const sp = e.target.value;
                            updateActiveTeamMon(editingSlot, { species: sp, ...structuredClone(pokedex[sp].defaultSet) });
                          }}
                          className="w-full mt-1 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-sm"
                        >
                          {speciesList.map((s) => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="text-[11px] text-slate-400">Item</label>
                        <input
                          value={mon.item}
                          onChange={(e) => updateActiveTeamMon(editingSlot, (m) => ({ ...m, item: e.target.value }))}
                          className="w-full mt-1 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-slate-400">Ability</label>
                        <select
                          value={mon.ability}
                          onChange={(e) => updateActiveTeamMon(editingSlot, (m) => ({ ...m, ability: e.target.value }))}
                          className="w-full mt-1 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-sm"
                        >
                          {(dex?.abilities || [mon.ability]).map((ab) => <option key={ab} value={ab}>{ab}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="text-[11px] text-slate-400">Nature</label>
                        <select
                          value={mon.nature}
                          onChange={(e) => updateActiveTeamMon(editingSlot, (m) => ({ ...m, nature: e.target.value }))}
                          className="w-full mt-1 bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-sm"
                        >
                          {Object.entries(NATURES).map(([n, mod]) => (
                            <option key={n} value={n}>
                              {n}{mod.up ? ` (+${mod.up.toUpperCase()} / -${mod.down.toUpperCase()})` : ''}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] text-slate-400 block mb-1">Moves (4)</label>
                      <div className="grid grid-cols-2 gap-2">
                        {[0, 1, 2, 3].map((mvIdx) => (
                          <select
                            key={mvIdx}
                            value={mon.moves[mvIdx] || 'Protect'}
                            onChange={(e) => updateActiveTeamMon(editingSlot, (m) => {
                              const moves = [...m.moves];
                              moves[mvIdx] = e.target.value;
                              return { ...m, moves };
                            })}
                            className="bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 text-xs"
                          >
                            {Object.keys(MOVES_DB).sort().map((mv) => <option key={mv} value={mv}>{mv}</option>)}
                          </select>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Champions 66 SP Sliders */}
                  <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-semibold">Champions Stat Points (Level 50)</h3>
                      <span className={`font-mono text-xs px-2 py-0.5 rounded ${spUsed > 66 ? 'bg-rose-500/20 text-rose-300' : 'bg-emerald-500/15 text-emerald-300'}`}>
                        {spUsed} / 66 SP ({66 - spUsed} left)
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {['hp', 'atk', 'def', 'spa', 'spd', 'spe'].map((stat) => (
                        <div key={stat} className="grid grid-cols-12 items-center gap-2 text-xs">
                          <span className="col-span-2 uppercase font-mono text-slate-400">{stat}</span>
                          <input
                            type="range"
                            min={0}
                            max={32}
                            value={mon.sp?.[stat] || 0}
                            onChange={(e) => {
                              const nextVal = Number(e.target.value);
                              const otherSum = spUsed - (mon.sp?.[stat] || 0);
                              const clamped = Math.min(32, Math.max(0, Math.min(nextVal, 66 - otherSum)));
                              updateActiveTeamMon(editingSlot, (m) => ({ ...m, sp: { ...m.sp, [stat]: clamped } }));
                            }}
                            className="col-span-6 accent-emerald-400"
                          />
                          <span className="col-span-2 font-mono text-right text-emerald-300">{mon.sp?.[stat] || 0} SP</span>
                          <span className="col-span-2 font-mono text-right font-bold text-slate-100">{stats?.[stat]}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-1.5 mt-4 pt-3 border-t border-slate-800">
                      <span className="text-[11px] text-slate-500 mr-1">Quick Presets:</span>
                      {[
                        ['Fast Phys', { hp: 2, atk: 32, def: 0, spa: 0, spd: 0, spe: 32 }],
                        ['Fast Spec', { hp: 2, atk: 0, def: 0, spa: 32, spd: 0, spe: 32 }],
                        ['Bulky Spec', { hp: 32, atk: 0, def: 2, spa: 32, spd: 0, spe: 0 }],
                        ['Support Tank', { hp: 32, atk: 0, def: 18, spa: 0, spd: 16, spe: 0 }],
                      ].map(([label, spPreset]) => (
                        <button
                          key={label}
                          onClick={() => updateActiveTeamMon(editingSlot, (m) => ({ ...m, sp: { ...spPreset } }))}
                          className="px-2 py-1 text-[11px] rounded bg-slate-800 hover:bg-slate-700 border border-slate-700"
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Automated Team Audit */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
              <h3 className="text-sm font-semibold mb-3">Automated Defensive Type Coverage Audit</h3>
              <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-9 gap-2">
                {ALL_TYPES.map((tp) => {
                  const weak = activeTeam.mons.filter((m) => pokedex[m.species] && getEffectiveness(tp, pokedex[m.species].types, m.ability) > 1).length;
                  const resist = activeTeam.mons.filter((m) => pokedex[m.species] && getEffectiveness(tp, pokedex[m.species].types, m.ability) < 1).length;
                  return (
                    <div key={tp} className={`p-2 rounded-lg border text-center ${weak >= 3 && resist === 0 ? 'bg-rose-950/50 border-rose-500/50' : 'bg-slate-950 border-slate-800'}`}>
                      <div className="text-[10px] font-semibold uppercase text-slate-300">{tp}</div>
                      <div className="text-[11px] font-mono mt-1">
                        <span className="text-rose-400">-{weak}</span> / <span className="text-emerald-400">+{resist}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 4: DOUBLES DAMAGE CALCULATOR ================= */}
        {tab === 'calc' && calcAtk && calcDef && (
          <div className="space-y-5">
            {/* Result Banner */}
            {calcResult && (
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="text-xs text-slate-400 uppercase tracking-wider">
                      {calcAtk.species} ({calcAtk.item}) → {calcMove} → {calcDef.species} ({calcDef.item})
                    </div>
                    <div className="text-2xl sm:text-3xl font-bold font-mono mt-1 text-emerald-300">
                      {calcResult.minPct}% – {calcResult.maxPct}%
                      <span className="text-base font-sans ml-3 px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-100">
                        {calcResult.koText}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 mt-1 font-mono">
                      Damage: {calcResult.minDmg}–{calcResult.maxDmg} / {calcResult.defHp} HP • Effectiveness: {calcResult.eff}×
                    </div>
                  </div>
                  <button
                    onClick={() => { setCalcAtk(calcDef); setCalcDef(calcAtk); }}
                    className="px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs flex items-center gap-1.5"
                  >
                    <ArrowLeftRight className="w-4 h-4" /> Swap Sides
                  </button>
                </div>

                {/* Remaining HP Bar */}
                <div className="mt-4 h-3 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-rose-500 transition-all"
                    style={{ width: `${Math.min(100, calcResult.maxPct)}%` }}
                  />
                </div>
                <div className="mt-3 text-[11px] font-mono text-slate-400 break-all">
                  16 Rolls: ({calcResult.rolls.join(', ')})
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* Attacker */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-bold uppercase text-emerald-300">Attacker</h3>
                <select
                  value={calcAtk.species}
                  onChange={(e) => {
                    const sp = e.target.value;
                    setCalcAtk({ species: sp, ...structuredClone(pokedex[sp].defaultSet) });
                    setCalcMove(pokedex[sp].defaultSet.moves[0]);
                  }}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-sm"
                >
                  {speciesList.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                <select
                  value={calcMove}
                  onChange={(e) => setCalcMove(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-sm text-emerald-300 font-semibold"
                >
                  {Object.keys(MOVES_DB).sort().map((mv) => <option key={mv} value={mv}>{mv} ({MOVES_DB[mv].type} · {MOVES_DB[mv].bp})</option>)}
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    value={calcAtk.item}
                    onChange={(e) => setCalcAtk((a) => ({ ...a, item: e.target.value }))}
                    className="bg-slate-950 border border-slate-700 rounded px-2 py-1.5 text-xs"
                    placeholder="Item"
                  />
                  <select
                    value={calcAtk.nature}
                    onChange={(e) => setCalcAtk((a) => ({ ...a, nature: e.target.value }))}
                    className="bg-slate-950 border border-slate-700 rounded px-2 py-1.5 text-xs"
                  >
                    {Object.keys(NATURES).map((n) => <option key={n} value={n}>{n}</option>)}
                  </select>
                </div>
              </div>

              {/* Field Modifiers */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-bold uppercase text-cyan-300">Doubles Field & Stages</h3>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <select
                    value={calcField.weather}
                    onChange={(e) => setCalcField((f) => ({ ...f, weather: e.target.value }))}
                    className="bg-slate-950 border border-slate-700 rounded px-2 py-1.5"
                  >
                    {['None', 'Sun', 'Rain', 'Sand', 'Snow'].map((w) => <option key={w} value={w}>Weather: {w}</option>)}
                  </select>
                  <select
                    value={calcField.terrain}
                    onChange={(e) => setCalcField((f) => ({ ...f, terrain: e.target.value }))}
                    className="bg-slate-950 border border-slate-700 rounded px-2 py-1.5"
                  >
                    {['None', 'Grassy', 'Psychic', 'Electric', 'Misty'].map((t) => <option key={t} value={t}>Terrain: {t}</option>)}
                  </select>
                  <select
                    value={calcField.atkStage}
                    onChange={(e) => setCalcField((f) => ({ ...f, atkStage: Number(e.target.value) }))}
                    className="bg-slate-950 border border-slate-700 rounded px-2 py-1.5"
                  >
                    {[-2, -1, 0, 1, 2].map((s) => <option key={s} value={s}>Atk Stage: {s > 0 ? `+${s}` : s}</option>)}
                  </select>
                  <select
                    value={calcField.defStage}
                    onChange={(e) => setCalcField((f) => ({ ...f, defStage: Number(e.target.value) }))}
                    className="bg-slate-950 border border-slate-700 rounded px-2 py-1.5"
                  >
                    {[-2, -1, 0, 1, 2].map((s) => <option key={s} value={s}>Def Stage: {s > 0 ? `+${s}` : s}</option>)}
                  </select>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {[
                    ['doublesSpread', 'Spread 0.75×'],
                    ['helpingHand', 'Helping Hand'],
                    ['screens', 'Reflect / Light Screen'],
                    ['burned', 'Burned'],
                    ['crit', 'Critical Hit'],
                  ].map(([k, label]) => (
                    <button
                      key={k}
                      onClick={() => setCalcField((f) => ({ ...f, [k]: !f[k] }))}
                      className={`px-2.5 py-1 text-xs rounded border ${
                        calcField[k] ? 'bg-cyan-500/20 text-cyan-200 border-cyan-500/40' : 'bg-slate-950 text-slate-400 border-slate-800'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Defender */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-bold uppercase text-rose-300">Defender</h3>
                <select
                  value={calcDef.species}
                  onChange={(e) => {
                    const sp = e.target.value;
                    setCalcDef({ species: sp, ...structuredClone(pokedex[sp].defaultSet) });
                  }}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-2 text-sm"
                >
                  {speciesList.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    value={calcDef.item}
                    onChange={(e) => setCalcDef((d) => ({ ...d, item: e.target.value }))}
                    className="bg-slate-950 border border-slate-700 rounded px-2 py-1.5 text-xs"
                    placeholder="Item"
                  />
                  <select
                    value={calcDef.nature}
                    onChange={(e) => setCalcDef((d) => ({ ...d, nature: e.target.value }))}
                    className="bg-slate-950 border border-slate-700 rounded px-2 py-1.5 text-xs"
                  >
                    {Object.keys(NATURES).map((n) => <option key={n} value={n}>{n}</option>)}
                  </select>
                </div>
                <div className="text-xs text-slate-400 font-mono">
                  Defender SP: {Object.entries(calcDef.sp || {}).filter(([, v]) => v > 0).map(([k, v]) => `${v} ${k.toUpperCase()}`).join(' / ')}
                </div>
              </div>
            </div>
          </div>
        )}
        {/* ================= TAB 5: FREE QUERY HUB & DEX ================= */}
        {tab === 'query' && <QueryHub pokedex={pokedex} />}
      </main>

      {/* Global Ctrl+K Quick Ask Spotlight */}
      {quickAskOpen && (
        <div
          className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-start justify-center p-4 pt-12 overflow-y-auto"
          onClick={() => setQuickAskOpen(false)}
        >
          <div className="max-w-3xl w-full" onClick={(e) => e.stopPropagation()}>
            <QueryHub pokedex={pokedex} compact onClose={() => setQuickAskOpen(false)} />
          </div>
        </div>
      )}

      {/* Modals */}
      {showSyncModal && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-xl max-w-lg w-full p-5 space-y-3">
            <h3 className="font-bold text-base">Import Smogon Chaos JSON Manually</h3>
            <p className="text-xs text-slate-400">
              Your site auto-updates weekly via GitHub Actions, or you can paste any JSON from <code className="text-cyan-300">smogon.com/stats/YYYY-MM/chaos/</code> right now for instant local override.
            </p>
            <textarea
              value={chaosPaste}
              onChange={(e) => setChaosPaste(e.target.value)}
              rows={7}
              placeholder='Paste Smogon chaos JSON here...'
              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-xs font-mono"
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setShowSyncModal(false)} className="px-3 py-1.5 text-xs rounded-lg bg-slate-800">Cancel</button>
              <button onClick={handleChaosImport} className="px-3 py-1.5 text-xs rounded-lg bg-emerald-500 text-slate-950 font-semibold">Apply Update</button>
            </div>
          </div>
        </div>
      )}

      {pasteModal && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-xl max-w-lg w-full p-5 space-y-3">
            <h3 className="font-bold text-base">Import Showdown Poképaste</h3>
            <textarea
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              rows={9}
              placeholder="Paste Showdown / Poképaste team text..."
              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2.5 text-xs font-mono"
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setPasteModal(false)} className="px-3 py-1.5 text-xs rounded-lg bg-slate-800">Cancel</button>
              <button
                onClick={() => {
                  const parsed = importPokepaste(pasteText, pokedex);
                  if (parsed.length === 0) return alert('No matching Reg M-D Pokémon found in paste.');
                  const newTeam = { id: `paste-${Date.now()}`, name: `Imported Team (${parsed[0].species})`, mons: parsed };
                  setTeams((prev) => [newTeam, ...prev]);
                  setSelectedTeamId(newTeam.id);
                  setPasteModal(false);
                }}
                className="px-3 py-1.5 text-xs rounded-lg bg-emerald-500 text-slate-950 font-semibold"
              >
                Import Team
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
