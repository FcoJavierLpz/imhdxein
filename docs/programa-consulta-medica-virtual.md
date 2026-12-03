# Programa de Consulta Médica Virtual: documentación interna

> Documento interno del equipo. No se publica: `docs/` queda fuera de `src/` y `public/`, así que Astro no lo incluye en el sitio.
> No debe contener expedientes ni datos personales de pacientes.
>
> - Especificación maestra v2.0 (copia literal, referencia editorial para los módulos 2–6): [`consulta-virtual-especificacion-maestra.md`](./consulta-virtual-especificacion-maestra.md)
> - Última actualización: ajustes finales de M2–M3 y preparación de la revisión del PO, 2026-12-03.

## 1. Estado de implementación

| Módulo | Estado |
|---|---|
| 0. Auditoría y planificación | Aprobado |
| 1. Configuración global y arquitectura CMS | Cerrado (con los ajustes de la §19) |
| 2. Página: secciones 01–06 | Alcance técnico aprobado; ajustado con los datos del PO (§21). Aprobación visual pendiente |
| 3. Página: secciones 07–13 | Implementado, pendiente de revisión del PO (§22) |
| 4. CTAs transversales y refactor de WhatsApp/navegación | Pendiente |
| 5. Agenda de HuliPractice y asistencia | Pendiente (requiere datos del PO) |
| 6. Validación final y preparación del lanzamiento | Pendiente |

**Estado operativo actual:** `draft`. No hay nada público: ni página, ni menú, ni CTAs, ni reserva, ni WhatsApp del programa. La página `/consulta-virtual` solo se ve en `pnpm dev` y, si se configura, en el Deploy Preview autorizado (§23). Aprobaciones activadas: solo `doctorProfile` y `whatsappContact` (datos confirmados por el PO, §21); las demás siguen desactivadas.

**Decisiones definitivas del propietario (2026-12-03):** único médico, el Dr. Rodrigo Acevedo; agenda solo en HuliPractice mediante un enlace público inicial (sin Google Calendar, calendario propio ni API); WhatsApp Business como canal complementario; configuración centralizada en Keystatic; política de despliegue original de Netlify; desarrollo local en draft.

## 2. Decisiones aprobadas en el Módulo 0

1. **Despliegues.** ~~Despliegue inmediato de los cambios del programa~~: **retirado al cierre del Módulo 1.** Se conserva la política original de Netlify (§9).
2. **Médico responsable:** Dr. Rodrigo Acevedo. Se reutiliza su registro existente `src/content/therapists/dr-rodrigo-acevedo.json` (slug `dr-rodrigo-acevedo`). El singleton guarda solo la relación. Su formación y sus cédulas viven en el campo `education` de ese registro (§21); los campos provisionales `professionalLicense`/`specialtyLicense` del Módulo 1 se sustituyeron por él antes de llegar a producción.
3. **Copia editorial en código, datos operativos en Keystatic.** Los textos institucionales, clínicos y legales viven en componentes Astro (módulos 2 y 3). Keystatic administra la configuración operativa, los enlaces, los contactos del programa, el médico, los servicios, las modalidades, tarifas, duraciones, horarios, estados, CTAs y documentos legales.
4. **Servicios virtuales** en una colección propia, `virtualServices`, separada de las terapias presenciales.
5. **Draft solo en local.** En `draft` la página solo se ve en `pnpm dev`. En producción y en los deploy previews no se genera ningún HTML (ver §8).
6. **Refactor de WhatsApp y navegación solo en el Módulo 4.** En el Módulo 1 se creó `src/lib/whatsapp.ts`, pero los cuatro consumidores existentes de `wa.me` y `Nav.astro`/`Footer.astro` no se tocaron.
7. **Sin CTA fijo inferior en móvil en la v1.** Se conserva el botón flotante de WhatsApp.

## 3. Arquitectura adaptada al repositorio

| Plataforma | Responsabilidad |
|---|---|
| Astro (sitio prerenderizado en Netlify) | Presentación pública del programa, navegación y CTAs |
| Keystatic (Cloud en producción, local en desarrollo) | Configuración operativa pública, servicios, modalidades y relación al médico |
| WhatsApp Business | Captación, orientación administrativa y apoyo al paciente. No confirma citas ni es un canal de urgencias |
| HuliPractice | Agenda, registro de pacientes, expediente clínico, consentimiento, videoconsulta y seguimiento |

No hay agenda propia, ni expediente, ni videollamadas, ni recetas, ni API de Huli. Tampoco se recogen datos clínicos en el sitio. Un clic hacia HuliPractice **no** es una cita confirmada.

### Archivos del programa

| Archivo | Papel |
|---|---|
| `src/content/settings/virtual-consultation.json` | **Fuente única de valores operativos** (singleton) |
| `src/content/virtual-services/*.json` | Los 11 servicios virtuales |
| `src/content/therapists/dr-rodrigo-acevedo.json` | Perfil existente del médico, con su formación y cédulas en `education` (no se duplica) |
| `src/lib/credentials.ts` | Tipos y etiquetas de cédula; `toPublicEducation`. Lo usan Nosotros, la Consulta Virtual y Keystatic |
| `keystatic.config.ts` | Formularios del CMS: singleton, colección y campos nuevos |
| `src/content.config.ts` | Colecciones de Astro (reutiliza el esquema de `virtual-consultation.ts`) |
| `src/lib/virtual-consultation.ts` | Esquema, constantes en código, validación de enlaces y resolución del estado efectivo. **Lógica pura** |
| `src/lib/virtual-consultation-content.ts` | `getVirtualConsultation()` (estado público) y `getVirtualConsultationPage({ review })` (modelo de la página): únicos puntos de lectura |
| `src/lib/virtual-consultation-page.ts` | Modelo mínimo de la página: separa la revisión local de lo público. **Lógica pura** |
| `src/pages/consulta-virtual/[...slug].astro` | Ruta `/consulta-virtual` (secciones 01–13) |
| `src/components/virtual-consultation/*` | Componentes de la página (§20 y §22) |
| `src/lib/whatsapp.ts` | Constructor único de enlaces `wa.me` |
| `src/lib/icons.ts` | `VIRTUAL_SERVICE_ICON_PATHS`, íconos de los servicios |
| `src/lib/*.test.ts` | Pruebas (`pnpm test`) |

### Qué NO se duplica

- **Teléfono, correo y dirección institucionales:** siguen en `src/constants/contact.ts`. El WhatsApp del programa es **siempre** el WhatsApp Business institucional (decisión del PO, también si en el futuro hay más médicos): el singleton no tiene campo de número ni casilla de selección; solo guarda los mensajes.
- **Datos del médico** (nombre, foto, semblanza, formación y cédulas): solo en su registro de `therapists`. Nosotros y la Consulta Virtual los leen de ahí.
- **Duración y tarifa:** solo en cada modalidad. No hay precios por servicio.
- **Enlaces externos:** cada uno se guarda una sola vez. Las constantes que deben pasar por revisión de código están en `virtual-consultation.ts`:
  - `VIRTUAL_CONSULTATION_ROUTE` (`/consulta-virtual`)
  - `HULI_PROFESSIONAL_LOGIN_URL` (solo para rechazarlo)
  - `HULI_REFERENCE_URL`
  - `CONSULTATION_CURRENCY` (MXN)
  - `AUTHORIZED_BOOKING_HOSTS`
- **Nombre, eslogan y texto del CTA del programa** («Programa de Consulta Médica Virtual», «Tu salud no tiene fronteras», «Agenda tu consulta médica virtual»): son copia editorial y vivirán en los componentes (decisión 3), no en el CMS.

## 4. Singleton «Consulta Médica Virtual — Configuración general»

