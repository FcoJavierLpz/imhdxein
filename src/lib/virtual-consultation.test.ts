import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, test } from 'node:test';
import { CONTACT_PHONE_E164 } from '../constants/contact.ts';
import { LICENSE_TYPES } from './credentials.ts';
import { VIRTUAL_SERVICE_ICON_PATHS } from './icons.ts';
import {
  buildProgramWhatsAppUrl,
  isAuthorizedPreviewBuild,
  PROGRAM_PREVIEW_BRANCH,
  PROGRAM_PREVIEW_ENV_FLAG,
  type ProgramStatus,
  type ResolverInput,
  resolveVirtualConsultation,
  shouldGenerateProgramPage,
  toSafePublicHref,
  validateBookingUrl,
  virtualConsultationSettingsSchema,
} from './virtual-consultation.ts';

/** Dominio ficticio SOLO para pruebas: el código real no autoriza ninguno todavía. */
const TEST_HOST = 'agenda.example.test';
const TEST_BOOKING_URL = `https://${TEST_HOST}/dr-ejemplo`;
const DOCTOR = { id: 'dr-rodrigo-acevedo', isActive: true };

/** Configuración con todos los requisitos de activación cumplidos. */
type SettingsFixture = Record<string, Record<string, unknown> | string | null>;

const completeSettings = (): SettingsFixture => ({
  program: {
    status: 'active',
    showInNavigation: true,
    showSitewideCTAs: true,
    comingSoonMessage: 'Muy pronto.',
    pausedMessage: 'Programa suspendido temporalmente.',
  },
  huli: { bookingUrl: TEST_BOOKING_URL, bookingEnabled: true, patientGuideUrl: '' },
  contact: {
    whatsappInitialMessage: 'Hola, me interesa el Programa de Consulta Médica Virtual.',
    technicalSupportMessage: '',
  },
  doctor: DOCTOR.id,
  consultation: {
    modalities: [
      { name: 'Primera consulta médica', description: 'Valoración inicial.', isVisible: true },
    ],
  },
  legal: {
    privacyNoticeUrl: '/aviso-de-privacidad',
    teleconsultationConsentUrl: 'https://imhdxein.org.mx/docs/consentimiento.pdf',
  },
  approvals: {
    doctorProfile: true,
    privacyNotice: true,
    teleconsultationConsent: true,
    bookingUrl: true,
    whatsappContact: true,
    operations: true,
    launch: true,
  },
});

type Overrides = Record<string, Record<string, unknown> | null>;

function resolve(
  overrides: Overrides & { doctorSlug?: string | null } = {},
  extra: Partial<Omit<ResolverInput, 'settings'>> = {}
) {
  const base: Record<string, unknown> = completeSettings();
  const { doctorSlug, ...groups } = overrides;
  for (const [key, value] of Object.entries(groups)) {
    base[key] = value === null ? null : { ...(base[key] as object), ...value };
  }
  if (doctorSlug !== undefined) base.doctor = doctorSlug;
  const settings = virtualConsultationSettingsSchema.parse(base);
  return resolveVirtualConsultation({
    settings,
    doctor: DOCTOR,
    activeServiceCount: 3,
    authorizedBookingHosts: [TEST_HOST],
    ...extra,
  });
}

const blockerCodes = (result: ReturnType<typeof resolve>) =>
  result.activationBlockers.map((b) => b.code);

