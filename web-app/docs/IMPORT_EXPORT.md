# IMPORT_EXPORT — wizard estándar

## Wizard
1) subir archivo
2) mapear columnas
3) validar (tipos, obligatorios, valores válidos, referencias)
4) preview:
   - crear
   - actualizar (diff)
   - errores
5) confirmar
6) aplicar (UP-SERT por *_code)
7) registrar change_set_id + resumen en audit_log

## Reglas
- Nunca permitir que el import cambie *_code de registros existentes.
- Para maestros: por defecto 'soft update' con logs before/after.
- Export: exactamente lo filtrado + cabecera con filtros + usuario + fecha.
- Registrar exportaciones en audit_log.
