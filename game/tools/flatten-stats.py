#!/usr/bin/env python3
"""Pixel Pigskin stats post-processing (v2.26). Python 3, standard library only.

    python tools/flatten-stats.py [pixel-pigskin-games.jsonl] [--out FOLDER]

Reads the JSONL written by tools/export-stats.mjs (one game per line) and writes, into the folder (default: the current folder):
  games.csv    one row per game. Nested keys are joined with dots (g.pass_yds, tm.qb_arm, lg.team_power, qs.me.0 ...).
               The columns are the UNION of every key found in the file, so a stat added to d later shows up as a new column with no change here.
               The player list (d.p) is not in games.csv: it goes to players.csv. An old s: 1 game is included with the keys it has: its 31 record numbers
               appear under the same g.* names as in a new game (g.season ... g.rec_td) and its x as g.credits_spent.
  players.csv  one row per player line per game: season, week, tester, version, level, format, then every key of the line
               (slot, pos, name, pass_att, catches, rt.arm, id, age, pot, ...). New keys appear as new columns too.
It prints the number of games per tester and per game version, and runs the consistency check: for each new-shape game the player lines must add up to the
team totals in g (pass attempts, completions, yards, touchdowns, interceptions, sacks; catches = completions; receiving yards = pass yards; receiving TDs = pass TDs;
rush attempts, yards, touchdowns; field goals made and tried). The games that fail are listed by tester, season and week, with the numbers.

The files hold PLAYER NAMES: they stay private. Add these lines to .gitignore (and never upload them):
    pixel-pigskin-games.jsonl
    games.csv
    players.csv
"""
import csv
import json
import os
import sys

# the 31 numbers of the old s: 1 record, in order (the same names as g in a new game)
COLS = ['season', 'week', 'opp', 'home', 'pts_for', 'pts_against', 'overtime', 'level', 'speed_step', 'defense_on',
        'first_downs', 'turnovers', 'sacks', 'completions', 'attempts', 'pass_yds', 'pass_td', 'interceptions',
        'rush_att', 'rush_yds', 'rush_td', 'fg_made', 'fg_tried',
        'rusher_slot', 'rusher_att', 'rusher_yds', 'rusher_td', 'receiver_slot', 'catches', 'rec_yds', 'rec_td']

# (sum of this field over the player lines, the team total in g it must equal)
CHECKS = [
    ('pass_att', 'attempts'), ('pass_comp', 'completions'), ('pass_yds', 'pass_yds'), ('pass_td', 'pass_td'),
    ('pass_int', 'interceptions'), ('sacks_taken', 'sacks'),
    ('catches', 'completions'), ('rec_yds', 'pass_yds'), ('rec_td', 'pass_td'),
    ('rush_att', 'rush_att'), ('rush_yds', 'rush_yds'), ('rush_td', 'rush_td'),
    ('fg_made', 'fg_made'), ('fg_tried', 'fg_tried'),
]
LEAD = ['tester', 'time', 's', 'v', 'f']


def flatten(obj, prefix='', out=None, skip=()):
    """nested dicts and lists -> {'a.b.0': value}; a key listed in skip is left out at the top level only"""
    if out is None:
        out = {}
    if isinstance(obj, dict):
        for k, v in obj.items():
            if not prefix and k in skip:
                continue
            flatten(v, prefix + '.' + k if prefix else str(k), out)
    elif isinstance(obj, list):
        for i, v in enumerate(obj):
            flatten(v, prefix + '.' + str(i) if prefix else str(i), out)
    else:
        out[prefix] = obj
    return out


def cell(v):
    if v is None:
        return ''
    if isinstance(v, bool):
        return '1' if v else '0'
    s = str(v)
    # a spreadsheet must never run a stored string as a formula
    if s and s[0] in '=+-@\t\r':
        try:
            float(s)
        except ValueError:
            s = "'" + s
    return s


def game_detail(g):
    """the d object of a game; an old s: 1 line becomes {'g': {named numbers}} so it lines up with the new ones"""
    if g.get('s') == 2 and isinstance(g.get('d'), dict):
        return g['d']
    r = g.get('r')
    if isinstance(r, list) and len(r) == 31:
        gg = {c: r[i] for i, c in enumerate(COLS)}
        gg['credits_spent'] = g.get('x', -1)
        return {'g': gg}
    return {}


