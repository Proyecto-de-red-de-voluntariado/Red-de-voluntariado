Taller-Laboratorio: Adaptación de la plantilla a partir de `word.md` — Fases del Diseño de Servicio


Objetivo general
-----------------
Planificar y documentar la puesta en servicio y la operación inicial de la plataforma "Red de Voluntariado Ambiental", de forma que voluntarios, ONGs y coordinadores puedan publicar, encontrar e inscribirse en actividades, gestionar asistencia y recibir reconocimiento (certificados), asegurando criterios de disponibilidad, trazabilidad y facilidad de uso. Se utilizarán métodos de Diseño de Servicios y el Service Blueprint como marco principal para alinear la experiencia de usuario con los procesos operativos y técnicos.

Objetivos específicos
---------------------
1. Mapear actores, protopersonas y puntos de contacto (voluntarios —estudiantes, profesionales y usuarios casuales—, ONGs, coordinadores y administradores) y definir KPIs de experiencia y operación por canal.
2. Construir el Service Blueprint para los flujos críticos: publicación de eventos, búsqueda y filtrado, inscripción, registro de asistencia y emisión de certificados (incluyendo frontstage, front office, backstage y soportes tecnológicos).
3. Definir un Plan de Puesta en Servicio con fases, scripts y checklist técnico (despliegue, migración/seed de datos, UAT por rol y capacitación), asignando responsables y criterios de aceptación.
4. Diseñar el Plan de Operación (SLA, monitorización, alertas, runbooks y soporte) y preparar los artefactos mínimos operativos: `SLA.md`, `UAT.md` y `runbook_critical.md`.

Contexto del proyecto (tomado de `word.md`)
------------------------------------------------
Proyecto: Red de Voluntariado Ambiental (contenido extraído y sintetizado de `word.md`).
- Usuarios principales: Voluntarios (diversos perfiles), ONGs, Docentes/Coordinadores, Administradores.
- Funcionalidades clave: registro y autenticación, búsqueda y filtrado de eventos, inscripción rápida, generación de certificados digitales, gamificación, foros y feed comunitario.
- Tecnologías del repo: frontend en React/Vite (`frontend/`), backend en Node/NestJS con Prisma (`backend/`), migraciones en `backend/prisma/migrations`.

Análisis por las 4 fases del Diseño de Servicio
------------------------------------------------

Fase 1 — Identificación de Actores y Puntos de Contacto
-------------------------------------------------------
Objetivo: mapear todos los roles, necesidades y canales visibles.

Actores identificados (extraídos de `word.md`):
- Voluntario (protopersonas: estudiante, profesional, usuario casual). Necesidades: encontrar proyectos compatibles, inscribirse rápido, recibir certificados.
- ONG (pequeñas/medianas/grandes). Necesidades: publicar eventos, gestionar cupos, validar participantes.
- Docente / Evaluador. Necesidades: evidencias de trabajo, revisión de entregables.
- Soporte técnico y Administrador TI. Necesidades: mantener disponibilidad, gestionar backups y despliegues.

Puntos de contacto (touchpoints) y canales:
- App móvil / Web (interfaces de usuario principales para explorar eventos, inscribirse y ver certificados).
- Correo electrónico (confirmaciones, certificados en PDF).
- Notificaciones push (eventos cercanos, recordatorios).
- Panel administrativo / consola ONG (publicación y gestión de eventos).
- Chat/Soporte (Intercom/Slack/Jira) para incidencias.

Actividad recomendada: completar una matriz con columna Actor / Necesidades / Touchpoints / KPIs por canal (ej.: tiempo de respuesta del soporte por email < 24h).

Fase 2 — Elaboración del Service Blueprint
------------------------------------------
Objetivo: describir visualmente el flujo del servicio considerando frontstage, front office, backstage y soportes.

Flujos críticos a modelar (priorizados desde `word.md`):
1) Registro y autenticación (Voluntario / ONG).
2) Búsqueda e inscripción en evento.
3) Ejecución del evento y registro de asistencia.
4) Emisión de certificados y reconocimiento (PDF, firma digital opcional).

Qué incluir en el Blueprint por cada flujo:
- Acciones del usuario (frontstage): pasos exactos, pantallas y mensajes visibles.
- Interacciones front office: notificaciones, emails, confirmaciones.
- Procesos backstage: endpoints (ej.: POST /events/:id/register), jobs en background (generar certificado), validaciones (RUC para ONG), procesos de IA simulada si aplica.
- Soportes tecnológicos: DB (Prisma), backend (NestJS), storage (S3), mailer, notificador push, logging y monitorización.