describe('estados del programa', () => {
  test('active con configuración completa: reserva habilitada', () => {
    const r = resolve();
    assert.equal(r.status, 'active');
    assert.equal(r.effectiveStatus, 'active');
    assert.equal(r.isPagePublic, true);
    assert.equal(r.canBook, true);
    assert.equal(r.bookingHref, TEST_BOOKING_URL);
    assert.equal(r.showInNavigation, true);
    assert.equal(r.showSitewideCTAs, true);
    assert.ok(r.supportHref?.startsWith('https://wa.me/523318422251?text='));
    assert.deepEqual(r.activationBlockers, []);
    assert.deepEqual(r.warnings, []);
  });

  test('draft: nada público aunque todo esté completo y las banderas activadas', () => {
    const r = resolve({ program: { status: 'draft' } });
    assert.equal(r.effectiveStatus, 'draft');
    assert.equal(r.isPagePublic, false);
    assert.equal(r.showInNavigation, false);
    assert.equal(r.showSitewideCTAs, false);
    assert.equal(r.canBook, false);
    assert.equal(r.bookingHref, null);
    assert.equal(r.supportHref, null);
    assert.equal(r.statusMessage, '');
  });

  test('coming_soon: página informativa, sin reserva, banderas respetadas', () => {
    const r = resolve({ program: { status: 'coming_soon', showSitewideCTAs: false } });
    assert.equal(r.effectiveStatus, 'coming_soon');
    assert.equal(r.isPagePublic, true);
    assert.equal(r.canBook, false);
    assert.equal(r.bookingHref, null);
    assert.equal(r.showInNavigation, true);
    assert.equal(r.showSitewideCTAs, false);
    assert.equal(r.statusMessage, 'Muy pronto.');
    assert.ok(r.supportHref, 'WhatsApp informativo permitido si está autorizado');
  });

  test('paused: sin reserva ni captación; WhatsApp solo informativo', () => {
    const r = resolve({ program: { status: 'paused' } });
    assert.equal(r.effectiveStatus, 'paused');
    assert.equal(r.isPagePublic, true);
    assert.equal(r.canBook, false);
    assert.equal(r.bookingHref, null);
    assert.equal(r.showInNavigation, false);
    assert.equal(r.showSitewideCTAs, false);
    assert.equal(r.statusMessage, 'Programa suspendido temporalmente.');
    assert.ok(r.supportHref);
  });

  test('paused se publica aunque falten todos los datos operativos', () => {
    const settings = virtualConsultationSettingsSchema.parse({ program: { status: 'paused' } });
    const r = resolveVirtualConsultation({ settings, doctor: null, activeServiceCount: 0 });
    assert.equal(r.effectiveStatus, 'paused');
    assert.equal(r.isPagePublic, true);
    assert.equal(r.canBook, false);
    assert.equal(r.supportHref, null);
  });

  test('las banderas nunca habilitan nada por encima del estado', () => {
    const statuses: ProgramStatus[] = ['draft', 'coming_soon', 'active', 'paused'];
    for (const status of statuses) {
      for (const showInNavigation of [true, false]) {
        for (const showSitewideCTAs of [true, false]) {
          for (const bookingEnabled of [true, false]) {
            const r = resolve({
              program: { status, showInNavigation, showSitewideCTAs },
              huli: { bookingEnabled },
            });
            const label = JSON.stringify({
              status,
              showInNavigation,
              showSitewideCTAs,
              bookingEnabled,
            });
            if (r.canBook) {
              assert.equal(status, 'active', label);
              assert.equal(bookingEnabled, true, label);
              assert.ok(r.bookingHref, label);
            } else {
              assert.equal(r.bookingHref, null, label);
            }
            // active sin reserva habilitada es una activación incompleta → draft.
            const expected = status === 'active' && !bookingEnabled ? 'draft' : status;
            assert.equal(r.effectiveStatus, expected, label);
            if (expected === 'draft' || expected === 'paused') {
              assert.equal(r.showInNavigation, false, label);
              assert.equal(r.showSitewideCTAs, false, label);
            } else {
              assert.equal(r.showInNavigation, showInNavigation, label);
              assert.equal(r.showSitewideCTAs, showSitewideCTAs, label);
            }
            assert.equal(r.isPagePublic, expected !== 'draft', label);
          }
        }
      }
    }
  });
});

