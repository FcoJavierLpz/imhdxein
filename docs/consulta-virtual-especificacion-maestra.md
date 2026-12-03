<!--
  Copia literal de la especificación maestra v2.0 entregada por el PO (sin cambios de contenido).
  Referencia editorial para los módulos 2 a 6. Documento interno: no se publica (docs/ queda fuera de src/ y public/).
  Estado operativo, decisiones y pendientes: docs/programa-consulta-medica-virtual.md
-->

# PROYECTO IMHDXEIN — INTEGRACIÓN DEL PROGRAMA DE CONSULTA MÉDICA VIRTUAL

**Versión:** 2.0  
**Estado:** Especificación funcional, editorial y técnica para implementación modular.

## 1. Rol y contexto del proyecto

Actúa como Senior Software Engineer, arquitecto de software, especialista en Astro, Keystatic CMS, UX/UI y estrategia digital para sitios web médicos.

Vamos a trabajar sobre el repositorio existente del Instituto de Medicina Integrativa y Holística DXEIN.

**Sitio web:** https://imhdxein.org.mx

**Stack tecnológico:**
- Astro.
- Keystatic CMS.
- Arquitectura, componentes y sistema de diseño existentes en el repositorio.

**Plataforma externa de gestión médica:**
- HuliPractice.
- Referencia comercial: https://www.hulipractice.com/mx/lp/software-medico
- Acceso profesional: https://app.huli.ai/login

El Product Owner (PO) ha definido la incorporación de un Programa de Consulta Médica Virtual como una nueva modalidad de atención institucional.

### Decisiones confirmadas por el PO

1. Inicialmente, el programa será atendido por un único médico.
2. La programación de citas se gestionará mediante la agenda de HuliPractice.
3. Se creará una página dedicada al Programa de Consulta Médica Virtual.
4. Se incorporarán CTAs estratégicos en el resto del sitio web.
5. WhatsApp Business se utilizará como canal de captación, orientación y asistencia administrativa.
6. Las URLs, contactos y datos operativos deberán centralizarse para facilitar su actualización posterior.

No debemos implementar una arquitectura multiprofesional ni un sistema de agenda médica propio.

El proyecto debe mantenerse sencillo, mantenible y preparado para su evolución, sin desarrollar funcionalidades que todavía no se necesitan.

## 2. Objetivo general

Integrar el Programa de Consulta Médica Virtual en el sitio web del Instituto mediante una experiencia informativa y de conversión que permita al visitante:

- Conocer el programa y su propuesta de valor.
- Consultar los servicios médicos disponibles.
- Conocer al médico responsable.
- Consultar modalidades, tarifas y horarios autorizados.
- Comprender cómo funciona una consulta médica virtual.
- Conocer los requisitos técnicos y clínicos previos.
- Consultar el aviso de privacidad y consentimiento informado.
- Identificar situaciones que requieren atención presencial o urgente.
- Acceder a la agenda de HuliPractice.
- Solicitar orientación administrativa mediante WhatsApp Business.

El sitio web funcionará como canal institucional de información y captación.

HuliPractice será la plataforma operativa para la gestión de citas, expedientes clínicos electrónicos, videoconsultas y seguimiento médico, conforme a las funcionalidades habilitadas en la cuenta del Instituto.

## 3. Reglas de trabajo obligatorias

Trabaja sobre el proyecto existente. No desarrolles un sitio nuevo.

Antes de tomar decisiones arquitectónicas, inspecciona las convenciones reales del repositorio.

Durante todo el proyecto:

- Reutiliza los componentes y estilos existentes siempre que sea posible.
- Respeta la identidad visual del Instituto.
- Evita duplicar configuraciones y contenidos.
- No introduzcas dependencias innecesarias.
- No migres ni actualices frameworks sin una razón justificada y autorización.
- No alteres los flujos actuales de atención presencial.
- No inventes nombres, fotografías, credenciales, tarifas, horarios ni datos del médico.
- No inventes enlaces públicos de HuliPractice.
- No implementes expedientes clínicos propios.
- No implementes un sistema de videollamadas propio.
- No implementes calendarios médicos propios.
- No implementes sistemas de recetas médicas.
- No integres APIs privadas o no documentadas de HuliPractice.
- No generes datos clínicos ficticios.
- No almacenes información médica de pacientes en Keystatic.
- No publiques placeholders internos.
- No realices commits, pushes ni despliegues sin autorización expresa.
- No sobrescribas ni reviertas cambios existentes del usuario.

Trabaja modularmente y solicita aprobación al finalizar cada etapa antes de continuar con la siguiente.

## 4. Arquitectura funcional acordada

La arquitectura será:

**Sitio web Astro + Keystatic**

Responsable de:

- Presentación institucional.
- Contenidos médicos informativos.
- Presentación del programa.
- Perfil del médico.
- Cartera de servicios.
- CTAs.
- Configuración operativa pública.
- Captación de visitantes.

**HuliPractice**

Responsable de:

- Agenda médica.
- Registro de pacientes.
- Expediente clínico electrónico.
- Programación de citas.
- Videoconsultas.
- Documentación clínica.
- Seguimiento médico.
- Gestión de documentos clínicos, según las funcionalidades contratadas.

**WhatsApp Business**

Responsable de:

- Orientación administrativa.
- Información previa a la consulta.
- Apoyo para acceder a la agenda.
- Asistencia en dificultades de conexión.
- Comunicación con la asistente médica.

WhatsApp no sustituye la agenda de HuliPractice ni constituye un servicio de urgencias.

Si la asistente médica coordina una cita por WhatsApp, la programación deberá registrarse finalmente en HuliPractice.

### Flujo principal del paciente

1. El visitante llega al sitio web.
2. Descubre el Programa de Consulta Médica Virtual.
3. Accede a la página dedicada.
4. Consulta servicios, médico, modalidades y requisitos.
5. Selecciona «Agenda tu consulta médica virtual».
6. Accede al mecanismo público autorizado de agenda de HuliPractice.
7. Completa el procedimiento de registro y programación correspondiente.
8. Recibe la confirmación y las instrucciones.
9. Realiza su videoconsulta.
10. Recibe indicaciones y seguimiento médico.

Como flujo complementario, el paciente podrá contactar a la asistente médica para resolver dudas.

No se requiere una integración API durante esta primera versión.

## 5. Configuración global centralizada

Implementa una fuente única de verdad para los datos operativos del programa.

Si el proyecto ya cuenta con un singleton de configuración global en Keystatic, evalúa si conviene ampliarlo con una sección de Consulta Médica Virtual.

Si no existe una estructura compatible, crea un singleton equivalente a:

`virtualConsultationSettings`

Nombre visible en el CMS:

«Consulta Médica Virtual — Configuración general».

Los componentes deben consumir la configuración desde un único módulo de lectura, validación y resolución de enlaces.

No dupliques URLs, contactos o datos operativos en diferentes archivos.

Los siguientes grupos y nombres de campos son orientativos. Adáptalos a las convenciones existentes.

### 5.1. Configuración del programa

- `program.status`: inicialmente `draft`.
- `program.name`: Programa de Consulta Médica Virtual.
- `program.shortName`: Consulta Virtual.
- `program.route`: `/consulta-virtual`.
- `program.campaignTitle`: Tu salud no tiene fronteras.
- `program.ctaLabel`: Agenda tu consulta médica virtual.
- `program.tagline`: La salud integral comienza cuando comprendemos que cada persona es una unidad: cuerpo, mente, emociones y espíritu.
- `program.showInNavigation`: inicialmente desactivado.
- `program.showSitewideCTAs`: inicialmente desactivado.
- `program.pausedMessage`: mensaje configurable para suspensión temporal.
- `program.comingSoonMessage`: mensaje configurable de próxima disponibilidad.

### 5.2. Configuración de HuliPractice

- `huli.bookingUrl`: pendiente de confirmar con el PO.
- `huli.professionalLoginUrl`: https://app.huli.ai/login
- `huli.referenceUrl`: https://www.hulipractice.com/mx/lp/software-medico
- `huli.patientGuideUrl`: pendiente de validar mediante documentación oficial.
- `huli.bookingEnabled`: inicialmente desactivado.

El campo `huli.bookingUrl` deberá contener el enlace público autorizado que permita al paciente acceder al procedimiento de programación.

No se requiere un selector entre distintas plataformas de agenda.

