---
description: Master Prompt - Treasury OS "Antigravity" Architecture. Use this as a base context when generating new modules, components, or refactoring existing ones.
---

# 🛡️ Master Prompt: Treasury OS — Arquitectura "Antigravity"

## Contexto del Proyecto

Treasury OS es una plataforma de tesorería empresarial de alto nivel construida con:

| Capa | Tecnología |
|---|---|
| **Framework** | Next.js 16 (App Router, Turbopack) |
| **Lenguaje** | TypeScript (strict mode) |
| **Estilos** | Tailwind CSS + Shadcn UI |
| **Animaciones** | Framer Motion |
| **Iconos** | Lucide React |
| **Backend** | Supabase (Auth + RLS + Storage) |
| **ORM / DB** | Prisma + PostgreSQL |
| **Validación** | Zod |
| **Formularios** | React Hook Form |
| **Data Fetching** | TanStack Query |

La arquitectura sigue un modelo de **"Módulos de Dashboard"** con rutas agrupadas:
- `(auth)` — Login, registro, recuperación
- `(dashboard)` — Módulos operativos protegidos
- `api/` — Route Handlers (RESTful)

---

## Principios de Diseño (Antigravity)

### 1. Interfaz Fluida
- Uso intensivo de `framer-motion` para transiciones entre vistas y estados de carga.
- `AnimatePresence` con `mode="wait"` para cambios de tab/contenido.
- Micro-animaciones en hover, focus y aparición de elementos.

### 2. Estética Premium (Dark Mode First)
- **Fondo base**: `bg-background` (slate-950/negro profundo).
- **Superficies**: `bg-white/[0.03]` con `border border-white/[0.06]` para glass cards.
- **Contenedores de datos ligeros**: `bg-slate-800/30` con `border border-slate-700/50`.
- **Acento principal**: Violet (`violet-500`, `violet-600`).
- **Textos**: 
  - Primario: `text-white`
  - Secundario: `text-slate-400` (nunca más oscuro que `slate-500`)
  - Terciario/labels: `text-slate-500`
- **Glow decorativo**: `bg-violet-500/[0.03] blur-[100px]` como fondo ambiental.
- **Sin italics**. Sin uppercase excesivo. Tipografía `font-semibold` para títulos, `font-medium` para cuerpo.

### 3. Visualización de Datos
- Tablas virtualizadas con **Sticky Headers** y **Scroll Areas** personalizados.
- Métricas hero con valores grandes y badges de cambio (↑↓).
- Badges semánticos: `bg-emerald-500/10 text-emerald-400`, `bg-rose-500/10 text-rose-400`.

### 4. Acción Inmediata
Cada vista de datos debe incluir botones funcionales de:
- **Crear** (`Plus` icon, botón blanco → hover violet)
- **Editar** (`Pencil` icon, ghost button al extremo derecho)
- **Eliminar** (`Trash2` icon, confirmación via `ConfirmModal`)
- **Exportar** (cuando aplique)

### 5. Layout Full-Width
- Contenedor principal: `w-full max-w-[96%] xl:max-w-[92%] mx-auto`
- Sin layouts estrechos tipo `max-w-4xl` para contenido de datos.
- Tabs con navegación sticky: `sticky top-0 z-40 bg-background/80 backdrop-blur-xl`

---

## Instrucciones de Generación de Código

### Tipado Estricto
- Define interfaces de TypeScript claras en archivos separados o al inicio del componente.
- Usa `type` para uniones/alias simples, `interface` para shapes de objeto.
- Nunca uses `any` sin justificación documentada.

### Validación de Datos
- Usa **Zod** para esquemas de validación en formularios y API routes.
- Usa **React Hook Form** con `zodResolver` para formularios complejos.

### Gestión de Estado
- **TanStack Query** para fetching y mutations.
- `CompanyContext` como clave primaria de cache (`['entity', companyId, ...]`).
- Estado local con `useState` solo para UI transitoria (modals, tabs, toggles).

### Arquitectura de Archivos

