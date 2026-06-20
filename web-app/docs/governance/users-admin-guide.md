# Guía de Administración - Gestión de Usuarios

Esta guía explica cómo operar el módulo de usuarios para administradores de IT y Gobierno de Datos.

## 1. Crear un Nuevo Usuario
1. Pulsa el botón **"Nuevo Usuario"**.
2. Rellena los datos básicos (Nombre, Email).
3. Selecciona el **Rol Global** (define el nivel de seguridad base).
4. Selecciona la **Sociedad inicial** (opcional).
5. Decide si enviar invitación inmediata (Email oficial) o forzar creación manual con contraseña temporal.
6. Copia las credenciales generadas en la pantalla de éxito.

## 2. Gestión de Estados
- **Activar**: Permite al usuario iniciar sesión inmediatamente.
- **Bloquear (Desactivar)**: Suspende el acceso al sistema de forma inmediata sin borrar sus datos. Es la opción preferida por seguridad.
- **Eliminar**: Elimina físicamente la identidad y sus vínculos. **¡Atención!** Esta acción es irreversible y rompe la trazabilidad histórica de auditoría. Se recomienda solo para errores de carga inicial.

## 3. Vinculación de Empresas
Un usuario puede estar vinculado a múltiples sociedades. 
Para añadir una:
1. Abre el detalle del usuario.
2. Ve a la pestaña **"EMPRESAS"**.
3. Pulsa **"Vincular Sociedad"**.
4. Define el rol específico para esa sociedad.

## 4. Resetear Acceso
Si un usuario olvida su contraseña o su cuenta ha sido comprometida:
1. Ve a la pestaña **"SEGURIDAD"**.
2. Pulsa **"Resetear Acceso"**.
3. El sistema enviará un enlace de recuperación oficial al correo corporativo del usuario.

## 5. Auditoría y Trazabilidad
Desde la pestaña **"AUDITORÍA"** puedes ver todo lo que ha ocurrido con ese usuario: quién lo creó, quién cambió su rol y cuándo se le denegó un acceso por falta de permisos.

## 6. Resolución de Problemas Comunes
- **"Email ya registrado"**: El correo ya existe en Supabase Auth. Busca al usuario en el listado.
- **"Privilegios insuficientes"**: Intentas modificar a un usuario con un rango de seguridad superior al tuyo (ej. un administrador intentando borrar a un SuperAdmin).
- **"Error de Sincronización"**: Puede haber un problema de conexión con el Vault de identidades. Reintenta la operación.
