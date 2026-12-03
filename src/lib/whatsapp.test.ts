import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { buildWhatsAppUrl, isSafePrefilledMessage, normalizeWhatsAppNumber } from './whatsapp.ts';

describe('normalizeWhatsAppNumber', () => {
  test('acepta formato internacional con espacios, guiones y paréntesis', () => {
    assert.deepEqual(normalizeWhatsAppNumber('+52 (33) 1842-2251'), {
      ok: true,
      digits: '523318422251',
    });
    assert.deepEqual(normalizeWhatsAppNumber('0052 33 1842 2251'), {
      ok: true,
      digits: '523318422251',
    });
  });

  test('ausencia de número', () => {
    for (const value of [undefined, null, '', '   ']) {
      assert.deepEqual(normalizeWhatsAppNumber(value), { ok: false, reason: 'empty' });
    }
  });

  test('rechaza números sin prefijo internacional', () => {
    assert.deepEqual(normalizeWhatsAppNumber('33 1842 2251'), {
      ok: false,
      reason: 'missing_country_code',
    });
  });

  test('rechaza formatos y longitudes inválidos', () => {
    assert.equal(normalizeWhatsAppNumber('+52 33 abc 2251').ok, false);
    assert.equal(normalizeWhatsAppNumber('wa.me/523318422251').ok, false);
    assert.deepEqual(normalizeWhatsAppNumber('+52 123'), { ok: false, reason: 'invalid_length' });
    assert.deepEqual(normalizeWhatsAppNumber('+1234567890123456'), {
      ok: false,
      reason: 'invalid_length',
    });
    assert.deepEqual(normalizeWhatsAppNumber('+0 52 3318422251'), {
      ok: false,
      reason: 'invalid_format',
    });
  });

  test('rechaza números ficticios evidentes', () => {
    for (const value of ['+52 0000000000', '+52 1234567890', '+52 33 1111 1111', '+1 9876543210']) {
      assert.deepEqual(normalizeWhatsAppNumber(value), { ok: false, reason: 'fictitious' }, value);
    }
  });
});

describe('buildWhatsAppUrl', () => {
  const message =
    'Hola, me interesa el Programa de Consulta Médica Virtual del Instituto DXEIN. Me gustaría conocer los servicios disponibles y recibir información para agendar una consulta. Gracias.';

  test('codifica correctamente el mensaje (acentos, comas, espacios, signos)', () => {
    const url = buildWhatsAppUrl('+52 33 1842 2251', message);
    assert.equal(url, `https://wa.me/523318422251?text=${encodeURIComponent(message)}`);
    assert.ok(url?.includes('M%C3%A9dica'));
    assert.equal(new URL(url!).searchParams.get('text'), message);
  });

  test('caracteres reservados no rompen la URL', () => {
    const url = buildWhatsAppUrl('+52 33 1842 2251', '¿Horarios & costos? #virtual 50% = sí');
    assert.equal(new URL(url!).searchParams.get('text'), '¿Horarios & costos? #virtual 50% = sí');
    assert.equal(new URL(url!).hash, '');
  });

  test('sin mensaje devuelve el enlace sin texto', () => {
    assert.equal(buildWhatsAppUrl('+523318422251'), 'https://wa.me/523318422251');
    assert.equal(buildWhatsAppUrl('+523318422251', '   '), 'https://wa.me/523318422251');
  });

  test('número ausente o inválido → null (nunca un enlace de relleno)', () => {
    assert.equal(buildWhatsAppUrl('', message), null);
    assert.equal(buildWhatsAppUrl(null, message), null);
    assert.equal(buildWhatsAppUrl('3318422251', message), null);
  });

  test('mensaje con datos personales o demasiado largo → null', () => {
    const phone = '+523318422251';
    assert.equal(buildWhatsAppUrl(phone, 'Mi correo es paciente@example.com'), null);
    assert.equal(buildWhatsAppUrl(phone, 'Mi CURP es GODE561231HDFRRN09'), null);
    assert.equal(buildWhatsAppUrl(phone, 'Llámenme al 33 1234 5678'), null);
    assert.equal(buildWhatsAppUrl(phone, 'a'.repeat(501)), null);
  });
});

describe('isSafePrefilledMessage', () => {
  test('acepta el mensaje de captación aprobado', () => {
    assert.equal(
      isSafePrefilledMessage(
        'Hola, me interesa el Programa de Consulta Médica Virtual del Instituto DXEIN. Gracias.'
      ),
      true
    );
  });
});
