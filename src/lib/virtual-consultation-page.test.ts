import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import {
  PROGRAM_PREVIEW_BRANCH,
  PROGRAM_PREVIEW_ENV_FLAG,
  resolveProgramRenderMode,
  resolveVirtualConsultation,
  virtualConsultationSettingsSchema,
} from './virtual-consultation.ts';
import {
  buildVirtualConsultationPage,
  CONSENT_SECTION_HASH,
  resolveBookingFlow,
} from './virtual-consultation-page.ts';

const services = [
  { id: 'b', title: 'B', description: 'b', icon: 'Sun', isActive: false, orderIndex: 2 },
  { id: 'a', title: 'A', description: 'a', icon: 'Leaf', isActive: true, orderIndex: 1 },
  { id: 'c', title: 'C', description: 'c', icon: 'Users', isActive: false, orderIndex: 3 },
];
const doctor = {
  id: 'dr-rodrigo-acevedo',
  name: 'Dr. Rodrigo Acevedo Hernández',
  title: 'Director y Fundador',
  specialty: 'Medicina Integrativa y Holística',
  bio: 'Semblanza',
  image: 'foto',
  education: [
    {
      degree: 'Especialidad en Medicina Integrada',
      institution: 'Hospital General de Occidente · Universidad de Guadalajara',
      licenseType: 'especialidad' as const,
      licenseNumber: '6909283',
    },
    {
      degree: 'Maestría en Nutrición Clínica',
      institution: 'Universidad del Valle de México',
      licenseType: 'maestria' as const,
      licenseNumber: '13492288',
    },
    {
      degree: 'Médico Cirujano',
      institution: 'Universidad Autónoma "Benito Juárez" de Oaxaca',
      licenseType: 'profesional' as const,
      licenseNumber: '4325592',
    },
    {
      degree: 'Diplomado sin cédula',
      institution: '',
      licenseType: 'profesional' as const,
      licenseNumber: '',
    },
  ],
  isActive: true,
};

function build(
  review: boolean,
  raw: Record<string, unknown> = {},
  options: { authorizedBookingHosts?: string[]; preview?: boolean } = {}
) {
  const settings = virtualConsultationSettingsSchema.parse({
    doctor: doctor.id,
    consultation: {
      availableHours: 'Lunes a viernes',
      timezone: 'America/Mexico_City',
      modalities: [
        { name: 'Primera consulta médica', description: 'x', isVisible: false },
        { name: 'Consulta médica de seguimiento', description: 'y', isVisible: false },
      ],
    },
    ...raw,
  });
  const program = resolveVirtualConsultation({
    settings,
    doctor: { id: doctor.id, isActive: true },
    activeServiceCount: services.filter((s) => s.isActive).length,
    authorizedBookingHosts: options.authorizedBookingHosts,
  });
  return buildVirtualConsultationPage({
    program,
    settings,
    services,
    doctor,
    review,
    preview: options.preview,
  });
}

