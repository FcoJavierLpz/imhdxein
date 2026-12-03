/**
 * Lectura del Programa de Consulta Médica Virtual desde Astro Content Collections.
 *
 * Puntos de entrada:
 * - `getVirtualConsultation()`: estado efectivo público (menú, CTAs del sitio, reserva…).
 * - `getVirtualConsultationPage({ review })`: modelo mínimo para la página /consulta-virtual.
 *
 * Lee el singleton, el registro del médico responsable y los servicios virtuales, y delega las
 * reglas en lógica pura probada (virtual-consultation.ts y virtual-consultation-page.ts).
 */

import { type CollectionEntry, getCollection, getEntry } from 'astro:content';
import type { ImageMetadata } from 'astro';
import { toTitleCase } from './text.ts';
import {
  type ResolvedVirtualConsultation,
  resolveVirtualConsultation,
  VIRTUAL_CONSULTATION_SETTINGS_ID,
  type VirtualConsultationSettings,
} from './virtual-consultation.ts';
import {
  buildVirtualConsultationPage,
  type VirtualConsultationPageModel,
} from './virtual-consultation-page.ts';

export interface VirtualConsultationProgram extends ResolvedVirtualConsultation {
  settings: VirtualConsultationSettings;
  /** Registro existente del médico (colección therapists) solo si su perfil está aprobado. */
  doctor: CollectionEntry<'therapists'> | null;
  /** Servicios activos ordenados por orderIndex. */
  services: CollectionEntry<'virtualServices'>[];
}

let cached: Promise<VirtualConsultationProgram> | undefined;

/**
 * Se resuelve una sola vez por build (las advertencias aparecen una vez en el log). En
 * desarrollo se relee en cada petición para reflejar al momento lo editado en Keystatic.
 */
export const getVirtualConsultation = (): Promise<VirtualConsultationProgram> => {
  if (import.meta.env.DEV) return load();
  cached ??= load();
  return cached;
};

/**
 * Modelo de la página. `review` (solo `import.meta.env.DEV`) muestra también lo pendiente de
 * validación; en producción solo lo autorizado. Ver virtual-consultation-page.ts.
 */
export async function getVirtualConsultationPage({
  review,
  preview = false,
  allowBooking = false,
}: {
  review: boolean;
  /** Permiso de entorno para reservas reales (solo producción; ver resolveProgramRenderMode). */
  allowBooking?: boolean;
  /** Deploy Preview autorizado para el PO (implica review): avisos breves, sin detalle técnico. */
  preview?: boolean;
}): Promise<VirtualConsultationPageModel<ImageMetadata>> {
  const program = await getVirtualConsultation();
  const services = review ? await getCollection('virtualServices') : program.services;
  const doctorEntry = program.doctorId ? await getEntry('therapists', program.doctorId) : undefined;

  return buildVirtualConsultationPage({
    program,
    settings: program.settings,
    services: services.map(({ id, data }) => ({ id, ...data })),
    doctor: doctorEntry
      ? {
          id: doctorEntry.id,
          name: toTitleCase(doctorEntry.data.name),
          title: toTitleCase(doctorEntry.data.title),
          specialty: toTitleCase(doctorEntry.data.specialty),
          bio: doctorEntry.data.bio,
          image: doctorEntry.data.image,
          education: doctorEntry.data.education,
          isActive: doctorEntry.data.isActive,
        }
      : null,
    review,
    preview,
    allowBooking,
  });
}

async function load(): Promise<VirtualConsultationProgram> {
  const entry = await getEntry('virtualConsultationSettings', VIRTUAL_CONSULTATION_SETTINGS_ID);
  if (!entry) {
    // Error estructural: sin el archivo de configuración no hay forma segura de decidir.
    throw new Error(
      `[consulta-virtual] Falta src/content/settings/${VIRTUAL_CONSULTATION_SETTINGS_ID}.json`
    );
  }
  const settings = entry.data;
  const warnings: string[] = [];

  const doctorEntry = settings.doctor ? await getEntry('therapists', settings.doctor) : undefined;
  if (settings.doctor && !doctorEntry) {
    warnings.push(
      `El médico relacionado "${settings.doctor}" no existe en la colección therapists.`
    );
  }

  const services = (await getCollection('virtualServices', ({ data }) => data.isActive)).sort(
    (a, b) => a.data.orderIndex - b.data.orderIndex
  );

  const resolved = resolveVirtualConsultation({
    settings,
    doctor: doctorEntry ? { id: doctorEntry.id, isActive: doctorEntry.data.isActive } : null,
    activeServiceCount: services.length,
  });

  for (const warning of [...warnings, ...resolved.warnings]) {
    console.warn(`[consulta-virtual] ${warning}`);
  }

  return {
    ...resolved,
    settings,
    doctor: resolved.showDoctorProfile && doctorEntry ? doctorEntry : null,
    services,
  };
}
