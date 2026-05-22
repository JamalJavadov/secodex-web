export type Tone = 'teal' | 'cobalt' | 'copper' | 'steel' | 'risk';

export const toneClass: Record<Tone, string> = {
  teal: 'border-atlas-primary text-atlas-primary before:bg-atlas-primary',
  cobalt: 'border-atlas-secondary text-atlas-secondary before:bg-atlas-secondary',
  copper: 'border-atlas-tertiary text-atlas-tertiary before:bg-atlas-tertiary',
  steel: 'border-atlas-outline text-atlas-outline before:bg-atlas-outline',
  risk: 'border-atlas-error text-atlas-error before:bg-atlas-error',
};

export function tone(value: string) {
  return toneClass[value as Tone];
}
