#!/usr/bin/env python3
"""Add, replace or remove a book in the ReadEase library. No app update needed.

  python3 tools/add-book.py mybook.txt --title "My Book" --author "A. Writer" \\
      --year 1901 --category Classics --blurb "One line about it."
  python3 tools/add-book.py --remove my-book
  python3 tools/add-book.py --list

Only add books that are out of copyright, or that you have permission to share.
"""
import argparse, hashlib, json, os, re, shutil, sys, tempfile
LIB = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'library')
CATS = ['Self-help', 'Classics', 'Fantasy', 'Adventure', 'Mystery', 'Romance', "Children's", 'Short reads', 'Poetry', 'History']
NUM = r'(?:[IVXLC]+|\d+|(?:TWENTY|THIRTY|FORTY|FIFTY)(?:-\w+)?|ONE|TWO|THREE|FOUR|FIVE|SIX|SEVEN|EIGHT|NINE|TEN|ELEVEN|TWELVE|\w+TEEN)'
CHAPTER = r'^\s*(?:CHAPTER|STAVE)\s+' + NUM + r'\b[.:]?'

def clean(raw):
    """Keeps the book itself: removes the Project Gutenberg header, licence, captions and italics marks."""
    t = raw.lstrip('\ufeff').replace('\r\n', '\n').replace('\r', '\n')
    a, b = re.search(r'\*\*\* ?START OF.*?\*\*\*', t), re.search(r'\*\*\* ?END OF', t)
    if a: t = t[a.end():b.start() if b else None]
    out, depth, i = [], 0, 0
    while i < len(t):                       # captions can contain nested brackets
        if depth == 0 and re.match(r'\[(Illustration|Picture)', t[i:i+14]): depth = 1; i += 1; continue
        if depth: depth += (t[i] == '[') - (t[i] == ']')
        else: out.append(t[i])
        i += 1
    return ''.join(out).replace('_', '')

def paragraphs(lines, width=72):
    res, cur = [], []
    for l in lines + ['']:
        if l.strip(): cur.append(l); continue
        if cur:
            s = [x.strip() for x in cur]
            verse = len(s) > 1 and max(map(len, s[:-1])) <= width * .77  # poems break lines well before the book's usual width
            p = ('\n' if verse else ' ').join(re.sub(r'\s+', ' ', x) for x in s)
            if re.search(r'\w', p) and not re.fullmatch(r'[IVXL]+\.?|THE END\.?|FINIS\.?', p, re.I): res.append(p)
            cur = []
    return res

def nice(t):
    t = re.sub(r'\s+', ' ', t).strip(' .:—-')
    if t.isupper():
        small = {'a','an','and','at','by','for','in','into','of','on','or','the','to','with'}
        w = t.lower().split()
        t = ' '.join(x if i and x in small else re.sub(r'^([“"‘(]*)(\w)', lambda m: m[1] + m[2].upper(), x) for i, x in enumerate(w))
    return t

def split(text, pattern=CHAPTER, label='Chapter', start=None, stop=None, titles=None, drop=None, least=40, unique=True):
    """Returns [{t: title, p: [paragraphs]}]. Contents-page entries are skipped because they have no text under them."""
    L = text.split('\n')
    sizes = sorted(len(l.strip()) for l in L if l.strip()); width = sizes[int(len(sizes) * .9)] if sizes else 72
    if start: L = L[next(i for i, l in enumerate(L) if re.match(start, l)) + 1:]
    if stop: L = L[:next(i for i, l in enumerate(L) if re.match(stop, l))]
    if drop: L = ['' if re.match(drop, l) else l for l in L]
    heads, want = [], {nice(t) for t in titles or []}
    for i, l in enumerate(L):
        if i and L[i-1].strip() or not l.strip(): continue
        if titles:
            if nice(l) in want: heads.append((i, i + 1, nice(l)))
            continue
        m = re.match(pattern, l, re.I if pattern == CHAPTER else 0)
        if not m: continue
        if i + 1 < len(L) and re.match(pattern, L[i+1], re.I if pattern == CHAPTER else 0): continue  # a contents list
        j, rest = i + 1, l[m.end():].strip()
        while j < len(L) and L[j].strip() and j < i + 4: rest += ' ' + L[j].strip(); j += 1
        if len(rest) > 120: j, rest = i + 1, l[m.end():].strip()
        heads.append((i, j, nice(rest)))
    # A title that appears again later is its entry on the contents page.
    if unique: heads = [h for n, h in enumerate(heads) if not h[2] or h[2] not in {x[2] for x in heads[n+1:]}]
    ch = []
    for n, (i, j, t) in enumerate(heads):
        p = paragraphs(L[j:heads[n+1][0] if n + 1 < len(heads) else None], width)
        if sum(len(x.split()) for x in p) >= least: ch.append([t, p])
    if not ch: return [{'t': '', 'p': paragraphs(L, width)}]
    return [{'t': t if not label else f'{label} {n}' + (f': {t}' if t else ''), 'p': p} for n, (t, p) in enumerate(ch, 1)]

