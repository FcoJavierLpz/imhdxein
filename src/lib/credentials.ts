/**
 * Formación académica y cédulas de los profesionales (colección `therapists`).
 *
 * Fuente única: el campo `education` de cada registro (p. ej.
 * src/content/therapists/dr-rodrigo-acevedo.json). Nosotros y la Consulta Médica Virtual leen
 * de ahí; ningún componente escribe cédulas a mano. Lógica pura (sin `astro:*`).
 *
 * Cada cédula conserva su tipo: la de Médico Cirujano es la cédula profesional, la de la
 * especialidad es la cédula de especialidad y la de la maestría es la cédula de maestría.
 * No se intercambian ni se resumen en una sola.
 *
 * Sin dependencias: también lo importa keystatic.config.ts (bundle del panel).
 */
export const LICENSE_TYPES = ['profesional', 'especialidad', 'maestria'] as const;
export type LicenseType = (typeof LICENSE_TYPES)[number];

export const LICENSE_TYPE_LABELS: Record<LicenseType, { label: string; short: string }> = {
  profesional: { label: 'Cédula profesional', short: 'Céd.' },
  especialidad: { label: 'Cédula de especialidad', short: 'Céd. Esp.' },
  maestria: { label: 'Cédula de maestría', short: 'Céd.' },
};

/** Forma validada por el esquema de `therapists` (src/content.config.ts). */
export interface EducationItem {
  /** Título tal como se acredita (p. ej. «Especialidad en Medicina Integrada»). */
  degree: string;
  institution: string;
  licenseType: LicenseType;
  /** Solo el número confirmado; vacío = no se muestra cédula para este título. */
  licenseNumber: string;
}

export interface PublicEducationItem {
  degree: string;
  institution: string;
  /** null si el título no tiene cédula capturada. */
  license: { type: LicenseType; label: string; short: string; number: string } | null;
}

export function toPublicEducation(items: readonly EducationItem[]): PublicEducationItem[] {
  return items.map(({ degree, institution, licenseType, licenseNumber }) => ({
    degree,
    institution,
    license: licenseNumber
      ? { type: licenseType, ...LICENSE_TYPE_LABELS[licenseType], number: licenseNumber }
      : null,
  }));
}