Archivo: `src/content/settings/virtual-consultation.json`. En Keystatic aparece en **Singletons**.

| Grupo / campo | Tipo | Significado | Valor inicial |
|---|---|---|---|
| `program.status` | `draft` · `coming_soon` · `active` · `paused` | Estado solicitado; manda sobre todo lo demás | `draft` |
| `program.showInNavigation` | casilla | «Consulta Virtual» en el menú y el footer (solo en coming_soon/active) | no |
| `program.showSitewideCTAs` | casilla | CTAs del programa en el resto del sitio (solo en coming_soon/active) | no |
| `program.comingSoonMessage` | texto | Mensaje de próxima apertura | vacío |
| `program.pausedMessage` | texto | Mensaje de suspensión temporal | vacío |
| `huli.bookingUrl` | texto (URL) | URL pública autorizada de agenda | vacío |
| `huli.bookingEnabled` | casilla | Interruptor de reserva | no |
| `huli.patientGuideUrl` | texto (URL) | Guía oficial de conexión (solo si está verificada) | guía oficial de HuliPractice para pacientes (confirmada por el PO) |
| `contact.assistantName` | texto | Nombre de la asistente médica (opcional) | vacío |
| `contact.supportHours` | texto | Horario de atención administrativa | vacío |
| `contact.expectedResponseTime` | texto | Tiempo de respuesta, solo si está confirmado | vacío |
| `contact.whatsappInitialMessage` | texto ≤500 | Mensaje prellenado de captación | texto aprobado de la §9.1 de la especificación |
| `contact.technicalSupportMessage` | texto ≤500 | Mensaje de asistencia técnica (opcional) | vacío |
| `doctor` | relación → `therapists` | Médico responsable | `dr-rodrigo-acevedo` |
| `consultation.modalities[]` | lista | `name`, `description`, `durationMinutes`, `price`, `isVisible`. El orden de la lista es el orden de publicación | 2 modalidades, sin duración, sin tarifa y no visibles |
| `consultation.availableHours` | texto | Horarios generales informativos | vacío |
| `consultation.timezone` | texto | Zona horaria confirmada | vacío |
| `consultation.paymentMethods[]` | lista | Métodos de pago autorizados | vacía |
| `consultation.paymentInstructions` / `cancellationPolicy` / `reschedulingPolicy` | texto | Políticas aprobadas | vacío |
| `consultation.eligibleRegions` | texto | Regiones autorizadas para atención a distancia | vacío |
| `legal.privacyNoticeUrl` | texto (https o `/ruta`) | Aviso de privacidad | vacío |
| `legal.teleconsultationConsentUrl` | ídem | Consentimiento informado para teleconsulta | vacío |
| `legal.consentSigningUrl` | ídem | Mecanismo de firma (opcional) | vacío |
| `legal.bookingPoliciesUrl` | ídem | Políticas de reserva (opcional) | vacío |
| `consent.documentVersion` / `effectiveDate` / `methods[]` / `instructions` / `submissionInstructions` | varios | Versión vigente, fecha y forma de firma y entrega | vacíos |
| `safety.emergencyNumber` | texto | Número de emergencias de México | `911` |
| `approvals.*` | casillas | Ver §7 | `doctorProfile` y `whatsappContact` activadas (§21); el resto desactivadas |

Notas:

- El consentimiento informado **siempre** es obligatorio. No existe una casilla `consent.required` porque permitiría desactivarlo.
- Los textos del mensaje de emergencia y del protocolo ante interrupciones son copia clínica: van en los componentes (Módulo 3), no en el CMS.
- Los enlaces individuales de videoconsulta **nunca** se guardan aquí: los gestiona HuliPractice.

## 5. Colección «Consulta Virtual — Servicios» (`virtualServices`)

Campos: `title` (con slug estable, que se usa en enlaces `#servicio-…`), `description`, `icon`, `relatedTherapies` (relación opcional a terapias), `isActive` (validado clínicamente) y `orderIndex`. No tiene precio: las tarifas van en las modalidades.

| # | Slug | Título | Ícono | Activo |
|---|---|---|---|---|
| 1 | `consulta-medica-integral` | Consulta médica integral | Stethoscope | no |
| 2 | `medicina-preventiva` | Medicina preventiva | ShieldPlus | no |
| 3 | `medicina-metabolica` | Medicina metabólica | Activity | no |
| 4 | `nutricion-clinica` | Nutrición clínica | Apple | no |
| 5 | `medicina-integrativa` | Medicina integrativa | Flower2 | no |
| 6 | `medicina-holistica` | Medicina holística | Sun | no |
| 7 | `salud-digestiva` | Salud digestiva | Salad | no |
| 8 | `salud-cardiovascular` | Salud cardiovascular | HeartPulse | no |
| 9 | `medicina-del-adulto-mayor` | Medicina del adulto mayor | Users | no |
| 10 | `seguimiento-terapeutico` | Seguimiento terapéutico | ClipboardCheck | no |
| 11 | `orientacion-en-medicina-ayurvedica` | Orientación en medicina ayurvédica | Leaf | no |

Las descripciones son literales de la especificación (§6, sección 04). Ningún servicio tiene terapias relacionadas: solo se establecerán relaciones confirmadas.

Campos contextuales añadidos a **Terapias** y **Blog**:

- `showVirtualConsultationCTA`: casilla, desactivada por defecto.
- `relatedVirtualService`: relación opcional.

Los registros antiguos sin estos campos se leen como «desactivado / sin relación». Todavía no se renderizan (Módulo 4).

## 6. Matriz de estados efectiva

`status` es lo que se pide en Keystatic. `effectiveStatus` es lo que realmente se publica.

| Estado solicitado | Estado efectivo | Página | Menú / CTAs del sitio | Reserva | WhatsApp del programa |
|---|---|---|---|---|---|
| `draft` | draft | No se genera (solo `pnpm dev`) | Ocultos aunque las casillas estén activadas | No | No |
| `coming_soon` | coming_soon | Sí, con mensaje de próxima apertura | Según las casillas | No | Si está autorizado |
| `active` con todos los requisitos | active | Sí | Según las casillas | Sí | Si está autorizado |
| `active` con requisitos pendientes | **draft** + advertencia en el build | No se genera | Ocultos | **No** | No |
| `paused` | paused | Sí, con mensaje de suspensión | **Ocultos** | No | Solo información o asistencia; nunca acepta citas nuevas |

`coming_soon` solo se publica cuando se elige explícitamente (decisión CV-02). `paused` mantiene su prioridad y nunca permite reservar.

Garantías comprobadas por las pruebas (las 32 combinaciones de estado × casillas × `bookingEnabled`):

- Solo existe `bookingHref` cuando el estado efectivo es `active`.
- En draft y paused nunca hay navegación ni CTAs de captación.
- Sin URL válida, aprobada y de un dominio autorizado no se genera ningún enlace de reserva: ni `#`, ni ficticio, ni el login profesional.
- **Los datos pendientes nunca rompen el build.** Solo lo rompen los errores estructurales (un tipo incorrecto o un estado desconocido, que solo pueden venir de editar el JSON a mano). Una suspensión siempre puede publicarse.

## 7. Requisitos de activación (`activationBlockers`)

La reserva solo se habilita si el estado solicitado es `active` y **no** hay ningún bloqueo:

