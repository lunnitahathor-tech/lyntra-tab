# 📈 Guía del Dashboard Consumo & FinOps

## Acceso
El panel está disponible en **Gobierno & Maestros > Consumo FinOps**.
El acceso se encuentra amparado bajo permisos administrativos (`automation.manage` o alias `finops.view`). 

## Secciones Principales del Dashboard

### 1. Coste Total Estimado y Alertas
- Se expone el consolidado (IA + Automation) del mes actual.
- Si las alarmas rebasan los umbrales configurados, se dispara el contador ámbar superior indicando saturación y el detalle subyacente.

### 2. Panel Analítico IA (Consumo Inteligencia Artificial)
Presenta cuantas transacciones cruzaron la base de datos origen. Enlista los principales Intents (Propósitos del Brain) detectando si los reportes son la principal fuga de gasto económico.

### 3. Computación Automática (Workers & Jobs)
Detecta colas intensivas asíncronas. Muestra el Coste Operacional Computacional. Agrupa por Top Job Types reportando e.g., "Generación PDF Masiva" o "Importación Batch".

### 4. Panel de Configuración de Cuotas
Permite crear o mutar los techos de consumo (`eth_finops_quotas`), asignando los parámetros máximos admitidos para una métrica antes de alertar o detener servicios.
