/**
 * Programa de Consulta Médica Virtual: esquema de configuración y resolución del estado efectivo.
 *
 * Lógica pura (sin módulos `astro:*`) para poder probarla con `node --test`. La lectura del
 * contenido vive en `virtual-consultation-content.ts`, que llama a `resolveVirtualConsultation`.
 *
 * Fuente única de valores operativos: `src/content/settings/virtual-consultation.json`
 * (singleton de Keystatic «Consulta Médica Virtual — Configuración general»). Este archivo solo
 * define su forma, las constantes que deben pasar por revisión de código y las reglas que
 * deciden qué se puede publicar. Documentación: docs/programa-consulta-medica-virtual.md
 */
import { z } from 'astro/zod';
import { CONTACT_PHONE_E164 } from '../constants/contact.ts';
import { buildWhatsAppUrl } from './whatsapp.ts';

// ---------------------------------------------------------------------------------------------
// Constantes en código (cambiarlas exige revisión, no una edición en el CMS)
// ---------------------------------------------------------------------------------------------

/** Ruta pública de la página del programa (Módulo 2). */
export const VIRTUAL_CONSULTATION_ROUTE = '/consulta-virtual';

/** Id del único registro del singleton (nombre del archivo JSON sin extensión). */
export const VIRTUAL_CONSULTATION_SETTINGS_ID = 'virtual-consultation';

/** Moneda de las tarifas de las modalidades. */
export const CONSULTATION_CURRENCY = 'MXN';

/**
 * Acceso profesional de HuliPractice. Referencia interna: NUNCA es un destino público ni de
 * reserva. Se usa solo para rechazarlo si alguien lo pega como URL de agenda.
 */
export const HULI_PROFESSIONAL_LOGIN_URL = 'https://app.huli.ai/login';

/** Referencia comercial de HuliPractice (documentación interna, no se enlaza en el sitio). */
export const HULI_REFERENCE_URL = 'https://www.hulipractice.com/mx/lp/software-medico';

/**
 * Dominios autorizados para la URL pública de agenda. Vacío hasta que el PO confirme el enlace
 * real (Módulo 5): mientras esté vacío, ninguna URL puede habilitar la reserva. Vive en código
 * para que cambiar el destino de las reservas pase por revisión y no dependa solo del CMS.
 */
export const AUTHORIZED_BOOKING_HOSTS: readonly string[] = [];

export const PROGRAM_STATUSES = ['draft', 'coming_soon', 'active', 'paused'] as const;
export type ProgramStatus = (typeof PROGRAM_STATUSES)[number];

// ---------------------------------------------------------------------------------------------
// Esquema (Astro Content Collections). Keystatic define el formulario en keystatic.config.ts.
//
// Solo los errores estructurales (tipos incorrectos, estado desconocido) rompen el build. Los
// datos pendientes se aceptan vacíos: el resolvedor los trata como requisitos sin cumplir, para
// que una suspensión siempre pueda publicarse aunque falte información operativa.
// ---------------------------------------------------------------------------------------------

/** Texto opcional: null/ausente → '' (recortado). */
const text = z
  .string()
  .nullish()
  .transform((value) => value?.trim() ?? '');

/** URL o ruta opcional: null/ausente/vacía → null. La validación de destino la hace el resolvedor. */
const link = z
  .string()
  .nullish()
  .transform((value) => value?.trim() || null);

/** Casilla: ausente → valor por defecto (los registros antiguos no necesitan reescribirse). */
const flag = (defaultValue = false) =>
  z
    .boolean()
    .nullish()
    .transform((value) => value ?? defaultValue);

const optionalNumber = z
  .number()
  .nullish()
  .transform((value) => value ?? null);

const textList = z
  .array(z.string())
  .nullish()
  .transform((items) => (items ?? []).map((item) => item.trim()).filter(Boolean));

