"""Validate the saved guide and its local evidence links without a browser."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
from collections import Counter
import hashlib
import json
import re

ROOT = Path(__file__).resolve().parents[1]
WORK = Path(__file__).resolve().parent
VOID = set('area base br col embed hr img input link meta param source track wbr'.split())


class Document(HTMLParser):
    def __init__(self):
        super().__init__()
        self.stack, self.errors, self.ids, self.links, self.sections = [], [], [], [], []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if 'id' in attrs:
            self.ids.append(attrs['id'])
        if 'href' in attrs:
            self.links.append(attrs['href'])
        if tag == 'section':
            self.sections.append(attrs.get('id'))
        if tag not in VOID:
            self.stack.append(tag)

    def handle_endtag(self, tag):
        if not self.stack or self.stack[-1] != tag:
            self.errors.append({'closing_tag': tag, 'stack_tail': self.stack[-3:]})
        else:
            self.stack.pop()


guide = ROOT / 'TRITONE_revised_scientific_guide_2026-10-03.html'
doc = Document()
doc.feed(guide.read_text(encoding='utf-8'))
ids = Counter(doc.ids)
broken_anchors = [h for h in doc.links if h.startswith('#') and unquote(h[1:]) not in ids]
missing_files = []
for href in doc.links:
    u = urlsplit(href)
    if not u.scheme and u.path and not (ROOT/unquote(u.path)).exists():
        missing_files.append(href)

# Create the owned output before checking the report's link back to it.
output = WORK/'document_validation.json'
if not output.exists():
    output.write_text('{}', encoding='utf-8')
for md in (WORK/'RESULTS.md', ROOT/'TRITONE_correction_log_2026-10-03.md',
           ROOT/'TRITONE_evidence_register_2026-10-03.md'):
    for href in re.findall(r'\]\(([^\s)]+)\)', md.read_text(encoding='utf-8')):
        u = urlsplit(href)
        if not u.scheme and u.path and not (md.parent/unquote(u.path)).exists():
            missing_files.append(f'{md.name}: {href}')

original_hash = hashlib.sha256((ROOT/'TRITONE_plain_English_visual_guide 2.html').read_bytes()).hexdigest()
references = sorted(int(i[1:]) for i in ids if re.fullmatch(r's\d+', i))
result = {
    'checked_on': '2026-10-04',
    'sections': len(doc.sections),
    'bibliography_entries': len(references),
    'bibliography_contiguous': references == list(range(1, 90)),
    'duplicate_ids': [i for i, n in ids.items() if n > 1],
    'broken_internal_anchors': broken_anchors,
    'missing_local_files': missing_files,
    'tag_errors': doc.errors,
    'unclosed_tags': doc.stack,
    'original_sha256': original_hash,
    'original_unchanged': original_hash == '0ba35e6a1cac50b2cd54d1fe4712f407d8e334fed0e0b64914e7c206497b7e7d',
    'rendered_visual_review': 'Not performed: local-file browser policy blocks inspection.'
}
result['pass'] = (result['sections'] == 15 and result['bibliography_contiguous']
                  and result['original_unchanged']
                  and not any(result[k] for k in ('duplicate_ids', 'broken_internal_anchors',
                                                  'missing_local_files', 'tag_errors', 'unclosed_tags')))
output.write_text(json.dumps(result, indent=2), encoding='utf-8')
print(json.dumps(result, indent=2))
raise SystemExit(0 if result['pass'] else 1)
