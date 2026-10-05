# Run OpenPlanter on this workspace (Windows PowerShell). Requires Python 3.10+.
# Option A - local model, no API key (Ollama must be running: `ollama serve`, then `ollama pull qwen2.5:14b`):
#   .\run_openplanter.ps1 -Provider ollama -Model qwen2.5:14b
# Option B - hosted model: set ANTHROPIC_API_KEY (or OPENAI_API_KEY / OPENROUTER_API_KEY) first, then:
#   .\run_openplanter.ps1 -Provider anthropic
# Web search inside OpenPlanter needs EXA_API_KEY; without it the agent can still fetch URLs it is given.
param([string]$Provider = "ollama", [string]$Model = "")
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
if (-not (Get-Command openplanter-agent -ErrorAction SilentlyContinue)) {
  python -m pip install --user "openplanter-agent @ git+https://github.com/ShinMegamiBoson/OpenPlanter@81d7562"
}
$task = Get-Content -Raw (Join-Path $here "TASK.md")
$cli = @("--workspace", $here, "--provider", $Provider, "--recursive", "--acceptance-criteria", "--task", $task)
if ($Model) { $cli += @("--model", $Model) }
openplanter-agent @cli
