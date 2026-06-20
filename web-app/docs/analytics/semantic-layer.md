# 📘 Capa Semántica Canónica (Semantic Layer)

La capa semántica en Lyntra OS persigue un objetivo claro: **garantizar que toda la plataforma hable el mismo idioma analítico.** Evitamos que el Dashboard, Lyntra IA y el módulo de Tesorería utilicen diferentes fórmulas para calcular el "Saldo Total".

## Arquitectura de la Capa Semántica

Lyntra aborda la unificación mediante Vistas Materializadas o Directas (SQL Views) que exponen la "Verdad Única" a los componentes superiores. Ejemplos implementados:

- **`v_canonical_liquidity`:** Transforma y sanea `bank_accounts` garantizando el estado contable puro (filtrando status `ACTIVE`).
- **`v_canonical_automation_cost`:** Pre-calcula agrupaciones de FinOps asegurando la misma estimación sin delegar la responsabilidad matemática al Front-End.

## Beneficios
1. **Evita Divergencia:** Un cambio en la fórmula del cálculo afecta uniformemente a todos los consumidores.
2. **Abstracción:** Se oculta la complejidad del join entre tablas transaccionales y maestros.
3. **Seguridad y RLS Multi-company**: Todas las vistas inyectan `company_id`, asegurando el cumplimiento rígido de acceso de datos por Inquilino.
