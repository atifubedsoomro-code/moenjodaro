export type Lang = 'en' | 'ur';

export type RoutePath = '/' | '/history' | '/museum' | '/architecture';

export type TimeOfDayMode = 0 | 1 | 2 | 3; // 0: Auto, 1: Day, 2: Dusk, 3: Night

export interface ChapterStop {
  camPos: [number, number, number];
  target: [number, number, number];
  era: number;
  lighting?: 'day' | 'dusk' | 'night' | 'dawn';
  rain?: number;
  sand?: number;
  scan?: boolean;
  en: string;
  ur: string;
  sayEn: string;
  sayUr: string;
}

export interface InspectableContent {
  kicker: string;
  title: string;
  sub: string;
  era: string;
  def: string;
  story: string;
  finds: string[];
}

export interface InspectableItem {
  id: string;
  stop: number;
  anchor: [number, number, number];
  camPos: [number, number, number];
  camTarget: [number, number, number];
  box: [number, number, number];
  radius: number;
  eraPref?: number;
  mapPos: [number, number]; // World XZ for real map pins
  en: InspectableContent;
  ur: InspectableContent;
}

export interface MuseumArtifact {
  id: string;
  accession: string;
  modelType: 'seal' | 'weights' | 'bronze-figure' | 'painted-jar' | 'cart' | 'bangles' | 'priest-bust' | 'copper-axe';
  findSpot: string;
  period: string;
  material: string;
  dimensions: string;
  inspectTargetId: string;
  en: {
    title: string;
    subtitle: string;
    description: string;
    story: string;
  };
  ur: {
    title: string;
    subtitle: string;
    description: string;
    story: string;
  };
}

export interface HistoryEpoch {
  id: string;
  years: string;
  en: {
    phase: string;
    title: string;
    summary: string;
    highlights: string[];
  };
  ur: {
    phase: string;
    title: string;
    summary: string;
    highlights: string[];
  };
}

export interface ArchitectureFeature {
  id: string;
  stopIndex: number;
  inspectId: string;
  metric: string;
  en: {
    category: string;
    title: string;
    summary: string;
    details: string[];
  };
  ur: {
    category: string;
    title: string;
    summary: string;
    details: string[];
  };
}
