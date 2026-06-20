# 📦 Guía de Promociones y Migraciones (Release Engineering)

Las secuencias históricas de SQL están encapsuladas rígidamente dentro del directorio `supabase/migrations/*`.

## Pipeline de Promoción Seguro
Nunca alterar un entorno con scripts al aire. 
Toda inyección de lógica (e.g., *070_business_rules.sql, 071_automation_scheduler.sql*) debe atravesar la cadena formal:

1. **DEV Push**: Evaluación en entornos volátiles.
2. **STAGING Evaluation**: Auditoría con seed databases o Mock UAT.
3. **PROD Execute**: Lanzamiento transaccional bloqueante. Si el log del Pipeline de Supabase falla en producción, se desencadena Rollback y todo evento se registra como `FAILED` dentro de `eth_provisioning_logs`.

La consola "Plataforma & DevOps" extrae y correlaciona visualmente cuándo y quién lanzó dichas subidas, previniendo ceguera cognitiva.
