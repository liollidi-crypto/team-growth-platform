#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Зміст сторінок для навігатора: _nav/toc.js (window.NAV_TOC).

Запуск з кореня репо:  python3 _nav/build-toc.py
Запускати після кожної зміни HTML-сторінки з _nav/tree.js.

Що робить:
- для кожної сторінки з tree.js, крім гілки «Екрани», збирає заголовки h2 (2-й рівень меню) і h3 (3-й рівень);
- якір заголовка: його id; якщо заголовок — перший у <section>/<article> з id, то id контейнера;
  якщо id немає — ставить заголовку стабільний латинський id (транслітерація) прямо в HTML;
- пише _nav/toc.js. Текст пунктів — текст заголовка без позначок статусу й дат у дужках;
- ставить версію ?v=<хеш файлів _nav> у підключення навігатора на всіх сторінках дерева,
  щоб після зміни навігатора браузер не показував стару копію з кешу (Pages кешує файли на 10 хв).
"""
import hashlib, json, os, re, sys
from html.parser import HTMLParser

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TR = dict(zip('абвгґдеєжзиіїйклмнопрстуфхцчшщьюя',
              ['a', 'b', 'v', 'h', 'g', 'd', 'e', 'ie', 'zh', 'z', 'y', 'i', 'i', 'i', 'k', 'l', 'm', 'n', 'o', 'p',
               'r', 's', 't', 'u', 'f', 'kh', 'ts', 'ch', 'sh', 'shch', '', 'iu', 'ia']))


def slug(text):
    s = ''.join(TR.get(ch, ch) for ch in text.lower())
    s = re.sub(r'[^a-z0-9]+', '-', s).strip('-')
    return s[:48].strip('-') or 'rozdil'


def label(text):
    t = re.sub(r'\s+', ' ', text).strip()
    t = re.sub(r'\s*\((?:[^()]*\d{4}-\d{2}-\d{2}[^()]*|числа умовні)\)', '', t)
    t = re.sub(r'[✅🟡💭⚠️❓️]', '', t)
    t = re.sub(r'\s+([:,.;])', r'\1', t)
    return re.sub(r'\s+', ' ', t).strip(' :·—')


def cut_screens(src):
    """Прибирає гілку «Екрани» (screens: true): її сторінки в навігаторі без розділів, зміст не потрібен."""
    m = re.search(r'\{\s*branch:\s*"[^"]*",\s*screens:\s*true', src)
    if not m:
        return src
    depth, i = 0, m.start()
    while i < len(src):
        if src[i] == '{':
            depth += 1
        elif src[i] == '}':
            depth -= 1
            if depth == 0:
                return src[:m.start()] + src[i + 1:]
        i += 1
    return src


def pages():
    src = open(os.path.join(ROOT, '_nav', 'tree.js'), encoding='utf-8').read()
    src = re.sub(r'/\*.*?\*/', '', src, flags=re.S)
    return re.findall(r'href:\s*"([^"#]+\.html)"', cut_screens(src))


class Scan(HTMLParser):
    def __init__(self, text):
        super().__init__(convert_charrefs=True)
        self.lines = [0]
        for line in text.splitlines(keepends=True):
            self.lines.append(self.lines[-1] + len(line))
        self.stack = []          # відкриті section/article: [id, чи вже був заголовок]
        self.cur = None          # заголовок, що зараз читається
        self.found = []
        self.ids = set()

    def here(self):
        ln, col = self.getpos()
        return self.lines[ln - 1] + col

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if a.get('id'):
            self.ids.add(a['id'])
        if tag in ('section', 'article'):
            self.stack.append([a.get('id'), False])
        elif tag in ('h2', 'h3') and self.cur is None:
            cont = None
            if self.stack and not self.stack[-1][1]:
                self.stack[-1][1] = True
                cont = self.stack[-1][0]
            self.cur = {'tag': tag, 'id': a.get('id'), 'cont': cont, 'pos': self.here(), 'text': ''}

    def handle_endtag(self, tag):
        if tag in ('section', 'article') and self.stack:
            self.stack.pop()
        elif self.cur and tag == self.cur['tag']:
            self.found.append(self.cur)
            self.cur = None

    def handle_data(self, data):
        if self.cur is not None:
            self.cur['text'] += data


def process(rel):
    path = os.path.join(ROOT, rel)
    text = open(path, encoding='utf-8').read()
    sc = Scan(text)
    sc.feed(text)
    inserts, toc = [], []
    for h in sc.found:
        anchor = h['id'] or h['cont']
        if not anchor:
            base = slug(label(h['text']))
            anchor, n = base, 2
            while anchor in sc.ids:
                anchor, n = '%s-%d' % (base, n), n + 1
            sc.ids.add(anchor)
            inserts.append((h['pos'] + len('<' + h['tag']), ' id="%s"' % anchor))
        item = {'id': anchor, 'title': label(h['text'])}
        if h['tag'] == 'h2':
            item['children'] = []
            toc.append(item)
        elif toc:
            toc[-1]['children'].append(item)
        else:
            toc.append(item)
    for pos, ins in sorted(inserts, reverse=True):
        text = text[:pos] + ins + text[pos:]
    if inserts:
        open(path, 'w', encoding='utf-8').write(text)
    for it in toc:
        if not it.get('children'):
            it.pop('children', None)
    return toc, len(inserts)


def all_pages():
    src = open(os.path.join(ROOT, '_nav', 'tree.js'), encoding='utf-8').read()
    src = re.sub(r'/\*.*?\*/', '', src, flags=re.S)
    return re.findall(r'href:\s*"([^"#]+\.html)"', src)


def stamp():
    h = hashlib.sha1()
    for f in ('nav.css', 'tree.js', 'nav.js', 'toc.js'):
        h.update(open(os.path.join(ROOT, '_nav', f), 'rb').read())
    ver = h.hexdigest()[:8]
    for rel in all_pages():
        path = os.path.join(ROOT, rel)
        text = open(path, encoding='utf-8').read()
        new = re.sub(r'(_nav/(?:nav\.css|tree\.js|nav\.js))(?:\?v=[0-9a-z]+)?"', r'\1?v=' + ver + '"', text)
        if new != text:
            open(path, 'w', encoding='utf-8').write(new)
    print('версія навігатора: ' + ver)


def main():
    out = {}
    for rel in pages():
        toc, added = process(rel)
        out[rel] = toc
        n3 = sum(len(i.get('children', [])) for i in toc)
        print('%-24s h2: %2d  h3: %3d  нових id: %d' % (rel, len(toc), n3, added))
    js = ('/* Згенеровано _nav/build-toc.py — не редагувати вручну. Зміст сторінок для навігатора. */\n'
          'window.NAV_TOC = ' + json.dumps(out, ensure_ascii=False, indent=1) + ';\n')
    open(os.path.join(ROOT, '_nav', 'toc.js'), 'w', encoding='utf-8').write(js)
    stamp()


if __name__ == '__main__':
    sys.exit(main())