/** Grupo de campos: un grupo ausente se trata como vacío. */
const group = <T extends z.ZodRawShape>(shape: T) =>
  z.preprocess((value) => value ?? {}, z.object(shape));

const modalitySchema = z.object({
  name: text,
  description: text,
  /** Duración pública aprobada. Vacía = no se publica (la propuesta de 50 min vive en docs/). */
  durationMinutes: optionalNumber,
  /** Tarifa pública aprobada en MXN. Vacía = no se publica tarifa. */
  price: optionalNumber,
  /** Aprobada para mostrarse en el sitio. */
  isVisible: flag(),
});

export const virtualConsultationSettingsSchema = z.object({
  program: group({
    status: z.preprocess((value) => value ?? 'draft', z.enum(PROGRAM_STATUSES)),
    showInNavigation: flag(),
    showSitewideCTAs: flag(),
    comingSoonMessage: text,
    pausedMessage: text,
  }),
  huli: group({
    bookingUrl: link,
    bookingEnabled: flag(),
    patientGuideUrl: link,
  }),
  /**
   * El número de WhatsApp NO se configura aquí: el programa usa siempre el WhatsApp Business
   * institucional de src/constants/contact.ts (decisión del PO). Aquí solo viven los mensajes.
   */
  contact: group({
    assistantName: text,
    supportHours: text,
    expectedResponseTime: text,
    whatsappInitialMessage: text,
    technicalSupportMessage: text,
  }),
  /** Slug del registro del médico responsable en la colección `therapists`. */
  doctor: z
    .string()
    .nullish()
    .transform((value) => value?.trim() || null),
  consultation: group({
    modalities: z
      .array(modalitySchema)
      .nullish()
      .transform((items) => items ?? []),
    availableHours: text,
    timezone: text,
    paymentMethods: textList,
    paymentInstructions: text,
    cancellationPolicy: text,
    reschedulingPolicy: text,
    eligibleRegions: text,
  }),
  legal: group({
    privacyNoticeUrl: link,
    teleconsultationConsentUrl: link,
    consentSigningUrl: link,
    bookingPoliciesUrl: link,
  }),
  consent: group({
    documentVersion: text,
    effectiveDate: text,
    methods: textList,
    instructions: text,
    submissionInstructions: text,
  }),
  safety: group({
    emergencyNumber: z
      .string()
      .nullish()
      .transform((value) => value?.trim() || '911'),
  }),
  /** Aprobaciones explícitas. Todas empiezan desactivadas; una URL no prueba una aprobación. */
  approvals: group({
    doctorProfile: flag(),
    privacyNotice: flag(),
    teleconsultationConsent: flag(),
    bookingUrl: flag(),
    whatsappContact: flag(),
    operations: flag(),
    launch: flag(),
  }),
});

export type VirtualConsultationSettings = z.output<typeof virtualConsultationSettingsSchema>;

// ---------------------------------------------------------------------------------------------
// Validación de enlaces
// ---------------------------------------------------------------------------------------------

export type BookingUrlResult =
  | { ok: true; url: string }
  | {
      ok: false;
      reason:
        | 'empty'
        | 'malformed'
        | 'insecure_protocol'
        | 'embedded_credentials'
        | 'professional_login'
        | 'unauthorized_host';
    };

const LOGIN_PATH = /(^|\/)(log-?in|sign-?in|iniciar-sesion|auth)(\/|$)/i;

/**
 * Valida la URL pública de agenda sin hacer peticiones de red. Rechaza vacíos, URLs mal
 * formadas, esquemas distintos de https, credenciales incrustadas, cualquier página de inicio de
 * sesión (incluido el acceso profesional de Huli) y dominios fuera de la lista autorizada.
 */