def write_csv(path, rows, lead=()):
    cols = list(lead)
    seen = set(cols)
    for r in rows:
        for k in r:
            if k not in seen:
                seen.add(k)
                cols.append(k)
    with open(path, 'w', newline='', encoding='utf-8') as f:
        w = csv.writer(f)
        w.writerow(cols)
        for r in rows:
            w.writerow([cell(r.get(c)) for c in cols])
    return cols


def consistency(d):
    """list of (field, sum of the player lines, team total) that do not match; None when the game has no player lines"""
    p, g = d.get('p'), d.get('g')
    if not isinstance(p, list) or not isinstance(g, dict):
        return None
    bad = []
    for pf, gf in CHECKS:
        tot = g.get(gf)
        if not isinstance(tot, (int, float)):
            continue
        s = sum(l.get(pf, 0) for l in p if isinstance(l, dict) and isinstance(l.get(pf, 0), (int, float)))
        if s != tot:
            bad.append((pf, s, gf, tot))
    return bad


def main(argv):
    src, out = 'pixel-pigskin-games.jsonl', '.'
    i = 0
    while i < len(argv):
        if argv[i] == '--out':
            i += 1
            out = argv[i]
        elif argv[i] in ('-h', '--help'):
            print(__doc__)
            return 0
        else:
            src = argv[i]
        i += 1
    if not os.path.isfile(src):
        print('Cannot find ' + src + '. Run tools/export-stats.mjs first.', file=sys.stderr)
        return 2
    os.makedirs(out, exist_ok=True)
    games, bad_lines = [], 0
    with open(src, encoding='utf-8') as f:
        for line in f:
            line = line.strip()
            if not line:
                continue
            try:
                g = json.loads(line)
                if not isinstance(g, dict):
                    raise ValueError
                games.append(g)
            except ValueError:
                bad_lines += 1
    game_rows, player_rows, fails = [], [], []
    per_tester, per_version = {}, {}
    n_old = n_new = 0
    for g in games:
        d = game_detail(g)
        n_new += g.get('s') == 2
        n_old += g.get('s') != 2
        head = {'tester': g.get('tester'), 'time': g.get('time'), 's': g.get('s'), 'v': g.get('v'), 'f': g.get('f')}
        flat = flatten(d, skip=('p',))
        game_rows.append({**head, **flat})
        per_tester[g.get('tester')] = per_tester.get(g.get('tester'), 0) + 1
        per_version[g.get('v')] = per_version.get(g.get('v'), 0) + 1
        gg = d.get('g', {}) if isinstance(d.get('g'), dict) else {}
        for l in d.get('p', []) if isinstance(d.get('p'), list) else []:
            if isinstance(l, dict):
                player_rows.append({'season': gg.get('season'), 'week': gg.get('week'), 'tester': g.get('tester'), 'version': g.get('v'),
                                    'level': gg.get('level'), 'format': g.get('f'), **flatten(l)})
        if g.get('s') == 2:
            bad = consistency(d)
            if bad:
                fails.append((g.get('tester'), gg.get('season'), gg.get('week'), bad))
    gcols = write_csv(os.path.join(out, 'games.csv'), game_rows, LEAD)
    pcols = write_csv(os.path.join(out, 'players.csv'), player_rows, ['season', 'week', 'tester', 'version', 'level', 'format'])
    print('Read %d games (%d new shape s 2, %d old shape s 1)%s.' % (len(games), n_new, n_old, ', %d unreadable lines skipped' % bad_lines if bad_lines else ''))
    print('Games per tester: ' + (', '.join('%s %d' % (k, v) for k, v in sorted(per_tester.items(), key=lambda x: str(x[0]))) or 'none') + '.')
    print('Games per version: ' + (', '.join('v%s %d' % (k, v) for k, v in sorted(per_version.items(), key=lambda x: str(x[0]))) or 'none') + '.')
    print('Wrote %s (%d rows, %d columns) and %s (%d rows, %d columns).' % (os.path.join(out, 'games.csv'), len(game_rows), len(gcols), os.path.join(out, 'players.csv'), len(player_rows), len(pcols)))
    checked = n_new
    print('Consistency check (player lines against team totals), %d new-shape games checked: %s' % (checked, 'all consistent.' if not fails else '%d game(s) FAIL:' % len(fails)))
    for t, season, week, bad in fails:
        print('  %s season %s week %s: ' % (t, season, week) + '; '.join('%s lines %s, g.%s %s' % (a, b, c, d2) for a, b, c, d2 in bad))
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