describe('requisitos de activación', () => {
  const expectDegraded = (r: ReturnType<typeof resolve>, code: string) => {
    assert.equal(r.status, 'active');
    assert.equal(r.effectiveStatus, 'draft', 'active con pendientes se degrada a draft');
    assert.equal(r.isPagePublic, false);
    assert.equal(r.showInNavigation, false);
    assert.equal(r.showSitewideCTAs, false);
    assert.equal(r.supportHref, null);
    assert.equal(r.canBook, false);
    assert.equal(r.bookingHref, null);
    assert.ok(
      blockerCodes(r).includes(code as never),
      `falta el bloqueo ${code}: ${blockerCodes(r)}`
    );
    assert.ok(r.warnings.some((w) => w.includes('Estado solicitado "active"')));
  };

  test('reserva no habilitada', () =>
    expectDegraded(resolve({ huli: { bookingEnabled: false } }), 'booking_disabled'));
  test('sin URL de agenda', () =>
    expectDegraded(resolve({ huli: { bookingUrl: '' } }), 'booking_url_invalid'));
  test('URL de agenda no aprobada', () =>
    expectDegraded(resolve({ approvals: { bookingUrl: false } }), 'booking_url_not_approved'));
  test('sin médico relacionado', () =>
    expectDegraded(resolve({ doctorSlug: null }, { doctor: null }), 'doctor_missing'));
  test('médico inactivo', () =>
    expectDegraded(resolve({}, { doctor: { id: DOCTOR.id, isActive: false } }), 'doctor_missing'));
  test('información profesional no aprobada', () => {
    const r = resolve({ approvals: { doctorProfile: false } });
    expectDegraded(r, 'doctor_profile_not_approved');
    assert.equal(r.showDoctorProfile, false);
  });
  test('sin aviso de privacidad', () =>
    expectDegraded(resolve({ legal: { privacyNoticeUrl: '' } }), 'privacy_notice_missing'));
  test('sin consentimiento informado', () =>
    expectDegraded(resolve({ legal: { teleconsultationConsentUrl: null } }), 'consent_missing'));
  test('documentos presentes pero no aprobados: no se enlazan', () => {
    const r = resolve({ approvals: { privacyNotice: false, teleconsultationConsent: false } });
    expectDegraded(r, 'privacy_notice_not_approved');
    assert.ok(blockerCodes(r).includes('consent_not_approved'));
    assert.equal(r.legal.privacyNoticeHref, null);
    assert.equal(r.legal.teleconsultationConsentHref, null);
  });
  test('documento con URL insegura cuenta como ausente', () =>
    expectDegraded(
      resolve({ legal: { privacyNoticeUrl: 'http://example.com/aviso' } }),
      'privacy_notice_missing'
    ));
  test('sin servicios activos', () =>
    expectDegraded(resolve({}, { activeServiceCount: 0 }), 'no_active_services'));
  test('condiciones operativas no aprobadas', () =>
    expectDegraded(resolve({ approvals: { operations: false } }), 'operations_not_approved'));
  test('sin autorización del PO', () =>
    expectDegraded(resolve({ approvals: { launch: false } }), 'launch_not_approved'));

  test('una configuración vacía acumula todos los requisitos sin habilitar nada', () => {
    const settings = virtualConsultationSettingsSchema.parse({ program: { status: 'active' } });
    const r = resolveVirtualConsultation({ settings, doctor: null, activeServiceCount: 0 });
    assert.equal(r.effectiveStatus, 'draft');
    assert.deepEqual(blockerCodes(r).sort(), [
      'booking_disabled',
      'booking_url_invalid',
      'consent_missing',
      'doctor_missing',
      'launch_not_approved',
      'no_active_services',
      'operations_not_approved',
      'privacy_notice_missing',
    ]);
  });
});

describe('validateBookingUrl', () => {
  const hosts = [TEST_HOST];
  const reason = (url: string | null | undefined, allowed = hosts) => {
    const r = validateBookingUrl(url, allowed);
    return r.ok ? 'ok' : r.reason;
  };

  test('acepta https de un dominio autorizado', () => {
    assert.equal(reason(TEST_BOOKING_URL), 'ok');
    assert.equal(reason(`https://${TEST_HOST.toUpperCase()}/x`), 'ok');
  });
  test('vacía', () => {
    assert.equal(reason(''), 'empty');
    assert.equal(reason(null), 'empty');
    assert.equal(reason('   '), 'empty');
  });
  test('mal formada', () => {
    assert.equal(reason('agenda.example.test/dr'), 'malformed');
    assert.equal(reason('https://'), 'malformed');
    assert.equal(reason('#'), 'malformed');
  });
  test('protocolo inseguro o no web', () => {
    assert.equal(reason(`http://${TEST_HOST}/dr`), 'insecure_protocol');
    assert.equal(reason('javascript:alert(1)'), 'insecure_protocol');
    assert.equal(reason('ftp://agenda.example.test/'), 'insecure_protocol');
  });
  test('credenciales incrustadas', () => {
    assert.equal(reason(`https://user:pass@${TEST_HOST}/dr`), 'embedded_credentials');
  });
  test('login profesional de Huli y otras páginas de acceso', () => {
    assert.equal(reason('https://app.huli.ai/login'), 'professional_login');
    assert.equal(reason('https://app.huli.ai/login/', ['app.huli.ai']), 'professional_login');
    assert.equal(
      reason('https://APP.HULI.AI/Login?next=/agenda', ['app.huli.ai']),
      'professional_login'
    );
    assert.equal(reason(`https://${TEST_HOST}/auth/login`), 'professional_login');
  });
  test('dominio no autorizado (y lista vacía por defecto en el código)', () => {
    assert.equal(reason('https://otro-dominio.example/agenda'), 'unauthorized_host');
    assert.equal(reason(`https://${TEST_HOST}.evil.example/x`), 'unauthorized_host');
    assert.equal(validateBookingUrl(TEST_BOOKING_URL).ok, false, 'AUTHORIZED_BOOKING_HOSTS vacío');
  });
  test('URL inválida con reserva habilitada genera advertencia y ningún enlace', () => {
    const r = resolve({ huli: { bookingUrl: 'http://agenda.example.test/x' } });
    assert.equal(r.bookingHref, null);
    assert.ok(r.warnings.some((w) => w.includes('no usa https')));
  });
});

