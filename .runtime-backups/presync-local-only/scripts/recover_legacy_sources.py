"""Recover resolvable legacy source references using exactly two model passes each."""
import json
from pathlib import Path

from agents.wiki import LLMWiki, _read_text
from agents.wiki_contract import LINK, render_page, split_page
from llm_client import LLMClient, load_config


# Verified against report headings and the legacy wiki references. Do not infer
# provenance from a similarly named folder alone.
SOURCE_ALIASES = {
    'biohub-exec-cycle': 'studies/biohub-cell-tracking/exec/FINAL_REPORT.md',
    'biohub-finalrun-cycle': 'studies/biohub-cell-tracking/finalrun/FINAL_REPORT.md',
    'biohub-gap-cycle-2026-08': 'studies/biohub-cell-tracking/gap/FINAL_REPORT.md',
    'biohub-limits-cycle': 'studies/biohub-cell-tracking/limits/FINAL_REPORT.md',
    'biohub-linker-cycle-2026-08-13': 'studies/biohub-cell-tracking/linker/FINAL_REPORT.md',
}


def main():
    root = Path(__file__).resolve().parent.parent
    cfg = load_config(str(root / 'config.yaml'))
    wiki = LLMWiki(LLMClient(str(root / 'config.yaml')), {**cfg['wiki'], 'vector_store': 'file'})
    wiki.read_purpose()
    wiki._read_index_snapshot()
    pages = wiki._load_all_pages()
    existing = {Path(p.filename).stem for p in pages if p.page_type == 'source'}
    refs = sorted({s for p in pages if p.page_type != 'source' for s in p.sources if s not in existing})
    report_path = root / 'workspace/repair-current/source-recovery.json'
    report = json.loads(report_path.read_text()) if report_path.exists() else {'recovered': {}, 'unavailable': [], 'errors': {}}
    for ref in refs:
        if ref in report['recovered']:
            continue
        candidates = [root / ref, root / 'studies' / ref]
        if ref in SOURCE_ALIASES:
            candidates.insert(0, root / SOURCE_ALIASES[ref])
        if '/' not in ref and ':' not in ref:
            candidates += list((root / 'wiki/raw/sources').glob(ref + '.*'))
        source = next((p for p in candidates if p.is_file()), None)
        if source is None:
            source = next((p / 'FINAL_REPORT.md' for p in candidates if (p / 'FINAL_REPORT.md').is_file()), None)
        if source is None:
            report['unavailable'] = sorted(set(report['unavailable']) | {ref})
            continue
        report['unavailable'] = [item for item in report['unavailable'] if item != ref]
        try:
            page = wiki.ingest(_read_text(source), topic_hint=f'Legacy reference {ref}. Summarize only the supplied source excerpt; distinguish reported claims from verified facts.',
                               source_name=ref, page_type='source')
            report['recovered'][ref] = {'source': str(source), 'slug': Path(page.filename).stem, 'title': page.title}
            report['errors'].pop(ref, None)
            print('Recovered source reference: ' + ref, flush=True)
        except Exception as exc:
            report['errors'][ref] = str(exc)[:350]
            print('Source recovery stopped: ' + type(exc).__name__, flush=True)
            break
        finally:
            report_path.write_text(json.dumps(report, indent=2), encoding='utf-8')
    # Retain low confidence: recovered provenance alone is not factual revalidation.
    for page in wiki._load_all_pages():
        if page.page_type == 'source':
            continue
        fm, body = split_page(page.content)
        changed = False
        source_refs = []
        for ref in fm.get('sources', []):
            recovered = report['recovered'].get(ref)
            if recovered:
                source_refs.append(recovered['slug'])
                if '[[' + recovered['title'] + ']]' not in body:
                    body += '\n\nSource record: [[' + recovered['title'] + ']].'
                changed = True
            else:
                source_refs.append(ref)
        if changed:
            fm['sources'] = list(dict.fromkeys(source_refs))
            fm['related'] = ['[[' + x + ']]' for x in sorted(set(LINK.findall(body)) - {fm['title']})]
            fm['evidence_status'] = 'source references recovered where available; claims not revalidated'
            (wiki.wiki_dir / page.filename).write_text(render_page(fm, body), encoding='utf-8')
    wiki._append_log('source-recovery', f"{len(report['recovered'])} source references recovered; unresolved references preserved")
    report_path.write_text(json.dumps(report, indent=2), encoding='utf-8')
    print(json.dumps({'recovered': len(report['recovered']), 'unavailable': report['unavailable'], 'errors': report['errors']}))


if __name__ == '__main__':
    main()
