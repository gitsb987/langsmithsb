# Agentic Crop Console — Tea Plantation

A working, self-contained front-end for the **EY.ai Agentic Crop Console**, built from the
*Azure Implementation Specification for AI Developers* and the delivered HTML prototype.

**Deliverable:** [`agentic-crop-console.html`](./agentic-crop-console.html) — a single, dependency-free
HTML file. Open it in any modern browser; no build step, server, or install required. The drone
imagery is embedded as a data URI so the file is fully portable/offline (web fonts fall back to
system fonts when offline).

## What it implements

The console reproduces the spec's **three product surfaces** as live, interactive software backed by a
faithful in-browser simulation of the Azure AI Foundry agent runtime (Maestro orchestration graph,
ReAct loops, grounded tool calls, confidence scoring and HITL gates).

### 1 · Command Center (spec §7 / Phase 2)
- **Four scenarios** run as genuine orchestrated multi-agent cases (Appendix B oracle):
  | Scenario | Case ID | Agent set | Disposition |
  |---|---|---|---|
  | Health · Blister Blight | `CH-ALERT-0912` | 24 → 6 → 8 → 12 → 13 → 14 → 15 | **HITL** — agronomist sign-off (riparian-buffer exception) |
  | Flight · Ingest & Ortho | `FLT-0716-B12` | 24 → 1 → 2 → 3 → 4 → 11 | **Auto-published** (emits `CH-ALERT-0912`) |
  | Stress · Irrigation | `CH-STR-0928` | 24 → 10 → 6 → 20 → 12 → 14 | **Auto-executed** (zero-risk actuator) |
  | Trend · Recovery Track | `TR-D07-W29` | 24 → 17 → 11 → 18 → 19 | **Auto (confirmed)** |
- **Pipeline strip** tracks each agent stage (idle → live → done).
- **Reasoning trace** streams token-by-token per step, tagged with the ReAct phase
  (Perceive · Plan · Reason · Act · Reflect), model, latency and verbatim tool-call I/O.
- **Agent output** pane: case header, drone view with spectral filter + evidence markers,
  analysis extract, agronomy checks, and a **confidence-gated disposition** card with a
  threshold marker on the confidence bar.
- **HITL flow** renders the three real action options; a human decision is recorded and written
  to the audit trail (mirrors the blister-blight escalation).
- **Controls:** Run / Pause / Step / Reset + 0.5× / 1× / 2× speed. Live LLM-calls / tokens /
  elapsed counters derive from real per-step run usage.

### 2 · Field Intelligence (spec §8 / Phase 3)
- Estate orthomosaic with **4 switchable spectral layers** (RGB / NDVI / Thermal / Soil-moisture).
- **6 interactive field blocks** (B-10…B-14, D-07) with live health markers and anomaly pulse.
- Left KPI + active-alert rail; **capture timeline** (6 flights, W24–W29).
- Right **block drawer**: health / NDVI / moisture / next-pluck metrics, a 6-capture health
  sparkline, agent notes, and **"Run case on this block"** which launches the matching
  Command Center run.

### 3 · Agent Mesh (spec §6 / Phase 1, Appendix A)
- **5 domains / 24 agents + Maestro** with live status dots and per-domain LLM/frames counters.
- **Agent detail drawer**: capability blurb, model class, autonomy level (Auto / Adv / Gate / Sup),
  cases / confidence / autonomy metrics, MCP tool list, and the ReAct phase strip. Gate agents
  (Spray Plan Composer #15, Sustainability Ledger #22) are flagged HITL-gated.

## Fidelity to the spec
- Identifiers, labels, block data, agent registry, tool names and scenario step detail are preserved
  verbatim from the prototype and Appendices A–C so the artifacts line up across scenarios, blocks
  and the audit trail.
- Runtime config (`autoThreshold` 0.85, estate name, default map layer) is treated as data
  (spec §10 "config as data"), editable at the top of the script.

## Path to the Azure build
This file is the experience layer. The spec's backend (Azure AI Foundry Agent Service, LangGraph
Maestro on Container Apps, Web PubSub streaming, Cosmos/SQL/Blob data plane, five mock integration
APIs as MCP tool servers, Entra ID auth, IaC/CI-CD) plugs in behind the same surfaces: the simulated
`scenario().steps` stream is replaced by live Foundry run events over the `case:{id}` Web PubSub
group, and the data functions map onto `GET /api/mesh`, `/api/field/*` and `POST /api/cases`.