describe('modelo de página: revisión local frente a público', () => {
  test('revisión local (draft): muestra todo lo pendiente marcado, sin inventar enlaces', () => {
    const page = build(true);
    assert.equal(page.review, true);
    assert.equal(page.effectiveStatus, 'draft');
    assert.deepEqual(
      page.services.map((s) => [s.id, s.pending]),
      [
        ['a', false],
        ['b', true],
        ['c', true],
      ]
    );
    assert.equal(page.doctor?.id, doctor.id);
    assert.equal(page.doctor?.pending, true);
    assert.deepEqual(
      page.modalities.map((m) => [m.name, m.pending, m.durationMinutes, m.price]),
      [
        ['Primera consulta médica', true, null, null],
        ['Consulta médica de seguimiento', true, null, null],
      ]
    );
    assert.deepEqual(
      [page.booking.ctaHref, page.booking.agendaHref, page.supportHref],
      [null, null, null]
    );
    assert.equal(page.privacyNoticeHref, null);
    assert.equal(page.consentDocument.href, null);
    assert.equal(page.consentDocument.pending, true);
    assert.equal(page.schedule.hours, 'Lunes a viernes');
    assert.equal(page.schedule.pending, true);
    assert.ok(page.pendingRequirements.length > 0);
  });

  test('público: solo lo autorizado', () => {
    const page = build(false, { program: { status: 'coming_soon' } });
    assert.equal(page.review, false);
    assert.deepEqual(
      page.services.map((s) => s.id),
      ['a']
    );
    assert.equal(page.doctor, null, 'perfil sin aprobar no se publica');
    assert.deepEqual(page.modalities, [], 'modalidades no visibles no se publican');
    assert.equal(page.schedule.hours, '', 'horarios sin aprobación operativa no se publican');
    assert.deepEqual(page.pendingRequirements, []);
  });

  test('público con aprobaciones: médico, modalidades y horarios', () => {
    const page = build(false, {
      program: { status: 'coming_soon' },
      approvals: { doctorProfile: true, operations: true },
      consultation: {
        availableHours: 'Lunes a viernes',
        modalities: [
          { name: 'Consulta Médica Integrativa Virtual', description: 'z', isVisible: true },
        ],
      },
    });
    assert.equal(page.doctor?.pending, false);
    assert.equal(page.modalities.length, 1, 'funciona con una sola modalidad');
    assert.equal(page.modalities[0].pending, false);
    assert.equal(page.schedule.hours, 'Lunes a viernes');
  });

  test('el modelo no expone el singleton ni aprobaciones internas', () => {
    const page = build(true) as unknown as Record<string, unknown>;
    for (const key of ['settings', 'approvals', 'huli', 'contact', 'legal', 'consent']) {
      assert.equal(key in page, false, key);
    }
    assert.equal('isActive' in (page.doctor as object), false);
  });

  test('formación: cada cédula conserva su tipo y un título sin cédula no muestra número', () => {
    const page = build(true);
    assert.deepEqual(
      page.doctor?.education.map((e) => [
        e.degree,
        e.license?.label ?? null,
        e.license?.number ?? null,
      ]),
      [
        ['Especialidad en Medicina Integrada', 'Cédula de especialidad', '6909283'],
        ['Maestría en Nutrición Clínica', 'Cédula de maestría', '13492288'],
        ['Médico Cirujano', 'Cédula profesional', '4325592'],
        ['Diplomado sin cédula', null, null],
      ]
    );
  });

  test('WhatsApp en revisión: enlace real institucional si está autorizado, también en draft', () => {
    const page = build(true, {
      contact: { whatsappInitialMessage: 'Hola, me interesa el programa.' },
      approvals: { whatsappContact: true },
    });
    assert.ok(page.supportHref?.startsWith('https://wa.me/523318422251?text='));
    assert.equal(page.floatingWhatsAppMessage, 'Hola, me interesa el programa.');
    assert.equal(page.booking.ctaHref, null, 'la agenda sigue deshabilitada');
  });
  test('WhatsApp público: en draft nunca; sin autorización tampoco en revisión', () => {
    const approvals = { whatsappContact: true };
    const contact = { whatsappInitialMessage: 'Hola' };
    assert.equal(build(false, { approvals, contact }).supportHref, null);
    assert.ok(build(false, { program: { status: 'coming_soon' }, approvals, contact }).supportHref);
    const pending = build(true, { contact });
    assert.equal(pending.supportHref, null);
    assert.equal(pending.floatingWhatsAppMessage, null);
  });

  test('público: aviso de privacidad y consentimiento solo con aprobación', () => {
    const legal = {
      privacyNoticeUrl: '/aviso-de-privacidad',
      teleconsultationConsentUrl: 'https://imhdxein.org.mx/consentimiento.pdf',
    };
    const pending = build(false, { program: { status: 'coming_soon' }, legal });
    assert.equal(pending.privacyNoticeHref, null);
    assert.equal(pending.consentDocument.href, null);
    const approved = build(false, {
      program: { status: 'coming_soon' },
      legal,
      approvals: { privacyNotice: true, teleconsultationConsent: true },
      consent: { documentVersion: '1.0', instructions: 'Firma por el enlace.' },
    });
    assert.equal(approved.privacyNoticeHref, '/aviso-de-privacidad');
    assert.equal(approved.consentDocument.href, legal.teleconsultationConsentUrl);
    assert.equal(approved.consentDocument.version, '1.0');
    assert.equal(approved.booking.ctaHref, null, 'próximamente: sin reserva');
  });
});

