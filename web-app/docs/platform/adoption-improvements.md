# 🎯 Lyntra OS — Mejoras de Adopción

## 1. Onboarding Tour (Implementado)
Se ha creado un sistema de tours interactivos con las siguientes características:
- **Componente**: `src/components/onboarding/OnboardingTour.tsx`
- **Persistencia**: Los tours completados se guardan en `localStorage` y no se muestran de nuevo.
- **Tour activo**: `master-dashboard-v1` — 5 pasos cubriendo Dashboard, Company Switcher, Módulos, IA y Exportaciones.

## 2. Ayudas Contextuales Implementadas
- Empty states con acciones claras en el `EnterprisePageTemplate`.
- Fallback de actividad vacía en el Dashboard con mensaje "Sistema listo para auditoría".
- Fallback guiado en el chat IA que orienta entre las 6 áreas de consulta disponibles.

## 3. Reducción de Fricción
- **Exportación directa**: Nuevo endpoint `GET /api/export?module=treasury` con descarga CSV inmediata.
- **IA más utilizable**: El fallback ahora sugiere áreas concretas en vez de un mensaje genérico.

## 4. Backlog de Adopción
- [ ] Tour específico para perfiles de Fiscalidad.
- [ ] Tour específico para Cierre & Auditoría.
- [ ] Atajos de teclado para búsqueda rápida (`Cmd+K`).
- [ ] Documentación in-app de métricas clave (tooltips en KPIs).
