# 🚧 Guía de Seats, Límites y Cuotas

## Protección de API (Health Check de Límites)
A diferencia de otros módulos administrativos ciegos, Lyntra implementa `api/billing/limits` para cruzar automáticamente los `seats_contracted` (número de usuarios pagados) contra los `seats_used` (contador directo de PostgreSQL de `eth_users` asociados).

## Consecuencias
Si la variable subyacente `is_seats_exceeded` dictamina sobreuso, la UI renderizará bloques rojos alertando al Corporate Admin del Tenant y en futuros despliegues evitará directamente la función Register de la capa Authentication. Lyntra pasa de una plataforma abierta a un producto regido por licencias.
