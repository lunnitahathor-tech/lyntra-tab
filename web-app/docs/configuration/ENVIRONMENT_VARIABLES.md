# Configuración de Variables de Entorno

Este documento inventaria las variables obligatorias de LyntraTab necesarias para compilar y operar la plataforma, documentando de forma clara cuáles son públicas y cuáles confidenciales (Servidor).

| Variable | Entorno | Pública/Privada | Obligatoria | Uso |
|----------|---------|-----------------|-------------|-----|
| `DATABASE_URL` | Prisma | Privada | Sí | URL de conexión principal (Postgres). |
| `DIRECT_URL` | Prisma | Privada | Sí | URL directa para Prisma Migrate (sin pooler). |
| `NEXT_PUBLIC_SUPABASE_URL` | Front/Back | Pública | Sí | URL de la base de datos de Auth principal. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Front/Back | Pública | Sí | Clave anónima pública de Supabase principal. |
| `SUPABASE_SERVICE_ROLE_KEY` | Back (Solo Server)| Privada | Sí | Clave administrativa restringida al servidor para orquestación. |
| `NEXTAUTH_SECRET` | Back | Privada | Sí | Clave semilla para encriptar sesiones si se usa NextAuth. |
| `NEXTAUTH_URL` | Global | Pública | No | Origen del sitio local/producción. |
| `LYNTRA_ENCRYPTION_KEY` | Back (Solo Server)| Privada | Sí | Semilla simétrica (32 bytes Hex) usada para descifrar el BYOD en `crypto.ts`. **Crítica**. |
| `NEXT_PUBLIC_LYNTRA_SUPABASE_URL` | Front/Back | Pública | Sí | DB Maestra que contiene los metadatos Multitenant. |
| `NEXT_PUBLIC_LYNTRA_SUPABASE_ANON_KEY` | Front/Back | Pública | Sí | Clave pública de la DB Maestra. |
| `LYNTRA_SUPABASE_SERVICE_KEY` | Back (Solo Server)| Privada | Sí | Clave administrativa de la DB Maestra. |

## Reglas Críticas
1. **Peligro:** Bajo ningún concepto deben exponerse las claves `*_SERVICE_ROLE_KEY` ni `LYNTRA_ENCRYPTION_KEY` en el prefijo `NEXT_PUBLIC_`.
2. Si el proyecto se levanta sin variables obligatorias, los procesos lanzarán un throw y bloquearán el inicio.
