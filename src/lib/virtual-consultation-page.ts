/**
 * Modelo de datos de la página /consulta-virtual.
 *
 * Separa dos representaciones:
 * - Pública (build de producción y deploy previews): solo lo autorizado. Servicios activos,
 *   médico con perfil aprobado, modalidades visibles y horarios con condiciones operativas
 *   aprobadas.
 * - Revisión (`pnpm dev` o Deploy Preview autorizado): muestra también lo pendiente, marcado
 *   con `pending`, para evaluar el diseño sin tocar los registros ni las aprobaciones reales.
 *   La reserva está SIEMPRE deshabilitada en revisión, sea cual sea el estado solicitado (no
 *   hay enlace a la agenda ni al login profesional). El WhatsApp institucional autorizado y la
 *   guía oficial de conexión sí funcionan, para pruebas manuales del PO.
 *
 * Lógica pura (sin `astro:*`). La página solo recibe este modelo, nunca el singleton completo,
 * y se renderiza en el servidor sin islas: nada de la configuración viaja al navegador.
 */
import { type EducationItem, type PublicEducationItem, toPublicEducation } from './credentials.ts';
import {
  buildProgramWhatsAppUrl,
  type ProgramStatus,
  type PublicModality,
  type ResolvedVirtualConsultation,
  toPublicModality,
  type VirtualConsultationSettings,
} from './virtual-consultation.ts';

/** Ancla de la sección de consentimiento informado (#consentimiento). */
export const CONSENT_SECTION_HASH = '#consentimiento';

export interface PageServiceInput {
  id: string;
  title: string;
  description: string;
  icon: string;
  isActive: boolean;
  orderIndex: number;
}

export interface PageDoctorInput<TImage> {
  id: string;
  name: string;
  title: string;
  specialty: string;
  bio: string;
  image?: TImage;
  education: EducationItem[];
  isActive: boolean;
}

export interface PageService extends Omit<PageServiceInput, 'isActive' | 'orderIndex'> {
  /** Solo en revisión local: servicio aún no validado (inactivo). */
  pending: boolean;
}

export interface PageDoctor<TImage>
  extends Omit<PageDoctorInput<TImage>, 'isActive' | 'education'> {
  education: PublicEducationItem[];
  /** Solo en revisión local: información profesional aún no validada. */
  pending: boolean;
}

export interface PageModality extends PublicModality {
  /** Solo en revisión local: modalidad aún no aprobada para mostrarse. */
  pending: boolean;
}

/**
 * Flujo centralizado de reserva: TODOS los CTAs de agenda de la página lo consumen.
 * Con agenda habilitada, los CTAs llevan primero a #consentimiento (lectura del consentimiento
 * informado) y solo desde ahí se continúa a HuliPractice. Sin agenda no hay destino.
 */
export interface BookingState {
  /** Destino de los CTAs de agenda: '#consentimiento', la agenda externa o null. */
  ctaHref: string | null;
  /** true solo si ctaHref es la agenda externa. */
  external: boolean;
  /** Agenda real (HuliPractice) a la que se continúa tras el consentimiento. */
  agendaHref: string | null;
  review: boolean;
  /** Deploy Preview del PO: notas de revisión breves, sin detalle técnico. */
  preview: boolean;
  effectiveStatus: ProgramStatus;
  statusMessage: string;
}

export interface VirtualConsultationPageModel<TImage> {
  review: boolean;
  /** Deploy Preview autorizado para el PO (siempre con review). */
  preview: boolean;
  effectiveStatus: ProgramStatus;
  statusMessage: string;
  booking: BookingState;
  /**
   * WhatsApp Business institucional con el mensaje del programa. Público: solo con la página
   * pública y el contacto autorizado. Revisión (pnpm dev o preview autorizado): enlace real
   * para pruebas manuales, si está autorizado. Nunca envía mensajes por sí mismo.
   */
  supportHref: string | null;
  /** Mensaje del botón flotante de WhatsApp en esta página (null = mensaje general del sitio). */
  floatingWhatsAppMessage: string | null;
  services: PageService[];
  doctor: PageDoctor<TImage> | null;
  modalities: PageModality[];
  schedule: { hours: string; timezone: string; pending: boolean };
  patientGuideHref: string | null;
  privacyNoticeHref: string | null;
  consentDocument: {
    href: string | null;
    signingHref: string | null;
    version: string;
    effectiveDate: string;
    instructions: string;
    /** Solo en revisión local: documento o mecanismo aún no aprobado. */
    pending: boolean;
  };
  emergencyNumber: string;
  /** Solo en revisión local: requisitos de activación pendientes, para el aviso de revisión. */
  pendingRequirements: string[];
}

