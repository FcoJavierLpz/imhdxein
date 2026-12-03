import { collection, config, fields, singleton } from '@keystatic/core';
import { block } from '@keystatic/core/content-components';
import { LICENSE_TYPE_LABELS, LICENSE_TYPES } from './src/lib/credentials';

const ICON_OPTIONS = [
  { label: 'Sparkles', value: 'Sparkles' },
  { label: 'Flower2', value: 'Flower2' },
  { label: 'Hand', value: 'Hand' },
  { label: 'Brain', value: 'Brain' },
  { label: 'Droplet', value: 'Droplet' },
  { label: 'CircleDot', value: 'CircleDot' },
  { label: 'Sun', value: 'Sun' },
  { label: 'Pill', value: 'Pill' },
  { label: 'Gem', value: 'Gem' },
];

// Íconos de los servicios virtuales (VIRTUAL_SERVICE_ICON_PATHS en src/lib/icons.ts, estilo lucide).
const VIRTUAL_SERVICE_ICON_OPTIONS = [
  { label: 'Estetoscopio (Stethoscope)', value: 'Stethoscope' },
  { label: 'Escudo con cruz (ShieldPlus)', value: 'ShieldPlus' },
  { label: 'Actividad (Activity)', value: 'Activity' },
  { label: 'Manzana (Apple)', value: 'Apple' },
  { label: 'Ensalada (Salad)', value: 'Salad' },
  { label: 'Corazón con pulso (HeartPulse)', value: 'HeartPulse' },
  { label: 'Personas (Users)', value: 'Users' },
  { label: 'Lista verificada (ClipboardCheck)', value: 'ClipboardCheck' },
  { label: 'Hoja (Leaf)', value: 'Leaf' },
  { label: 'Flor (Flower2)', value: 'Flower2' },
  { label: 'Sol (Sun)', value: 'Sun' },
];

// Integración contextual con la Consulta Médica Virtual (terapias y blog). Desactivada por
// defecto; los CTAs se renderizan a partir del Módulo 4 y siempre respetan el estado del programa.
const virtualConsultationCtaFields = {
  showVirtualConsultationCTA: fields.checkbox({
    label: 'Mostrar CTA de Consulta Médica Virtual',
    description:
      'Solo se muestra si el programa está publicado y tiene activados los CTAs del sitio.',
    defaultValue: false,
  }),
  relatedVirtualService: fields.relationship({
    label: 'Servicio virtual relacionado (opcional)',
    description:
      'Relaciónalo solo si la relación está confirmada. No implica que esta atención pueda realizarse a distancia.',
    collection: 'virtualServices',
  }),
};

/** URL opcional (https o ruta interna del sitio que empiece por "/"). */
const optionalLink = (label: string, description?: string) =>
  fields.text({ label, description, validation: { length: { max: 500 } } });

