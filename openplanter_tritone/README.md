# OpenPlanter workspace for TRITONE

What happened on 29 Oct 2026: OpenPlanter (commit 81d7562) was installed in Claude's sandbox and its
offline test suite ran: 627 passed, 63 skipped, 4 failed — all 4 failures need live US-government APIs
that the sandbox cannot reach. The agent itself could not run there: it needs an LLM provider key, and
OpenRouter and Exa are blocked from both the sandbox and the Linux VM on this PC. OpenPlanter's recursive
method (decompose → parallel sub-investigations with acceptance criteria → entity resolution →
evidence chains) was therefore executed with four parallel sub-agents; their outputs are in data/.

To continue with OpenPlanter itself on this PC, use run_openplanter.ps1 (Ollama locally, or your own
API key). The wiki pages in .openplanter/wiki/ describe the public data sources most useful for TRITONE.
