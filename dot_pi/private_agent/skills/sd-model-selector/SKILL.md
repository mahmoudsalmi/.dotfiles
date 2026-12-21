---
name: sd-model-selector
description: Recommend a chat model for a task or compare specific models using live Radius availability, capabilities, pricing, and data policy. Use when asked which model to use or how Radius models compare.
---

# Radius chat model selector

Recommend only. Do not change Radius configuration, publish models, or run the user's task. A decision model is an optional classifier, never a chat candidate.

## Establish the requirements

Separate hard limits from preferences. Identify the task type, required modalities and features, context needed (including room for output), budget, allowed providers, and retention and training restrictions. Record the user's priority order for tradeoffs such as quality, latency, cost, and privacy. Ask only about missing requirements that could change eligibility or the result. Never assume permission to disclose sensitive material.

## Verify live eligibility

1. On each request, search the available tool registry for `radius` with `model catalog`, `effective models`, and `gateway chat models`. Inspect each tool's description and input/output schema. Use the read-only operations for the current organization's catalog, effective models, and selectable gateway chat IDs. Supply required scope from the active session, not task content. Follow pagination until the relevant records are complete. Do not guess tool names, arguments, or IDs.
2. Match exact IDs in the same scope. Require a catalog chat model, enabled and available in effective models, and exposed for chat by the gateway. Exclude classifiers and image-only models. Verify provider, retention, training use, required capabilities, context, and any hard price limits against current records. Compare prices only on a common catalog basis; do not infer units, capabilities, or performance from names.
3. **Fail closed.** Exclude any candidate with missing or conflicting eligibility or policy evidence, or that fails a hard limit. Unknown retention or training is not “none.” If a required live source is inaccessible, scope cannot be resolved, or no candidates qualify, give no recommendation. Name the missing check or blocker and request the relevant current listings or access. Do not substitute a saved snapshot or relax constraints. Missing optional ranking evidence is unknown, not a benefit.

## Rank consistently

Use the same rubric for manual ranking, comparisons, and classifier instructions. Apply the user's priorities in order, then break ties by documented task fit, lower data exposure, lower comparable cost for the expected workload, and finally exact ID in ascending order. Use only supported distinctions; if evidence cannot separate candidates on a preference, say so and move to the next criterion. Do not claim quality or speed advantages without relevant measurements.

## Optional decision model

Choose a classifier for the user's task and ordered priorities, not as an automatic fallback. Estimate the size of the sanitized request, including eligible choices and room for output.

- **Provisional balanced default for compact requests:** Microsoft Decision 1.1 (`microsoft-decision-1.1`) when the request fits its context (32,768 tokens at review).
- **Larger context:** Jev (`jev`) offers more headroom than Microsoft Decision 1.1 (262,144 vs. 32,768 tokens at review) at a similar catalog cost. Decider Flash (`pplx-decider-flash`) has the same listed context as Jev at a lower catalog input cost, so it may be better when cost—not benchmark score—is the priority; do not treat Jev's context as a unique advantage.
- **Cost-first:** Decider Flash (`pplx-decider-flash`) when minimizing classifier cost takes priority.
- **Index-first:** Gemini Decision 2 (`gemini-decision-2`) only when the user values its higher public index score enough to justify the higher cost.

The [research snapshot](../../work/findings/radius-decision-models.md) reported `cost.input` of 0.042 for both Microsoft and Jev, 0.01 for Decider Flash, and 0.1 for Gemini, with `cost.output` of 0 for all four. Units were unspecified. Recheck live input and output pricing on a common basis; do not infer units or treat this snapshot as authorization.

Artificial Analysis Decision Index v2.1 scores are neither percentages nor accuracy on the user's task. Radius aliases may not match the tested upstream versions. Refresh benchmark evidence before relying on it. For close calls or missing task evidence, recommend a small, labeled pilot on the same representative, non-sensitive cases. Compare agreement with human-reviewed choices, costly misroutes, abstentions, latency, context use, and cost.

- Skip classification for a single eligible model, a comparison that needs no winner, or when it adds no value. Discover the Radius decision/classification operation by searching the current tool registry for `radius` and `classify` (the current ID may be `mcp__radius__gateway_classify_run`; verify it rather than assuming it). Inspect the discovered operation's schema for model selection, typed `choice`, state, criteria, and result extraction. If unavailable or incompatible, rank locally.
- **Before sending anything to a classifier**, verify its exact ID and classifier type in the live catalog, enabled and available status in effective models, and current provider route, retention, training, context, pricing, and applicable cost limits. Confirm the separate classifier call is permitted by user and organization policy, including disclosure to that provider. If any check fails, is unclear, or conflicts, skip the call and rank locally. Do not switch classifiers.
- Send only a sanitized requirements summary (generic task category, modalities, size estimates, constraints, ordered preferences) and eligible IDs with minimal decision-relevant facts. Never send raw prompts, conversation history, files, code, identifiers from user data, secrets, or personal details. If safe abstraction is not possible, rank locally.
- Ask a typed `choice` question using the rubric above, with one criterion keyed by each exact eligible ID. Require a single choice from that set. Accept only an exact eligible ID consistent with the rubric. On errors, malformed responses, or disagreement, disregard the result and rank locally. Local ranking never bypasses live chat eligibility checks.

## Report the result

For a recommendation, give the primary chat ID and display name, the decisive facts, material tradeoffs, and any assumptions or evidence gaps. Include an alternative only if useful. For an explicit comparison, cover **every requested model** side by side on the same criteria, including excluded or unverified models with reasons. Respect the requested number of options and whether a winner was requested; never fill gaps with ineligible models.