El login profesional de HuliPractice es una referencia interna. No debe presentarse como enlace de reserva ni incorporarse a los CTAs públicos.

Los enlaces individuales de videoconsulta serán gestionados por HuliPractice y no deberán almacenarse en la configuración global.

### 5.3. Configuración de contacto

- `contact.whatsappNumber`: número internacional pendiente de confirmar.
- `contact.phoneNumber`: teléfono institucional autorizado.
- `contact.email`: correo de atención.
- `contact.assistantName`: nombre de la asistente médica, opcional.
- `contact.supportHours`: horario de atención administrativa.
- `contact.expectedResponseTime`: tiempo de respuesta, únicamente si está confirmado.
- `contact.whatsappInitialMessage`: mensaje inicial de captación.
- `contact.technicalSupportMessage`: mensaje para solicitar asistencia técnica.

Reutiliza los contactos institucionales existentes cuando el PO confirme que corresponden al programa.

Genera dinámicamente los enlaces de WhatsApp a partir del número y mensaje configurados.

No repitas enlaces `wa.me` manualmente en distintos componentes.

### 5.4. Configuración del médico responsable

El programa contará inicialmente con un único médico.

Si el sitio ya dispone de un perfil institucional del médico responsable, reutilízalo como fuente de información y evita duplicar sus datos.

De lo contrario, habilita una estructura individual editable desde Keystatic.

Campos propuestos:

- `doctor.fullName`.
- `doctor.professionalTitle`.
- `doctor.specialty`.
- `doctor.professionalLicense`.
- `doctor.specialtyLicense`, cuando aplique.
- `doctor.photo`.
- `doctor.photoAlt`.
- `doctor.biography`.
- `doctor.education`.
- `doctor.credentials`.
- `doctor.enabled`.

Todos los datos deberán verificarse antes de su publicación.

No desarrollar:

- Directorios médicos.
- Selectores de médicos.
- Filtros por profesional.
- Agendas diferenciadas por médico.
- Sistemas de asignación automática de pacientes.
- Relaciones multiprofesionales innecesarias.

Si existe una colección de profesionales en el proyecto, será suficiente seleccionar o referenciar al médico responsable del programa.

### 5.5. Configuración de modalidades y tarifas

- `consultation.modalities`: lista de modalidades aprobadas.
- `consultation.initialDurationMinutes`: propuesta de 50 minutos, pendiente de aprobación.
- `consultation.followUpDurationMinutes`: pendiente de confirmar.
- `consultation.currency`: MXN.
- `consultation.availableHours`: horarios generales confirmados.
- `consultation.timezone`: zona horaria confirmada.
- `consultation.paymentMethods`: métodos de pago autorizados.
- `consultation.paymentInstructions`: instrucciones aprobadas.
- `consultation.cancellationPolicy`: política de cancelación.
- `consultation.reschedulingPolicy`: política de reprogramación.
- `consultation.eligibleRegions`: regiones autorizadas para atención médica a distancia.
- `consultation.services`: referencias a los servicios disponibles.

Cada modalidad podrá contener nombre, descripción, duración, tarifa, visibilidad y orden.

Modalidades iniciales sugeridas para validación:

- Primera consulta médica.
- Consulta médica de seguimiento.

No publicar estas modalidades como oferta definitiva hasta que sean aprobadas.

Los horarios publicados serán informativos. La disponibilidad real de citas deberá gestionarse mediante HuliPractice.

No desarrollar sincronización de horarios ni disponibilidad simulada.

### 5.6. Configuración legal y consentimiento

- `legal.privacyNoticeUrl`.
- `legal.teleconsultationConsentUrl`.
- `legal.consentSigningUrl`.
- `legal.bookingPoliciesUrl`.
- `consent.required`: true.
- `consent.documentVersion`.
- `consent.effectiveDate`.
- `consent.methods`.
- `consent.instructions`.
- `consent.submissionInstructions`.

Todos los documentos y procedimientos deberán ser aprobados por el responsable correspondiente antes de activar el programa.

### 5.7. Configuración de seguridad

- `safety.emergencyNumber`: 911 para México.
- `safety.emergencyMessage`.
- `safety.connectionFailureProtocol`.

El texto deberá aclarar que los pacientes ubicados fuera de México deben utilizar el número de emergencias de su localidad.

### 5.8. Estados de publicación

Contempla cuatro estados:

**draft**

Programa en preparación. No disponible públicamente. Solo accesible mediante revisión local o preview autorizado.

**coming_soon**

Página informativa disponible, sin habilitar la reserva de citas.

**active**

Programa publicado y operativo, con agenda autorizada y requisitos de activación satisfechos.

**paused**

Programa temporalmente suspendido. Puede mantener su contenido informativo, pero no permitirá captar nuevas citas.

El estado del programa deberá tener precedencia sobre las banderas de visibilidad y reserva.

Evita combinaciones contradictorias.

Si falta una URL de agenda válida, no habilites el CTA de reserva.

No utilices enlaces `#`, URLs ficticias ni el login profesional como sustituto.

Si WhatsApp está autorizado, podrá mostrarse una acción secundaria claramente identificada como solicitud de información o asistencia, no como confirmación automática de cita.

### 5.9. Arquitectura orientativa de archivos

Inspecciona el repositorio antes de determinar las rutas definitivas.

Como referencia:

- `keystatic.config.ts`
- `src/content/settings/virtual-consultation.yaml`
- `src/content/pages/consulta-virtual.mdoc`
- `src/lib/virtual-consultation.ts`
- `src/components/virtual-consultation/`
- `src/components/VirtualConsultationCTA.astro`
- `src/pages/consulta-virtual.astro`
- `docs/programa-consulta-medica-virtual.md`

No es obligatorio utilizar exactamente esta estructura.

Si Astro genera el sitio estáticamente, documenta cómo se reflejan los cambios de Keystatic en producción y si requieren reconstrucción o despliegue.

No implementes una arquitectura de renderizado dinámico únicamente para resolver esta necesidad sin justificarlo.

## 6. Especificación editorial de la página dedicada

**Ruta propuesta:** `/consulta-virtual`

**Nombre en navegación:** Consulta Virtual.

**Título principal:** Consulta Médica Virtual.

**Concepto publicitario:**

TU SALUD NO TIENE FRONTERAS — CONSULTA MÉDICA VIRTUAL.

La página debe conservar la identidad gráfica del Instituto y transmitir profesionalismo médico, cercanía humana y confianza.

No debe parecer una landing comercial de HuliPractice.

El Instituto es el protagonista; HuliPractice es la infraestructura tecnológica.

La siguiente estructura y copia constituyen el contenido editorial base. Deben conservarse sus mensajes esenciales.

Los ajustes menores de presentación podrán proponerse durante la implementación.

### SECCIÓN 01 — HERO PRINCIPAL

Identificador: `#inicio`.

Antetítulo:

TU SALUD NO TIENE FRONTERAS

H1:

Consulta Médica Virtual

Subtítulo:

Atención médica integral, estés donde estés.

Descripción:

En el Instituto de Medicina Integrativa y Holística DXEIN acercamos nuestros servicios médicos a ti mediante una modalidad de atención virtual que combina conocimiento clínico, tecnología y una visión integral del ser humano.

Recibe valoración médica, orientación personalizada y seguimiento profesional desde la comodidad de tu hogar.

CTA principal:

**AGENDA TU CONSULTA MÉDICA VIRTUAL**

CTA secundario:

Conoce nuestros servicios.

El CTA secundario llevará a la sección de servicios.

Texto de apoyo:

Atención profesional · Videoconsulta privada · Seguimiento médico personalizado.

Consideraciones:

Utiliza una composición visual coherente con los heroes existentes. Emplea material gráfico institucional autorizado cuando esté disponible. No presentes imágenes de stock o generadas como si correspondieran al médico real del Instituto.

### SECCIÓN 02 — INTRODUCCIÓN Y FILOSOFÍA

Identificador: `#programa`.

H2:

Una visión integral de tu salud, ahora más cerca de ti

Lema:

«La salud integral comienza cuando comprendemos que cada persona es una unidad: cuerpo, mente, emociones y espíritu».

Contenido:

En el Instituto de Medicina Integrativa y Holística DXEIN creemos que la salud va más allá de tratar una enfermedad. Comprendemos al ser humano como una unidad integral en la que interactúan los aspectos físicos, metabólicos, emocionales, mentales y sociales, reconociendo también la dimensión espiritual de cada persona.