| # | Requisito | Bloqueo si falta |
|---|---|---|
| 1 | Estado `active` | (la reserva sigue deshabilitada) |
| 2 | `huli.bookingEnabled` | `booking_disabled` |
| 3 | URL pública válida (https, sin credenciales, no es un login y su dominio está en `AUTHORIZED_BOOKING_HOSTS`) y `approvals.bookingUrl` | `booking_url_invalid` / `booking_url_not_approved` |
| 4 | Médico relacionado, existente y activo | `doctor_missing` |
| 5 | `approvals.doctorProfile` (información profesional validada) | `doctor_profile_not_approved` |
| 6 | Aviso de privacidad con enlace válido y `approvals.privacyNotice` | `privacy_notice_missing` / `privacy_notice_not_approved` |
| 7 | Consentimiento con enlace válido y `approvals.teleconsultationConsent` | `consent_missing` / `consent_not_approved` |
| 8 | Al menos un servicio con `isActive` | `no_active_services` |
| 9 | `approvals.operations` (horarios, pagos, políticas, cobertura) | `operations_not_approved` |
| 10 | `approvals.launch` (autorización del PO) | `launch_not_approved` |

Reglas adicionales:

- **Una URL no prueba una aprobación.** Los documentos legales solo se enlazan públicamente cuando su casilla de aprobación está activada. El perfil del médico solo se presenta dentro del programa con `approvals.doctorProfile`.
- **El WhatsApp del programa** necesita un número válido y `approvals.whatsappContact`. No es requisito para reservar.
- **`AUTHORIZED_BOOKING_HOSTS` está vacío.** Mientras lo esté, ninguna URL puede habilitar la reserva. Se completará en el Módulo 5 con el dominio real que confirme el PO; cambiarlo exige un commit revisado, no solo una edición en el CMS.

### Resolución de enlaces

- `validateBookingUrl` no hace peticiones de red. Rechaza:
  - vacíos y URLs mal formadas;
  - esquemas distintos de `https:` (`http:`, `javascript:`…);
  - credenciales incrustadas;
  - cualquier ruta de inicio de sesión (`/login`, `/signin`, `/auth`…);
  - **todo el dominio `app.huli.ai`**, porque no se ha confirmado que sirva reservas públicas (se revisará en el Módulo 5 si el PO confirma lo contrario);
  - dominios no autorizados.
- `toSafePublicHref` (documentos y guía) acepta https sin credenciales o rutas internas (`/aviso-de-privacidad`). Rechaza `//dominio`, `http:` y `javascript:`.
- `buildWhatsAppUrl` exige prefijo internacional (`+` o `00`) y entre 8 y 15 dígitos. Rechaza números de relleno evidentes y mensajes de más de 500 caracteres o con correos, CURP o secuencias largas de dígitos. Ante cualquier fallo devuelve `null` y el CTA no se muestra.

## 8. Draft: protección de la página en preparación

`noindex` no es una protección de acceso. Implementado en el Módulo 2:

- La ruta es `src/pages/consulta-virtual/[...slug].astro`, prerenderizada. Su `getStaticPaths` devuelve la página solo si `shouldGenerateProgramPage(programa, { isDev, isPreview })`: estado público, servidor de desarrollo o preview autorizado (§23).
- En `draft`, el build de producción y cualquier deploy preview (mismo comando `pnpm build`, `DEV = false`) **no generan ningún HTML** del programa. Única excepción: el Deploy Preview autorizado de `feat/consulta-virtual` (§23), protegido con las opciones nativas de Netlify.
- **Verificado (2026-12-03):**
  - El build en draft no produce ningún archivo de `consulta-virtual`.
  - El sitemap conserva las 27 URL de siempre, sin el programa.
  - Ningún HTML generado contiene la copia del programa.
  - Al invocar en local la función SSR que genera el adaptador de Netlify (`.netlify/v1/functions/ssr/ssr.mjs`) con peticiones simuladas, `/consulta-virtual`, `/consulta-virtual/` y `/consulta-virtual/x` responden **404** sin contenido del programa.
- **Prueba de control:** en una copia desechable con `status: coming_soon`, el build sí genera la página y la incluye en el sitemap, sin marcas de revisión, sin médico sin aprobar y sin modalidades ni servicios no publicados.
- El único rastro en el build es el manifiesto de rutas de la función SSR (ruta marcada como prerenderizada, igual que `/blog`) y las etiquetas del formulario en el bundle del panel `/keystatic`. Ninguno contiene la copia del programa.

### Revisión local frente a público

`getVirtualConsultationPage({ review: import.meta.env.DEV })` produce un modelo mínimo:

| Dato | Revisión local (`pnpm dev`) | Público (build) |
|---|---|---|
| Servicios | Los 11, los inactivos con la marca «Pendiente de validación» | Solo los activos. Si no hay ninguno, se oculta la sección y su enlace |
| Médico | Perfil del Dr. Acevedo con formación y cédulas; marca «pendiente» solo si no está aprobado (hoy aprobado) | Solo con `approvals.doctorProfile` |
| Modalidades | Todas, las no visibles marcadas | Solo las visibles |
| Horarios y zona horaria | Valor capturado, marcado si no hay aprobación operativa | Solo con `approvals.operations` |
| Agenda | **Siempre deshabilitada**, sea cual sea el estado solicitado: el botón se ve desactivado y no enlaza a ningún sitio | Solo con el estado `active` efectivo; sin agenda se muestra un aviso de estado |
| Encabezado | Sin el botón general «Agendar consulta» | Sin cambios |
| WhatsApp | **Enlace real** al WhatsApp Business institucional con el mensaje del programa, si `approvals.whatsappContact` (autorizado por el PO para pruebas manuales). Nunca envía nada por sí mismo. El botón flotante usa el mismo mensaje en esta página | Solo con la página pública; en draft no existe |
| Indexación | `noindex, nofollow` | `index, follow` cuando el programa sea público |
| Aviso de privacidad y consentimiento | Botón desactivado con la marca de pendiente, para evaluar cómo se verá | Solo con enlace válido y aprobado; si no, el botón no aparece |
| Guía de conexión | Enlace real a la guía oficial de HuliPractice | Igual, cuando la página sea pública |

- Las aprobaciones y los registros reales no se modifican para revisar.
- La página se renderiza en el servidor sin islas: no se envía al navegador ni el singleton ni ningún dato operativo interno.

## 9. Despliegues: política original de Netlify

**Al cierre del Módulo 1 se restauró la regla `ignore` original** y se retiró `scripts/netlify-ignore.mjs` con sus pruebas (decisión del propietario; CV-01 y CV-04 resueltos por eliminación):

```
ignore = "test \"$(git log -1 --format=%ae $COMMIT_REF)\" = \"127914443+keystatic-cloud[bot]@users.noreply.github.com\""
```

- **Commits de desarrollo:** despliegan de inmediato.
- **Commits de Keystatic Cloud** (incluidos los del programa): se omiten y se publican con el build semanal (lunes 07:00 UTC, `netlify/functions/trigger-batched-deploy.mts`, mediante un build hook).

### Propagación y despliegue manual

- **Un cambio en Keystatic puede tardar hasta una semana en publicarse** si no se despliega a mano. Esto incluye una suspensión del programa.
- **Despliegue manual** (lo realiza el propietario cuando haga falta):
  1. Netlify → *Deploys* → **Trigger deploy → Deploy site**.
  2. Alternativa: el build hook configurado en `NETLIFY_BUILD_HOOK_URL`.
  - Cada deploy de producción cuesta créditos.
- Incluso un deploy manual tarda varios minutos (cola y build) y publica de forma atómica.
- Por verificar en el Módulo 6: si la regla `ignore` se aplica a un deploy lanzado desde la interfaz cuando el último commit es de Keystatic. Si se aplica, usar el build hook.
- No se ejecutó ningún deploy real.

## 10. Protocolo de suspensión

**Suspender la captación en el sitio no cierra la agenda.** Los enlaces de HuliPractice ya compartidos (WhatsApp, redes, correos, marcadores) siguen funcionando aunque el sitio esté en `paused`. Ante una suspensión urgente:

