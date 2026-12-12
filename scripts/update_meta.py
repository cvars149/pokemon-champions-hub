#!/usr/bin/env python3
"""
Weekly Meta & Matchup Updater for Pokémon Champions Command Center.
Fetches live usage statistics from Smogon (/stats/YYYY-MM/chaos/) and recent
public tournament standings/teams from Limitless Play API, then merges updates
safely into public/data/meta.json without breaking local base stats or offline fallbacks.

Zero third-party dependencies (Python 3.9+ stdlib only).
"""

import argparse
import datetime
import json
import re
import sys
import urllib.error
import urllib.request
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
META_PATH = ROOT / "public" / "data" / "meta.json"
USER_AGENT = "PokemonChampionsCommandCenter/1.0 (+https://github.com)"


def fetch_text(url: str, timeout: int = 20) -> str:
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read().decode("utf-8", errors="replace")


def fetch_json(url: str, timeout: int = 25):
    return json.loads(fetch_text(url, timeout=timeout))


def normalize_name(name: str) -> str:
    """Normalize Showdown/Limitless names to display format (e.g. Heatran-Mega -> Mega Heatran)."""
    if not name:
        return ""
    n = name.strip()
    if n.endswith("-Mega-Y"):
        return f"Mega {n[:-7]} Y"
    if n.endswith("-Mega-X"):
        return f"Mega {n[:-7]} X"
    if n.endswith("-Mega-Z"):
        return f"Mega {n[:-7]} Z"
    if n.endswith("-Mega"):
        return f"Mega {n[:-5]}"
    return n


def discover_latest_smogon_month() -> str | None:
    html = fetch_text("https://www.smogon.com/stats/")
    months = sorted(set(re.findall(r'href="(20\d{2}-\d{2})/"', html)))
    return months[-1] if months else None


def discover_champions_chaos_files(month: str, format_hint: str) -> dict[str, str]:
    """Find available rating cutoffs (0, 1500, 1630, 1760) for the active Champions VGC format."""
    chaos_url = f"https://www.smogon.com/stats/{month}/chaos/"
    html = fetch_text(chaos_url)
    all_files = re.findall(r'href="([^"]+\.json)"', html)

    # Prefer exact format_hint, else pick newest gen9championsvgc* format
    matching = [f for f in all_files if format_hint in f.lower()]
    if not matching:
        matching = [f for f in all_files if "championsvgc" in f.lower() and "bo3" not in f.lower()]
    if not matching:
        matching = [f for f in all_files if "champions" in f.lower()]
    if not matching:
        return {}

    # Pick the latest regulation prefix alphabetically (e.g. regmd > regmc > regmb)
    prefixes = sorted({f.rsplit("-", 1)[0] for f in matching if "-" in f})
    chosen_prefix = prefixes[-1]
    result = {}
    for cutoff in ("0", "1500", "1630", "1760"):
        fname = f"{chosen_prefix}-{cutoff}.json"
        if fname in all_files:
            result[cutoff] = chaos_url + fname
    return result


def parse_spread_to_sp(spread_str: str) -> tuple[str, dict[str, int]]:
    """Parse Showdown spread 'Nature:hp/atk/def/spa/spd/spe' into Champions SP (max 32/stat, 66 total)."""
    try:
        nature, vals = spread_str.split(":")
        nums = [int(x) for x in vals.split("/")]
        if len(nums) != 6:
            raise ValueError
        # If Showdown exported raw EVs (sum > 66), convert roughly to Champions SP (EV/8)
        if sum(nums) > 66:
            nums = [min(32, round(v / 8)) for v in nums]
            while sum(nums) > 66:
                idx = max(range(6), key=lambda i: nums[i])
                nums[idx] -= 1
        keys = ("hp", "atk", "def", "spa", "spd", "spe")
        return nature, dict(zip(keys, nums))
    except Exception:
        return "Modest", {"hp": 2, "atk": 0, "def": 0, "spa": 32, "spd": 0, "spe": 32}


