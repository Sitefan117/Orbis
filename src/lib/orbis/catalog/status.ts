export const statusLabels = {
  available: 'Disponible',
  development: 'En développement',
  prototype: 'Prototype'
} as const;

export type CatalogStatus = keyof typeof statusLabels;

export const statusFilters = [
  { value: 'ALL', label: 'Tous les statuts' },
  { value: 'available', label: statusLabels.available },
  { value: 'development', label: statusLabels.development },
  { value: 'prototype', label: statusLabels.prototype }
] as const;