1. **HuliPractice primero:** cerrar la disponibilidad o la reserva en línea en la cuenta del Instituto. Esto es lo que realmente detiene las citas nuevas.
2. **Keystatic:** `program.status = paused` y escribir `pausedMessage`. Opcionalmente desactivar `huli.bookingEnabled`.
3. **Netlify:** desplegar a mano (§9). Con la política original, el cambio de Keystatic no se publica solo hasta el build semanal.
4. **Verificar el sitio publicado:** sin CTA de reserva, sin el programa en el menú, con el mensaje de suspensión.
5. **Avisar a la asistente médica:** WhatsApp solo para información y asistencia administrativa; no se aceptan citas nuevas.
6. **Pausar campañas** en redes sociales y respuestas automáticas que enlacen a la agenda.
7. **Reactivar** en orden inverso: HuliPractice, luego Keystatic, y verificar.

## 11. Protocolo operativo interno (siete fases)

Copia de la §8 de la especificación maestra. No se publica íntegro para pacientes y no implica desarrollar funcionalidades clínicas en el sitio.

**Objetivos institucionales:**

1. Ampliar la cobertura de los servicios médicos.
2. Atender pacientes fuera de la ubicación geográfica del Instituto.
3. Facilitar el acceso a consultas especializadas según las competencias acreditadas del médico.
4. Seguimiento de enfermedades crónicas.
5. Valoración nutricional y metabólica.
6. Integrar medicina convencional, integrativa y holística.
7. Seguimiento de tratamientos.
8. Captación de pacientes mediante la web.

**Fase I. Captación:** sitio web, WhatsApp Business, redes sociales y campañas institucionales.

**Fase II. Registro del paciente.** Datos contemplados: nombre completo, fecha y lugar de nacimiento, CURP, sexo, lugar de residencia, teléfono, correo, motivo principal de consulta y antecedentes relevantes.
- La obligatoriedad de cada dato está por validarse.
- El expediente se crea o localiza en HuliPractice.
- No hay formularios clínicos en Astro, no se guardan datos en Keystatic y no se piden por mensajes automáticos de WhatsApp.

**Fase III. Programación** en la agenda de HuliPractice. La confirmación incluye fecha y horario, zona horaria, médico, instrucciones de conexión, enlace individual a la videoconsulta, pago y recomendaciones previas. Falta verificar el procedimiento en la cuenta real.

**Fase IV. Preparación previa:** espacio privado, conexión estable, identificación, estudios, medicamentos, lista de síntomas y antecedentes, dispositivos de medición cuando corresponda, aviso de privacidad y consentimiento. El equipo verifica la recepción de documentos por los canales autorizados.

**Fase V. Realización de la consulta.** Duración orientativa **propuesta**: 50 minutos (ver §12). Responsabilidades del médico:
- Verificar la identidad y la ubicación física actual del paciente.
- Confirmar un medio alternativo de contacto y el consentimiento informado.
- Determinar si la atención virtual es pertinente.
- Evaluar, reconociendo los límites de la exploración a distancia.
- Identificar signos de alarma y posibles interacciones.
- Dar indicaciones dentro de sus competencias.
- Derivar a valoración presencial o a urgencias cuando corresponda.
- Documentar y definir el seguimiento.

**Fase VI. Expediente clínico electrónico:** nota en HuliPractice, indicando que la atención fue por teleconsulta (ver la propuesta de 14 puntos en §13).

**Fase VII. Finalización y seguimiento:** según corresponda, receta, solicitud de estudios, recomendaciones nutricionales, indicaciones, resumen, signos de alarma, fecha sugerida y siguiente cita (en HuliPractice).

**Interrupción de la videollamada (propuesta):**
1. Evaluar si hay riesgo de emergencia.
2. Intentar reconectar.
3. Usar el medio alternativo acordado.
4. Si hay emergencia, activar la atención urgente según la ubicación del paciente.
5. Si no hay riesgo, decidir si se continúa o se reprograma.
6. Documentar el incidente.

El PO y el médico deben definir los tiempos de espera, los intentos de reconexión, el escalamiento y la reprogramación.

**Consentimiento (flujo propuesto):**
1. El paciente recibe la versión vigente.
2. La revisa y resuelve sus dudas.
3. Firma mediante un mecanismo digital autorizado o un PDF impreso.
4. La asistente o el médico verifica el documento.
5. El documento se incorpora al expediente.

El mecanismo debe identificar al paciente, conservar la versión aceptada y acreditar la fecha y la voluntad de aceptación. Un QR no es una firma. Los consentimientos firmados **no** se guardan en Astro, en Keystatic ni en el repositorio.

## 12. Propuesta de consulta de 50 minutos (pendiente de validación clínica)

**No** está almacenada como duración pública: las dos modalidades tienen `durationMinutes` vacío.

| Bloque | Minutos |
|---|---|
| Bienvenida y verificación de identidad | 5 |
| Motivo de consulta y padecimiento actual | 10 |
| Antecedentes y revisión de estudios | 10 |
| Evaluación clínica y orientación diagnóstica | 10 |
| Plan terapéutico y recomendaciones | 10 |
| Resolución de dudas y seguimiento | 5 |

El médico puede adaptar esta distribución.

## 13. Propuesta de nota clínica de 14 puntos (solo para validación)

No es la transcripción de una norma ni la estructura definitiva. No se desarrolla en el sitio. Falta el desglose institucional original del PO.

1. Identificación del paciente.
2. Fecha, hora y modalidad de atención.
3. Identificación del médico responsable.
4. Verificación de identidad y consentimiento informado.
5. Motivo de consulta.
6. Padecimiento actual y evolución.
7. Antecedentes clínicos relevantes.
8. Medicamentos, suplementos y alergias.
9. Signos vitales disponibles y procedencia de las mediciones.
10. Evaluación clínica y limitaciones de la exploración.
11. Revisión e interpretación de estudios.
12. Impresión diagnóstica, problemas clínicos y pronóstico.
13. Plan terapéutico, prescripciones y recomendaciones.
14. Seguimiento, signos de alarma, referencias y firma del médico.

## 14. Incidencias de privacidad preexistentes

### PRIV-001. No existe aviso de privacidad

- **Estado:** abierta. **Bloquea la activación** del programa (`privacy_notice_missing`).
- El sitio ya recoge datos personales (nombre, correo, teléfono y mensaje) en `ContactForm.vue`, el formulario de citas y el de contacto, y en `DoshaQuiz.vue` (correo y nombre), pero no publica ningún aviso de privacidad.
- **Atención requerida:** un documento institucional autorizado (LFPDPPP), publicado en una ruta del sitio o una URL https y enlazado desde los formularios y el footer. No se generan documentos legales ficticios.

### PRIV-002. Datos personales en parámetros de URL

- **Estado:** abierta. No se corrige en el Módulo 1 (requiere autorización).
- **Comportamiento actual:**
  - `src/components/ContactForm.vue` (líneas ~112–121) construye `/test-dosha?appointmentId=…&contactId=…&email=…&name=…` después de enviar el formulario.
  - `src/components/DoshaQuiz.vue` (`onMounted`, líneas ~75–84) lee esos parámetros para prellenar el correo y el nombre y para vincular el resultado con la solicitud.
- **Riesgo:** el correo, el nombre y los identificadores de registro quedan en:
  - el historial del navegador y los marcadores;
  - los logs del servidor o CDN de Netlify;
  - los enlaces que el usuario copie o comparta;
  - cualquier herramienta de analítica o píxel que se incorpore en el futuro.
  - Hacia terceros, el `Referer` se limita al origen por la política `strict-origin-when-cross-origin`, lo que mitiga pero no elimina el riesgo.
