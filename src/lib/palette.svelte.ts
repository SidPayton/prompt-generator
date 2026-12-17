/**
 * Die Suche (⌘K) als gemeinsamer Zustand, damit jede Ansicht sie öffnen kann.
 * `neu`: nur Fälle und Vorlagen, um daraus einen neuen Prompt zu bauen.
 */
export type PaletteModus = 'alles' | 'neu';

export const palette = $state<{ modus: PaletteModus | null }>({ modus: null });

export const sucheOeffnen = (modus: PaletteModus = 'alles') => (palette.modus = modus);
export const sucheSchliessen = () => (palette.modus = null);
