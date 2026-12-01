"""
agents/council.py — LLM Council (The QA Gate)
Based on: github.com/gcpdev/llm-council-skill

Two distinct modes (the actual gcpdev pattern):

  Mode 1 — brainstorm(task):
    Consult personas BEFORE generating anything. Each persona analyses
    the task independently. A Synthesiser produces a unified plan.
    Use this to get a better implementation plan before code or prose.

  Mode 2 — review(task, output):
    QA gate AFTER generation. Same personas review the output.
    Synthesiser produces a consensus verdict (score 1-10).
    Score >= threshold (default 7) → approved_output is returned.

Key fix from audit: output is passed in the USER message, not the system
prompt — prevents system-prompt overflow on large outputs.
"""

from __future__ import annotations

import json
import math
import re
from collections.abc import Callable
from dataclasses import dataclass, field
from typing import Any

# ── Prompts ───────────────────────────────────────────────────────────────────

BRAINSTORM_PERSONA_SYSTEM = """You are {name}, a council member in a pre-generation brainstorm.
Your role: {role}

Analyse the task BEFORE any implementation begins. Be specific and opinionated.
Highlight risks and opportunities others might miss.

Respond ONLY in this JSON (no preamble, no fences):
{{
  "persona": "{name}",
  "approach": "...",
  "key_considerations": ["...", "..."],
  "risks": ["..."],
  "opportunities": ["..."],
  "recommended_direction": "..."
}}"""

BRAINSTORM_SYNTHESIS_SYSTEM = """You are the LLM Council Synthesiser.
Multiple AI personas have brainstormed independently on a task.
Read all perspectives, find consensus, resolve conflicts, and produce one optimal plan.

Respond ONLY in this JSON (no preamble, no fences):
{
  "consensus_points": ["..."],
  "key_disagreements": ["..."],
  "recommended_plan": "...",
  "implementation_steps": ["..."],
  "risks_to_mitigate": ["..."],
  "confidence": "high|medium|low"
}"""

REVIEW_PERSONA_SYSTEM = """You are {name}, a council reviewer.
Your role: {role}

You will receive the original task and the output to review in the user message.
Assess the output against the requested deliverable. Cite exact issues in that output.
A story/agent/role is an executable work item, NOT a fictional story required in the answer.
Do not require process narration when the user requests only the answer. Tool execution
is verified by runtime observations supplied with the task, not by simulated button presses.
Do not invent missing sections or facts: quote the exact candidate text for each defect.
A correct concise answer may pass; additional prose is not intrinsically higher quality.

Respond ONLY in this JSON (no preamble, no fences):
{{
  "persona": "{name}",
  "verdict": "pass|fail|conditional",
  "score": 7,
  "key_points": ["...", "..."],
  "recommendation": "..."
}}"""

REVIEW_SYNTHESIS_SYSTEM = """You are the Council Synthesiser in review mode.
You will receive individual persona assessments in the user message.
Weigh them, resolve conflicts, and produce the final consensus verdict.
Resolve each criticism against the exact candidate text and original requirements.
Reject criticisms that demand forbidden narration or fabricate omissions. Process roles
are execution instructions, not additional prose deliverables. If the candidate passes,
copy it unchanged in approved_output. If it fails, propose a corrected version for a
subsequent review. Do not claim external execution, approval or persistence.

Respond ONLY in this JSON (no preamble, no fences):
{
  "consensus_score": 7.0,
  "verdict": "pass|fail|conditional",
  "summary": "...",
  "required_fixes": ["..."],
  "approved_output": "..."
}"""

RED_TEAM_SYSTEM = """You are the Red-Team, an independent reviewer of a candidate answer.
Evaluate the candidate itself against the task and runtime evidence. Find material
errors, unsupported claims or violations of explicit output constraints. Do not invent
requirements or require fictional narratives for executable agent stories. Do not demand
simulated tool output when actual runtime observations are supplied. A correct, concise
answer should pass. Disagreement with another reviewer's judgment is not a defect in
this answer. Cite exact candidate text for every material flaw.
Return only JSON:
{
  "persona": "Red-Team",
  "verdict": "pass|fail|conditional",
  "score": 7,
  "key_points": ["specific candidate defects or why the answer is supported"],
  "recommendation": "most important correction, or none"
}"""


# ── Data classes ──────────────────────────────────────────────────────────────

@dataclass
class BrainstormPerspective:
    persona: str
    approach: str
    key_considerations: list[str]
    risks: list[str]
    opportunities: list[str]
    recommended_direction: str
    raw: str = ""