- **Solución propuesta (para aprobar):** pasar los datos por `sessionStorage` (mismo origen, se borra al leerlos) o por un token opaco de un solo uso emitido por la Astro Action. La URL quedaría limpia (`/test-dosha`) y se conservarían el prellenado y la vinculación. Hay que **validar la pertenencia de los identificadores** (que `appointmentId` o `contactId` correspondan al correo de la persona) en `src/actions/dosha.ts` **antes de persistir vínculos** en Dosha.

Ambas incidencias deben resolverse **antes del lanzamiento público** del programa.

## 15. Pendientes de validación del PO

**Agenda y operación**
- Enlace público definitivo de agenda de HuliPractice y su dominio (para `AUTHORIZED_BOOKING_HOSTS`).
- Funcionalidades contratadas.
- ~~Número oficial de WhatsApp Business~~: confirmado, el institucional (§21).
- Responsable de la asistencia administrativa y sus horarios.
- Cobertura geográfica autorizada.
- Zona horaria.

**Médico responsable:** confirmado por el PO (credenciales, foto y semblanza, §21). Solo queda pendiente, si se desea, la verificación externa de las cédulas.

**Servicios y modalidades**
- Confirmación de los 11 servicios.
- Modalidades definitivas: una modalidad única o primera consulta + seguimiento (ninguna confirmada). La página funciona con una o con dos; basta con editar la lista en Keystatic.
- Tarifas.
- Duración de la consulta inicial: propuesta de 50 min, sin aprobar.
- Duración del seguimiento.
- Horarios.
- Métodos de pago.
- Políticas de cancelación y reprogramación.
- Relación con la terapia presencial «Consulta Médica Integrativa» (60 min, $1,200), para evitar mensajes contradictorios.

**Documentación clínica y legal**
- Aviso de privacidad (PRIV-001).
- Consentimiento informado para teleconsulta.
- Mecanismo autorizado de firma.
- Canal de recepción de documentos clínicos.
- Desglose original de los 14 puntos de la nota médica.
- Protocolo definitivo de emergencias y de interrupciones.
- Procedimiento para menores de edad y representación legal.
- Validación de la publicidad sanitaria.
- Corrección de PRIV-002.

**Lanzamiento**
- Pruebas de agenda, de confirmación de cita, de conexión a la videoconsulta y de seguimiento.
- Aprobaciones editorial, clínica y legal.
- Autorización final del PO.

## 16. Resultados de pruebas

### Corrección final y primer commit (2026-12-03)

- `pnpm test`: **83 de 83** (7 nuevas de permiso de reserva por entorno: producción con reserva; dev, preview autorizado, preview de otra rama, preview sin bandera, branch deploy y build sin `CONTEXT` sin reserva).
- `pnpm typecheck`: 0 errores, 0 advertencias.
- Build ordinario: sin página del programa; 27 URL en el sitemap; `/consulta-virtual` y variantes → 404.
- Build del preview autorizado: aviso breve, `noindex`, WhatsApp institucional y guía oficial, sin enlaces de agenda ni CTA de reserva.
- Build de un preview de otra rama con la bandera: no genera la página.

### Datos del PO y Módulo 3 (2026-12-03, Node 24.18.0, pnpm 11.18.0)

| Comprobación | Resultado |
|---|---|
| `pnpm test` | **70 pruebas, 70 correctas** (76 tras los ajustes finales: WhatsApp siempre institucional, preview autorizado y reserva deshabilitada en cualquier revisión) (nuevas: WhatsApp institucional, tres cédulas con su tipo, flujo centralizado de reserva, enlaces legales condicionados) |
| `pnpm typecheck` | 0 errores, 0 advertencias, 9 sugerencias (línea base) |
| `astro build` (draft) | Correcto. Sin HTML del programa; sitemap con 27 URL, sin el programa |
| Función SSR de Netlify en local | `/consulta-virtual`, `/consulta-virtual/` y `/consulta-virtual/x` responden 404 |
| Comparación de texto visible con el build de `HEAD` | Las 27 páginas, idénticas. Nosotros solo cambia de marcado (`<abbr>` y la codificación de las comillas), no de texto |
| Revisión visual (`pnpm dev`) | Escritorio (1440 px), vista general de la página completa y móvil (iframes de 390 px, sin desbordamiento horizontal) |

### Cierre del Módulo 1 y Módulo 2 (2026-12-03, Node 24.18.0, pnpm 11.18.0)

| Comprobación | Resultado |
|---|---|
| `pnpm test` | **61 pruebas, 61 correctas, 0 fallos**: resolvedor (con la degradación a draft), enlaces, WhatsApp, esquema, contenido real y modelo de página (revisión frente a público). Las 16 pruebas de la regla de Netlify se retiraron con el script |
| `pnpm typecheck` | 0 errores, 0 advertencias, 9 sugerencias: igual que la línea base |
| `astro build` (draft) | Correcto, con el mismo aviso preexistente de `testimonials`. Sin HTML del programa y con 27 URL en el sitemap (§8) |
| Función SSR de Netlify en local | `/consulta-virtual` responde 404 (§8) |
| Build de control en una copia con `coming_soon` | Página generada e incluida en el sitemap; solo contenido autorizado |
| Comparación con un build de `HEAD` | Mismas 27 páginas; HTML idéntico salvo los 2 campos inertes ya conocidos en las props de `/terapias` (CV-08). Cambian el CSS compartido (+4 KB por las clases nuevas de la página) y el bundle del panel `/keystatic` |
| Revisión visual en Chrome (`pnpm dev`) | Escritorio (1440 px) y móvil (iframes de 390 px): las seis secciones, los 11 servicios, el perfil del Dr. Acevedo, las dos modalidades y los CTAs desactivados |

### Módulo 1 (2026-11-24, histórico)

Ejecutadas el 2026-11-24 en local con Node 24.18.0 y pnpm 11.18.0.

| Comprobación | Resultado |
|---|---|
| `pnpm test` (`node --test`, sin dependencias nuevas) | **73 pruebas, 73 correctas, 0 fallos** (15 suites): resolvedor, enlaces, WhatsApp, esquema, contenido real del repositorio y regla `ignore` contra repositorios git temporales reales |
| `pnpm typecheck` (`astro check`) | 0 errores, 0 advertencias, 9 sugerencias: **igual que la línea base** (las 9 son preexistentes) |
| `astro build` | Correcto. Mismo aviso preexistente de `testimonials`. Ninguna advertencia nueva |
| Comparación con un build de `HEAD` | Mismas 27 páginas, mismo sitemap, mismos JS y CSS públicos (hashes idénticos). Solo cambian: el bundle del panel `/keystatic` (por la nueva configuración) y `/terapias/index.html`, cuyo JSON de props de la isla `TherapySelector` incluye ahora `showVirtualConsultationCTA: false` y `relatedVirtualService: null` por terapia (inertes, sin cambio visual ni funcional) |
| Lectura con el lector oficial de Keystatic (`createReader`, `readOrThrow`) | Singleton, 11 servicios, 6 terapias, 3 terapeutas y 6 artículos leídos y validados contra el esquema de Keystatic. Los registros antiguos se leen con los campos nuevos en su valor por defecto |
| Biome en los archivos nuevos o modificados de `src/` | Sin errores |

**Validado solo de forma programática.** No se ha revisado visualmente el panel de Keystatic.

**Compatibilidad de Node:**
- (Histórico) El script de Netlify del Módulo 1 se retiró. La compatibilidad completa con Node 22 se verificará en el Módulo 6.
- Las pruebas `.ts` usan la ejecución nativa de TypeScript (sin flag desde Node 22.18 y 23.6). No se ejecutaron en Node 22 porque solo hay Node 24 instalado.
- No se cambió ninguna versión de Node.