describe('flujo centralizado de reserva', () => {
  test('sin agenda no hay destino', () => {
    assert.deepEqual(
      resolveBookingFlow({ bookingHref: null, consentHref: 'https://x.test/c.pdf' }),
      {
        ctaHref: null,
        external: false,
        agendaHref: null,
      }
    );
  });
  test('sin consentimiento aprobado no hay reserva, aunque exista agenda', () => {
    assert.equal(
      resolveBookingFlow({ bookingHref: 'https://agenda.test/dr', consentHref: null }).ctaHref,
      null
    );
  });
  test('con agenda y consentimiento: los CTAs llevan primero al consentimiento', () => {
    assert.deepEqual(
      resolveBookingFlow({
        bookingHref: 'https://agenda.test/dr',
        consentHref: 'https://x.test/c.pdf',
      }),
      { ctaHref: CONSENT_SECTION_HASH, external: false, agendaHref: 'https://agenda.test/dr' }
    );
  });
});

describe('reserva deshabilitada en cualquier vista de revisión', () => {
  /** Configuración sintética con TODOS los requisitos de activación cumplidos (dominio ficticio). */
  const TEST_HOST = 'agenda.example.test';
  const activeComplete = {
    program: { status: 'active' },
    huli: {
      bookingUrl: `https://${TEST_HOST}/dr`,
      bookingEnabled: true,
      patientGuideUrl: 'https://help.hulipractice.com/es/articles/guia',
    },
    contact: { whatsappInitialMessage: 'Hola, me interesa el programa.' },
    legal: {
      privacyNoticeUrl: '/aviso-de-privacidad',
      teleconsultationConsentUrl: 'https://imhdxein.org.mx/consentimiento.pdf',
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
  };
  const servicesActive = services.map((s) => ({ ...s, isActive: true }));
  const buildActive = (review: boolean, preview = false, allowBooking = !review) => {
    const settings = virtualConsultationSettingsSchema.parse({
      doctor: doctor.id,
      ...activeComplete,
    });
    const program = resolveVirtualConsultation({
      settings,
      doctor: { id: doctor.id, isActive: true },
      activeServiceCount: servicesActive.length,
      authorizedBookingHosts: [TEST_HOST],
    });
    return {
      program,
      page: buildVirtualConsultationPage({
        program,
        settings,
        services: servicesActive,
        doctor,
        review,
        preview,
        allowBooking,
      }),
    };
  };

  test('control: en público, active completo sí genera el flujo de reserva', () => {
    const { program, page } = buildActive(false);
    assert.equal(program.effectiveStatus, 'active');
    assert.equal(page.booking.ctaHref, CONSENT_SECTION_HASH);
    assert.equal(page.booking.agendaHref, `https://${TEST_HOST}/dr`);
  });

  for (const [name, preview] of [
    ['revisión local', false],
    ['preview del PO', true],
  ] as const) {
    test(`${name}: sin enlaces de agenda ni login; WhatsApp y guía siguen funcionando`, () => {
      const { page } = buildActive(true, preview);
      assert.equal(page.booking.ctaHref, null);
      assert.equal(page.booking.agendaHref, null);
      assert.equal(page.booking.external, false);
      assert.equal(page.preview, preview);
      const serialized = JSON.stringify(page);
      assert.equal(serialized.includes(TEST_HOST), false, 'ningún enlace a la agenda');
      assert.equal(serialized.includes('app.huli.ai'), false, 'ningún enlace al login profesional');
      assert.ok(page.supportHref?.startsWith('https://wa.me/523318422251?text='));
      assert.equal(page.patientGuideHref, 'https://help.hulipractice.com/es/articles/guia');
    });
  }
});

describe('permiso de reserva por entorno (independiente del permiso de ver el borrador)', () => {
  const TEST_HOST = 'agenda.example.test';
  const settings = virtualConsultationSettingsSchema.parse({
    doctor: doctor.id,
    program: { status: 'active' },
    huli: {
      bookingUrl: `https://${TEST_HOST}/dr`,
      bookingEnabled: true,
      patientGuideUrl: 'https://help.hulipractice.com/es/articles/guia',
    },
    contact: { whatsappInitialMessage: 'Hola, me interesa el programa.' },
    legal: {
      privacyNoticeUrl: '/aviso-de-privacidad',
      teleconsultationConsentUrl: 'https://imhdxein.org.mx/consentimiento.pdf',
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
  const servicesActive = services.map((s) => ({ ...s, isActive: true }));
  const program = resolveVirtualConsultation({
    settings,
    doctor: { id: doctor.id, isActive: true },
    activeServiceCount: servicesActive.length,
    authorizedBookingHosts: [TEST_HOST],
  });
  const render = (env: Record<string, string | undefined>, isDev = false) => {
    const mode = resolveProgramRenderMode(env, { isDev });
    return {
      mode,
      page: buildVirtualConsultationPage({
        program,
        settings,
        services: servicesActive,
        doctor,
        ...mode,
      }),
    };
  };
  const assertNoBooking = (page: ReturnType<typeof render>['page']) => {
    assert.equal(page.booking.ctaHref, null);
    assert.equal(page.booking.agendaHref, null);
    const serialized = JSON.stringify(page);
    assert.equal(serialized.includes(TEST_HOST), false, 'ningún enlace directo a la agenda');
    assert.equal(serialized.includes(CONSENT_SECTION_HASH), false, 'ningún CTA de reserva');
    assert.equal(serialized.includes('huli.ai'), false, 'ningún enlace al login profesional');
    assert.ok(page.supportHref?.startsWith('https://wa.me/523318422251?text='));
    assert.equal(page.patientGuideHref, 'https://help.hulipractice.com/es/articles/guia');
  };

  test('el programa sintético está active con todos los requisitos', () => {
    assert.equal(program.effectiveStatus, 'active');
    assert.equal(program.bookingHref, `https://${TEST_HOST}/dr`);
  });

  test('producción (CONTEXT=production): reserva disponible', () => {
    const { mode, page } = render({ CONTEXT: 'production', HEAD: 'main' });
    assert.deepEqual(mode, { review: false, preview: false, allowBooking: true });
    assert.equal(page.booking.ctaHref, CONSENT_SECTION_HASH);
    assert.equal(page.booking.agendaHref, `https://${TEST_HOST}/dr`);
  });

  test('desarrollo local: reserva deshabilitada (incluso con CONTEXT=production)', () => {
    const { mode, page } = render({ CONTEXT: 'production' }, true);
    assert.equal(mode.allowBooking, false);
    assertNoBooking(page);
  });

  test('Deploy Preview autorizado: reserva deshabilitada', () => {
    const { mode, page } = render({
      CONTEXT: 'deploy-preview',
      HEAD: PROGRAM_PREVIEW_BRANCH,
      [PROGRAM_PREVIEW_ENV_FLAG]: 'true',
    });
    assert.deepEqual(mode, { review: true, preview: true, allowBooking: false });
    assertNoBooking(page);
  });

  test('Deploy Preview de otra rama: reserva deshabilitada y sin borrador', () => {
    const { mode, page } = render({
      CONTEXT: 'deploy-preview',
      HEAD: 'otra-rama',
      [PROGRAM_PREVIEW_ENV_FLAG]: 'true',
    });
    assert.deepEqual(mode, { review: false, preview: false, allowBooking: false });
    assertNoBooking(page);
  });

  test('Deploy Preview sin la bandera de revisión: reserva deshabilitada y sin borrador', () => {
    const { mode, page } = render({ CONTEXT: 'deploy-preview', HEAD: PROGRAM_PREVIEW_BRANCH });
    assert.deepEqual(mode, { review: false, preview: false, allowBooking: false });
    assertNoBooking(page);
  });

  test('otros contextos (branch-deploy, build sin CONTEXT): reserva deshabilitada', () => {
    assertNoBooking(render({ CONTEXT: 'branch-deploy', HEAD: 'x' }).page);
    assertNoBooking(render({}).page);
  });
});
