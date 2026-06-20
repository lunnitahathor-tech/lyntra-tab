# Checklist de Lanzamiento - Módulo Usuarios Lyntra OS

Este checklist debe verificarse antes de promocionar el módulo a producción.

## A. Integridad de Backend y API
- [ ] Endpoints `/api/users` (GET, POST, PATCH, DELETE) probados y estables.
- [ ] Validación de esquemas (payloads) implementada.
- [ ] Manejo de errores 403 (Denegado) funcional con registro en Auditoría.
- [ ] Rollback de Auth si falla el perfil en DB.

## B. Seguridad y RBAC
- [ ] Bypass de desarrollo en `src/lib/rbac.ts` ELIMINADO.
- [ ] Verificación de `security_level` cruzada en API.
- [ ] Bloqueo de autodestrucción de SuperAdmin.
- [ ] Auditoría de eventos `DENIED` activa.

## C. Experiencia de Usuario (UX)
- [ ] Filtros por estado y búsqueda por texto funcionando a tiempo real.
- [ ] Loaders y estados `saving` en todos los botones de acción.
- [ ] Confirmaciones para acciones destructivas.
- [ ] Soporte completo para Dark y Light mode sin artefactos visuales.

## D. Datos y Maestros
- [ ] Roles cargados desde `eth_roles`.
- [ ] Áreas cargadas desde `eth_departments`.
- [ ] Sociedades vinculadas con persistencia en `eth_user_companies`.

## E. Despliegue y Rollback
- [ ] Migraciones de tablas `eth_users`, `eth_user_companies` y `eth_activity_log` aplicadas.
- [ ] Variables de entorno `SUPABASE_SERVICE_ROLE_KEY` configuradas en host de destino.
- [ ] Plan de rollback: Restauración de `eth_users` y purga de `auth.users` si hay desincronización masiva.

---

## Plan de Despliegue
1. **Pre-deploy**: Backup de tabla `eth_users` actual.
2. **Deploy**: Aplicar cambios de código y middlewares de seguridad.
3. **Validación**:
   - Crear usuario de prueba.
   - Vincular empresa.
   - Cambiar rol.
   - Bloquear acceso.
   - Ver log en auditoría.
   - Eliminar usuario de prueba.
4. **Smoke Test**: Navegar por el resto de la aplicación para asegurar que el cambio en RBAC no bloqueó el acceso general.