def write(path, data):
    fd, tmp = tempfile.mkstemp(dir=os.path.dirname(path)); os.fchmod(fd, 0o644)
    with os.fdopen(fd, 'w', encoding='utf-8') as f: json.dump(data, f, ensure_ascii=False, separators=(',', ':') if 'books' in path else None, indent=None if 'books' in path else 1)
    os.replace(tmp, path)
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()[:10]

def catalog():
    p = os.path.join(LIB, 'catalog.json')
    return json.load(open(p, encoding='utf-8')) if os.path.exists(p) else {'books': []}

def add(meta, chapters, cover=None):
    """Writes the book file first and the catalogue last, so readers never see a half-added book."""
    bid = meta['id']
    if not re.fullmatch(r'[a-z0-9][a-z0-9-]{0,60}', bid): sys.exit('The id may only use a-z, 0-9 and dashes.')
    for d in ('books', 'covers'): os.makedirs(os.path.join(LIB, d), exist_ok=True)
    txt = lambda x: x if isinstance(x, str) else x['t']
    meta.update(chapters=len(chapters), paragraphs=sum(len(c['p']) for c in chapters), words=sum(len(txt(p).split()) for c in chapters for p in c['p']))
    if not meta['words']: sys.exit('No text found in that book.')
    c = catalog(); old = next((b for b in c['books'] if b['id'] == bid), None)
    if cover:
        ext = os.path.splitext(cover)[1].lower()
        if ext not in ('.webp', '.jpg', '.jpeg', '.png'): sys.exit('The cover must be .webp, .jpg or .png')
        shutil.copyfile(cover, os.path.join(LIB, 'covers', bid + ext)); meta['cover'] = f'covers/{bid}{ext}'
    elif old and old.get('cover'): meta.setdefault('cover', old['cover'])
    meta['v'] = write(os.path.join(LIB, 'books', bid + '.json'), {'id': bid, 'chapters': chapters})
    if old: c['books'][c['books'].index(old)] = meta
    else: c['books'].append(meta)
    write(os.path.join(LIB, 'catalog.json'), c)
    return old is not None

def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument('file', nargs='?'); a.add_argument('--title'); a.add_argument('--author'); a.add_argument('--year', type=int)
    a.add_argument('--category', choices=CATS, default='Classics'); a.add_argument('--tags', default='', help='extra categories, separated by commas')
    a.add_argument('--blurb', default=''); a.add_argument('--cover'); a.add_argument('--id'); a.add_argument('--source', default='')
    a.add_argument('--chapters', default=CHAPTER, help='pattern (regular expression) that chapter headings match')
    a.add_argument('--replace', action='store_true', help='allow replacing a book that is already there')
    a.add_argument('--remove', metavar='ID'); a.add_argument('--list', action='store_true')
    o = a.parse_args(); c = catalog()
    if o.list:
        for b in c['books']: print(f"{b['id']:<16}{b['title']} ({b['chapters']} chapters, {b['words']:,} words)")
        return
    if o.remove:
        b = next((b for b in c['books'] if b['id'] == o.remove), None)
        if not b: sys.exit(f'There is no book with the id {o.remove}.')
        c['books'].remove(b); write(os.path.join(LIB, 'catalog.json'), c)
        for f in (f"books/{b['id']}.json", b.get('cover')):
            if f and os.path.exists(os.path.join(LIB, f)): os.remove(os.path.join(LIB, f))
        print(f"Removed {b['title']}."); return
    if not (o.file and o.title and o.author): a.error('give a .txt file, --title and --author')
    bid = o.id or re.sub(r'[^a-z0-9]+', '-', o.title.lower()).strip('-')[:60]
    if any(b['id'] == bid for b in c['books']) and not o.replace: sys.exit(f'"{bid}" is already in the library. Add --replace to update it.')
    ch = split(clean(open(o.file, encoding='utf-8').read()), o.chapters)
    m = {'id': bid, 'title': o.title, 'author': o.author, 'year': o.year, 'cat': o.category, 'tags': [x.strip() for x in o.tags.split(',') if x.strip()], 'blurb': o.blurb, 'source': o.source}
    add({k: v for k, v in m.items() if v not in (None, '')}, ch, o.cover)
    print(f"Added {o.title}: {m['chapters'] if 'chapters' in m else len(ch)} chapter(s). Check the titles:"); print('\n'.join('  ' + (x['t'] or '(one part)') for x in ch[:8]) + ('\n  …' if len(ch) > 8 else ''))
if __name__ == '__main__': main()
