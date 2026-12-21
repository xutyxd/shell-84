/**
 * Semantic color of a component.
 * `primary` mint · `secondary` lavender · `tertiary` amber · `error` coral · `neutral` chassis.
 */
export type S84Color = 'primary' | 'secondary' | 'tertiary' | 'error' | 'neutral';

/** CSS class that maps a color role onto the `--s84-c-*` variables consumed by components. */
export function s84ColorClass(color: S84Color | null | undefined): string {
  return color ? `s84-color-${color}` : '';
}