Nuestro Programa de Consulta Médica Virtual nace con el propósito de acercar la atención profesional a quienes desean cuidar su salud, independientemente de la distancia que los separa de nuestro Instituto, siempre que su condición clínica y lugar de residencia permitan esta modalidad de atención.

Mediante tecnología de videocomunicación y expediente clínico electrónico, nuestros profesionales pueden realizar valoraciones médicas, revisar estudios clínicos, establecer planes de atención y dar seguimiento a diferentes condiciones de salud.

A través de esta modalidad, el médico responsable podrá conocer tu historia clínica, escuchar tus necesidades, identificar factores que influyen en tu bienestar y diseñar estrategias de atención individualizadas, integrando los conocimientos de la medicina convencional con enfoques complementarios de la medicina integrativa y holística.

Nuestro propósito es acompañarte de manera humana, responsable y profesional, promoviendo decisiones informadas sobre tu salud y favoreciendo la continuidad de tu atención médica.

Las terapias complementarias se consideran de acuerdo con tus necesidades, la evidencia disponible y su seguridad, sin sustituir los tratamientos médicos que resulten necesarios.

Nota editorial:

La referencia institucional plural de la frase promocional original puede adaptarse a «nuestro médico» para mantener coherencia con la operación actual de un único profesional.

### SECCIÓN 03 — BENEFICIOS DEL PROGRAMA

Identificador: `#beneficios`.

H2:

Cuidamos tu salud más allá de la distancia

Introducción:

Una modalidad de atención diseñada para facilitar el acceso a nuestros servicios y acompañarte en las diferentes etapas del cuidado de tu salud.

Beneficios:

**Atención sin desplazamientos**

Accede a nuestros servicios desde tu hogar, dentro de las regiones autorizadas para la atención virtual.

**Valoración médica profesional**

Recibe una evaluación individualizada de acuerdo con tu condición y necesidades de salud.

**Prevención y seguimiento**

Da continuidad a la atención de enfermedades crónicas estables y al cuidado preventivo.

**Bienestar nutricional y metabólico**

Conoce los factores nutricionales y metabólicos que pueden influir en tu salud.

**Enfoque integrativo y holístico**

Una atención que considera tu bienestar físico, mental, emocional y espiritual.

**Continuidad de tu atención**

Revisa tus estudios, recomendaciones y evolución con acompañamiento médico.

Presenta estos beneficios mediante componentes reutilizables, con iconografía consistente con el sitio.

### SECCIÓN 04 — CARTERA DE SERVICIOS MÉDICOS VIRTUALES

Identificador: `#servicios`.

H2:

Servicios médicos a tu alcance

Subtítulo:

Conoce las áreas de atención disponibles a través de nuestro Programa de Consulta Médica Virtual.

Precarga los siguientes 11 servicios como contenido editorial. Su disponibilidad efectiva deberá aprobarse antes del lanzamiento.

**01. Consulta médica integral**

Valoración general de tu estado de salud mediante la revisión de síntomas, antecedentes médicos, hábitos y estudios clínicos.

**02. Medicina preventiva**

Identificación de factores de riesgo y orientación para prevenir enfermedades y promover hábitos saludables.

**03. Medicina metabólica**

Evaluación de alteraciones metabólicas y factores relacionados con el control de glucosa, peso, lípidos y otros indicadores de salud.

**04. Nutrición clínica**

Evaluación de tu estado nutricional y elaboración de recomendaciones y planes individualizados de acuerdo con tus necesidades.

**05. Medicina integrativa**

Abordaje individualizado que incorpora estrategias complementarias, cuando son apropiadas, a la atención médica convencional.

**06. Medicina holística**

Atención desde una perspectiva integral del bienestar, considerando la interacción entre cuerpo, mente, emociones y dimensión espiritual.

**07. Salud digestiva**

Valoración de síntomas y trastornos gastrointestinales, orientación clínica y seguimiento de acuerdo con las necesidades de cada paciente.

**08. Salud cardiovascular**

Seguimiento médico de pacientes con enfermedades cardiovasculares estables, revisión de factores de riesgo y medidas de cuidado.

**09. Medicina del adulto mayor**

Orientación y seguimiento de condiciones relacionadas con el envejecimiento, promoviendo la salud, funcionalidad y calidad de vida.

**10. Seguimiento terapéutico**

Evaluación de la evolución del paciente, respuesta al tratamiento y ajustes de las recomendaciones médicas cuando corresponda.

**11. Orientación en medicina ayurvédica**

Orientación personalizada basada en los principios tradicionales de la medicina ayurvédica, incluyendo la identificación del Prakriti (constitución individual) y Vikriti (estado actual de desequilibrio según este enfoque).

A partir de esta valoración complementaria, se establecen recomendaciones integrativas y holísticas adaptadas a cada persona, con seguimiento médico adecuado.

Texto aclaratorio:

La disponibilidad y pertinencia de cada servicio se determinan de acuerdo con la condición clínica del paciente y las competencias del médico responsable. En algunos casos será necesario complementar la consulta virtual con una valoración presencial, exploración física o estudios adicionales.

La valoración ayurvédica constituye un enfoque complementario y no sustituye el diagnóstico clínico ni los tratamientos médicos indicados.

Bloque de orientación:

¿No sabes qué servicio necesitas?

Nuestro equipo puede orientarte para iniciar el proceso de atención y resolver tus dudas administrativas.

CTA secundario:

Solicitar orientación.

Este CTA utilizará el contacto de WhatsApp Business configurado.

#### Requisitos de administración de servicios

Evalúa si el catálogo de servicios o terapias existente permite representar estos contenidos.

Si se requiere una nueva estructura, utiliza campos equivalentes a:

- `id`.
- `title`.
- `description`.
- `icon`.
- `enabled`.
- `displayOrder`.
- `relatedTherapyIds`.

No se requieren relaciones entre cada servicio y diferentes médicos.

Los identificadores deberán ser estables para permitir enlaces internos desde otras páginas.

### SECCIÓN 05 — MÉDICO RESPONSABLE

Identificador: `#medico`.

H2:

Conoce al médico que te acompañará

Contenido:

Nuestro Programa de Consulta Médica Virtual busca brindarte una atención cercana, ética y profesional, integrando el conocimiento médico con una comprensión amplia de las necesidades de cada persona.

El médico responsable del programa te acompañará en el cuidado y seguimiento de tu salud, considerando tus antecedentes, necesidades clínicas y las posibilidades de atención a distancia.

Presentación individual:

- Fotografía profesional autorizada.
- Nombre completo.
- Título profesional.
- Especialidad acreditada, si corresponde.
- Cédula profesional.
- Cédula de especialidad, cuando aplique.
- Semblanza profesional.
- Formación y experiencia verificadas.

CTA:

Agenda tu consulta médica virtual.

El CTA utilizará la misma agenda de HuliPractice del resto de la página.

No diseñes un directorio o una cuadrícula de profesionales.

Prioriza una composición individual, editorial y humana que permita generar confianza en el médico tratante.

Si todavía no contamos con sus datos aprobados, prepara el componente y mantenlo oculto en producción hasta completar la información.

### SECCIÓN 06 — MODALIDADES, TARIFAS Y HORARIOS

Identificador: `#modalidades`.

H2:

Encuentra la modalidad de atención adecuada para ti

Contenido:

Cada persona tiene necesidades diferentes. Por ello, nuestro programa contempla modalidades de atención virtual orientadas tanto a quienes desean realizar una primera valoración médica como a quienes requieren dar continuidad a su tratamiento.

Consulta las modalidades de atención disponibles y accede a nuestra agenda para conocer los horarios habilitados.

Modalidades propuestas:

**Primera consulta médica**

Valoración inicial, revisión de antecedentes, necesidades de salud y definición del plan de atención.

Duración orientativa propuesta: 50 minutos.

**Consulta médica de seguimiento**

Revisión de evolución clínica, resultados de estudios y respuesta al tratamiento establecido.

La duración y tarifa de cada modalidad se consumirán desde la configuración global.

CTA:

Consultar disponibilidad y agendar.

No publicar costos ficticios, horarios simulados ni duraciones no aprobadas.

Si el PO autoriza la publicación de una modalidad sin tarifa pública, utilizar un texto informativo que indique cómo conocer el costo antes de confirmar la cita.

### SECCIÓN 07 — CÓMO FUNCIONA LA CONSULTA