Ejemplo breve (registro + certificado) en PlantUML (secuencia):
@startuml
actor Voluntario
participant "Web/App" as UI
participant "API (Nest)" as API
participant "DB (Prisma)" as DB
participant "JobCert" as Job
participant "Mailer/Storage" as Mail

Voluntario -> UI: Completa registro
UI -> API: POST /auth/register
API -> DB: INSERT user
API -> UI: 201 Created / Confirmación
Voluntario -> UI: Asiste al evento
UI -> API: POST /events/:id/attendance
API -> Job: Encolar generación de certificado
Job -> Mail: Generar PDF y enviar
Mail -> Voluntario: Enviar certificado
@enduml

Fase 3 — Plan de Puesta en Servicio (adaptado)
--------------------------------------------
Objetivo: asegurar que la plataforma esté lista para operar con usuarios reales.

Fases técnicas concretas (extraídas y adaptadas del repo `backend` / `frontend`):
- Preparación: revisar `backend/prisma/migrations`, definir entornos (staging/prod) y almacenar secretos (DATABASE_URL, SMTP, PUSH_KEYS) en vault.
- Despliegue: build y deploy del backend y frontend; aplicar migraciones (`npx prisma migrate deploy`); configurar ejecución (Docker/PM2/K8s); healthchecks y TLS.
- Migración de datos: definir formato de import (CSV/JSON), crear scripts de mapeo y seed (`prisma db seed`) con datos demo/anonimizados.
- Capacitación: guías rápidas, videos, sesiones prácticas para Voluntarios y ONGs; checklist UAT por rol.
- Validación UAT: lista de casos (registro, búsqueda, inscripción, certificado, rollback migración).
- Go-Live y monitorización inicial: soporte 72h, backups, alertas operativas.

Comandos útiles (PowerShell) para despliegue mínimo:
```powershell
cd backend; npm ci; npm run build; npx prisma migrate deploy; pm2 start dist/main.js --name red-voluntariado
cd ..\frontend; npm ci; npm run build; # subir dist/build al hosting
```

Fase 4 — Plan de Operación y Mejora Continua
-------------------------------------------
Objetivo: garantizar calidad, disponibilidad y evolución constante.

Elementos operativos y métricas (sacadas de la plantilla y ajustadas):
- SLA: Disponibilidad ≥ 99% mensual; Tiempo de respuesta API p95 ≤ 2s; Resolución incidencias críticas < 4h.
- Gestión de incidencias: chatbot → ticket → escalamiento; clasificación por gravedad (crítica/alta/media/baja); runbooks para incidentes críticos.
- Monitorización: Sentry (errores), Prometheus/Grafana (métricas), Logs centralizados (Loki/ELK), Uptime (UptimeRobot).
- KPIs operativos: tiempo medio de atención de alertas, % de inscripciones correctas, satisfacción del usuario (>90% objetivo), tasa de fallos críticos <0.5%.
- Retroalimentación: encuesta mensual + entrevistas semiestructuradas; reunión trimestral del Comité de Calidad.

Artefactos mínimos a entregar para operación
- SLA documentado (con métricas y responsables).
- Checklist UAT (casos con criterios de aceptación claros).
- Runbook incidente crítico (pasos, contactos, rollback).
- Dashboard con KPIs (métricas básicas visibles en Grafana).

Acción inmediata que puedo ejecutar ahora
----------------------------------------
Puedo: (elige una)
1) Insertar esta versión adaptada dentro de `word.md` como sección anexa (reemplazo total o anexo). 
2) Generar `backend/docs/SLA.md` con la plantilla ampliada lista para editar.
3) Crear `docs/diagrams/blueprint.puml` con el PlantUML de ejemplo y exportar PNG.
4) Generar `backend/docs/UAT.md` con checklist y casos de prueba.

Progreso actual y siguientes pasos
---------------------------------
- He reemplazado la plantilla inicial en `TALLER_SaludConecta.md` por esta versión adaptada y he analizado el proyecto según las 4 fases del Diseño de Servicio usando el contenido de `word.md`.
- Si quieres que lo integre también en `word.md` (para que el documento final tenga la versión adaptada), indícalo y lo aplico en un patch adicional.

¿Qué opción prefieres que ejecute ahora? (responde con el número o con varias opciones separadas por comas). 

