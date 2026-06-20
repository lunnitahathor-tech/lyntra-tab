# Lyntra OS V2 — System Design & Visual Guidelines

**Versión:** 2.0 (Fase 3 Final)  
**Estado:** Bloqueado y Aprobado para Implementación Global

## 1. Patrón Base (El "Shell")

Lyntra V2 abandona los contenedores blancos genéricos por un diseño *dark theme premium* con bordes de cristal y acentos integrados.

### Construcción del contenedor `Shell`
```tsx
const T = {
    green:  "#22d3a0", amber: "#f5a623", red: "#ff4d6a", violet: "#7c5cfc",
    hint: "rgba(255,255,255,0.20)", muted:  "rgba(255,255,255,0.35)", 
    sec: "rgba(255,255,255,0.55)", prim:   "rgba(255,255,255,0.92)",
    surf:   "#0e0e1a", surf2: "#141424"
};

function Shell({ children, accent }) {
    return (
        <div style={{
            background: accent ? `linear-gradient(135deg, ${accent}06 0%, rgba(8,8,14,0.95) 70%)` : "rgba(14,14,26,0.7)",
            border: `0.5px solid ${accent ? `${accent}18` : "rgba(255,255,255,0.07)"}`,
            borderRadius: 16, overflow: "hidden",
        }}>
            {children}
        </div>
    );
}
```

**Reglas de Shell:**
- El radio del borde es **siempre** `16px`.
- El borde es **siempre** de grosor `0.5px`.
- Si el contenedor expone datos críticos o IA, usa un `accent` del color semántico.

## 2. Tipografía y Jerarquía

Lyntra V2 usa estrictamente 2 familias de fuentes. **Ninguna otra está permitida.**

#### Fuentes Principales
- **Títulos y KPIs:** `Syne` (var--font-display) - Peso 700 u 800.
- **Labels, Tablas, Fechas:** `DM Mono` (var--font-mono) - Peso 400 o 600.

#### Escala Tipográfica Consolidada
- **H1 (Headers página):** 38px / 800 / Tracking -0.02em
- **KPI Values:** 22px / 700 / Tracking -0.02em
- **H3 (Títulos tarjetas):** 16px / 700 / Tracking 0.01em
- **Textos Secundarios:** 10px / 600
- **Labels Semánticos (Mono):** 9px / Tracking 0.12-0.15em / Uppercase
- **Micro-labels (Mono):** 8px / Tracking 0.08em / Uppercase

## 3. Semántica de Colores y Estados

El universo V2 se articula en 5 pilares cromáticos:

| Estado | Color | HEX | Uso |
|---|---|---|---|
| **Lyntra Brand** | Violeta | `#7c5cfc` | IA, Insights, Deuda Global, Acciones Primarias. Otorga categoría premium inteligente. |
| **Salud** | Verde | `#22d3a0` | Liquidez disponible, ratios superados, flujos positivos recurrentes, automatizaciones activas. |
| **Alerta / Riesgo** | Rojo | `#ff4d6a` | Descubiertos, cajas atrapadas (trapped cash), covenant roto, caídas graves de flujo. |
| **Atención** | Ámbar | `#f5a623` | Riesgo de tipos de interés, compliance pendiente, exposición moderada a FX. |
| **Neutro / Estructural** | Azules UI | `#38bdf8` | Hubs de configuración, Reporting genérico, Bancos sin alertas. |

**Regla de uso de color:**
- Nunca usar verdes, rojos o ámbares por "decorar". Representan estados de base de datos o alertas financieras.
- Los iconos heredan el color del acento para evitar parches visuales.

## 4. Patrones de Módulos (Reutilizables)

### 4.1. Tarjeta KPI (KpiCard V2)
- Gap vertical `8px`.
- Label de título corto (Ej. `Caja Disponible`).
- Valor en Syne, primario brillante (`T.prim`).
- Subtítulo explicativo en `DM Mono`, opacidad `0.2` (`T.hint`).
- Hover state: `border-color` incrementa opacidad, `background` inalterado.

### 4.2. Tablas de Datos
- Las tablas **no tienen bordes verticales**.
- El borde de acople (`border-bottom`) entre filas de datos es `rgba(255,255,255,0.03)`.
- El header de tabla va en monoespaciado 8px, con un padding holgado.
- El row activo (hover) ilumina ligeramente el fondo `rgba(255,255,255,0.02)`.

### 4.3. Barras de Progreso (Comparativas V2)
- El fondo base de una barra de progreso es `rgba(255,255,255,0.05)`.
- La altura de progreso ("track") es **máximo `3px` a `4px`**.
- Ninguna barra de progreso debe estar aislada: siempre va con el porcentaje numérico en `DM Mono`.

## 5. Casos de Borde / Empty States

- **Regla del Cero:** `0,00€` no existe si no hay datos consolidados reales. Si la conexión bancaria aún no está cargada, se mostrará un badge oscuro `<Badge>Sin Datos</Badge>` (Fondo `T.surf2`, Borde `T.border`).
- Los *Empty States* deben ser contenedores Shell transparentes con opacidad del 20%, iconos lucide de línea fina (size 24 o 32) centrados con explicaciones monoespaciadas claras sobre *por qué* falta el dato y el Next Step (CTA integrado tipo ghost).

## 6. Naming y Botones de Exportación

- Toda función secundaria (Exportar, Descargar, Generar, Ver Histórico) debe ubicarse en la esquina superior derecha del header global o en el contenedor del módulo.
- El naming estándar V2 en CTAs consolidados acaba con la flecha diagonal: `Export ↗`, `Generar CTA ↗`.
- El botón de exportación secundario usa `borderRadius: 9` y alturas `32px - 36px` máximas, con `padding 9px 18px`.

## 7. QA Visual — Checklist de Validación para Nuevas Pantallas

Antes de lanzar una nueva pantalla (Ej: Cash flow, Inversiones), revisa:

1. [ ] ¿El fondo global es oscuro y usa `T.surf` o similar, sin cortes blancos?
2. [ ] ¿Las cabeceras compactan bien o dejan vacíos blancos de más de 30px arriba?
3. [ ] ¿Aparece el scope de consolidación de forma visible (Ej. Chip Scope Ejecutivo)?
4. [ ] ¿Los 4 KPIs (si es un grid de arriba) están unificados sin estirar la grid?
5. [ ] ¿Hay al menos un insight marcado con color Brand/IA (`C448FA / 7C5CFC`)?
6. [ ] ¿Rechazaste las métricas de estado muertas en gris claro y en su lugar pusiste semántica ámbar, verde, o badge neutro oscuro?
7. [ ] ¿Lyntra se siente premium y condensada como una central operativa militar/financiera?

---
*Lyntra OS. The Next Generation Treasury Hub.*