Identificador: `#como-funciona`.

H2:

Tu consulta médica virtual, paso a paso

Subtítulo:

Hemos diseñado un proceso de atención que busca facilitar tu acceso a nuestros servicios, desde la solicitud de tu cita hasta el seguimiento médico.

**Paso 1. Solicita tu consulta**

Accede a nuestra agenda de consultas médicas virtuales. Si tienes dudas antes de comenzar, nuestro equipo podrá orientarte.

**Paso 2. Completa tu registro**

Sigue las indicaciones para proporcionar los datos necesarios y crear o actualizar tu expediente clínico electrónico.

**Paso 3. Confirma tu cita**

Recibirás la fecha y hora de tu consulta, el nombre del médico que te atenderá, las indicaciones de conexión y la información correspondiente al pago.

**Paso 4. Prepárate para tu atención**

Ten a la mano tus estudios médicos, medicamentos y antecedentes relevantes. Revisa las recomendaciones previas y completa tu consentimiento informado.

**Paso 5. Conéctate con tu médico**

Ingresa a la videollamada mediante el enlace recibido. Durante la consulta podrás conversar con el médico, revisar tus necesidades de salud y recibir orientación personalizada.

**Paso 6. Recibe tu plan de atención**

El médico documentará la consulta en tu expediente clínico electrónico y te proporcionará las indicaciones, recomendaciones o solicitudes de estudios que correspondan.

**Paso 7. Continúa cuidando tu salud**

De acuerdo con tu condición, se establecerán las recomendaciones de seguimiento y, cuando sea necesario, se programará una nueva consulta o valoración presencial.

CTA:

Agenda tu consulta médica virtual.

Presenta este proceso mediante pasos visuales claros y adaptables a dispositivos móviles.

No es necesario publicar detalles administrativos o técnicos internos.

### SECCIÓN 08 — PREPARACIÓN PREVIA

Identificador: `#preparacion`.

H2:

¿Qué necesitas para tu consulta médica virtual?

Contenido:

Prepararte con anticipación nos ayudará a aprovechar mejor el tiempo de tu consulta y facilitará la comunicación con tu médico.

Antes de tu cita, procura contar con:

- Un teléfono inteligente, tableta o computadora con cámara y micrófono.
- Una conexión estable a internet.
- Un espacio privado, tranquilo y con buena iluminación.
- Una identificación personal.
- Resultados recientes de estudios de laboratorio o gabinete, si cuentas con ellos.
- Una lista de los medicamentos y suplementos que utilizas actualmente.
- Información sobre tus síntomas, antecedentes médicos y alergias conocidas.
- Dispositivos de medición, como termómetro, baumanómetro o glucómetro, únicamente cuando tu médico lo indique.
- El aviso de privacidad revisado y el consentimiento informado para la atención médica a distancia debidamente completado.

Te recomendamos verificar el funcionamiento de tu cámara y micrófono unos minutos antes de iniciar.

Si tienes dificultades para conectarte, nuestro equipo podrá orientarte mediante los canales de asistencia disponibles.

CTA secundario:

Consultar guía de conexión.

Mostrar este enlace únicamente si `huli.patientGuideUrl` contiene una URL oficial verificada.

### SECCIÓN 09 — TECNOLOGÍA Y CONFIDENCIALIDAD

Identificador: `#privacidad`.

H2:

Tecnología al servicio de tu salud

Contenido:

La atención médica virtual del Instituto se apoya en herramientas digitales que facilitan la comunicación entre el médico y sus pacientes, así como la continuidad de la atención médica.

Utilizamos HuliPractice como plataforma de apoyo para la programación de consultas, la gestión del expediente clínico electrónico y la realización de videoconsultas.

**Expediente clínico electrónico**

La información relevante de tu atención médica se incorpora a tu expediente clínico, permitiendo al médico autorizado consultar tus antecedentes, revisar estudios y documentar tu evolución.

**Videoconsulta privada**

Tu consulta se realiza mediante un enlace de acceso proporcionado al confirmar tu cita. Te recomendamos no compartir este enlace con personas ajenas a tu atención médica.

**Protección de tu información**

El Instituto tiene el compromiso de proteger la confidencialidad de tu información personal y clínica, de conformidad con las disposiciones aplicables y su aviso de privacidad.

Antes de proporcionar tus datos personales, podrás consultar la información relativa a su tratamiento y a los mecanismos disponibles para ejercer tus derechos.

CTA:

Consultar aviso de privacidad.

Este enlace deberá consumir `legal.privacyNoticeUrl`.

No afirmar que HuliPractice garantiza automáticamente el cumplimiento normativo del Instituto.

No utilizar afirmaciones absolutas como «100 % seguro» o «sin ningún riesgo».

Verificar las funcionalidades contratadas antes de publicar las afirmaciones operativas.

### SECCIÓN 10 — CONSENTIMIENTO INFORMADO

Identificador: `#consentimiento`.

H2:

Tu participación informada es fundamental

Contenido:

Antes de realizar tu consulta médica virtual, es importante que conozcas las características, alcances y limitaciones de esta modalidad de atención.

El consentimiento informado para teleconsulta permite dejar constancia de que has recibido información suficiente, has tenido oportunidad de resolver tus dudas y aceptas voluntariamente recibir atención médica a distancia.

El documento contempla:

- La aceptación voluntaria de la modalidad de atención virtual.
- Los alcances y beneficios esperados de la consulta.
- Las limitaciones relacionadas con la exploración física a distancia.
- La posibilidad de interrupciones o fallas de comunicación.
- La confidencialidad y el tratamiento de tus datos personales.
- La posibilidad de requerir una valoración médica presencial.
- Los procedimientos que deberán seguirse ante una situación de emergencia.
- Tus derechos y responsabilidades durante el proceso de atención.

Nuestro equipo te proporcionará las instrucciones para revisar y firmar el consentimiento mediante el mecanismo habilitado por el Instituto.

Una vez completado, el documento se incorporará a tu expediente clínico electrónico.

CTA:

Consultar consentimiento informado para teleconsulta.

Este enlace deberá consumir `legal.teleconsultationConsentUrl`.

Texto de apoyo:

Si tienes preguntas sobre el documento, podrás resolverlas antes de aceptar la modalidad de atención.

Consideraciones:

La firma podrá realizarse mediante un mecanismo digital autorizado accesible por enlace o QR, o mediante un PDF impreso, firmado y devuelto a la asistente médica por un canal autorizado.

El código QR no constituye por sí mismo una firma ni una prueba de consentimiento.

No desarrollar un sistema de firma electrónica propio en esta etapa.

No crear un documento legal definitivo sin aprobación del responsable correspondiente.

No almacenar consentimientos firmados en Astro, Keystatic ni en el repositorio.

Distinguir entre consentimiento informado para la atención médica y los requisitos relativos al tratamiento de datos personales.

### SECCIÓN 11 — SEGURIDAD Y EMERGENCIAS

Identificador: `#seguridad`.

H2:

Tu seguridad es nuestra prioridad

Contenido:

La consulta médica virtual no sustituye los servicios de urgencias ni la valoración médica presencial cuando esta sea necesaria.

Si presentas alguno de los siguientes signos de alarma, busca atención médica inmediata:

- Dolor intenso en el pecho.
- Dificultad respiratoria importante.
- Pérdida del estado de alerta o del conocimiento.
- Debilidad, dificultad para hablar u otros déficits neurológicos de aparición súbita.
- Hemorragia importante.
- Convulsiones.
- Dolor abdominal intenso acompañado de signos de gravedad.
- Descompensación cardiovascular u otros síntomas graves.

**Acude al servicio de urgencias más cercano o llama al número de emergencias de tu localidad. En México, llama al 911.**

No esperes a que se confirme una consulta virtual ni a recibir respuesta por WhatsApp ante una situación de emergencia.

H3:

¿Qué sucede si se interrumpe la videollamada?

Contenido:

Si durante la consulta se presenta una falla de conexión, intenta ingresar nuevamente mediante el enlace proporcionado.

En caso de que no sea posible restablecer la comunicación, nuestro equipo utilizará los canales de contacto previamente acordados para orientarte y determinar si es posible continuar, reprogramar la consulta o indicar una valoración presencial.

Si durante la interrupción presentas síntomas de alarma o una emergencia médica, solicita atención inmediata en los servicios de urgencias de tu localidad, sin esperar a restablecer la videollamada.