describe('toSafePublicHref', () => {
  test('acepta rutas internas y https', () => {
    assert.equal(toSafePublicHref('/aviso-de-privacidad'), '/aviso-de-privacidad');
    assert.equal(
      toSafePublicHref('https://imhdxein.org.mx/x.pdf'),
      'https://imhdxein.org.mx/x.pdf'
    );
  });
  test('rechaza vacíos, protocolo relativo, http, javascript y credenciales', () => {
    for (const value of [
      '',
      null,
      '//evil.example',
      '/\\evil',
      'http://x.example',
      'javascript:alert(1)',
      'https://a:b@x.example',
      'aviso.pdf',
    ]) {
      assert.equal(toSafePublicHref(value), null, String(value));
    }
  });
});

describe('WhatsApp del programa (siempre el institucional)', () => {
  const institutional = `https://wa.me/${CONTACT_PHONE_E164.slice(1)}?text=`;
  test('usa el número de src/constants/contact.ts con el mensaje del programa', () => {
    const r = resolve();
    assert.ok(r.supportHref?.startsWith(institutional));
    assert.ok(r.supportHref?.includes(encodeURIComponent('Programa de Consulta Médica Virtual')));
  });
  test('un número en el singleton se ignora (ya no es configurable)', () => {
    const r = resolve({ contact: { whatsappNumber: '+52 55 0000 1111' } });
    assert.ok(r.supportHref?.startsWith(institutional));
  });
  test('sin autorización: sin enlace; WhatsApp no es requisito de reserva', () => {
    const r = resolve({ approvals: { whatsappContact: false } });
    assert.equal(r.supportHref, null);
    assert.equal(r.canBook, true);
  });
  test('autorizado pero en draft: sin enlace público', () => {
    assert.equal(resolve({ program: { status: 'draft' } }).supportHref, null);
  });
  test('mensaje inseguro: sin enlace y con advertencia', () => {
    const r = resolve({ contact: { whatsappInitialMessage: 'Mi correo es ana@example.com' } });
    assert.equal(r.supportHref, null);
    assert.ok(r.warnings.some((w) => w.includes('no es seguro')));
  });
  test('buildProgramWhatsAppUrl depende solo de la aprobación y del mensaje', () => {
    const approved = virtualConsultationSettingsSchema.parse({
      approvals: { whatsappContact: true },
    });
    const pending = virtualConsultationSettingsSchema.parse({});
    assert.ok(buildProgramWhatsAppUrl(approved, 'Hola')?.startsWith(institutional));
    assert.equal(buildProgramWhatsAppUrl(pending, 'Hola'), null);
  });
  test('mensaje de asistencia técnica opcional', () => {
    assert.equal(resolve().technicalSupportHref, null);
    const r = resolve({ contact: { technicalSupportMessage: 'Necesito ayuda para conectarme.' } });
    assert.ok(
      r.technicalSupportHref?.includes(encodeURIComponent('Necesito ayuda para conectarme.'))
    );
  });
});