## 17. Revisión manual en Keystatic (desarrollo local)

1. `pnpm dev` y abrir `http://localhost:4321/keystatic`. En desarrollo el almacenamiento es local: los cambios se escriben en los archivos del repositorio.
2. **Singletons → «Consulta Médica Virtual — Configuración general»:** revisar los grupos; el estado debe ser draft, el grupo de contacto sin campo de número, la guía oficial de HuliPractice capturada y solo las aprobaciones del médico y del WhatsApp activadas.
3. **«Consulta Virtual — Servicios»:** 11 entradas, todas inactivas.
4. **Terapeutas → Dr. Rodrigo Acevedo Hernández:** «Formación académica» con tres títulos y sus tipos de cédula (especialidad, maestría, profesional).
5. **Terapias y Blog:** casilla «Mostrar CTA de Consulta Médica Virtual» desactivada.
6. **Revisa sin guardar.** En desarrollo, Keystatic escribe directamente en los archivos del repositorio. Para probar una escritura, hazlo en una copia desechable del proyecto (por ejemplo, una copia de la carpeta o un `git worktree` aparte) o guarda antes tus cambios locales con un mecanismo que los preserve todos. No uses comandos que descarten cambios locales.

## 18. Plan modular restante

- **Módulo 3:** implementado (§22).
- **Módulo 4:** `VirtualConsultationCTA.astro`; menú, footer, portada, terapias, perfil del médico, blog, test dosha y contacto; refactor de `wa.me` y de `navLinks` con pruebas de regresión; props de `TherapySelector` (CV-08); mensaje contextual del botón flotante de WhatsApp en `/consulta-virtual`.
- **Módulo 5:** enlace real de Huli y `AUTHORIZED_BOOKING_HOSTS` (CV-05); revisión del helper de WhatsApp (CV-09); guía de conexión; sin crear citas.
- **Módulo 6:** controles de aprobación y datos operativos indispensables antes del lanzamiento (CV-03); SEO, accesibilidad, rendimiento, enlaces, privacidad; compatibilidad completa con Node 22; checklist de activación.
- **Antes del lanzamiento, como incidencias independientes:** PRIV-001 y PRIV-002.

## 19. Hallazgos de la auditoría de Codex (registro)

| Id | Tema | Estado |
|---|---|---|
| CV-01 | Regla `ignore` ampliada de Netlify | **Resuelto por eliminación**: se restauró la regla original |
| CV-02 | `active` incompleto se publicaba como `coming_soon` | **Resuelto**: ahora se degrada a `draft`; `coming_soon` solo es explícito |
| CV-03 | Controles de aprobación, datos operativos indispensables y validación de documentos | **Aplazado al Módulo 6.** Las aprobaciones siguen desactivadas; la activación no está lista para producción |
| CV-04 | Script y pruebas de la regla de Netlify | **Resuelto por eliminación** |
| CV-05 | Enlace real de HuliPractice y destinos autorizados | **Aplazado al Módulo 5.** `AUTHORIZED_BOOKING_HOSTS` sigue vacío |
| CV-06 | Revisión local frente a publicación | **Resuelto en el Módulo 2** (§8) |
| CV-07 | Documentación recomendaba `git checkout -- src/content` | **Resuelto**: sustituido por revisión sin guardar o copias desechables (§17) |
| CV-08 | Props inertes en `TherapySelector` | **Aplazado al Módulo 4** |
| CV-09 | Revisión del helper de WhatsApp | **Aplazado al Módulo 5** |
| PRIV-001 | Falta el aviso de privacidad | Abierta; antes del lanzamiento (§14) |
| PRIV-002 | Datos personales en la URL de `/test-dosha` y vínculos sin validar pertenencia | Abierta; antes del lanzamiento (§14) |
| CV-10 | Encabezado: botón general «Agendar consulta» ambiguo en revisión | **Resuelto**: oculto solo en la revisión de `/consulta-virtual` |
| CV-11 | `active` sintético conservaba la reserva en revisión | **Resuelto**: reserva deshabilitada en cualquier revisión |
| CV-12 | `active` conservaba la reserva en un Deploy Preview de otra rama o sin la bandera | **Resuelto**: permiso de reserva separado del permiso de ver el borrador (§23) |
| CV-13 | La documentación daba por retirados los deploys al cerrar el PR | **Resuelto** (§23, paso 8) |
| Node 22 | Compatibilidad completa | Aplazado al Módulo 6 |

## 20. Módulo 2: página `/consulta-virtual` (secciones 01–06)

**Ver en local:** `pnpm dev` y abrir `http://localhost:4321/consulta-virtual`. Una franja de «Vista de revisión local» encabeza la página y lista los requisitos de activación pendientes.

| Sección | Componente | Fuente de datos | Notas |
|---|---|---|---|
| Aviso de revisión | `ReviewBanner.astro` | Modelo de página | Solo en `pnpm dev` |
| 01 Hero (`#inicio`) | `Hero.astro` | Copia en código; agenda desde el resolvedor | Degradado institucional con el azul garganta (comunicación) y la imagen institucional de `lotus-bg` **recortada a su mitad izquierda** (microscopio, ADN, botánica): la persona de la mitad derecha nunca se muestra (Módulo 3). Sin fotos de stock. «Tu salud no tiene fronteras» va en la píldora del hero que ya usa la portada, no como antetítulo en mayúsculas (regla del sistema de diseño) |
| 02 Programa (`#programa`) | `ProgramIntro.astro` | Copia de la especificación | Adaptada a «nuestro médico». Lema destacado y las cuatro dimensiones |
| 03 Beneficios (`#beneficios`) | `Benefits.astro` | Copia de la especificación | Seis beneficios con icono, sin tarjetas |
| 04 Servicios (`#servicios`) | `Services.astro` | Colección `virtualServices` | Lista numerada; ancla `#servicio-<slug>` por servicio. Texto aclaratorio y bloque «¿No sabes qué servicio necesitas?» (solo con WhatsApp autorizado). Los servicios describen áreas, no modalidades de reserva |
| 05 Médico (`#medico`) | `Doctor.astro` | Registro `therapists/dr-rodrigo-acevedo` | Presentación individual con «Formación académica»: cada título con su institución y su cédula con el tipo correcto; enlace al perfil completo |
| 06 Modalidades (`#modalidades`) | `Modalities.astro` | `consultation.modalities` y horarios | Funciona con una o dos modalidades. Sin tarifa: «Conocerás el costo antes de confirmar tu cita». Sin duración: «Se confirma al agendar tu cita». Sin calendario |

Componentes de apoyo:
- `BookingAction.astro`: CTA de reserva con tres estados (enlace, desactivado en revisión, aviso de estado en público) y el aviso «La consulta virtual no sustituye los servicios de urgencias». Desde el Módulo 3 consume el flujo centralizado `page.booking` (§22).
- `SupportAction.astro`: botón de orientación por WhatsApp (servicios y cierre).
- `PendingBadge.astro`, `Icon.astro` y `icons.ts`.

Se reutilizan del sistema existente: `MainLayout`, `btn-primary`, `btn-outline`, `section-padding`, `container-custom`, `headline-accent`, `lotus-bg`, la barra chakra, los tokens de color y tipografía, `Image` de `astro:assets`, `toTitleCase` y los paths de íconos de `src/lib/icons.ts`.

## 21. Datos confirmados por el PO (Dr. Rodrigo Acevedo, 2026-12-03)

Registrados como **proporcionados y confirmados por el PO**. No se verificaron con servicios externos (p. ej. el Registro Nacional de Profesionistas); queda como comprobación opcional antes del lanzamiento.

### Médico responsable

Único médico del programa: Dr. Rodrigo Acevedo (registro `dr-rodrigo-acevedo`). Formación capturada en `education`:

| Título | Institución | Tipo de cédula | Número |
|---|---|---|---|
| Especialidad en Medicina Integrada | Hospital General de Occidente · Universidad de Guadalajara | Cédula de especialidad | 6909283 |
| Maestría en Nutrición Clínica | Universidad del Valle de México | Cédula de maestría | 13492288 |
| Médico Cirujano | Universidad Autónoma «Benito Juárez» de Oaxaca | Cédula profesional | 4325592 |

- «Medicina Integrada» es la denominación de la especialidad; no se confunde con «Medicina Integrativa y Holística», que es el área de práctica (`specialty`).
- La cédula de maestría no es la cédula profesional: la profesional corresponde a Médico Cirujano.
- **Fuente única:** `src/pages/nosotros.astro` ya no escribe las cédulas a mano; lee `education` con `toPublicEducation` y conserva su diseño y su texto visible («Céd. Esp.», «Céd.»), ahora con la etiqueta completa en un `<abbr title>`. La Consulta Virtual muestra las etiquetas completas.
- **Esquema:** ajuste mínimo; `education` (lista opcional de título, institución, tipo y número) sustituye a los dos campos provisionales del Módulo 1. Los demás terapeutas no necesitan reescribirse (lista vacía por defecto).
- **Fotografía y semblanza** actuales: autorizadas por el PO para el programa.
- `approvals.doctorProfile = true`.
- **Apoyo de colegas:** el doctor indica que, cuando no está en la ciudad, en ocasiones pide apoyo a colegas. No implica un sistema multiprofesional: no se incorporan otros profesionales a la agenda ni a la presentación pública.

### Áreas de atención

- El programa no es solo para pacientes interesados en medicina integrativa u holística: también ofrece atención médica **convencional**, además de nutricional, integrativa y holística. Las categorías responden a las necesidades y preferencias de cada paciente, incluida la **segunda opinión**.
- Se añadió el bloque «Una atención médica adaptada a tus necesidades» dentro de la sección 02, y una pregunta frecuente sobre ello.
- La segunda opinión se menciona en la descripción de «Consulta médica integral»; no hay un duodécimo servicio.
- Se conservan los 11 servicios y sus estados (todos inactivos hasta confirmar su disponibilidad individual). Los servicios no se convierten en modalidades de reserva.
- Se mantiene el nombre «Programa de Consulta Médica Virtual».

### Modalidades y tarifas

Siguen **sin definir** y parametrizadas en Keystatic: nombre, descripción, duración, tarifa, visibilidad y orden (el orden de la lista). Las dos modalidades (primera consulta y seguimiento) son referencias de revisión local, no aprobadas, con duración y tarifa vacías. Tampoco está confirmada una modalidad única. La propuesta de 50 minutos sigue pendiente (§12). No se persistieron datos de demostración.

### WhatsApp Business

- Se usa **siempre** el WhatsApp Business institucional, **+52 33 1842 2251** (`+523318422251`), de `src/constants/contact.ts` (única fuente). Ajuste final: se retiraron la casilla de selección y el campo de número alternativo; `buildProgramWhatsAppUrl` construye el enlace con el número institucional.
- `approvals.whatsappContact = true`. En producción y en draft no se genera ningún enlace público; en la revisión (local o preview autorizado) el botón abre el WhatsApp real para pruebas manuales del PO.
- El botón flotante existente usa el mensaje del programa **solo** en `/consulta-virtual` (prop `whatsappMessage` de `MainLayout`); en el resto del sitio conserva su mensaje.
- Mensaje contextual conservado: «Hola, me interesa el Programa de Consulta Médica Virtual del Instituto DXEIN. Me gustaría conocer los servicios disponibles y recibir información para agendar una consulta. Gracias.»
- Canal complementario de orientación; HuliPractice sigue siendo el único sistema de agenda. Los cuatro consumidores existentes de `wa.me` no se migraron (Módulo 4).

### Agenda

Sin cambios: un médico, una agenda de HuliPractice, sin Google Calendar, calendario propio, API ni selector de profesionales. El enlace público sigue pendiente; la reserva no está habilitada (Módulo 5).

## 22. Módulo 3: secciones 07–13 y composición

| Sección | Componente | Datos | Notas |
|---|---|---|---|
| Navegación interna | `SectionNav.astro` | Secciones renderizadas | Solo HTML/CSS. Fija bajo el encabezado en escritorio; fila desplazable tras el hero en móvil (no ocupa pantalla al leer). Omite Servicios/Médico si no se publican |
| 07 Cómo funciona (`#como-funciona`) | `HowItWorks.astro` | Copia de la especificación | Siete pasos en línea vertical; enlaces a preparación y consentimiento. Menciona HuliPractice como agenda del Instituto sin afirmar un flujo verificado |
| 08 Preparación (`#preparacion`) | `Preparation.astro` | `huli.patientGuideUrl` | Once requisitos en tres grupos (equipo y espacio, información de salud, documentos). La guía de conexión solo se enlaza con URL oficial |
| 09 Tecnología y confidencialidad (`#privacidad`) | `Technology.astro` | `legal.privacyNoticeUrl` + aprobación | Expediente, videoconsulta privada, protección de la información. Sin certificaciones ni garantías absolutas. Sin aviso aprobado no hay enlace |
| 10 Consentimiento (`#consentimiento`) | `Consent.astro` | `legal.*`, `consent.*` + aprobación | Bloque editorial, alcance del documento y cómo se completa. Distingue consentimiento médico y aviso de privacidad. Sin firma, casilla ni datos en el sitio |
| 11 Seguridad (`#seguridad`) | `Safety.astro` | `safety.emergencyNumber` | Advertencia principal siempre visible, signos de alarma, 911 (enlace `tel:`), número local fuera de México, protocolo ante interrupciones. Acento rojo discreto |
| 12 Preguntas frecuentes (`#preguntas-frecuentes`) | `Faq.astro` | Copia | 12 preguntas con `<details>`/`<summary>`; las operativas remiten a sus secciones, sin repetir tarifas, horarios ni enlaces |
| 13 Cierre (`#agendar`) | `Closing.astro` | Flujo de reserva y WhatsApp | Mismo fondo que el hero. «Tu salud no tiene fronteras» en la píldora del hero (DESIGN.md prohíbe antetítulos en mayúsculas). CTA principal y «Habla con nuestro equipo de atención» |

### Flujo centralizado de reserva y consentimiento

- `resolveBookingFlow` (en `virtual-consultation-page.ts`) produce `page.booking`, que consumen **todos** los CTAs de agenda (hero, médico, modalidades, cómo funciona y cierre) mediante `BookingAction`.
- Con la agenda habilitada, los CTAs llevan primero a `#consentimiento`. Allí el paciente consulta el documento aprobado y, si existe, el mecanismo de firma, y desde ahí continúa a la agenda de HuliPractice.
- Sin consentimiento aprobado no hay CTA de agenda, aunque exista URL.
- No hay casilla local ni firma simulada. La aceptación y la firma reales se realizan con el mecanismo que confirme el PO.
- Hoy (draft, sin agenda) todos los CTAs están desactivados en la revisión local y no existen en producción.

### Composición

- Ritmo de fondos: blanco, salvia, blanco, crema y oscuro (hero y cierre) alternados. Hay tarjetas solo donde agrupan una acción (consentimiento, emergencias, modalidades); el resto es editorial.
- Desplazamiento a anclas compensado para el encabezado y la navegación fija (`lg:scroll-mt-36`).
- Hero: imagen institucional recortada a la mitad izquierda (§20); sin imágenes de stock.

### Nota técnica