Consideraciones de diseño:

Esta sección debe estar visible y ser fácilmente localizable.

No esconder la advertencia principal dentro de un acordeón.

Incorporar también una advertencia breve cerca de los CTAs de reserva:

«La consulta virtual no sustituye los servicios de urgencias».

No utilizar un diseño alarmista ni perjudicar su legibilidad.

### SECCIÓN 12 — PREGUNTAS FRECUENTES

Identificador: `#preguntas-frecuentes`.

H2:

Resolvemos tus dudas

**¿La consulta virtual sustituye una consulta presencial?**

No en todos los casos. La modalidad virtual permite realizar valoraciones, orientación clínica y seguimiento cuando es apropiado. El médico determinará si necesitas una exploración física, estudios adicionales o atención presencial.

**¿Puedo recibir atención si vivo en otra ciudad?**

Sí, siempre que tu ubicación se encuentre dentro de las regiones autorizadas para el programa y tu condición permita recibir atención a distancia. Nuestro equipo podrá confirmarlo antes de programar tu cita.

**¿Necesito instalar algún programa?**

Recibirás un enlace y las indicaciones necesarias para acceder a la videoconsulta. Nuestro equipo podrá orientarte sobre los requisitos técnicos de tu dispositivo.

**¿Cuánto dura una consulta?**

La duración depende de la modalidad seleccionada. Podrás conocerla al solicitar tu cita y recibir la confirmación correspondiente.

**¿Cuál es el costo de la consulta?**

El costo depende de la modalidad de atención. Podrás consultar la información correspondiente antes de confirmar tu cita.

**¿Puedo enviar mis estudios médicos?**

Sí. Nuestro equipo te indicará el canal autorizado para compartir tus estudios y documentos médicos de forma adecuada.

**¿Puedo recibir una receta médica?**

Cuando exista indicación clínica y sea legalmente procedente, el médico podrá emitir una receta médica u otras indicaciones de atención.

**¿Debo suspender mi tratamiento médico actual?**

No debes suspender ni modificar tus medicamentos por cuenta propia. Las recomendaciones integrativas se valorarán considerando tus tratamientos vigentes, su seguridad y las posibles interacciones.

**¿Cómo se protege mi información?**

Tu información se gestiona conforme al aviso de privacidad del Instituto y los procedimientos establecidos para la atención médica y el expediente clínico.

**¿Qué pasa si necesito cancelar o cambiar mi cita?**

Contacta al equipo de atención o utiliza el mecanismo autorizado para gestionar tu cita. La cancelación y reprogramación estarán sujetas a las políticas vigentes del Instituto.

**¿Puedo utilizar la consulta virtual ante una emergencia?**

No. Ante síntomas graves o una emergencia médica, acude al servicio de urgencias más cercano o llama al número local de emergencias.

Implementar mediante un componente de acordeón accesible.

Preferir componentes existentes o elementos nativos `details` y `summary`.

Permitir que las respuestas operativas se actualicen sin duplicar tarifas, horarios o enlaces.

### SECCIÓN 13 — CIERRE Y CONVERSIÓN

Identificador: `#agendar`.

Antetítulo:

TU SALUD NO TIENE FRONTERAS

H2:

Da el siguiente paso hacia el cuidado integral de tu salud

Contenido:

La distancia no tiene por qué ser un obstáculo para recibir orientación médica y continuar cuidando tu bienestar.

En el Instituto de Medicina Integrativa y Holística DXEIN queremos acompañarte con una atención cercana, profesional y respetuosa de tus necesidades.

Conoce una forma de recibir atención médica que integra conocimiento clínico, tecnología y una visión integral del ser humano.

CTA principal:

**AGENDA TU CONSULTA MÉDICA VIRTUAL**

CTA secundario:

¿Tienes dudas antes de agendar? Habla con nuestro equipo de atención.

Cierre institucional:

«La salud integral comienza cuando comprendemos que cada persona es una unidad: cuerpo, mente, emociones y espíritu».

## 7. Integración de CTAs en el resto del sitio

Crea un componente reutilizable equivalente a:

`VirtualConsultationCTA.astro`

Propiedades sugeridas:

- `variant`: primary, secondary, inline o banner.
- `intent`: learn, book o support.
- `source`: ubicación del CTA.
- `serviceId`: servicio relacionado, cuando corresponda.
- `label`: texto alternativo autorizado.
- `class`: adaptación al diseño existente.

No se requiere una propiedad `professionalId`.

### Comportamiento

**learn**

Lleva a la página dedicada o a una sección específica de esta.

**book**

Lleva a `huli.bookingUrl` cuando el programa está activo y la configuración es válida.

**support**

Lleva al canal autorizado de asistencia administrativa.

Todos los CTAs deberán respetar los estados de publicación del programa.

### 7.1. Menú principal

Agregar la opción:

«Consulta Virtual».

Propuesta de ubicación: después de Terapias, siempre que la arquitectura y el espacio disponible lo permitan.

Debe funcionar tanto en escritorio como en navegación móvil.

No reemplazar automáticamente el CTA general de agenda que existe actualmente.

Conservar el flujo de atención presencial.

### 7.2. Portada — Inicio

Inspecciona la composición actual de la portada.

Contempla dos posibles ubicaciones:

A. Una diapositiva específica dentro del carrusel existente, si es compatible.

B. Un bloque promocional independiente.

El bloque independiente tendrá prioridad porque no dependerá de que el visitante espere una diapositiva específica.

Texto:

**CONSULTA MÉDICA VIRTUAL**

**Tu salud no tiene fronteras**

Recibe atención médica integral, orientación personalizada y seguimiento profesional desde la comodidad de tu hogar.

Nuestro Instituto acerca sus servicios médicos a ti mediante tecnología y una visión integral de la salud.

**AGENDA TU CONSULTA MÉDICA VIRTUAL**

Destino: página dedicada.

Evita saturar la portada con bloques promocionales duplicados. Evalúa la jerarquía visual antes de incorporar simultáneamente ambas opciones.

### 7.3. Terapias y servicios existentes

Incorpora un CTA contextual en los servicios o terapias relacionados.

Texto:

**Comienza con una valoración médica integral**

Cada persona tiene necesidades de salud diferentes. Una consulta médica virtual puede ayudarte a conocer las alternativas de atención más adecuadas para tu condición y determinar si necesitas servicios complementarios o una valoración presencial.

**AGENDA TU CONSULTA MÉDICA VIRTUAL**

Destino: página dedicada o servicio relacionado.

Permite controlar su visibilidad mediante Keystatic cuando sea pertinente.

Campos orientativos:

- `showVirtualConsultationCTA`.
- `relatedVirtualServiceId`.

No afirmar que una terapia presencial puede realizarse virtualmente por el simple hecho de estar relacionada con el programa.

### 7.4. Nosotros o perfil del médico

Si existe una sección institucional donde se presenta al médico responsable, incorporar un CTA que permita conocer su modalidad de atención virtual.

Texto:

**Consulta médica desde donde estés**

Conoce nuestro Programa de Consulta Médica Virtual y recibe orientación profesional de acuerdo con tus necesidades de salud.

CTA:

Conocer la consulta médica virtual.

No duplicar el perfil completo si ya existe una fuente institucional de información.

### 7.5. Blog y contenidos relacionados

Incorpora un CTA editorial al final de artículos pertinentes.

Texto:

**¿Te gustaría recibir orientación personalizada?**

Cada condición de salud requiere una valoración individualizada. Conoce nuestro Programa de Consulta Médica Virtual y recibe orientación profesional de acuerdo con tus necesidades.

CTA:

Conocer la consulta médica virtual.

Texto aclaratorio:

Este contenido es informativo y no sustituye una valoración médica.

La activación del CTA podrá administrarse desde Keystatic.

### 7.6. Test Dosha

Si existe una página de resultados del Test Dosha, evalúa incorporar el siguiente CTA:

**Conoce tu bienestar desde una perspectiva integrativa**

Los resultados de este cuestionario constituyen una aproximación orientativa a los principios tradicionales de la medicina ayurvédica.

Si deseas profundizar en la comprensión de tu Prakriti y Vikriti, nuestro médico puede acompañarte mediante una valoración personalizada que considere también tus antecedentes y necesidades de salud.

CTA:

Solicitar orientación en medicina ayurvédica.

Texto aclaratorio:

Los resultados del cuestionario no constituyen un diagnóstico médico.

Destino: servicio de orientación en medicina ayurvédica dentro de la página dedicada.

No transmitir resultados individuales del cuestionario mediante parámetros de URL, herramientas de analítica ni mensajes de WhatsApp.

### 7.7. Contacto

Diferenciar claramente las modalidades de atención.

**Atención presencial**

Contacta al Instituto para conocer sus servicios y programar una visita.

CTA: Agendar cita presencial.

Conservar su destino actual.

**Atención médica virtual**

Solicita una consulta médica a distancia y recibe orientación para comenzar tu atención.

CTA: Agendar consulta virtual.

Destino: agenda autorizada de HuliPractice o página informativa cuando la reserva no esté habilitada.

### 7.8. Footer

Agregar un enlace:

«Consulta Médica Virtual».

Destino: página dedicada.

### 7.9. Productos

No incorporar un CTA generalizado en todas las páginas de productos durante esta primera etapa.

Únicamente contemplar orientación médica contextual cuando exista una relación clara y aprobada.

Evitar generar afirmaciones terapéuticas o comerciales no autorizadas.

### 7.10. Navegación móvil

Evalúa un CTA fijo inferior únicamente dentro de la página dedicada.

Solo implementarlo si no interfiere con el botón de WhatsApp existente, la navegación y los controles de accesibilidad.

No incorporar nuevos botones flotantes globales innecesarios.

## 8. Protocolo operativo interno

Este apartado deberá conservarse en la documentación interna del proyecto.

No debe publicarse íntegramente como contenido destinado al paciente.

Tampoco implica desarrollar funcionalidades clínicas dentro del sitio web.

### 8.1. Objetivos institucionales

1. Ampliar la cobertura de los servicios médicos del Instituto.
2. Atender pacientes que viven fuera de nuestra ubicación geográfica.
3. Facilitar el acceso a consultas médicas especializadas, conforme a las competencias acreditadas del médico.
4. Implementar el seguimiento de enfermedades crónicas.
5. Ofrecer valoración nutricional y metabólica.
6. Integrar estrategias de medicina convencional, integrativa y holística.
7. Facilitar el seguimiento de tratamientos y recomendaciones médicas.
8. Generar un canal de captación de pacientes mediante la página web.

### 8.2. Fase I — Captación

El paciente accederá al programa mediante:

- Sitio web.
- WhatsApp Business.
- Redes sociales.
- Campañas institucionales.

La página presentará servicios, médico responsable, modalidades, tarifas, horarios autorizados y CTA de agenda.

### 8.3. Fase II — Registro del paciente

El procedimiento clínico contempla los siguientes datos:

- Nombre completo.
- Fecha de nacimiento.
- Lugar de nacimiento.
- CURP.
- Sexo.
- Lugar de residencia.
- Teléfono.
- Correo electrónico.
- Motivo principal de consulta.
- Antecedentes médicos relevantes.

La obligatoriedad de cada dato deberá validarse según las necesidades clínicas y legales.

El expediente se creará o localizará en HuliPractice.

No desarrollar formularios públicos de registro clínico en Astro durante esta primera etapa.

No almacenar estos datos en Keystatic ni solicitarlos mediante mensajes automáticos de WhatsApp.

### 8.4. Fase III — Programación

Las citas serán gestionadas mediante la agenda de HuliPractice.

La confirmación deberá incluir:

- Fecha y horario.
- Zona horaria.
- Nombre del médico responsable.
- Instrucciones de conexión.
- Enlace individual a la videoconsulta.
- Información correspondiente al pago.
- Recomendaciones previas.

Verificar cómo se gestiona este procedimiento en la cuenta real del Instituto.

Un clic hacia la agenda no constituye una cita confirmada.

### 8.5. Fase IV — Preparación previa

El paciente deberá contar con:

- Espacio privado.
- Conexión estable.
- Identificación.
- Estudios médicos disponibles.
- Medicamentos a la mano.
- Lista de síntomas y antecedentes.
- Dispositivos de medición cuando corresponda.
- Aviso de privacidad.
- Consentimiento informado.

El equipo verificará la preparación y recepción de documentos por los canales autorizados.

### 8.6. Fase V — Realización de la consulta

Duración orientativa propuesta: 50 minutos.

Distribución sugerida:

- Bienvenida y verificación de identidad: 5 minutos.
- Motivo de consulta y padecimiento actual: 10 minutos.
- Antecedentes y revisión de estudios: 10 minutos.
- Evaluación clínica y orientación diagnóstica: 10 minutos.
- Plan terapéutico y recomendaciones: 10 minutos.
- Resolución de dudas y seguimiento: 5 minutos.

El médico podrá adaptar esta distribución a las necesidades clínicas del paciente.

Responsabilidades del médico:

- Verificar identidad.
- Verificar ubicación física actual del paciente.
- Confirmar un medio alternativo de contacto.
- Confirmar el consentimiento informado.
- Determinar la pertinencia de la atención virtual.
- Realizar la evaluación clínica.
- Reconocer las limitaciones de la exploración a distancia.
- Identificar signos de alarma.
- Evaluar posibles interacciones terapéuticas.
- Establecer indicaciones dentro de sus competencias.
- Derivar a valoración presencial o urgencias cuando corresponda.
- Documentar la atención y definir seguimiento.

### 8.7. Fase VI — Expediente clínico electrónico

El médico documentará la nota médica en HuliPractice, indicando expresamente que la atención se realizó mediante teleconsulta.

El PO ha indicado que la nota médica debe contemplar 14 puntos.

Como todavía no se dispone del desglose institucional original, se presenta la siguiente estructura exclusivamente como propuesta para validación clínica:

1. Identificación del paciente.
2. Fecha, hora y modalidad de atención.
3. Identificación del médico responsable.
4. Verificación de identidad y consentimiento informado.
5. Motivo de consulta.
6. Padecimiento actual y evolución.
7. Antecedentes clínicos relevantes.
8. Medicamentos, suplementos y alergias.
9. Signos vitales disponibles y procedencia de las mediciones.
10. Evaluación clínica y limitaciones de exploración.
11. Revisión e interpretación de estudios.
12. Impresión diagnóstica, problemas clínicos y pronóstico.
13. Plan terapéutico, prescripciones y recomendaciones.
14. Seguimiento, signos de alarma, referencias y firma del médico.

No considerar esta propuesta como una transcripción oficial de una norma ni como la estructura definitiva del expediente.

No desarrollar estos campos en el sitio web.

### 8.8. Fase VII — Finalización y seguimiento

Según corresponda, el paciente podrá recibir:

- Receta médica.
- Solicitud de estudios.
- Recomendaciones nutricionales.
- Indicaciones terapéuticas.
- Resumen de atención.
- Signos de alarma.
- Fecha sugerida de seguimiento.
- Programación de una siguiente consulta.

La siguiente consulta deberá gestionarse mediante la agenda de HuliPractice.

### 8.9. Interrupción de videollamada

Protocolo interno propuesto:

1. Evaluar si existe riesgo de emergencia.
2. Intentar restablecer la comunicación.
3. Utilizar el medio alternativo previamente acordado.
4. Si existe una emergencia, activar el procedimiento de atención urgente conforme a la ubicación del paciente.
5. Si no existe riesgo inmediato, determinar si es clínicamente viable continuar o si es necesario reprogramar.
6. Documentar el incidente en el expediente clínico.

El PO y el médico responsable deberán definir tiempos de espera, intentos de reconexión, escalamiento y políticas de reprogramación.

### 8.10. Consentimiento informado

El consentimiento se gestionará antes de iniciar la atención médica virtual.

Flujo propuesto:

1. El paciente recibe la versión vigente.
2. Revisa sus características y resuelve dudas.
3. Firma mediante un mecanismo digital autorizado o PDF impreso.
4. La asistente médica o el médico verifica el documento.
5. El documento se incorpora al expediente clínico electrónico.

Verificar que el mecanismo permita identificar al paciente, conservar la versión aceptada y acreditar la fecha y voluntad de aceptación.

No implementar un sistema propio de firma o almacenamiento clínico en esta etapa.

## 9. Contenidos de apoyo para WhatsApp Business y campaña

Conservar los siguientes textos como parte de la documentación editorial.

Los mensajes que se utilicen desde el sitio deberán consumir la configuración global.

### 9.1. Mensaje prellenado del CTA de WhatsApp