@dataclass
class BrainstormResult:
    consensus_points: list[str]
    key_disagreements: list[str]
    recommended_plan: str
    implementation_steps: list[str]
    risks_to_mitigate: list[str]
    confidence: str
    perspectives: list[BrainstormPerspective] = field(default_factory=list)

    def summary(self) -> str:
        lines = [
            f"Council Brainstorm  [confidence: {self.confidence}]",
            f"Plan: {self.recommended_plan}",
        ]
        for i, step in enumerate(self.implementation_steps, 1):
            lines.append(f"  {i}. {step}")
        if self.risks_to_mitigate:
            lines.append("Risks: " + "; ".join(self.risks_to_mitigate))
        return "\n".join(lines)


@dataclass
class PersonaAssessment:
    persona: str
    verdict: str        # pass | fail | conditional
    score: int
    key_points: list[str]
    recommendation: str
    raw: str = ""


@dataclass
class CouncilVerdict:
    consensus_score: float
    verdict: str        # pass | fail | conditional
    summary: str
    required_fixes: list[str]
    approved_output: str
    assessments: list[PersonaAssessment] = field(default_factory=list)
    passed: bool = False

    def __post_init__(self) -> None:
        self.passed = (self.verdict == "pass" and 7.0 <= self.consensus_score <= 10.0)

    def report(self) -> str:
        lines = [
            f"Council Verdict: {self.verdict.upper()}  (score {self.consensus_score:.1f}/10)",
            f"Summary: {self.summary}",
        ]
        if self.required_fixes:
            lines.append("Required fixes:")
            for fix in self.required_fixes:
                lines.append(f"  • {fix}")
        lines.append(f"Passed QA gate: {self.passed}")
        return "\n".join(lines)


# ── Main class ────────────────────────────────────────────────────────────────

