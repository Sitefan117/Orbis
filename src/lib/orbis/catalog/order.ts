export interface CatalogDates {
  /** First documented appearance in the catalogue. Dates use YYYY-MM-DD. */
  releaseDate?: string;
  /** Last documented change to the resource itself. */
  updatedDate?: string;
}

export const catalogSortOptions = [
  { value: 'catalogue', label: 'Ordre du catalogue' },
  { value: 'sortie', label: 'Date de sortie' },
  { value: 'mise-a-jour', label: 'Dernière mise à jour' },
  { value: 'titre', label: 'Titre (A–Z)' }
] as const;

export type CatalogSort = (typeof catalogSortOptions)[number]['value'];

const frenchTitles = new Intl.Collator('fr-CH', { sensitivity: 'base', numeric: true });

export function sortCatalog<T extends CatalogDates & { title: string }>(entries: T[], order: CatalogSort): T[] {
  if (order === 'catalogue') return entries;

  return [...entries].sort((first, second) => {
    if (order !== 'titre') {
      const field = order === 'sortie' ? 'releaseDate' : 'updatedDate';
      const firstDate = first[field] ?? '';
      const secondDate = second[field] ?? '';
      if (firstDate !== secondDate) return secondDate > firstDate ? 1 : -1;
    }
    return frenchTitles.compare(first.title, second.title);
  });
}