Hola, me interesa el Programa de Consulta Médica Virtual del Instituto DXEIN. Me gustaría conocer los servicios disponibles y recibir información para agendar una consulta. Gracias.

Almacenar en `contact.whatsappInitialMessage`.

### 9.2. Mensaje de bienvenida de WhatsApp Business

¡Hola! Gracias por comunicarte con el Instituto de Medicina Integrativa y Holística DXEIN.

Te damos la bienvenida a nuestro Programa de Consulta Médica Virtual.

A través de esta modalidad podrás recibir valoración médica, orientación personalizada y seguimiento profesional desde la comodidad de tu hogar.

Para realizar tu consulta necesitarás:

- Un teléfono, tableta o computadora con cámara y micrófono.
- Una conexión estable a internet.
- Tus estudios médicos recientes, si cuentas con ellos.

Nuestro equipo podrá proporcionarte información sobre los servicios, modalidades, tarifas y horarios disponibles, así como orientarte para acceder a nuestra agenda de consultas.

¿Deseas agendar una primera consulta, programar una consulta de seguimiento o recibir más información?

Por tu privacidad, evita enviar estudios clínicos, identificaciones o información médica sensible hasta que te indiquemos el procedimiento autorizado.

Si presentas una emergencia médica, acude a los servicios de urgencias de tu localidad.

### 9.3. Texto promocional para redes sociales

TU SALUD NO TIENE FRONTERAS

Consulta Médica Virtual — IMHDXEIN

Ahora puedes acceder a una atención médica integral desde la comodidad de tu hogar.

En el Instituto de Medicina Integrativa y Holística DXEIN integramos medicina convencional, integrativa y holística para acompañarte en el cuidado de tu salud.

Valoración médica integral, prevención, nutrición clínica, salud metabólica y seguimiento médico personalizado.

Solo necesitas un teléfono, tableta o computadora con conexión a internet.

Conoce nuestros servicios y solicita tu consulta en nuestro sitio web.

AGENDA TU CONSULTA MÉDICA VIRTUAL.

La salud integral comienza cuando comprendemos que cada persona es una unidad: cuerpo, mente, emociones y espíritu.

La atención virtual está sujeta a valoración de pertinencia clínica y no sustituye los servicios de urgencias.

La URL pública de la campaña se obtendrá del dominio y ruta centralizados.

No publicar campañas hasta la activación del programa.

No se requiere implementar automatizaciones de WhatsApp ni integraciones de redes sociales en esta etapa.

## 10. Diseño visual, UX y accesibilidad

El diseño debe respetar la identidad gráfica actual del Instituto.

Principios:

- Profesionalismo médico.
- Cercanía humana.
- Claridad editorial.
- Confianza.
- Legibilidad.
- Equilibrio entre medicina convencional e integrativa.
- Jerarquía visual clara.
- Conversión sin presión comercial excesiva.

Reutiliza:

- Tipografías.
- Paleta cromática.
- Espaciados.
- Iconografía.
- Botones.
- Contenedores.
- Tarjetas.
- Componentes responsive.

No introduzcas una identidad visual independiente para el programa.

No utilices una cuadrícula excesiva de tarjetas si una composición editorial más sencilla resulta adecuada.

Evalúa una navegación interna por secciones para facilitar la lectura de una página extensa.

Garantiza:

- Navegación por teclado.
- Foco visible.
- Contraste adecuado.
- Encabezados semánticos.
- Textos alternativos.
- Acordeones accesibles.
- Diseño responsive.
- Imágenes optimizadas.
- Rendimiento adecuado.
- Compatibilidad con preferencias de movimiento reducido cuando aplique.

Evita animaciones innecesarias y JavaScript de cliente que pueda resolverse mediante HTML y CSS.

## 11. SEO

Reutiliza el mecanismo SEO existente.

Título propuesto:

Consulta Médica Virtual | IMHDXEIN

Descripción propuesta:

Recibe atención médica integral, orientación personalizada y seguimiento profesional a distancia con el Instituto de Medicina Integrativa y Holística DXEIN.

Contempla:

- URL canónica.
- Open Graph.
- Imagen social autorizada.
- Un único H1.
- Jerarquía semántica.
- Sitemap.
- Enlaces internos.
- Metadatos coherentes con el estado de publicación.

Evalúa datos estructurados compatibles con la información institucional existente, sin inventar credenciales, reseñas, precios o disponibilidad.

No prometas resultados enriquecidos en buscadores.

La vista previa de un programa en estado draft no debe quedar públicamente accesible. Noindex por sí solo no constituye protección de acceso.

## 12. Privacidad, seguridad y analítica

No recolectar información clínica en el sitio web durante esta primera versión.

No almacenar:

- Expedientes.
- Diagnósticos.
- Síntomas.
- Documentos de identificación.
- Consentimientos firmados.
- Estudios médicos.
- Resultados individuales del Test Dosha.
- Enlaces privados de videoconsultas.
- Credenciales de HuliPractice.

No introducir estos datos en URLs, logs, herramientas de analítica o píxeles publicitarios.

Si existen herramientas de analítica, revisar su configuración y el alcance de los datos recopilados.

Solo contemplar eventos genéricos autorizados:

- `virtual_program_view`.
- `virtual_cta_click`.
- `virtual_booking_outbound`.
- `virtual_support_click`.

No incorporar plataformas publicitarias nuevas ni eventos que revelen condiciones individuales de salud.

No transmitir identificadores de servicios sensibles a terceros.

No interpretar un clic hacia HuliPractice como una cita confirmada.

La activación del programa deberá contar con la aprobación clínica, operativa y legal correspondiente.

La revisión normativa deberá considerar, según su aplicabilidad y vigencia:

- Ley General de Salud y disposiciones sobre salud digital.
- NOM-004-SSA3-2012, relativa al expediente clínico.
- NOM-024-SSA3-2012, relativa a sistemas de información de registro electrónico para la salud.
- Ley Federal de Protección de Datos Personales en Posesión de los Particulares.
- Disposiciones aplicables a publicidad de servicios médicos.

No declarar que el sitio o el Instituto cumplen integralmente con estas disposiciones sin una validación autorizada.

## 13. Plan de implementación modular

La especificación completa describe el alcance final esperado.

Sin embargo, no debes implementar todas las etapas en una sola ejecución.

Trabajaremos con entregas incrementales y puntos de revisión.

### MÓDULO 0 — Auditoría del repositorio y planificación

Inspeccionar:

- Estructura de archivos.
- Versiones de Astro y Keystatic.
- Configuración actual del CMS.
- Colecciones y singletons existentes.
- Fuentes de datos.
- Perfil institucional del médico.
- Páginas actuales.
- Navegación.
- Hero y carrusel.
- Sistema de diseño.
- Componentes reutilizables.
- Flujos de agenda y contacto.
- Terapias.
- Blog.
- Test Dosha.
- SEO.
- Analítica.
- Accesibilidad.
- Testing.
- Estado de Git.
- Estado actual del build, cuando sea posible comprobarlo sin modificar el proyecto.

Entregables:

1. Diagnóstico del estado actual.
2. Componentes que pueden reutilizarse.
3. Propuesta arquitectónica adaptada al repositorio.
4. Estructura propuesta de configuración global.
5. Relación estimada de archivos nuevos y modificados.
6. Riesgos y posibles incompatibilidades.
7. Decisiones que requieren aprobación.
8. Plan modular definitivo.

No modificar archivos durante este módulo.

### MÓDULO 1 — Configuración global y arquitectura CMS

Objetivos:

- Implementar la fuente única de configuración.
- Integrar o reutilizar el perfil del médico.
- Definir la estructura de servicios.
- Definir modalidades de consulta.
- Implementar los estados del programa.
- Preparar el módulo centralizado de resolución de enlaces.
- Crear los contenidos iniciales en estado no publicado.

Entregables:

- Configuración disponible en Keystatic.
- Estructuras de datos validadas.
- Campos pendientes correctamente representados.
- Resolución segura de enlaces.
- Pruebas de lectura y validación.

Todavía no implementar todos los CTAs globales ni publicar el programa.

### MÓDULO 2 — Página dedicada: estructura principal

Implementar inicialmente:

1. Hero.
2. Introducción y filosofía.
3. Beneficios.
4. Cartera de 11 servicios.
5. Perfil individual del médico.
6. Modalidades, tarifas y horarios.

