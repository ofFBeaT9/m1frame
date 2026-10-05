"""Backed-up structural migration; never generates claims or edits raw sources."""
from __future__ import annotations

import argparse
import datetime
import hashlib
import json
import shutil
from pathlib import Path

from agents.wiki import LLMWiki
from agents.wiki_contract import LINK, normalize_page, render_page, split_page


def repair(root: Path, backup: Path) -> dict:
    wiki = LLMWiki(None, {'directory': str(root), 'purpose_file': str(root.parent / 'purpose.md')})
    wiki.read_purpose()
    index = wiki._read_index_snapshot()
    raw_before = {str(p.relative_to(root)): hashlib.sha256(p.read_bytes()).hexdigest()
                  for p in (root / 'raw').rglob('*') if p.is_file()}
    pages = wiki._load_all_pages()
    titles = {p.title for p in pages}
    source_stems = {Path(p.filename).stem for p in pages if p.page_type == 'source'}
    result = {'changed': [], 'unresolved_sources': {}, 'raw_unchanged': False}
    for page in pages:
        path = root / page.filename
        try:
            fm, body = split_page(page.content)
        except ValueError:
            continue  # Structural files are not knowledge pages.
        # The legacy raw alias points to an actual immutable file, not a wiki page.
        alias = 'Raw — Biohub Kaggle Winning Strategy (Bilingual)'
        target = root / 'raw/sources/biohub-kaggle-winning-strategy-bilingual.md'
        if target.exists():
            body = body.replace('[[' + alias + ']]', '[Raw source](../raw/sources/' + target.name + ')')
        refs = set(LINK.findall(body)) - {fm['title']}
        fm['related'] = ['[[' + name + ']]' for name in sorted(refs)]
        if fm.get('confidence') not in {'high', 'medium', 'low'}:
            fm['legacy_confidence'] = fm.get('confidence')
            fm['confidence'] = 'low'
        if fm.get('page_type') != 'source':
            unresolved = [ref for ref in fm.get('sources', []) if ref not in source_stems]
            if unresolved:
                # Never fabricate a source page just to make the linter green.
                result['unresolved_sources'][page.filename] = unresolved
                fm['evidence_status'] = 'legacy provenance requires source ingest'
                fm['confidence'] = 'low'
        revised = normalize_page(render_page(fm, body), titles)
        if revised != page.content:
            saved = backup / page.filename
            saved.parent.mkdir(parents=True, exist_ok=True)
            if not saved.exists():
                shutil.copy2(path, saved)
            path.write_text(revised, encoding='utf-8')
            result['changed'].append(page.filename)
        if '[[' + page.title + ']]' not in index:
            wiki._update_index(page)
    raw_after = {str(p.relative_to(root)): hashlib.sha256(p.read_bytes()).hexdigest()
                 for p in (root / 'raw').rglob('*') if p.is_file()}
    assert raw_before == raw_after, 'Immutable raw content changed'
    result['raw_unchanged'] = True
    result['unresolved_links'] = sorted({ref for p in wiki._load_all_pages()
                                         for ref in LINK.findall(split_page(p.content)[1])
                                         if ref not in titles})
    wiki._append_log('metadata-repair', f"{len(result['changed'])} pages; legacy source gaps flagged; raw hashes unchanged")
    return result


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('wiki', type=Path)
    parser.add_argument('--backup', type=Path, required=True)
    args = parser.parse_args()
    report = repair(args.wiki.resolve(), args.backup.resolve())
    args.backup.mkdir(parents=True, exist_ok=True)
    (args.backup / 'report.json').write_text(json.dumps(report, indent=2), encoding='utf-8')
    print(json.dumps({**report, 'unresolved_sources': len(report['unresolved_sources']),
                      'changed': len(report['changed']), 'date': str(datetime.date.today())}, indent=2))