export function validateBookingUrl(
  raw: string | null | undefined,
  authorizedHosts: readonly string[] = AUTHORIZED_BOOKING_HOSTS
): BookingUrlResult {
  const value = (raw ?? '').trim();
  if (!value) return { ok: false, reason: 'empty' };

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return { ok: false, reason: 'malformed' };
  }

  if (url.protocol !== 'https:') return { ok: false, reason: 'insecure_protocol' };
  if (url.username || url.password) return { ok: false, reason: 'embedded_credentials' };
  if (!url.hostname || url.hostname.includes('%')) return { ok: false, reason: 'malformed' };

  const professionalLogin = new URL(HULI_PROFESSIONAL_LOGIN_URL);
  if (url.hostname === professionalLogin.hostname || LOGIN_PATH.test(url.pathname)) {
    // El dominio del login profesional se rechaza completo: no se ha confirmado que sirva
    // reservas públicas. Si el PO confirma lo contrario, se revisa esta regla (Módulo 5).
    return { ok: false, reason: 'professional_login' };
  }

  const allowed = authorizedHosts.map((host) => host.trim().toLowerCase()).filter(Boolean);
  if (!allowed.includes(url.hostname)) return { ok: false, reason: 'unauthorized_host' };

  return { ok: true, url: url.toString() };
}

/**
 * Enlace público seguro para documentos y guías: https sin credenciales, o ruta interna del
 * sitio ("/aviso-de-privacidad"). Cualquier otra cosa devuelve null y el enlace no se muestra.
 */
export function toSafePublicHref(raw: string | null | undefined): string | null {
  const value = (raw ?? '').trim();
  if (!value) return null;
  if (value.startsWith('/')) {
    return value.startsWith('//') || value.includes('\\') ? null : value;
  }
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password) return null;
    return url.toString();
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------------------------
// Resolución del estado efectivo
// ---------------------------------------------------------------------------------------------

export type ActivationBlockerCode =
  | 'booking_disabled'
  | 'booking_url_invalid'
  | 'booking_url_not_approved'
  | 'doctor_missing'
  | 'doctor_profile_not_approved'
  | 'privacy_notice_missing'
  | 'privacy_notice_not_approved'
  | 'consent_missing'
  | 'consent_not_approved'
  | 'no_active_services'
  | 'operations_not_approved'
  | 'launch_not_approved';

export interface ActivationBlocker {
  code: ActivationBlockerCode;
  message: string;
}

export interface PublicModality {
  name: string;
  description: string;
  durationMinutes: number | null;
  price: number | null;
  currency: typeof CONSULTATION_CURRENCY;
}

export interface ResolverInput {
  settings: VirtualConsultationSettings;
  /** Registro del médico relacionado, o null si no hay relación o el registro no existe. */
  doctor: { id: string; isActive: boolean } | null;
  /** Servicios virtuales con `isActive: true`. */
  activeServiceCount: number;
  /** Solo para pruebas; por defecto AUTHORIZED_BOOKING_HOSTS. */
  authorizedBookingHosts?: readonly string[];
}

export interface ResolvedVirtualConsultation {
  /** Estado solicitado en Keystatic. */
  status: ProgramStatus;
  /** Estado que realmente se publica tras aplicar los requisitos. */
  effectiveStatus: ProgramStatus;
  isPagePublic: boolean;
  showInNavigation: boolean;
  showSitewideCTAs: boolean;
  /** Mensaje de próxima apertura o de suspensión configurado ('' si no hay). */
  statusMessage: string;
  canBook: boolean;
  bookingHref: string | null;
  /** WhatsApp de información/asistencia administrativa (nunca confirma citas). */
  supportHref: string | null;
  technicalSupportHref: string | null;
  patientGuideHref: string | null;
  legal: {
    privacyNoticeHref: string | null;
    teleconsultationConsentHref: string | null;
    consentSigningHref: string | null;
    bookingPoliciesHref: string | null;
  };
  /** El perfil del médico solo se presenta con su información profesional aprobada. */
  showDoctorProfile: boolean;
  doctorId: string | null;
  modalities: PublicModality[];
  activationBlockers: ActivationBlocker[];
  /** Advertencias técnicas para el log del build. */
  warnings: string[];
}