export interface BuildPageInput<TImage> {
  program: Pick<
    ResolvedVirtualConsultation,
    | 'effectiveStatus'
    | 'statusMessage'
    | 'bookingHref'
    | 'supportHref'
    | 'patientGuideHref'
    | 'legal'
    | 'showDoctorProfile'
    | 'modalities'
    | 'activationBlockers'
  >;
  settings: Pick<
    VirtualConsultationSettings,
    'consultation' | 'approvals' | 'contact' | 'consent' | 'safety'
  >;
  services: PageServiceInput[];
  doctor: PageDoctorInput<TImage> | null;
  review: boolean;
  preview?: boolean;
  /**
   * Permiso de entorno para reservas reales (resolveProgramRenderMode): solo el build de
   * producción. Por defecto false: sin permiso explícito no se genera ningún enlace de agenda.
   */
  allowBooking?: boolean;
}

/**
 * Destino de los CTAs de agenda. El consentimiento informado es requisito de la atención
 * virtual: sin documento de consentimiento aprobado no hay CTA de agenda, aunque exista URL.
 */
export function resolveBookingFlow({
  bookingHref,
  consentHref,
}: {
  bookingHref: string | null;
  consentHref: string | null;
}): Pick<BookingState, 'ctaHref' | 'external' | 'agendaHref'> {
  if (!bookingHref || !consentHref) return { ctaHref: null, external: false, agendaHref: null };
  return { ctaHref: CONSENT_SECTION_HASH, external: false, agendaHref: bookingHref };
}

const byOrder = (a: PageServiceInput, b: PageServiceInput) => a.orderIndex - b.orderIndex;

export function buildVirtualConsultationPage<TImage>({
  program,
  settings,
  services,
  doctor,
  review,
  preview = false,
  allowBooking = false,
}: BuildPageInput<TImage>): VirtualConsultationPageModel<TImage> {
  const isPreview = review && preview;
  const pageServices = [...services]
    .filter((service) => review || service.isActive)
    .sort(byOrder)
    .map(({ isActive, orderIndex: _order, ...service }) => ({ ...service, pending: !isActive }));

  const doctorVisible = doctor?.isActive && (review || program.showDoctorProfile);
  const pageDoctor =
    doctor && doctorVisible
      ? (({ isActive: _active, education, ...data }) => ({
          ...data,
          education: toPublicEducation(education),
          pending: !program.showDoctorProfile,
        }))(doctor)
      : null;

  const modalities: PageModality[] = review
    ? settings.consultation.modalities
        .filter((modality) => modality.name)
        .map((modality) => ({
          ...toPublicModality(modality, []),
          pending: !modality.isVisible,
        }))
    : program.modalities.map((modality) => ({ ...modality, pending: false }));

  const operationsApproved = settings.approvals.operations;
  const showSchedule = review || operationsApproved;

  const consentApproved = settings.approvals.teleconsultationConsent;
  const showConsentDetails = review || consentApproved;

  return {
    review,
    preview: isPreview,
    effectiveStatus: program.effectiveStatus,
    statusMessage: program.statusMessage,
    booking: {
      // La reserva real solo existe con permiso de entorno (producción) y fuera de revisión:
      // en desarrollo, en cualquier deploy-preview o en revisión no hay agenda ni login
      // profesional, sea cual sea el estado solicitado, las aprobaciones o la URL de agenda.
      ...resolveBookingFlow({
        bookingHref: review || !allowBooking ? null : program.bookingHref,
        consentHref: program.legal.teleconsultationConsentHref,
      }),
      review,
      preview: isPreview,
      effectiveStatus: program.effectiveStatus,
      statusMessage: program.statusMessage,
    },
    supportHref: review
      ? buildProgramWhatsAppUrl(settings, settings.contact.whatsappInitialMessage)
      : program.supportHref,
    floatingWhatsAppMessage: buildProgramWhatsAppUrl(
      settings,
      settings.contact.whatsappInitialMessage
    )
      ? settings.contact.whatsappInitialMessage
      : null,
    services: pageServices,
    doctor: pageDoctor,
    modalities,
    schedule: {
      hours: showSchedule ? settings.consultation.availableHours : '',
      timezone: showSchedule ? settings.consultation.timezone : '',
      pending: !operationsApproved,
    },
    patientGuideHref: program.patientGuideHref,
    privacyNoticeHref: program.legal.privacyNoticeHref,
    consentDocument: {
      href: program.legal.teleconsultationConsentHref,
      signingHref: program.legal.consentSigningHref,
      version: showConsentDetails ? settings.consent.documentVersion : '',
      effectiveDate: showConsentDetails ? settings.consent.effectiveDate : '',
      instructions: showConsentDetails ? settings.consent.instructions : '',
      pending: !consentApproved,
    },
    emergencyNumber: settings.safety.emergencyNumber,
    pendingRequirements: review ? program.activationBlockers.map((b) => b.message) : [],
  };
}