Al cambiar el esquema de una colección con el servidor de desarrollo en marcha, Astro puede servir datos con el esquema anterior (caché `.astro/data-store.json`). Reinicia `pnpm dev`; si persiste, borra ese archivo generado (está en `.gitignore`).

### Pendientes del PO para publicar

- Enlace público de HuliPractice y su dominio.
- Funcionalidades contratadas: videoconsulta y expediente, para validar las afirmaciones de la sección 09.
- Aviso de privacidad (PRIV-001) y corrección de PRIV-002.
- Documento de consentimiento informado, su versión y fecha, el mecanismo de firma (enlace, QR o PDF) y el canal de entrega.
- Modalidades, tarifas, duraciones, horarios, zona horaria, pagos, políticas y regiones autorizadas.
- Qué servicios se activan.
- Tiempos de reconexión y escalamiento ante interrupciones.
- Mensajes de próxima apertura y de suspensión.
- Autorización de lanzamiento.

## 23. Versión preliminar para el PO (Deploy Preview)

Mecanismo: pull request en borrador desde `feat/consulta-virtual` hacia `main`. Netlify genera un Deploy Preview; `main` y producción no cambian. **Nada de esto se ha configurado ni verificado en Netlify:** no hay acceso al panel desde aquí.

### Comportamiento del código (implementado y probado)

| Variable | Quién la fija | Valor necesario |
|---|---|---|
| `CONTEXT` | Netlify, automática | `deploy-preview` |
| `HEAD` | Netlify, automática (rama del PR) | `feat/consulta-virtual` |
| `CONSULTA_VIRTUAL_PREVIEW` | El propietario, en el panel | `true`, **solo** en el contexto *Deploy Previews* |

Si se cumplen las tres (`isAuthorizedPreviewBuild`), la página se genera con el programa en draft:

- Aviso breve: «Versión preliminar para revisión. La agenda médica todavía no está habilitada. Algunos datos y documentos están pendientes de confirmación».
- Sin estados internos ni requisitos técnicos, y con las marcas de pendiente en lenguaje sencillo.
- `noindex, nofollow`.
- Sin el botón general «Agendar consulta» del encabezado.
- WhatsApp institucional real y guía oficial de HuliPractice.

### Dos permisos independientes (`resolveProgramRenderMode`)

| Entorno | Ver el borrador (`review`) | Reservas reales (`allowBooking`) |
|---|---|---|
| `pnpm dev` | Sí | **No** |
| Deploy Preview autorizado (las tres condiciones) | Sí | **No** |
| Deploy Preview de otra rama o sin la bandera | No (en draft no se genera la página) | **No** |
| Branch deploy o build local sin `CONTEXT` | No | **No** |
| Producción de Netlify (`CONTEXT=production`) | No | Solo si el programa está `active` efectivo y con todos los requisitos |

La reserva no depende de la rama, de la bandera, del estado solicitado, de las aprobaciones ni de la URL de agenda: fuera de la producción de Netlify no se genera ningún enlace a HuliPractice, al login profesional ni ningún CTA de reserva. El permiso para ver el borrador no se amplió.

**Pendiente de verificar en Netlify**: la protección real de acceso del preview (contraseña de deploys que no son de producción). El código no la sustituye.

En cualquier otro contexto, incluido `production` con la variable activada por error, la página no se genera. **Esto no es autenticación**: el acceso se protege con Netlify.

### Procedimiento

1. **Crear la rama de revisión:** `git switch -c feat/consulta-virtual`, hacer el commit (§24) y `git push -u origin feat/consulta-virtual`.
2. **Variable:** en Netlify, *Site configuration → Environment variables → Add a variable*: clave `CONSULTA_VIRTUAL_PREVIEW`, valor `true` solo para *Deploy Previews*. Producción y *Branch deploys* sin valor.
3. **Protección de acceso, antes de abrir el PR:** *Site configuration → Access & security → Visitor access* (en algunos planes, *Password protection*). Activar la contraseña o la protección disponible para **deploys que no son de producción**.
   - La disponibilidad depende del plan.
   - Si el plan no la ofrece, no continuar con el enlace.
4. **Deploy Previews:** *Build & deploy → Continuous deployment → Deploy Previews*: habilitados para pull requests contra `main`. Abrir el PR en borrador.
5. **Comprobar la URL del preview** (`deploy-preview-N--<sitio>.netlify.app/consulta-virtual`) desde una ventana privada: debe pedir contraseña o autenticación antes de mostrar nada.
6. **Comprobar también el enlace permanente del deploy** (`<id-del-deploy>--<sitio>.netlify.app`, en el detalle del deploy): debe pedir lo mismo.
7. **Compartir el enlace con el Dr. Acevedo solo después** de verificar los puntos 5 y 6, enviándole la contraseña por un canal distinto.
8. **Despliegues anteriores:**
   - Cerrar el PR o retirar la variable **no elimina** los previews ni los enlaces permanentes ya generados: siguen sirviéndose.
   - Mantener la protección de los deploys que no son de producción mientras existan.
   - Si hay que retirar alguno, usar la opción de borrado de deploys que ofrezca el panel o la API de Netlify, si está disponible en el plan, y volver a comprobar los enlaces.

### Notas

- No se modifica la regla `ignore` ni el build semanal. Los commits de la rama son humanos, así que el preview se construye, y cada build consume créditos.
- Netlify suele enviar `X-Robots-Tag: noindex` en los deploys que no son de producción. Conviene verificarlo; la página ya incluye `noindex`.
- El sitemap del preview incluye la URL del programa; no afecta a producción.

## 24. Inventario del primer commit (módulos 1–3)

Mensaje propuesto: `feat(consulta-virtual): implement initial telemedicine program`. Pendiente de la auditoría de Codex; no se ha hecho staging.

**Incluir (staging explícito, archivo por archivo):**

- **Configuración:**
  - `package.json`: script `test`.
  - `keystatic.config.ts`.
  - `src/content.config.ts`.
- **Contenido:**
  - `src/content/settings/virtual-consultation.json`.
  - `src/content/virtual-services/*.json` (11).
  - `src/content/therapists/dr-rodrigo-acevedo.json`.
- **Lógica:**
  - `src/lib/virtual-consultation.ts`, `virtual-consultation-content.ts`, `virtual-consultation-page.ts`, `credentials.ts` y `whatsapp.ts`.
  - `src/lib/icons.ts`.
  - Sus pruebas: `virtual-consultation.test.ts`, `virtual-consultation-page.test.ts` y `whatsapp.test.ts`.
- **Página y componentes:**
  - `src/pages/consulta-virtual/[...slug].astro`.
  - `src/components/virtual-consultation/*` (20 archivos).
- **Integraciones mínimas:**
  - `src/pages/nosotros.astro`: credenciales desde el registro.
  - `src/layouts/Layout.astro`: prop `noindex`.
  - `src/layouts/MainLayout.astro`: mensaje del botón flotante y `hideNavBooking`.
  - `src/components/Nav.astro`: `hideBookingButton`.
- **Documentación:**
  - `docs/programa-consulta-medica-virtual.md`.
  - `docs/consulta-virtual-especificacion-maestra.md`: referencia editorial que se enlaza desde la documentación; no se publica, porque `docs/` está fuera del sitio.

**Excluir:**

- **Herramientas locales:** `.agents/` y `.codex/`, sin tocar.
- **Directorios y archivos locales:**
  - `.aws/`: vacío.
  - `.env*` (salvo el `.env.example` ya versionado).
- **Artefactos generados** (ya ignorados): `dist/`, `.netlify/`, `.astro/` y `node_modules/`.
- **Temporales:** las copias de trabajo, capturas y logs, que están fuera del repositorio.

Se recomienda revisar `git diff --cached --stat` antes del commit y comprobar que no aparece nada fuera de esta lista.