export default config({
  storage: import.meta.env.DEV
    ? { kind: 'local' }
    : {
        kind: 'cloud',
      },
  cloud: {
    project: 'imhdxein/imhdxein',
  },
  ui: {
    brand: { name: 'IMHDXEIN CMS' },
  },
  collections: {
    therapies: collection({
      label: 'Terapias',
      slugField: 'name',
      path: 'src/content/therapies/*',
      format: { data: 'json' },
      entryLayout: 'form',
      columns: ['name', 'isActive'],
      schema: {
        name: fields.slug({ name: { label: 'Nombre' } }),
        description: fields.text({
          label: 'Descripción',
          multiline: true,
        }),
        durationMinutes: fields.number({
          label: 'Duración (minutos)',
          defaultValue: 60,
          validation: { isRequired: true },
        }),
        price: fields.number({
          label: 'Precio (MXN)',
          description: 'Deja vacío para "Consultar / costo personalizado"',
        }),
        icon: fields.select({
          label: 'Ícono',
          options: ICON_OPTIONS,
          defaultValue: 'Sparkles',
        }),
        image: fields.image({
          label: 'Imagen',
          directory: 'src/assets/images/therapies',
          publicPath: '../../assets/images/therapies/',
        }),
        isActive: fields.checkbox({
          label: 'Activa',
          defaultValue: true,
        }),
        orderIndex: fields.number({
          label: 'Orden',
          defaultValue: 1,
          validation: { min: 1 },
        }),
        ...virtualConsultationCtaFields,
      },
    }),

    products: collection({
      label: 'Productos',
      slugField: 'name',
      path: 'src/content/products/*',
      format: { data: 'json' },
      entryLayout: 'form',
      columns: ['name', 'category', 'isAvailable'],
      schema: {
        name: fields.slug({ name: { label: 'Nombre' } }),
        description: fields.text({
          label: 'Descripción',
          multiline: true,
        }),
        price: fields.number({
          label: 'Precio (MXN)',
          defaultValue: 0,
          validation: { isRequired: true },
        }),
        image: fields.image({
          label: 'Imagen',
          directory: 'src/assets/images/products',
          publicPath: '../../assets/images/products/',
          validation: { isRequired: false },
        }),
        category: fields.text({
          label: 'Categoría',
          defaultValue: 'General',
        }),
        benefits: fields.array(
          fields.text({ label: 'Beneficio' }),
          {
            label: 'Beneficios',
            description: 'Puntos clave que se mostrarán en la ficha de producto (opcional).',
            itemLabel: (props) => props.value || 'Beneficio',
          }
        ),
        isAvailable: fields.checkbox({
          label: 'Disponible',
          defaultValue: true,
        }),
        orderIndex: fields.number({
          label: 'Orden',
          defaultValue: 1,
          validation: { min: 1 },
        }),
      },
    }),

    therapists: collection({

      label: 'Terapeutas',
      slugField: 'name',
      path: 'src/content/therapists/*',
      format: { data: 'json' },
      entryLayout: 'form',
      columns: ['name', 'title', 'isActive'],
      schema: {
        name: fields.slug({ name: { label: 'Nombre' } }),
        title: fields.text({ label: 'Título / Puesto' }),
        specialty: fields.text({ label: 'Especialidad' }),
        bio: fields.text({ label: 'Biografía', multiline: true }),
        education: fields.array(
          fields.object({
            degree: fields.text({
              label: 'Título',
              description: 'Tal como se acredita, p. ej. «Especialidad en Medicina Integrada».',
              validation: { isRequired: true },
            }),
            institution: fields.text({ label: 'Institución' }),
            licenseType: fields.select({
              label: 'Tipo de cédula',
              description:
                'Médico Cirujano → cédula profesional; especialidad → cédula de especialidad; maestría → cédula de maestría.',
              options: LICENSE_TYPES.map((value) => ({
                label: LICENSE_TYPE_LABELS[value].label,
                value,
              })),
              defaultValue: 'profesional',
            }),
            licenseNumber: fields.text({
              label: 'Número de cédula',
              description: 'Solo el número confirmado. Vacío si no aplica o no está confirmado.',
            }),
          }),
          {
            label: 'Formación académica (opcional)',
            description:
              'Fuente única de títulos y cédulas: la leen Nosotros y la Consulta Médica Virtual.',
            itemLabel: (props) => props.fields.degree.value || 'Nuevo título',
          }
        ),
        image: fields.image({
          label: 'Foto',
          directory: 'src/assets/images/therapists',
          publicPath: '../../assets/images/therapists/',
          validation: { isRequired: false },
        }),
        isActive: fields.checkbox({
          label: 'Activo',
          defaultValue: true,
        }),
        orderIndex: fields.number({
          label: 'Orden',
          defaultValue: 1,
          validation: { min: 1 },
        }),
      },
    }),

    testimonials: collection({
      label: 'Testimonios',
      slugField: 'name',
      path: 'src/content/testimonials/*',
      format: { data: 'json' },
      entryLayout: 'form',
      columns: ['name', 'therapy', 'isVisible'],
      schema: {
        name: fields.slug({ name: { label: 'Nombre del paciente' } }),
        text: fields.text({ label: 'Testimonio', multiline: true }),
        rating: fields.integer({
          label: 'Calificación (1-5)',
          defaultValue: 5,
          validation: { min: 1, max: 5, isRequired: true },
        }),
        therapy: fields.text({ label: 'Terapia recibida' }),
        isVisible: fields.checkbox({
          label: 'Visible en el sitio',
          defaultValue: true,
        }),
      },
    }),

    blogPosts: collection({
      label: 'Artículos del Blog',
      slugField: 'title',
      path: 'src/content/blogPosts/*',
      format: { contentField: 'content' },
      entryLayout: 'content',
      columns: ['title', 'isPublished', 'publishedAt'],
      schema: {
        title: fields.slug({ name: { label: 'Título' } }),
        excerpt: fields.text({
          label: 'Extracto',
          multiline: true,
        }),
        image: fields.image({
          label: 'Imagen de portada',
          directory: 'src/assets/images/blog',
          publicPath: '../../assets/images/blog/',
        }),
        audio: fields.conditional(
          fields.checkbox({
            label: '¿Incluir reproductor de audio para este artículo?',
            defaultValue: false,
          }),
          {
            true: fields.file({
              label: 'Audio del artículo (Podcast / Texto a Voz)',
              description: 'Sube el archivo en formato MP3 optimizado para la web (idealmente a 96 kbps y mono).',
              directory: 'public/audios/blog',
              publicPath: '/audios/blog/',
              validation: { isRequired: true },
            }),
            false: fields.empty(),
          }
        ),
        author: fields.text({
          label: 'Autor',
          defaultValue: 'IMHDXEIN',
        }),
        publishedAt: fields.date({
          label: 'Fecha de publicación',
          defaultValue: { kind: 'today' },
        }),
        isPublished: fields.checkbox({
          label: 'Publicado',
          defaultValue: true,
        }),
        ...virtualConsultationCtaFields,
        content: fields.markdoc({
          label: 'Contenido del artículo',
          components: {
            youtube: block({
              label: 'Video de YouTube',
              schema: {
                url: fields.url({
                  label: 'URL del video de YouTube',
                  validation: {
                    isRequired: true,
                  },
                }),
              },
            }),
          },
        }),
      },
    }),

    virtualServices: collection({
      label: 'Consulta Virtual — Servicios',
      slugField: 'title',
      path: 'src/content/virtual-services/*',
      format: { data: 'json' },
      entryLayout: 'form',
      columns: ['title', 'isActive'],
      schema: {
        title: fields.slug({
          name: { label: 'Título' },
          slug: {
            label: 'Identificador (slug)',
            description:
              'Estable: se usa en enlaces internos (#servicio-…). No lo cambies una vez publicado.',
          },
        }),
        description: fields.text({ label: 'Descripción', multiline: true }),
        icon: fields.select({
          label: 'Ícono',
          options: VIRTUAL_SERVICE_ICON_OPTIONS,
          defaultValue: 'Stethoscope',
        }),
        relatedTherapies: fields.multiRelationship({
          label: 'Terapias presenciales relacionadas (opcional)',
          description: 'Solo relaciones confirmadas.',
          collection: 'therapies',
        }),
        isActive: fields.checkbox({
          label: 'Activo (validado clínicamente)',
          description: 'Actívalo solo cuando el servicio esté aprobado para atención virtual.',
          defaultValue: false,
        }),
        orderIndex: fields.number({
          label: 'Orden',
          defaultValue: 1,
          validation: { min: 1 },
        }),
      },
    }),
  },

  singletons: {
    virtualConsultationSettings: singleton({
      label: 'Consulta Médica Virtual — Configuración general',
      path: 'src/content/settings/virtual-consultation',
      format: { data: 'json' },
      schema: {
        program: fields.object(
          {
            status: fields.select({
              label: 'Estado del programa',
              description:
                'Manda sobre todas las demás opciones. «Activo» solo se publica como activo si se cumplen todos los requisitos de activación.',
              options: [
                { label: 'En preparación (draft): no visible en producción', value: 'draft' },
                { label: 'Próximamente: página informativa sin reserva', value: 'coming_soon' },
                { label: 'Activo: reserva habilitada si se cumplen los requisitos', value: 'active' },
                { label: 'Suspendido: sin captación de nuevas citas', value: 'paused' },
              ],
              defaultValue: 'draft',
            }),
            showInNavigation: fields.checkbox({
              label: 'Mostrar «Consulta Virtual» en el menú y el pie de página',
              description: 'Sin efecto en draft o suspendido.',
              defaultValue: false,
            }),
            showSitewideCTAs: fields.checkbox({
              label: 'Mostrar CTAs del programa en el resto del sitio',
              description: 'Sin efecto en draft o suspendido.',
              defaultValue: false,
            }),
            comingSoonMessage: fields.text({ label: 'Mensaje de próxima apertura', multiline: true }),
            pausedMessage: fields.text({ label: 'Mensaje de suspensión temporal', multiline: true }),
          },
          { label: 'Programa' }
        ),
        huli: fields.object(
          {
            bookingUrl: fields.text({
              label: 'URL pública de agenda en HuliPractice',
              description:
                'Enlace autorizado para pacientes. Nunca el acceso profesional (app.huli.ai/login). Su dominio debe estar autorizado en el código.',
              validation: { length: { max: 500 } },
            }),
            bookingEnabled: fields.checkbox({
              label: 'Reserva habilitada',
              defaultValue: false,
            }),
            patientGuideUrl: optionalLink(
              'Guía oficial de conexión para pacientes (opcional)',
              'Solo una URL oficial verificada.'
            ),
          },
          { label: 'HuliPractice' }
        ),
        contact: fields.object(
          {
            assistantName: fields.text({ label: 'Nombre de la asistente médica (opcional)' }),
            supportHours: fields.text({ label: 'Horario de atención administrativa' }),
            expectedResponseTime: fields.text({
              label: 'Tiempo de respuesta (solo si está confirmado)',
            }),
            whatsappInitialMessage: fields.text({
              label: 'Mensaje inicial de WhatsApp',
              description: 'Texto administrativo fijo. Nunca datos personales ni clínicos.',
              multiline: true,
              validation: { length: { max: 500 } },
            }),
            technicalSupportMessage: fields.text({
              label: 'Mensaje de WhatsApp para asistencia técnica (opcional)',
              multiline: true,
              validation: { length: { max: 500 } },
            }),
          },
          {
            label: 'Contacto del programa',
            description:
              'El WhatsApp es siempre el WhatsApp Business institucional (src/constants/contact.ts); aquí solo se editan los mensajes y datos de atención.',
          }
        ),
        doctor: fields.relationship({
          label: 'Médico responsable',
          description:
            'Registro existente en Terapeutas. Sus datos se editan allí; aquí solo se relaciona.',
          collection: 'therapists',
        }),
        consultation: fields.object(
          {
            modalities: fields.array(
              fields.object({
                name: fields.text({ label: 'Nombre' }),
                description: fields.text({ label: 'Descripción', multiline: true }),
                durationMinutes: fields.integer({
                  label: 'Duración aprobada (minutos)',
                  description: 'Vacía = no se publica.',
                  validation: { min: 1 },
                }),
                price: fields.number({
                  label: 'Tarifa aprobada (MXN)',
                  description: 'Vacía = no se publica tarifa.',
                  validation: { min: 0 },
                }),
                isVisible: fields.checkbox({
                  label: 'Aprobada para mostrarse',
                  defaultValue: false,
                }),
              }),
              {
                label: 'Modalidades',
                description: 'El orden de la lista es el orden de publicación.',
                itemLabel: (props) => props.fields.name.value || 'Modalidad',
              }
            ),
            availableHours: fields.text({
              label: 'Horarios generales (informativos)',
              description: 'La disponibilidad real se consulta en la agenda de HuliPractice.',
              multiline: true,
            }),
            timezone: fields.text({ label: 'Zona horaria (p. ej. America/Mexico_City)' }),
            paymentMethods: fields.array(fields.text({ label: 'Método de pago' }), {
              label: 'Métodos de pago autorizados',
              itemLabel: (props) => props.value || 'Método de pago',
            }),
            paymentInstructions: fields.text({ label: 'Instrucciones de pago', multiline: true }),
            cancellationPolicy: fields.text({ label: 'Política de cancelación', multiline: true }),
            reschedulingPolicy: fields.text({ label: 'Política de reprogramación', multiline: true }),
            eligibleRegions: fields.text({
              label: 'Regiones autorizadas para atención a distancia',
              multiline: true,
            }),
          },
          { label: 'Consulta: modalidades, tarifas y horarios' }
        ),
        legal: fields.object(
          {
            privacyNoticeUrl: optionalLink('Aviso de privacidad'),
            teleconsultationConsentUrl: optionalLink('Consentimiento informado para teleconsulta'),
            consentSigningUrl: optionalLink('Mecanismo de firma del consentimiento (opcional)'),
            bookingPoliciesUrl: optionalLink('Políticas de reserva (opcional)'),
          },
          {
            label: 'Documentos legales',
            description:
              'https o ruta interna ("/aviso-de-privacidad"). No se publican hasta marcar su aprobación.',
          }
        ),
        consent: fields.object(
          {
            documentVersion: fields.text({ label: 'Versión vigente del documento' }),
            effectiveDate: fields.date({ label: 'Fecha de vigencia' }),
            methods: fields.array(fields.text({ label: 'Método' }), {
              label: 'Métodos de firma autorizados',
              itemLabel: (props) => props.value || 'Método',
            }),
            instructions: fields.text({ label: 'Instrucciones para el paciente', multiline: true }),
            submissionInstructions: fields.text({
              label: 'Cómo devolver el documento firmado',
              multiline: true,
            }),
          },
          {
            label: 'Consentimiento informado',
            description:
              'Siempre obligatorio. Los consentimientos firmados nunca se guardan en el sitio.',
          }
        ),
        safety: fields.object(
          {
            emergencyNumber: fields.text({
              label: 'Número de emergencias (México)',
              defaultValue: '911',
            }),
          },
          { label: 'Seguridad' }
        ),
        approvals: fields.object(
          {
            doctorProfile: fields.checkbox({
              label: 'Información profesional del médico validada',
              defaultValue: false,
            }),
            privacyNotice: fields.checkbox({
              label: 'Aviso de privacidad vigente y aprobado',
              defaultValue: false,
            }),
            teleconsultationConsent: fields.checkbox({
              label: 'Consentimiento informado vigente y aprobado',
              defaultValue: false,
            }),
            bookingUrl: fields.checkbox({
              label: 'URL de agenda verificada y autorizada',
              defaultValue: false,
            }),
            whatsappContact: fields.checkbox({
              label: 'WhatsApp Business institucional autorizado para el programa',
              defaultValue: false,
            }),
            operations: fields.checkbox({
              label: 'Condiciones operativas aprobadas (horarios, pagos, políticas, cobertura)',
              defaultValue: false,
            }),
            launch: fields.checkbox({
              label: 'Autorización de lanzamiento del PO',
              defaultValue: false,
            }),
          },
          {
            label: 'Aprobaciones',
            description:
              'Requisitos explícitos para habilitar la reserva. Una URL no prueba que un documento esté aprobado.',
          }
        ),
      },
    }),
  },
});