def sync_smogon_stats(meta: dict, format_hint: str) -> tuple[bool, str]:
    try:
        month = discover_latest_smogon_month()
        if not month:
            return False, "Could not list Smogon stats directories"
        files = discover_champions_chaos_files(month, format_hint)
        if not files:
            return False, f"No Champions chaos JSON found in {month}"

        bracket_map = {"1500": "s1500", "1630": "s1630", "1760": "ingame"}
        updated_count = 0

        for cutoff, url in files.items():
            if cutoff not in bracket_map and cutoff != "0":
                continue
            print(f"[Smogon] Fetching {url} ...")
            chaos = fetch_json(url)
            total_weight = float(chaos.get("info", {}).get("metagame_weight", 0) or 0)
            data = chaos.get("data", {})
            if not data:
                continue

            # If metagame_weight missing, compute from sum of raw counts / 6
            if total_weight <= 0:
                total_weight = sum(v.get("usage", 0) for v in data.values()) / 6.0 or 1.0

            for raw_mon, entry in data.items():
                mon = normalize_name(raw_mon)
                if mon not in meta["pokedex"]:
                    continue
                usage_pct = round(float(entry.get("usage", 0)) * 100.0, 1)
                if cutoff in bracket_map:
                    meta["pokedex"][mon]["usage"][bracket_map[cutoff]] = usage_pct

                # On 1630 (or 1500 fallback), update itemOdds, topMoves, teammates, defaultSet
                if cutoff == "1630" or ("1630" not in files and cutoff == "1500"):
                    items = entry.get("Items", {})
                    if items:
                        tot = sum(items.values()) or 1
                        top_items = sorted(items.items(), key=lambda kv: -kv[1])[:4]
                        meta["pokedex"][mon]["itemOdds"] = [
                            [k.title(), max(1, round(v * 100 / tot))] for k, v in top_items if k.lower() != "nothing"
                        ]
                        if meta["pokedex"][mon]["itemOdds"]:
                            meta["pokedex"][mon]["defaultSet"]["item"] = meta["pokedex"][mon]["itemOdds"][0][0]

                    moves = entry.get("Moves", {})
                    if moves:
                        tot = sum(moves.values()) / 4.0 or 1
                        top_moves = sorted(moves.items(), key=lambda kv: -kv[1])[:6]
                        meta["pokedex"][mon]["topMoves"] = [
                            [k.title(), min(99, max(1, round(v * 100 / tot)))] for k, v in top_moves if k
                        ]
                        if len(meta["pokedex"][mon]["topMoves"]) >= 4:
                            meta["pokedex"][mon]["defaultSet"]["moves"] = [m[0] for m in meta["pokedex"][mon]["topMoves"][:4]]

                    spreads = entry.get("Spreads", {})
                    if spreads:
                        best_spread = max(spreads.items(), key=lambda kv: kv[1])[0]
                        nat, sp = parse_spread_to_sp(best_spread)
                        meta["pokedex"][mon]["defaultSet"]["nature"] = nat
                        meta["pokedex"][mon]["defaultSet"]["sp"] = sp

                    teammates = entry.get("Teammates", {})
                    if teammates:
                        top_tm = [normalize_name(k) for k, _ in sorted(teammates.items(), key=lambda kv: -kv[1])[:5]]
                        meta["pokedex"][mon]["teammates"] = top_tm

                    updated_count += 1

        return True, f"Smogon {month} synced ({updated_count} species refreshed)"
    except Exception as exc:
        return False, f"Smogon sync skipped: {exc}"


