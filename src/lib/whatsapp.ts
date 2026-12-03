/**
 * Constructor único de enlaces de WhatsApp (wa.me).
 *
 * Lógica pura, sin dependencias de Astro, para poder probarla con `node --test`.
 * Devuelve `null` en lugar de un enlace cuando el número o el mensaje no son aceptables: los
 * componentes deben ocultar el CTA ante `null`, nunca sustituirlo por `#` ni por otro número.
 *
 * Nota: los consumidores existentes de wa.me (WhatsAppButton, TherapyHelpBanner,
 * productos/[slug], terapeutas/[slug]) se migrarán a este helper en el Módulo 4.
 */

export type WhatsAppNumberResult =
  | { ok: true; digits: string }
  | {
      ok: false;
      reason: 'empty' | 'missing_country_code' | 'invalid_format' | 'invalid_length' | 'fictitious';
    };

/** E.164: hasta 15 dígitos incluyendo el código de país. 8 es el mínimo realista con código. */
const MIN_DIGITS = 8;
const MAX_DIGITS = 15;

/** Longitud máxima de un mensaje precargado: es un saludo administrativo, no un formulario. */
export const WHATSAPP_MESSAGE_MAX_LENGTH = 500;

/**
 * Normaliza un número en formato internacional (+52 33 1234 5678, 0052-33-…) a solo dígitos.
 * Exige el prefijo internacional (+ o 00) para no confundir un número local con un código de
 * país (p. ej. un número de Guadalajara escrito sin +52 empezaría por "33", el código de Francia).
 */
export function normalizeWhatsAppNumber(raw: string | null | undefined): WhatsAppNumberResult {
  const value = (raw ?? '').trim();
  if (!value) return { ok: false, reason: 'empty' };
  if (!/^(\+|00)[\d\s().-]+$/.test(value)) {
    return /^[\d\s().-]+$/.test(value)
      ? { ok: false, reason: 'missing_country_code' }
      : { ok: false, reason: 'invalid_format' };
  }

  const digits = value.replace(/^00/, '').replace(/\D/g, '');
  if (digits.length < MIN_DIGITS || digits.length > MAX_DIGITS) {
    return { ok: false, reason: 'invalid_length' };
  }
  // Ningún código de país empieza por 0.
  if (digits.startsWith('0')) return { ok: false, reason: 'invalid_format' };
  if (looksFictitious(digits)) return { ok: false, reason: 'fictitious' };

  return { ok: true, digits };
}

/** Patrones típicos de números de relleno: 0000000, 1234567890, 9876543210… */
function looksFictitious(digits: string): boolean {
  if (/(\d)\1{6,}$/.test(digits)) return true;
  return ['0123456789', '1234567890', '9876543210'].some((sequence) => digits.includes(sequence));
}

/**
 * Un mensaje precargado solo debe contener texto administrativo. Se rechazan mensajes largos o
 * que parezcan llevar datos personales (correo, CURP o secuencias largas de dígitos como
 * teléfonos o identificadores). Es una barrera de seguridad, no un filtro clínico: los mensajes
 * del programa son textos fijos de configuración y nunca deben construirse con datos del paciente.
 */
export function isSafePrefilledMessage(message: string): boolean {
  if (message.length > WHATSAPP_MESSAGE_MAX_LENGTH) return false;
  if (/[^\s@]+@[^\s@]+\.[^\s@]+/.test(message)) return false;
  if (/[A-Z]{4}\d{6}[HMX][A-Z]{5}[A-Z\d]\d/i.test(message)) return false;
  if (/\d[\d\s.-]{6,}\d/.test(message)) return false;
  return true;
}

/**
 * Enlace https://wa.me/<dígitos>?text=<mensaje codificado>, o `null` si el número no es válido
 * o el mensaje no es seguro. Un mensaje vacío produce el enlace sin texto precargado.
 */
export function buildWhatsAppUrl(
  phone: string | null | undefined,
  message?: string | null
): string | null {
  const number = normalizeWhatsAppNumber(phone);
  if (!number.ok) return null;

  const text = (message ?? '').trim();
  if (!text) return `https://wa.me/${number.digits}`;
  if (!isSafePrefilledMessage(text)) return null;

  return `https://wa.me/${number.digits}?text=${encodeURIComponent(text)}`;
}
