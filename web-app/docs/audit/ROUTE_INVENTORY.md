# Inventario de Rutas

Análisis de rutas funcionales, maquetas, y obsoletas del panel principal `(dashboard)`.

| Ruta | Estado | Menú | Datos reales | API | Duplicada | Acción recomendada |
|------|--------|------|--------------|-----|-----------|--------------------|
| `/operativa/tareas` | Parcial | Sí | Sí | Prisma/SB | No | Mantener |
| `/operativa/tasks` | Obsoleta | No | No | No | Sí | Eliminada en estabilización |
| `/operativa` | Parcial | Sí | Sí | Sí | No | Mantener |
| `/pizarra` | Maqueta | No | No | No | No | Mantener como sandbox UI |
| `/configuracion` | Funcional | Sí | Sí | Sí | No | Mantener |
| `/gobierno-maestros` | Funcional | Sí | Sí | Sí | No | Mantener |
| `/settings` | Funcional | Sí | Sí | Sí | No | Mantener (Consolidar con config) |
| `/gestion-documental` | Parcial | Sí | Sí | Sí | No | Mantener |
| `/REvisar` | Obsoleta | No | No | No | Sí | Eliminada en estabilización |

## Consolidación y Limpieza
- Las redirecciones huérfanas en `tasks` han sido purgables por la estabilización.
- Se recomienda progresivamente mover las acciones lógicas que están embebidas en las rutas de `operativa` hacia `src/modules/operativa/services`.
