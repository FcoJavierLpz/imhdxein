import { glob } from 'astro/loaders';
import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { LICENSE_TYPES } from './lib/credentials.ts';
import { virtualConsultationSettingsSchema } from './lib/virtual-consultation.ts';

// Campos de integración con la Consulta Médica Virtual (terapias y blog). Opcionales y
// desactivados por defecto: los registros existentes no necesitan reescribirse.
const virtualConsultationCtaFields = {
  showVirtualConsultationCTA: z.boolean().optional().default(false),
  relatedVirtualService: z
    .string()
    .nullish()
    .transform((value) => value || null),
};

const therapies = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/therapies' }),
  schema: ({ image }) => z.object({
    name: z.string(),
    description: z.string(),
    durationMinutes: z.number(),
    price: z.number().nullable().optional(),
    icon: z.string(),
    image: image().optional(),
    isActive: z.boolean(),
    orderIndex: z.number(),
    ...virtualConsultationCtaFields,
  }),
});

const products = defineCollection({

  loader: glob({ pattern: '*.json', base: './src/content/products' }),
  schema: ({ image }) => z.object({
    name: z.string(),
    description: z.string(),
    price: z.number(),
    image: image().optional(),
    category: z.string(),
    benefits: z.array(z.string()).optional().default([]),
    isAvailable: z.boolean(),
    orderIndex: z.number(),
  }),
});


const therapists = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/therapists' }),
  schema: ({ image }) => z.object({
    name: z.string(),
    title: z.string(),
    specialty: z.string(),
    bio: z.string(),
    // Formación y cédulas (src/lib/credentials.ts). Vacía en los registros que no la capturan.
    education: z
      .array(
        z.object({
          degree: z.string().trim().min(1),
          institution: z.string().trim().optional().default(''),
          licenseType: z.enum(LICENSE_TYPES),
          licenseNumber: z.string().trim().optional().default(''),
        })
      )
      .optional()
      .default([]),
    image: image().optional(),
    isActive: z.boolean(),
    orderIndex: z.number(),
  }),
});

const testimonials = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/testimonials' }),
  schema: z.object({
    name: z.string(),
    text: z.string(),
    rating: z.number(),
    therapy: z.string(),
    isVisible: z.boolean(),
  }),
});

const blogPosts = defineCollection({
  loader: glob({ pattern: '*.mdoc', base: './src/content/blogPosts' }),
  schema: ({ image }) => z.object({
    title: z.string(),
    excerpt: z.string(),
    image: image(),
    author: z.string(),
    publishedAt: z.coerce.date(),
    isPublished: z.boolean(),
    audio: z
      .discriminatedUnion('discriminant', [
        z.object({ discriminant: z.literal(true), value: z.string() }),
        z.object({ discriminant: z.literal(false) }),
      ])
      .optional(),
    ...virtualConsultationCtaFields,
  }),
});

// Programa de Consulta Médica Virtual: singleton de configuración (un único archivo JSON) y
// catálogo de servicios virtuales, independiente de las terapias presenciales.
const virtualConsultationSettings = defineCollection({
  loader: glob({ pattern: 'virtual-consultation.json', base: './src/content/settings' }),
  schema: virtualConsultationSettingsSchema,
});

const virtualServices = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/virtual-services' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    icon: z.string(),
    relatedTherapies: z.array(z.string()).optional().default([]),
    isActive: z.boolean(),
    orderIndex: z.number(),
  }),
});

export const collections = {
  therapies,
  products,
  therapists,
  testimonials,
  blogPosts,
  virtualConsultationSettings,
  virtualServices,
};