const BOOKING_URL_REASONS: Record<Exclude<BookingUrlResult, { ok: true }>['reason'], string> = {
  empty: 'no hay URL pública de agenda configurada',
  malformed: 'la URL de agenda está mal formada',
  insecure_protocol: 'la URL de agenda no usa https',
  embedded_credentials: 'la URL de agenda contiene credenciales',
  professional_login: 'la URL de agenda apunta a un inicio de sesión (acceso profesional)',
  unauthorized_host:
    'el dominio de la URL de agenda no está autorizado (AUTHORIZED_BOOKING_HOSTS en src/lib/virtual-consultation.ts)',
};

function collectActivationBlockers(
  input: ResolverInput,
  booking: BookingUrlResult
): ActivationBlocker[] {
  const { settings, doctor, activeServiceCount } = input;
  const { approvals, huli, legal } = settings;
  const blockers: ActivationBlocker[] = [];
  const add = (code: ActivationBlockerCode, message: string) => blockers.push({ code, message });

  if (!huli.bookingEnabled) {
    add('booking_disabled', 'La reserva no está habilitada (huli.bookingEnabled).');
  }
  if (!booking.ok) {
    add('booking_url_invalid', `URL de agenda no válida: ${BOOKING_URL_REASONS[booking.reason]}.`);
  } else if (!approvals.bookingUrl) {
    add('booking_url_not_approved', 'La URL de agenda no está aprobada.');
  }

  if (!doctor?.isActive) {
    add('doctor_missing', 'No hay un médico responsable activo relacionado.');
  } else if (!approvals.doctorProfile) {
    add('doctor_profile_not_approved', 'La información profesional del médico no está validada.');
  }

  if (!toSafePublicHref(legal.privacyNoticeUrl)) {
    add('privacy_notice_missing', 'Falta el aviso de privacidad (PRIV-001).');
  } else if (!approvals.privacyNotice) {
    add('privacy_notice_not_approved', 'El aviso de privacidad no está aprobado.');
  }

  if (!toSafePublicHref(legal.teleconsultationConsentUrl)) {
    add('consent_missing', 'Falta el consentimiento informado para teleconsulta.');
  } else if (!approvals.teleconsultationConsent) {
    add('consent_not_approved', 'El consentimiento informado no está aprobado.');
  }

  if (activeServiceCount < 1) {
    add('no_active_services', 'No hay ningún servicio virtual activo.');
  }
  if (!approvals.operations) {
    add('operations_not_approved', 'Las condiciones operativas no están aprobadas.');
  }
  if (!approvals.launch) {
    add('launch_not_approved', 'Falta la autorización de lanzamiento del PO.');
  }

  return blockers;
}

type SettingsModality = VirtualConsultationSettings['consultation']['modalities'][number];

/**
 * Normaliza una modalidad: una duración o tarifa no válida se descarta (null) con advertencia.
 * Exportada para la vista de revisión local, que muestra también las modalidades no publicadas.
 */
export function toPublicModality(modality: SettingsModality, warnings: string[]): PublicModality {
  let { durationMinutes, price } = modality;
  if (durationMinutes !== null && !(Number.isInteger(durationMinutes) && durationMinutes > 0)) {
    warnings.push(`Duración no válida en la modalidad "${modality.name}": no se publica.`);
    durationMinutes = null;
  }
  if (price !== null && !(Number.isFinite(price) && price >= 0)) {
    warnings.push(`Tarifa no válida en la modalidad "${modality.name}": no se publica.`);
    price = null;
  }
  return {
    name: modality.name,
    description: modality.description,
    durationMinutes,
    price,
    currency: CONSULTATION_CURRENCY,
  };
}

function resolveModalities(
  settings: VirtualConsultationSettings,
  warnings: string[]
): PublicModality[] {
  return settings.consultation.modalities
    .filter((modality) => modality.isVisible && modality.name)
    .map((modality) => toPublicModality(modality, warnings));
}