Utilizar el contenido editorial de esta especificación.

Entregables:

- Primera entrega visual de `/consulta-virtual`.
- Integración con Keystatic.
- Componentes reutilizables.
- Vista responsive.
- Evidencias visuales cuando sea posible.
- Validación de contenido y diseño.

Mantener la página en estado draft.

### MÓDULO 3 — Página dedicada: proceso, seguridad y conversión

Completar:

7. Cómo funciona.
8. Preparación previa.
9. Tecnología y confidencialidad.
10. Consentimiento informado.
11. Seguridad y emergencias.
12. Preguntas frecuentes.
13. CTA final.

Entregables:

- Página dedicada completa.
- Validación editorial.
- Revisión de accesibilidad.
- Comprobación de enlaces legales.
- Comprobación del comportamiento ante datos pendientes.
- Revisión responsive.

No activar todavía el programa.

### MÓDULO 4 — Integración transversal de CTAs

Implementar de forma incremental:

- Menú principal.
- Portada.
- Terapias.
- Perfil institucional del médico.
- Blog.
- Test Dosha.
- Contacto.
- Footer.

Todos deben consumir el componente global.

Verificar que los flujos presenciales permanecen intactos.

Entregables:

- Inventario de CTAs.
- Ubicación y comportamiento.
- Pruebas por estado del programa.
- Revisión visual de las páginas modificadas.
- Comprobación de ausencia de regresiones.

### MÓDULO 5 — Agenda de HuliPractice y asistencia

Objetivos:

- Incorporar el enlace público de reserva cuando el PO lo proporcione.
- Verificar el destino correcto.
- Validar el acceso desde los CTAs.
- Configurar WhatsApp Business.
- Incorporar el mensaje de captación.
- Incorporar la guía de conexión si está disponible.
- Validar el flujo real de programación.

No automatizar la reserva ni desarrollar una integración API.

Si el enlace público aún no está disponible, probar únicamente la resolución de configuración en un entorno controlado y documentar la limitación.

No simular una cita confirmada.

No crear citas reales sin autorización.

### MÓDULO 6 — Validación final y preparación para lanzamiento

Objetivos:

- Revisión integral del contenido.
- SEO.
- Accesibilidad.
- Rendimiento.
- Navegación.
- Privacidad.
- Configuración CMS.
- Verificación de enlaces.
- Pruebas de integración.
- Documentación interna.
- Checklist de pendientes del PO.

Presentar el programa preparado para activación, pero no activarlo ni desplegarlo sin autorización.

## 14. Pruebas y criterios de aceptación

Después de cada módulo autorizado:

- Ejecutar las herramientas de validación existentes.
- Ejecutar las pruebas pertinentes.
- Comprobar el build de Astro.
- Verificar que Keystatic puede leer y editar el contenido.
- Revisar los cambios realizados.
- Comprobar que no existen regresiones en las páginas relacionadas.
- Documentar errores y limitaciones reales.

Pruebas mínimas:

1. Programa en estado draft.
2. Programa en estado coming_soon.
3. Programa active con agenda válida.
4. Programa active sin URL de agenda.
5. Programa paused.
6. Ausencia de número de WhatsApp.
7. Ausencia de fotografía del médico.
8. Ausencia de datos profesionales aprobados.
9. Ausencia de tarifas.
10. Ausencia de horarios confirmados.
11. Ausencia de documentos legales.
12. Activación y desactivación de CTAs.
13. Navegación móvil.
14. Accesibilidad mediante teclado.
15. Resolución correcta de enlaces internos.
16. Resolución correcta del enlace de agenda.
17. Conservación de los flujos actuales de atención presencial.
18. Ausencia de datos personales o clínicos en analítica.
19. Ausencia de información interna o placeholders en producción.
20. Ausencia de directorios o selectores multiprofesionales innecesarios.

### Criterios de aceptación principales

- La información operativa se actualiza desde una única fuente.
- Cambiar la URL de agenda una sola vez actualiza todos los CTAs de reserva.
- Existe una página dedicada al programa.
- Los 11 servicios están contemplados.
- La presentación del médico es individual.
- No existe un calendario médico propio.
- HuliPractice es el sistema de programación de citas.
- WhatsApp funciona como canal de asistencia.
- Los avisos de seguridad son visibles.
- Los datos pendientes no producen enlaces rotos.
- El sitio conserva su identidad visual.
- El programa permanece desactivado hasta su autorización.
- Las funcionalidades existentes continúan funcionando.

## 15. Información pendiente del Product Owner

Mantén una lista de pendientes dentro de la documentación del proyecto.

### Agenda y operación

- Enlace público definitivo de agenda de HuliPractice.
- Confirmación de funcionalidades contratadas.
- Número oficial de WhatsApp Business.
- Responsable de asistencia administrativa.
- Horarios de asistencia.
- Cobertura geográfica autorizada.
- Zona horaria.

### Médico responsable

- Nombre completo.
- Fotografía autorizada.
- Título profesional.
- Cédula profesional.
- Especialidad y cédula correspondiente, cuando aplique.
- Semblanza.
- Formación y experiencia verificadas.

### Servicios y modalidades

- Confirmación de los 11 servicios.
- Modalidades definitivas.
- Tarifas.
- Duración de consulta inicial.
- Duración de seguimiento.
- Horarios.
- Métodos de pago.
- Políticas de cancelación.
- Políticas de reprogramación.

### Documentación clínica y legal

- Aviso de privacidad vigente.
- Documento de consentimiento informado.
- Mecanismo autorizado de firma.
- Canal de recepción de documentos clínicos.
- Desglose institucional original de los 14 puntos de la nota médica.
- Protocolo definitivo de emergencias.
- Protocolo ante interrupciones.
- Procedimiento para menores de edad y representación legal, si corresponde.
- Validación de publicidad sanitaria y requisitos aplicables.

### Lanzamiento

- Prueba integral del proceso de agenda.
- Prueba de confirmación de cita.
- Prueba de conexión a videoconsulta.
- Verificación del procedimiento de seguimiento.
- Aprobación editorial.
- Aprobación clínica.
- Aprobación legal.
- Autorización final del PO.

Los datos pendientes no deben bloquear la preparación técnica del programa, pero sí deberán bloquear su activación cuando sean requisitos indispensables.

## 16. Documentación y entregables por módulo

Mantén un documento interno equivalente a:

`docs/programa-consulta-medica-virtual.md`

Debe incluir:

- Arquitectura acordada.
- Objetivos institucionales.
- Configuración global.
- Estructuras de contenido.
- Protocolo operativo.
- Componentes implementados.
- Ubicaciones de CTAs.
- Decisiones técnicas.
- Estado de implementación.
- Pendientes del PO.
- Resultados de pruebas.
- Limitaciones conocidas.
- Procedimiento de activación y suspensión.

El documento no deberá incluir expedientes ni datos personales de pacientes.

Al finalizar cada módulo, responde con:

1. Resumen de lo realizado.
2. Archivos creados y modificados.
3. Componentes reutilizados.
4. Decisiones técnicas y justificación.
5. Pruebas ejecutadas y resultados reales.
6. Evidencias visuales, cuando sea posible.
7. Pendientes y limitaciones.
8. Estado del módulo.
9. Propuesta del siguiente módulo.

No declarar pruebas exitosas que no se hayan ejecutado.

No declarar una funcionalidad lista para producción si depende de datos o autorizaciones pendientes.

## 17. INSTRUCCIÓN DE EJECUCIÓN ACTUAL

Aunque has recibido la especificación completa del proyecto, en esta primera interacción debes trabajar exclusivamente en el:

**MÓDULO 0 — Auditoría del repositorio y planificación.**

No implementes todavía la configuración, la página ni los CTAs.

No modifiques archivos.

No realices commits, pushes ni despliegues.

Inspecciona el repositorio actual y contrasta esta especificación con su arquitectura real.

Identifica oportunidades de reutilización y simplificación, especialmente considerando que solo habrá un médico y una agenda de HuliPractice.

Si detectas decisiones de esta especificación que no encajan con el proyecto actual, explica por qué y propón una alternativa concreta.

Presenta el diagnóstico y el plan modular adaptado al repositorio.

Detente al finalizar el Módulo 0 y espera mi aprobación antes de iniciar el Módulo 1.

No es necesario esperar a tener todos los datos del PO para realizar esta auditoría.

Comienza ahora con el Módulo 0.
