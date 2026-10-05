"""Fresh MCP connection and live workflow probe, saving execution evidence."""
import argparse
import json
import sys
from pathlib import Path

from scripts.launch_managed import runtime_command
from tools.mcp_client import MCPClient


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--offline', action='store_true')
    args = parser.parse_args()
    root, command = runtime_command()
    output = Path(__file__).resolve().parent.parent / 'workspace/repair-current'
    with MCPClient(timeout=300).connect_stdio(command, cwd=str(root)) as client:
        context = client.call_tool('m1frame_context', {'query': 'repair verification'})
        (output / 'fresh-context.json').write_text(json.dumps(context, indent=2), encoding='utf-8')
        print('Fresh MCP connection verified; context saved.', flush=True)
        if args.offline:
            result = client.call_tool('m1frame_ask', {'question': 'm1frame runtime verification', 'max_pages': 1})
            (output / 'fresh-retrieval.json').write_text(json.dumps(result, indent=2), encoding='utf-8')
            print('Offline wiki retrieval completed; no provider calls made.', flush=True)
            return int(result.get('isError', False))
        result = client.call_tool('m1frame_run', {
            'goal': 'Use an investigator story to calculate 2*(3+4) with the calculator, then verify the arithmetic. Return only the expression, numerical answer, and a brief arithmetic check. Do not describe internal workflow stages.',
            'skip_council': False, 'skip_wiki': False})
        (output / 'live-repaired.json').write_text(json.dumps(result, indent=2), encoding='utf-8')
        print(json.dumps(result, ensure_ascii=True), flush=True)
        return int(result.get('isError', False))


if __name__ == '__main__':
    sys.exit(main())