/**
 * Enlace de WhatsApp del programa: siempre el WhatsApp Business institucional
 * (CONTACT_PHONE_E164). null sin la aprobación `whatsappContact` o si el mensaje no es seguro.
 * No decide la visibilidad: el resolvedor lo limita a la página pública y la revisión local
 * (pnpm dev o preview autorizado) lo usa para probar el botón real.
 */
export function buildProgramWhatsAppUrl(
  settings: Pick<VirtualConsultationSettings, 'approvals'>,
  message: string
): string | null {
  return settings.approvals.whatsappContact ? buildWhatsAppUrl(CONTACT_PHONE_E164, message) : null;
}

/**
 * Calcula qué se puede publicar. Reglas:
 * - El estado manda sobre las banderas: en draft y paused no hay navegación ni CTAs de
 *   captación, aunque las casillas estén activadas.
 * - `active` solo es efectivo si no hay ningún requisito de activación pendiente; si falta
 *   alguno se degrada a `draft` (nada público) y se emite una advertencia. `coming_soon` solo
 *   se publica cuando se elige explícitamente.
 * - `paused` mantiene su prioridad: página informativa, sin reserva ni captación.
 * - Sin URL válida, aprobada y de un dominio autorizado no existe enlace de reserva.
 */
export function resolveVirtualConsultation(input: ResolverInput): ResolvedVirtualConsultation {
  const { settings, doctor } = input;
  const { program, huli, contact, legal, approvals } = settings;
  const warnings: string[] = [];

  const booking = validateBookingUrl(huli.bookingUrl, input.authorizedBookingHosts);
  if (huli.bookingEnabled && !booking.ok) {
    warnings.push(
      `Reserva habilitada, pero ${BOOKING_URL_REASONS[booking.reason]}: no se genera enlace.`
    );
  }

  const activationBlockers = collectActivationBlockers(input, booking);

  const status = program.status;
  let effectiveStatus: ProgramStatus = status;
  if (status === 'active' && activationBlockers.length > 0) {
    effectiveStatus = 'draft';
    warnings.push(
      `Estado solicitado "active", pero hay ${activationBlockers.length} requisito(s) pendiente(s); ` +
        `se degrada a "draft" (no se publica): ${activationBlockers.map((b) => b.code).join(', ')}.`
    );
  }

  const isPagePublic = effectiveStatus !== 'draft';
  const isPromotable = effectiveStatus === 'coming_soon' || effectiveStatus === 'active';
  const canBook = effectiveStatus === 'active' && booking.ok;

  // WhatsApp del programa (institucional): solo autorizado y nunca en draft.
  const supportHref = isPagePublic
    ? buildProgramWhatsAppUrl(settings, contact.whatsappInitialMessage)
    : null;
  const technicalSupportHref =
    isPagePublic && contact.technicalSupportMessage
      ? buildProgramWhatsAppUrl(settings, contact.technicalSupportMessage)
      : null;
  if (
    approvals.whatsappContact &&
    contact.whatsappInitialMessage &&
    !buildProgramWhatsAppUrl(settings, contact.whatsappInitialMessage)
  ) {
    warnings.push(
      'El mensaje inicial de WhatsApp no es seguro (demasiado largo o con datos personales).'
    );
  }

  for (const [field, value] of Object.entries(legal)) {
    if (value && !toSafePublicHref(value)) {
      warnings.push(`Enlace legal no válido en legal.${field}: no se muestra.`);
    }
  }

  const showDoctorProfile = !!doctor?.isActive && approvals.doctorProfile;

  return {
    status,
    effectiveStatus,
    isPagePublic,
    showInNavigation: isPromotable && program.showInNavigation,
    showSitewideCTAs: isPromotable && program.showSitewideCTAs,
    statusMessage:
      effectiveStatus === 'coming_soon'
        ? program.comingSoonMessage
        : effectiveStatus === 'paused'
          ? program.pausedMessage
          : '',
    canBook,
    bookingHref: canBook && booking.ok ? booking.url : null,
    supportHref,
    technicalSupportHref,
    patientGuideHref: toSafePublicHref(huli.patientGuideUrl),
    legal: {
      privacyNoticeHref: approvals.privacyNotice ? toSafePublicHref(legal.privacyNoticeUrl) : null,
      teleconsultationConsentHref: approvals.teleconsultationConsent
        ? toSafePublicHref(legal.teleconsultationConsentUrl)
        : null,
      consentSigningHref: approvals.teleconsultationConsent
        ? toSafePublicHref(legal.consentSigningUrl)
        : null,
      bookingPoliciesHref: approvals.operations ? toSafePublicHref(legal.bookingPoliciesUrl) : null,
    },
    showDoctorProfile,
    doctorId: doctor?.id ?? null,
    modalities: resolveModalities(settings, warnings),
    activationBlockers,
    warnings,
  };
}

