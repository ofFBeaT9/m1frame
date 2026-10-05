"""Deploy this audit's explicit file set with backups; preserve credentials/history."""
from __future__ import annotations

import datetime
import hashlib
import json
import shutil
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
RUNTIME = Path.home() / 'Documents/Codex/m1frame-data'
FILES = ['agents/karpathy.py', 'agents/wiki.py', 'agents/wiki_contract.py',
         'agents/council.py', 'agents/openplanter.py', 'agents/tool_loop.py',
         'modules/output.py', 'modules/receipts.py', 'modules/status.py',
         'README.md', 'sensors/tools.py', 'llm_client.py', 'scripts/run_workflow.py', 'scripts/test_audit_repairs.py',
         'scripts/repair_wiki_metadata.py', 'api/server.py', 'studio/data.py', 'mcp_server.py']


def main():
    from agents.wiki_contract import split_page
    stamp = datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%dT%H%M%SZ')
    backup = RUNTIME / '.runtime-backups' / ('audit-repairs-' + stamp)
    backup.mkdir(parents=True)
    secret = RUNTIME / '.env'
    secret_before = hashlib.sha256(secret.read_bytes()).hexdigest() if secret.exists() else None
    for name in FILES + ['config.yaml']:
        source, target = ROOT / name, RUNTIME / name
        saved = backup / name
        if target.exists():
            saved.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(target, saved)
        if name != 'config.yaml':
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(source, target)
    cfg = yaml.safe_load((RUNTIME / 'config.yaml').read_text(encoding='utf-8'))
    cfg['wiki'].update(directory=str(ROOT / 'wiki'), index_file=str(ROOT / 'wiki/index.md'),
                       purpose_file=str(ROOT / 'purpose.md'))
    cfg.setdefault('adhd', {})['enabled'] = True
    cfg.setdefault('council', {})['judge_model'] = None  # use the actual configured free provider
    cfg.setdefault('karpathy', {})['force_cot'] = False
    cfg.setdefault('sensors', {})['path'] = str(ROOT / 'agents')
    cfg.setdefault('scientific', {})['path'] = str(RUNTIME / '.external/scientific-skills')
    cfg['scientific']['enabled'] = True
    cfg.setdefault('openrouter', {})['max_retries'] = 2
    (RUNTIME / 'config.yaml').write_text(yaml.safe_dump(cfg, allow_unicode=True, sort_keys=False), encoding='utf-8')
    # Project CLI uses the same provider configuration and credential file by reference.
    project = yaml.safe_load((ROOT / 'config.yaml').read_text(encoding='utf-8'))
    for key in ['backend', 'openrouter', 'wiki', 'adhd', 'council', 'karpathy', 'sensors', 'scientific', 'headroom']:
        project[key] = cfg[key]
    project['environment_file'] = str(secret)
    (ROOT / 'config.yaml').write_text(yaml.safe_dump(project, allow_unicode=True, sort_keys=False), encoding='utf-8')
    # Preserve the old runtime wiki in place; migrate unique existing pages only.
    primary = ROOT / 'wiki'
    titles = set()
    for directory in ['entities', 'concepts', 'sources', 'synthesis', 'queries']:
        for page in (primary / directory).glob('*.md'):
            titles.add(split_page(page.read_text(encoding='utf-8-sig'))[0]['title'])
    migrated, retained = [], []
    for directory in ['entities', 'concepts', 'sources', 'synthesis', 'queries']:
        for page in (RUNTIME / 'wiki' / directory).glob('*.md'):
            fm, _ = split_page(page.read_text(encoding='utf-8-sig'))
            target = primary / directory / page.name
            if fm['title'] in titles or target.exists():
                retained.append(str(page))
                continue
            shutil.copy2(page, target)
            titles.add(fm['title'])
            with (primary / 'index.md').open('a', encoding='utf-8') as handle:
                handle.write(f"\n- [[{fm['title']}]] — migrated existing runtime page.\n")
            migrated.append(str(target))
    with (primary / 'log.md').open('a', encoding='utf-8') as handle:
        handle.write(f'\n## [{stamp}] runtime-wiki-migration | {len(migrated)} unique pages; original runtime wiki retained.\n')
    secret_after = hashlib.sha256(secret.read_bytes()).hexdigest() if secret.exists() else None
    assert secret_before == secret_after, 'Credential file was modified'
    manifest = {'backup': str(backup), 'files': FILES, 'credentials_unchanged': True,
                'primary_wiki': str(primary), 'migrated': migrated, 'retained_originals': retained}
    (ROOT / 'workspace/repair-current/deployment.json').write_text(json.dumps(manifest, indent=2), encoding='utf-8')
    print(json.dumps(manifest, indent=2))


if __name__ == '__main__':
    main()