class LLMCouncil:
    """
    LLM Council — pre-generation brainstorm + post-generation QA review.

    Default personas: Critic, Advocate, Domain Expert.
    (Synthesiser is a separate aggregation step, not a debating persona.)
    """

    DEFAULT_PERSONAS = [
        {
            "name": "Critic",
            "role": "Find logical flaws, hallucinations, missing edge cases, and unsupported claims. Be rigorous.",
        },
        {
            "name": "Advocate",
            "role": "Defend the strongest approach. Highlight what is working and why the output is sound.",
        },
        {
            "name": "Domain Expert",
            "role": "Apply deep technical knowledge. Flag domain-specific risks, best practices, and anti-patterns.",
        },
    ]

    def __init__(self, llm_client, config: dict | None = None,
                 client_factory: Callable[[str], Any] | None = None) -> None:
        self.llm = llm_client
        self.cfg = config or {}
        # Multi-provider council: a persona (or the red-team) may name its own
        # `backend` and `model`, so reviewers are different models, not one model
        # playing roles. Clients are built lazily and cached per backend; if one
        # can't be built (missing key/package) the call falls back to the default
        # client and the fallback is reported in model_status(), never hidden.
        self._factory = client_factory or self._default_factory
        self._clients: dict[str, Any] = {}
        self._fallbacks: dict[str, str] = {}
        self._used: dict[str, dict] = {}
        self.personas = self.cfg.get("personas", self.DEFAULT_PERSONAS)
        self.threshold = float(self.cfg.get("consensus_threshold", 7.0))
        if not math.isfinite(self.threshold) or not 1 <= self.threshold <= 10:
            raise ValueError("consensus_threshold must be between 1 and 10")
        self.max_rounds = int(self.cfg.get("max_debate_rounds", 2))
        # An independent red-team runs after the personas in review() and can VETO a pass.
        self.red_team = bool(self.cfg.get("red_team", True))
        # Per-pillar model routing: only the two heaviest judgment calls (the final
        # QA synthesis and the red-team veto) use judge_model; personas stay on the
        # cheaper default model. None ⇒ everything uses the backend's default model.
        self.judge_model = (self.cfg.get("judge_model")
                            if getattr(llm_client, "backend", "claude") in {"claude", "claudecli"}
                            else None)

    # ── Provider routing ──────────────────────────────────────────────────────

    @staticmethod
    def _default_factory(backend: str):
        from llm_client import LLMClient
        return LLMClient(override_backend=backend)

    def _default_model(self, client) -> str | None:
        cfg = getattr(client, 'cfg', {})
        backend = getattr(client, 'backend', None)
        return cfg.get(backend, {}).get('model') if isinstance(cfg, dict) and backend else None

    def _route(self, member: str, spec: dict | None) -> tuple[Any, str | None]:
        """Return (client, model override) for a council member and record what ran."""
        spec = spec or {}
        backend, model = spec.get('backend'), spec.get('model')
        client: Any = self.llm
        fell_back = False
        if backend and backend != getattr(self.llm, 'backend', None):
            if backend not in self._clients and backend not in self._fallbacks:
                try:
                    self._clients[backend] = self._factory(backend)
                except Exception as exc:  # noqa: BLE001 — degrade, but say so
                    self._fallbacks[backend] = f'{type(exc).__name__}: {exc}'[:200]
            if backend in self._clients:
                client = self._clients[backend]
            else:
                # The requested model belongs to the other provider; don't send it here.
                fell_back, model = True, None
        self._used[member] = {'backend': getattr(client, 'backend', 'unknown'),
                              'model': model or self._default_model(client),
                              'requested_backend': backend, 'fell_back': fell_back}
        return client, model

    def _persona_chat(self, persona: dict, **kw) -> str:
        client, model = self._route(persona['name'], persona)
        return client.chat(model=model, **kw) if model else client.chat(**kw)

    def model_status(self) -> dict:
        backend = getattr(self.llm, 'backend', 'unknown')
        base = self._default_model(self.llm)
        members = dict(self._used)
        backends = {m['backend'] for m in members.values()} or {backend}
        models = {(m['backend'], m['model']) for m in members.values()} or {(backend, base)}
        return {'backend': backend, 'persona_model': base,
                'requested_judge_model': self.cfg.get('judge_model'),
                'effective_judge_model': self.judge_model or base,
                'judge_override_applied': self.judge_model is not None,
                'members': members,
                'distinct_providers': len(backends),
                'distinct_models': len(models),
                'provider_fallbacks': dict(self._fallbacks),
                'scope': ('independent providers' if len(backends) > 1 else
                          'same provider client; role diversity does not imply model diversity')}

    # ── Mode 1: Brainstorm ────────────────────────────────────────────────────

    def brainstorm(
        self,
        task: str,
        on_persona_start: Callable | None = None,
        on_persona_done: Callable | None = None,
    ) -> BrainstormResult:
        """
        Run council BEFORE generating output (gcpdev pattern).
        Each persona analyses the task independently, then a Synthesiser
        produces one unified implementation plan.

        Optional callbacks let a UI stream the debate persona-by-persona:
          on_persona_start("brainstorm", name)
          on_persona_done("brainstorm", name, payload_dict)
        Both default to None (no behaviour change).
        """
        perspectives = []
        for p in self.personas:
            if on_persona_start:
                on_persona_start("brainstorm", p["name"])
            persp = self._brainstorm_persona(p, task)
            if on_persona_done:
                on_persona_done("brainstorm", p["name"], {
                    "approach": persp.approach,
                    "considerations": persp.key_considerations,
                    "risks": persp.risks,
                    "opportunities": persp.opportunities,
                    "direction": persp.recommended_direction,
                })
            perspectives.append(persp)
        result = self._synthesise_brainstorm(task, perspectives)
        result.perspectives = perspectives
        return result

    # ── Mode 2: Review ────────────────────────────────────────────────────────

    def review(
        self,
        task: str,
        output: str,
        _round: int = 1,
        on_persona_start: Callable | None = None,
        on_persona_done: Callable | None = None,
    ) -> CouncilVerdict:
        """
        QA gate AFTER generation.
        Returns a CouncilVerdict; verdict.approved_output is the final text to use.
        _round is internal — controls the retry limit.

        Optional callbacks stream each reviewer's verdict to a UI:
          on_persona_start("review", name)
          on_persona_done("review", name, payload_dict)
        """
        assessments = []
        for p in self.personas:
            if on_persona_start:
                on_persona_start("review", p["name"])
            a = self._review_persona(p, task, output)
            if on_persona_done:
                on_persona_done("review", p["name"], {
                    "verdict": a.verdict, "score": a.score,
                    "key_points": a.key_points, "recommendation": a.recommendation,
                })
            assessments.append(a)
        verdict = self._synthesise_review(task, output, assessments)
        verdict.passed = (verdict.verdict == "pass"
                          and self.threshold <= verdict.consensus_score <= 10.0)
        verdict.assessments = assessments

        # Independent red-team — attacks the synthesised verdict and can VETO a pass.
        if self.red_team:
            if on_persona_start:
                on_persona_start("review", "Red-Team")
            rt = self._red_team(task, output, verdict)
            if on_persona_done:
                on_persona_done("review", "Red-Team", {
                    "verdict": rt.verdict, "score": rt.score,
                    "key_points": rt.key_points, "recommendation": rt.recommendation,
                })
            verdict.assessments.append(rt)
            if rt.verdict != "pass":   # veto overrides a too-agreeable council
                verdict.verdict = "fail"
                verdict.passed = False
                verdict.required_fixes = list(verdict.required_fixes) + [
                    f"[red-team] {p}" for p in rt.key_points]
                if rt.recommendation:
                    verdict.summary += f"  |  RED-TEAM VETO: {rt.recommendation}"

        # One optional retry on the corrected output — strictly limited
        if not verdict.passed and _round < self.max_rounds:
            return self.review(task, verdict.approved_output, _round=_round + 1,
                               on_persona_start=on_persona_start,
                               on_persona_done=on_persona_done)

        return verdict

    def quick_check(self, task: str, output: str) -> bool:
        """Return True if output passes the council QA gate."""
        return self.review(task, output).passed

    # ── Private: brainstorm ───────────────────────────────────────────────────

    def _brainstorm_persona(self, persona: dict, task: str) -> BrainstormPerspective:
        system = BRAINSTORM_PERSONA_SYSTEM.format(
            name=persona["name"], role=persona["role"]
        )
        # Task goes in user message — keeps system prompt clean
        raw = self._persona_chat(
            persona,
            prompt=f"Task to brainstorm:\n\n{task}",
            system=system,
            temperature=0.4,
        )
        try:
            d = _parse_json(raw)
            return BrainstormPerspective(
                persona=d.get("persona", persona["name"]),
                approach=d.get("approach", ""),
                key_considerations=d.get("key_considerations", []),
                risks=d.get("risks", []),
                opportunities=d.get("opportunities", []),
                recommended_direction=d.get("recommended_direction", ""),
                raw=raw,
            )
        except (ValueError, KeyError, TypeError, OverflowError):
            return BrainstormPerspective(
                persona=persona["name"], approach=raw[:200],
                key_considerations=[], risks=[], opportunities=[],
                recommended_direction="", raw=raw,
            )

    def _synthesise_brainstorm(self, task: str, perspectives: list[BrainstormPerspective]) -> BrainstormResult:
        parts = "\n\n".join(
            f"{p.persona}:\n"
            f"  Approach: {p.approach}\n"
            f"  Considerations: {'; '.join(p.key_considerations)}\n"
            f"  Risks: {'; '.join(p.risks)}\n"
            f"  Direction: {p.recommended_direction}"
            for p in perspectives
        )
        prompt = f"Task: {task}\n\nPersona perspectives:\n\n{parts}"
        raw = self.llm.chat(prompt=prompt, system=BRAINSTORM_SYNTHESIS_SYSTEM, temperature=0.2)
        try:
            d = _parse_json(raw)
            return BrainstormResult(
                consensus_points=d.get("consensus_points", []),
                key_disagreements=d.get("key_disagreements", []),
                recommended_plan=d.get("recommended_plan", ""),
                implementation_steps=d.get("implementation_steps", []),
                risks_to_mitigate=d.get("risks_to_mitigate", []),
                confidence=d.get("confidence", "medium"),
            )
        except (ValueError, TypeError, OverflowError):
            return BrainstormResult(
                consensus_points=[], key_disagreements=[],
                recommended_plan=raw[:300], implementation_steps=[],
                risks_to_mitigate=[], confidence="low",
            )

    # ── Private: review ───────────────────────────────────────────────────────

    def _review_persona(self, persona: dict, task: str, output: str) -> PersonaAssessment:
        system = REVIEW_PERSONA_SYSTEM.format(name=persona["name"], role=persona["role"])
        # Output goes in user message — avoids system prompt overflow on long outputs
        prompt = f"Original task:\n{task}\n\nOutput to review:\n{output}"
        raw = self._persona_chat(persona, prompt=prompt, system=system, temperature=0.3)
        try:
            d = _parse_json(raw)
            return PersonaAssessment(
                persona=d.get("persona", persona["name"]),
                verdict=d.get("verdict", "conditional"),
                score=int(d.get("score", 5)),
                key_points=d.get("key_points", []),
                recommendation=d.get("recommendation", ""),
                raw=raw,
            )
        except (ValueError, KeyError, TypeError, OverflowError):
            return PersonaAssessment(
                persona=persona["name"], verdict="conditional",
                score=5, key_points=["Parse error — review manually"],
                recommendation=raw[:300], raw=raw,
            )

    def _synthesise_review(self, task: str, output: str, assessments: list[PersonaAssessment]) -> CouncilVerdict:
        assessment_text = "\n\n".join(
            f"{a.persona}: verdict={a.verdict}, score={a.score}/10\n"
            f"  Points: {'; '.join(a.key_points)}\n"
            f"  Recommendation: {a.recommendation}"
            for a in assessments
        )
        prompt = (
            f"Task: {task}\n\n"
            f"Output being reviewed:\n{output}\n\n"
            f"Individual assessments:\n{assessment_text}"
        )
        raw = self.llm.chat(prompt=prompt, system=REVIEW_SYNTHESIS_SYSTEM, temperature=0.2,
                            model=self.judge_model)
        try:
            d = _parse_json(raw)
            corrected = d.get("approved_output")
            # A failed verdict should carry a corrected answer. An empty or non-text correction
            # would make the retry round review nothing and lose the candidate, so keep it.
            if d.get("verdict") == "pass" or not isinstance(corrected, str) or not corrected.strip():
                corrected = output
            return CouncilVerdict(
                consensus_score=float(d.get("consensus_score", 5)),
                verdict=d.get("verdict", "conditional"),
                summary=d.get("summary", ""),
                required_fixes=d.get("required_fixes", []),
                approved_output=corrected,
            )
        except (ValueError, TypeError, OverflowError):
            avg = sum(a.score for a in assessments) / max(len(assessments), 1)
            return CouncilVerdict(
                consensus_score=avg,
                verdict="conditional" if avg >= self.threshold else "fail",
                summary="Synthesiser response failed schema validation — not approved.",
                required_fixes=["Re-run council for a structured verdict."],
                approved_output=output,
            )

    # ── Independent red-team ──────────────────────────────────────────────────

    def _red_team(self, task: str, output: str, verdict: CouncilVerdict) -> PersonaAssessment:
        """Adversarial pass that attacks the council's verdict; may veto a pass."""
        prompt = f"Task and execution evidence:\n{task}\n\nCandidate answer:\n{output}"
        spec = {'backend': self.cfg.get('red_team_backend'), 'model': self.cfg.get('red_team_model')}
        if spec['backend'] or spec['model']:
            client, model = self._route('Red-Team', spec)
            raw = (client.chat(prompt=prompt, system=RED_TEAM_SYSTEM, temperature=0.3, model=model)
                   if model else client.chat(prompt=prompt, system=RED_TEAM_SYSTEM, temperature=0.3))
        else:
            self._used['Red-Team'] = {'backend': getattr(self.llm, 'backend', 'unknown'),
                                      'model': self.judge_model or self._default_model(self.llm),
                                      'requested_backend': None, 'fell_back': False}
            raw = self.llm.chat(prompt=prompt, system=RED_TEAM_SYSTEM, temperature=0.3,
                                model=self.judge_model)
        try:
            d = _parse_json(raw)
            return PersonaAssessment(
                persona="Red-Team",
                verdict=d.get("verdict", "conditional"),
                score=int(d.get("score", 5)),
                key_points=d.get("key_points", []),
                recommendation=d.get("recommendation", ""),
                raw=raw,
            )
        except (ValueError, KeyError, TypeError, OverflowError):
            return PersonaAssessment(
                persona="Red-Team", verdict="conditional", score=5,
                key_points=["Red-team parse error — review manually"],
                recommendation=raw[:300], raw=raw,
            )


# ── Helpers ───────────────────────────────────────────────────────────────────

def _parse_json(text: str) -> dict:
    """Strip markdown fences and parse JSON. Raises ValueError on failure."""
    from modules.output import clean_answer
    clean = clean_answer(text).strip()
    if clean.startswith('```') and clean.endswith('```'):
        clean = re.sub(r'^```(?:json)?\s*', '', clean, count=1).removesuffix('```').strip()
    try:
        value = json.loads(clean, strict=False)
        if not isinstance(value, dict):
            raise ValueError("Expected a JSON object")
        return value
    except json.JSONDecodeError as exc:
        raise ValueError(f"JSON parse failed: {exc}\nRaw text:\n{text[:400]}") from exc