```
src/
├── app/
│   ├── (auth)/             # Rutas de autenticación
│   ├── (dashboard)/        # Módulos protegidos
│   │   ├── configuracion/  # Settings hub
│   │   ├── treasury/       # Tesorería
│   │   ├── operative/      # Operativa
│   │   └── reports/        # Reporting
│   └── api/                # Route Handlers
├── components/
│   ├── ui/                 # Shadcn primitivos
│   ├── configuracion/      # Componentes de settings
│   ├── kanban/             # Módulo kanban
│   └── shared/             # Componentes reutilizables
├── contexts/               # React Contexts
├── hooks/                  # Custom hooks
├── lib/                    # Utilidades core
├── shared/ui/states/       # ErrorState, LoadingSkeleton, OkState
├── types/                  # TypeScript types/interfaces
└── utils/                  # Helpers (supabase client/server)
```

### Convenciones de Nomenclatura
- **Archivos**: `kebab-case.tsx` (ej: `capital-structure-tab.tsx`)
- **Componentes**: `PascalCase` (ej: `CapitalStructureTab`)
- **Hooks**: `use-camelCase.ts` (ej: `use-company-settings.ts`)
- **API Routes**: `route.ts` dentro de carpetas descriptivas

### UX Obligatoria
- **Skeletons de carga**: `LoadingSkeleton.tsx` con animación pulse.
- **Estados de error**: `ErrorState.tsx` con mensaje y acción de retry.
- **Confirmaciones destructivas**: `ConfirmModal.tsx` antes de eliminar.
- **Toast notifications**: Via `useToast()` del `ToastContext`.

### Patrón de Componente Estándar

```tsx
'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { IconName } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface MyComponentProps {
    data: MyDataType[];
    onAction: (id: string) => void;
}

export function MyComponent({ data, onAction }: MyComponentProps) {
    const [state, setState] = useState<string>('');

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="space-y-1">
                    <h2 className="text-lg font-semibold text-white">Título</h2>
                    <p className="text-sm text-slate-400">Descripción secundaria</p>
                </div>
                <Button className="h-11 px-6 bg-white text-black font-semibold text-xs rounded-xl hover:bg-violet-500 hover:text-white transition-all duration-300">
                    <Plus className="mr-2 h-4 w-4" /> Acción
                </Button>
            </div>

            {/* Content Grid */}
            <div className="grid gap-3">
                {data.map((item) => (
                    <motion.div
                        key={item.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="group p-5 rounded-xl bg-slate-800/30 border border-slate-700/50 hover:border-violet-500/20 transition-all flex items-center gap-5"
                    >
                        {/* Icon */}
                        <div className="h-12 w-12 rounded-xl bg-violet-500/[0.08] border border-violet-500/10 flex items-center justify-center shrink-0">
                            <IconName className="h-5 w-5 text-violet-400" />
                        </div>

                        {/* Content */}
                        <div className="flex-1">
                            <h3 className="text-base font-semibold text-white">{item.name}</h3>
                            <p className="text-sm text-slate-400 mt-1">{item.description}</p>
                        </div>

                        {/* Action (right-aligned) */}
                        <Button variant="ghost" size="icon" className="h-10 w-10 rounded-lg hover:bg-violet-500/10 text-slate-500 hover:text-violet-400 shrink-0">
                            <Pencil className="h-4 w-4" />
                        </Button>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}
```

---

## Tarea Actual

> **[INTRODUCE AQUÍ LA TAREA]**
> 
> Ejemplo: "Genera el módulo de conciliación bancaria para `src/app/(dashboard)/treasury/reconciliation`"

---

## Checklist de Calidad

Antes de finalizar cualquier generación, verifica:

- [ ] TypeScript sin errores (`any` eliminados o justificados)
- [ ] Animaciones Framer Motion en transiciones y apariciones
- [ ] Textos secundarios con `text-slate-400` mínimo (nunca invisible)
- [ ] Botones de acción (Crear/Editar/Eliminar) presentes y funcionales
- [ ] Skeleton de carga implementado
- [ ] Toast de confirmación en operaciones CRUD
- [ ] Layout full-width (`max-w-[96%]`)
- [ ] Imports limpiados (sin imports no utilizados)
- [ ] Archivo nombrado en `kebab-case`
- [ ] Componente exportado en `PascalCase`