def sync_limitless_weekly(meta: dict, reg_keyword: str) -> tuple[bool, str]:
    """Fetch recent Champions / Reg M-D tournaments from Limitless Play public API."""
    try:
        url = "https://play.limitlesstcg.com/api/tournaments?game=VGC&limit=40"
        print(f"[Limitless] Fetching {url} ...")
        tournaments = fetch_json(url)
        if not isinstance(tournaments, list):
            return False, "Unexpected Limitless response"

        keywords = [reg_keyword.lower(), "m-d", "champions"]
        matching = [
            t for t in tournaments
            if int(t.get("players", 0) or 0) >= 16
            and any(kw in str(t.get("name", "")).lower() or kw in str(t.get("format", "")).lower() for kw in keywords)
        ][:12]

        if not matching:
            return False, "No recent >=16-player Champions tournaments matched"

        mon_counts = Counter()
        total_teams = 0
        extracted_teams = []

        for tourney in matching:
            tid = tourney.get("id")
            if not tid:
                continue
            try:
                standings = fetch_json(f"https://play.limitlesstcg.com/api/tournaments/{tid}/standings")
            except Exception:
                continue
            if not isinstance(standings, list):
                continue

            for idx, row in enumerate(standings):
                deck = row.get("deck") or row.get("pokemon") or []
                if isinstance(deck, dict):
                    deck = deck.get("pokemon") or []
                mons = []
                for item in deck:
                    raw = item.get("name") if isinstance(item, dict) else str(item)
                    norm = normalize_name(raw)
                    if norm:
                        mons.append(norm)
                if len(mons) >= 4:
                    total_teams += 1
                    for m in set(mons[:6]):
                        mon_counts[m] += 1
                    # Capture #1 / #2 top-cut teams whose mons exist in our dex
                    known_mons = [m for m in mons[:6] if m in meta["pokedex"]]
                    if idx < 2 and len(known_mons) == 6 and len(extracted_teams) < 6:
                        extracted_teams.append({
                            "id": f"limitless-{tid}-{idx+1}",
                            "name": f"{known_mons[0]} + {known_mons[1]} ({tourney.get('name', 'Weekly')[:28]})",
                            "archetype": "Weekly Tournament Top Cut",
                            "bracket": "Limitless Top Cut (Reg M-D)",
                            "placement": f"#{idx+1} — {tourney.get('name', 'Tournament')} ({tourney.get('players', '?')}p)",
                            "date": str(tourney.get("date", ""))[:10] or datetime.date.today().isoformat(),
                            "notes": "Auto-imported from Limitless Play weekly public standings.",
                            "mons": known_mons,
                        })

        if total_teams == 0:
            return False, "Matched tournaments had no public open-sheet rosters"

        # Update Limitless usage % and compute weekly delta vs previous snapshot
        for mon, info in meta["pokedex"].items():
            prev = float(info.get("usage", {}).get("limitless", 0.0))
            curr = round((mon_counts.get(mon, 0) / total_teams) * 100.0, 1)
            if curr > 0:
                info["delta"] = round(curr - prev, 1)
                info["usage"]["limitless"] = curr

        if extracted_teams:
            # Keep newly discovered weekly teams at top + preserve curated baseline teams
            seen = {t["id"] for t in extracted_teams}
            curated = [t for t in meta.get("popularTeams", []) if t["id"] not in seen]
            meta["popularTeams"] = (extracted_teams + curated)[:12]

        return True, f"Limitless synced ({len(matching)} events · {total_teams} teams)"
    except Exception as exc:
        return False, f"Limitless sync skipped: {exc}"


def main():
    parser = argparse.ArgumentParser(description="Update Pokémon Champions meta.json")
    parser.add_argument("--regulation", default="Regulation M-D", help="Current regulation label")
    parser.add_argument("--format-hint", default="gen9championsvgc2026regmd", help="Smogon format substring")
    args = parser.parse_args()

    if not META_PATH.exists():
        print(f"ERROR: {META_PATH} not found.", file=sys.stderr)
        sys.exit(1)

    meta = json.loads(META_PATH.read_text(encoding="utf-8"))
    now_iso = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

    ok_smogon, msg_smogon = sync_smogon_stats(meta, args.format_hint)
    ok_limitless, msg_limitless = sync_limitless_weekly(meta, args.regulation)

    print(f"-> {msg_smogon}")
    print(f"-> {msg_limitless}")

    meta["regulation"] = args.regulation
    meta["updatedAt"] = now_iso
    meta["version"] = datetime.datetime.now(datetime.timezone.utc).strftime("%Y.%m.%d")
    meta["sources"] = [
        {"name": "Limitless Play Tournaments", "sample": msg_limitless, "status": "synced" if ok_limitless else "cached"},
        {"name": "Smogon Usage Stats", "sample": msg_smogon, "status": "synced" if ok_smogon else "cached"},
    ]

    META_PATH.write_text(json.dumps(meta, indent=2) + "\n", encoding="utf-8")
    print(f"Saved updated {META_PATH} at {now_iso}")


if __name__ == "__main__":
    main()