describe('modalidades', () => {
  test('tarifa y duración opcionales; solo se publican las aprobadas', () => {
    const r = resolve({
      consultation: {
        modalities: [
          { name: 'Primera consulta médica', description: 'A', isVisible: true },
          {
            name: 'Seguimiento',
            description: 'B',
            durationMinutes: 30,
            price: 800,
            isVisible: true,
          },
          { name: 'Oculta', description: 'C', durationMinutes: 50, price: 1000, isVisible: false },
          { name: '', description: 'Sin nombre', isVisible: true },
        ],
      },
    });
    assert.deepEqual(r.modalities, [
      {
        name: 'Primera consulta médica',
        description: 'A',
        durationMinutes: null,
        price: null,
        currency: 'MXN',
      },
      { name: 'Seguimiento', description: 'B', durationMinutes: 30, price: 800, currency: 'MXN' },
    ]);
  });
  test('valores no válidos no se publican', () => {
    const r = resolve({
      consultation: {
        modalities: [
          { name: 'X', description: '', durationMinutes: 12.5, price: -1, isVisible: true },
        ],
      },
    });
    assert.equal(r.modalities[0].durationMinutes, null);
    assert.equal(r.modalities[0].price, null);
    assert.equal(r.warnings.filter((w) => w.includes('no válida')).length, 2);
  });
});

describe('esquema y compatibilidad', () => {
  test('un objeto vacío o con grupos nulos se lee como configuración inicial segura', () => {
    for (const input of [{}, { program: null, huli: null, approvals: null }]) {
      const s = virtualConsultationSettingsSchema.parse(input);
      assert.equal(s.program.status, 'draft');
      assert.equal(s.huli.bookingEnabled, false);
      assert.equal(s.huli.bookingUrl, null);
      assert.equal(s.safety.emergencyNumber, '911');
      assert.equal(Object.values(s.approvals).some(Boolean), false);
    }
  });
  test('valores nulos de Keystatic (url, número, fecha) se aceptan', () => {
    const s = virtualConsultationSettingsSchema.parse({
      consultation: { modalities: [{ name: 'A', durationMinutes: null, price: null }] },
      consent: { effectiveDate: null },
    });
    assert.equal(s.consultation.modalities[0].price, null);
    assert.equal(s.consent.effectiveDate, '');
  });
  test('errores estructurales sí fallan', () => {
    assert.throws(() => virtualConsultationSettingsSchema.parse({ program: { status: 'live' } }));
    assert.throws(() =>
      virtualConsultationSettingsSchema.parse({ huli: { bookingEnabled: 'yes' } })
    );
  });
  test('isAuthorizedPreviewBuild exige contexto deploy-preview, la rama y la variable', () => {
    const ok = {
      CONTEXT: 'deploy-preview',
      HEAD: PROGRAM_PREVIEW_BRANCH,
      [PROGRAM_PREVIEW_ENV_FLAG]: 'true',
    };
    assert.equal(isAuthorizedPreviewBuild(ok), true);
    assert.equal(isAuthorizedPreviewBuild({ ...ok, CONTEXT: 'production' }), false);
    assert.equal(isAuthorizedPreviewBuild({ ...ok, CONTEXT: 'branch-deploy' }), false);
    assert.equal(isAuthorizedPreviewBuild({ ...ok, HEAD: 'main' }), false);
    assert.equal(isAuthorizedPreviewBuild({ ...ok, [PROGRAM_PREVIEW_ENV_FLAG]: '1' }), false);
    assert.equal(isAuthorizedPreviewBuild({}), false);
  });
  test('shouldGenerateProgramPage: el preview autorizado genera la página en draft', () => {
    assert.equal(
      shouldGenerateProgramPage({ isPagePublic: false }, { isDev: false, isPreview: true }),
      true
    );
  });
  test('shouldGenerateProgramPage: draft solo en desarrollo local', () => {
    assert.equal(shouldGenerateProgramPage({ isPagePublic: false }, { isDev: false }), false);
    assert.equal(shouldGenerateProgramPage({ isPagePublic: false }, { isDev: true }), true);
    assert.equal(shouldGenerateProgramPage({ isPagePublic: true }, { isDev: false }), true);
  });
});

