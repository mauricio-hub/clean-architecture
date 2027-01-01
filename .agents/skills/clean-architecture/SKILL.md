---
name: clean-architecture
description: Build or review frontend and backend features using Clean Architecture (arquitectura limpia). Use for module generation, folder placement, UI and API boundaries, use cases, repository adapters, dependency inversion (DIP) and architecture audits.
---

# Clean Architecture

Locate the target package and identify the requested surface (frontend, backend or both). Read local instructions, module READMEs, a neighboring feature and its tests. For full-stack changes map each package separately. Before choosing paths, apply the [folder conventions](references/conventions.md). Trace the operation from the UI event or request to its dependencies where applicable.

Read [layer responsibilities](references/architecture.md) and [dependency direction](references/dependency-rule.md). Select the requested workflow.

Use existing wiring wherever it lives. A dedicated composition file, DI container or new provider is optional. Never require one for a feature that already receives its dependencies. Keep framework-specific work on its own side of the boundary.

- **Generate a module or feature** using the [generation guide](references/module-generation.md) and [conventions](references/conventions.md). For a single component, implement only the requested piece and necessary integration. Resolve missing business decisions from existing contracts or ask a focused question before inventing rules.
- **Introduce or replace a dependency** using [dependency inversion](references/dependency-inversion.md). For refactors, characterize existing behavior first and preserve public contracts unless changes were requested.
- **Review existing code** using the [review checklist](references/review-checklist.md). Keep audits read-only unless fixes were requested. Use the DIP guide for suspected coupling.

For changes, use the [testing guide](references/testing.md) and check the affected boundaries again. Report what changed, observed checks and any remaining gaps.
