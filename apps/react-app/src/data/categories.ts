import type { MedicineCategory } from '@medicare/shared';
import type { LucideIcon } from 'lucide-react';
import { Baby, HeartPulse, Pill, Sparkles, Stethoscope, Syringe } from 'lucide-react';

export interface Category {
  /** The API category value, so links can filter the catalogue. */
  id: MedicineCategory;
  name: string;
  description: string;
  icon: LucideIcon;
  hint: string;
}

/**
 * Placeholder category catalogue. The real taxonomy is served by the API in a
 * later module — these entries only exist so the storefront can be designed
 * and reviewed end to end.
 */
export const CATEGORIES: Category[] = [
  {
    id: 'prescription',
    name: 'Prescription medicines',
    description: 'Everyday and chronic prescriptions dispensed by licensed pharmacists.',
    icon: Pill,
    hint: 'Upload a prescription',
  },
  {
    id: 'wellness',
    name: 'Vitamins & supplements',
    description: 'Daily immunity, energy and nutrition support for the whole family.',
    icon: Sparkles,
    hint: 'Explore wellness ranges',
  },
  {
    id: 'chronic-care',
    name: 'Heart & diabetes care',
    description: 'Blood pressure, cholesterol and glucose management essentials.',
    icon: HeartPulse,
    hint: 'Monitor at home',
  },
  {
    id: 'diagnostics',
    name: 'Diagnostics & devices',
    description: 'Thermometers, glucometers and monitors you can rely on.',
    icon: Stethoscope,
    hint: 'Clinical-grade devices',
  },
  {
    id: 'first-aid',
    name: 'First aid & dressings',
    description: 'Bandages, antiseptics and wound care for every household.',
    icon: Syringe,
    hint: 'Home care essentials',
  },
  {
    id: 'baby-care',
    name: 'Baby & child care',
    description: 'Gentle, paediatric-safe products for infants and children.',
    icon: Baby,
    hint: 'Paediatric safety checked',
  },
];