describe('contenido real del repositorio (estado inicial obligatorio)', () => {
  const root = new URL('../../', import.meta.url);
  const readJson = (path: string) => JSON.parse(readFileSync(new URL(path, root), 'utf8'));
  const settings = virtualConsultationSettingsSchema.parse(
    readJson('src/content/settings/virtual-consultation.json')
  );
  const servicesDir = new URL('src/content/virtual-services/', root);
  const services = readdirSync(servicesDir).map((file) => ({
    id: file.replace(/\.json$/, ''),
    ...JSON.parse(readFileSync(new URL(file, servicesDir), 'utf8')),
  }));

  test('programa en draft, sin agenda y solo con las aprobaciones confirmadas por el PO', () => {
    assert.equal(settings.program.status, 'draft');
    assert.equal(settings.program.showInNavigation, false);
    assert.equal(settings.program.showSitewideCTAs, false);
    assert.equal(settings.huli.bookingUrl, null);
    assert.equal(settings.huli.bookingEnabled, false);
    const rawContact = readJson('src/content/settings/virtual-consultation.json').contact;
    assert.equal('whatsappNumber' in rawContact, false, 'sin número duplicado');
    assert.equal('useInstitutionalWhatsapp' in rawContact, false);
    assert.equal(
      settings.huli.patientGuideUrl,
      'https://help.hulipractice.com/es/articles/10471819-guia-para-pacientes-como-conectarse-a-una-videoconsulta'
    );
    assert.equal(
      Object.values(settings.legal).every((v) => v === null),
      true
    );
    assert.deepEqual(
      Object.entries(settings.approvals)
        .filter(([, approved]) => approved)
        .map(([key]) => key)
        .sort(),
      ['doctorProfile', 'whatsappContact']
    );
  });

  test('médico responsable: registro existente con las tres cédulas confirmadas por el PO', () => {
    assert.equal(settings.doctor, 'dr-rodrigo-acevedo');
    const doctor = readJson(`src/content/therapists/${settings.doctor}.json`);
    assert.equal(doctor.name, 'Dr. Rodrigo Acevedo Hernández');
    assert.deepEqual(
      doctor.education.map((e: Record<string, string>) => [
        e.degree,
        e.licenseType,
        e.licenseNumber,
      ]),
      [
        ['Especialidad en Medicina Integrada', 'especialidad', '6909283'],
        ['Maestría en Nutrición Clínica', 'maestria', '13492288'],
        ['Médico Cirujano', 'profesional', '4325592'],
      ]
    );
    for (const item of doctor.education) assert.ok(LICENSE_TYPES.includes(item.licenseType));
    assert.equal('professionalLicense' in doctor, false);
  });

  test('modalidades pendientes: sin tarifa, sin duración pública y no visibles', () => {
    assert.deepEqual(
      settings.consultation.modalities.map((m) => [
        m.name,
        m.durationMinutes,
        m.price,
        m.isVisible,
      ]),
      [
        ['Primera consulta médica', null, null, false],
        ['Consulta médica de seguimiento', null, null, false],
      ]
    );
  });

  test('11 servicios precargados, inactivos, sin relaciones y con orden 1–11', () => {
    assert.equal(services.length, 11);
    assert.equal(
      services.every((s) => s.isActive === false),
      true
    );
    assert.equal(
      services.every((s) => s.relatedTherapies.length === 0),
      true
    );
    assert.deepEqual(
      services.map((s) => s.orderIndex).sort((a, b) => a - b),
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
    );
  });

  test('cada servicio usa un ícono con path definido', () => {
    for (const service of services) {
      assert.ok(VIRTUAL_SERVICE_ICON_PATHS[service.icon], `${service.id}: ${service.icon}`);
    }
  });

  test('el estado inicial resuelve a draft sin nada público', () => {
    const r = resolveVirtualConsultation({
      settings,
      doctor: { id: 'dr-rodrigo-acevedo', isActive: true },
      activeServiceCount: services.filter((s) => s.isActive).length,
    });
    assert.equal(r.effectiveStatus, 'draft');
    assert.equal(r.isPagePublic, false);
    assert.equal(r.canBook, false);
    assert.equal(r.supportHref, null);
    assert.equal(
      r.showDoctorProfile,
      true,
      'perfil aprobado; solo se ve cuando la página sea pública'
    );
    assert.equal(r.modalities.length, 0);
    assert.deepEqual(r.warnings, []);
  });
});
