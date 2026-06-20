# Implementation Plan - Strategic Expansion V5+

This plan outlines the strategic evolution of Lyntra OS from a treasury-core system into an Enterprise Operating Intelligence Fabric.

## Goal Description
Transition Lyntra OS to an enterprise-scale platform by auditing previous modules, defining the "Intelligence Fabric" model, and prioritizing high-value strategic lines (AI, deeper graph reasoning, simulation, advanced governance).

## Proposed Changes

### [Phase 1] Strategic Audit
- Review existing codebase for modules: IAM, Master Data, Treasury, Bank Connectivity, Reconciliation, Brain, etc.
- Identify "Madura", "Inmadura", or "Rediseñar" status.

### [Phase 2] Target Model: Operating Intelligence Fabric
- **The Fabric Concept**: Moving from a collection of modules to a "Unified Fabric" where Context, Policy, and Intelligence are inseparable from Operations.
- **Layers**:
    1. **Operational**: Core Treasury/Banking.
    2. **Contextual**: Advanced Knowledge Graph + Playbook Memory.
    3. **Governance**: Policy-as-Code (automated guardrails).
    4. **Intelligence**: Reasoning with "Trust Awareness".
    5. **Coordination**: Workrooms + Inter-company flows.
    6. **Decision**: Prescriptive recommendations with explainability.
    7. **Execution**: Controlled automation via "Impact Gates".

- **Core Principles**:
    - **Explainability First**: No "black box" recommendations.
    - **Confidence Routing**: Risk-aware routing (human vs automated).
    - **Policy Integration**: Every AI action is pre-validated by the Policy Engine.

### [Phase 3] Strategic Initiatives & Prioritization
- **Wave 1 (Apostar Ya)**: Specialized Copilots (V2), Evidence Hardening, Vendor Intelligence (Basic).
- **Wave 2 (Preparar Antes)**: Simulation Cockpits, Trust Model, Inter-company Coordination.

### [Phase 4] Technical Hardening & Execution Gates
- **Contracts**: Native integration in `web-app/src/lib/brain/contracts.ts`.
- **SQL Layer**: Active persistence in `web-app/supabase/migrations/20260315_strategic_evolution.sql`.
- **Execution Gates**: Registry logic in `StrategicInitiativesService`.
- **Documentation**: Final actas and roadmap in `web-app/docs/strategy/chat-17/`.


## Verification Plan
- **Strategic Review**: Internal consistency of the roadmap with defined constraints.
- **Contract Validation**: Ensure proposed TS contracts align with existing Brain/Core patterns.
- **Metrics Definition**: Identify specific database tables and events for tracking North Star metrics.