/** Rama cuyo Deploy Preview puede mostrar la versión preliminar del programa. */
export const PROGRAM_PREVIEW_BRANCH = 'feat/consulta-virtual';

/** Variable que el propietario activa en Netlify solo para el contexto «Deploy Previews». */
export const PROGRAM_PREVIEW_ENV_FLAG = 'CONSULTA_VIRTUAL_PREVIEW';

/**
 * ¿Es este build un Deploy Preview autorizado para la revisión del PO? Exige las tres
 * condiciones: contexto `deploy-preview` (lo fija Netlify; nunca vale así en producción),
 * rama `feat/consulta-virtual` y la variable de activación en `true`.
 * No es autenticación: el acceso al preview se protege con la protección nativa de Netlify.
 */
export function isAuthorizedPreviewBuild(env: Record<string, string | undefined>): boolean {
  return (
    env.CONTEXT === 'deploy-preview' &&
    env.HEAD === PROGRAM_PREVIEW_BRANCH &&
    env[PROGRAM_PREVIEW_ENV_FLAG] === 'true'
  );
}

/**
 * Modo de render de /consulta-virtual. Separa dos permisos independientes:
 * - Ver el borrador (`review`): servidor de desarrollo o Deploy Preview autorizado
 *   (isAuthorizedPreviewBuild). No se amplía a otras ramas ni contextos.
 * - Habilitar reservas médicas reales (`allowBooking`): SOLO en el build de producción de
 *   Netlify (`CONTEXT === 'production'`), nunca en desarrollo local ni en ningún
 *   `deploy-preview` (autorizado o no, con o sin bandera), sea cual sea el estado solicitado,
 *   las aprobaciones o la URL de agenda. Cualquier otro contexto (branch deploys, builds locales
 *   sin CONTEXT) tampoco habilita reservas.
 */
export interface ProgramRenderMode {
  review: boolean;
  preview: boolean;
  allowBooking: boolean;
}

export function resolveProgramRenderMode(
  env: Record<string, string | undefined>,
  { isDev }: { isDev: boolean }
): ProgramRenderMode {
  const preview = !isDev && isAuthorizedPreviewBuild(env);
  return {
    review: isDev || preview,
    preview,
    allowBooking: !isDev && env.CONTEXT === 'production',
  };
}

/**
 * ¿Debe generarse la página /consulta-virtual en este build? En draft solo existe en el
 * servidor de desarrollo local y en el Deploy Preview autorizado; en producción no se genera
 * ningún HTML (ver docs, §8 y §23).
 */
export function shouldGenerateProgramPage(
  resolved: Pick<ResolvedVirtualConsultation, 'isPagePublic'>,
  { isDev, isPreview = false }: { isDev: boolean; isPreview?: boolean }
): boolean {
  return isDev || isPreview || resolved.isPagePublic;
}
