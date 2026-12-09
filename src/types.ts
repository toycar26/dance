export type EthnicGroup = {
  id: string;
  name: string;
  color: string;
  sample: boolean;
};

export type County = {
  id: string;
  name: string;
  mapName: string;
  adcode: number;
  prefecture: string;
  ethnicGroupIds: string[];
  reason: string;
  sample: boolean;
};

export type Village = {
  id: string;
  name: string;
  sample: boolean;
  featured: boolean;
  ethnicGroupId: string;
  countyId: string;
  lng: number;
  lat: number;
  coordinateNote: string;
  summary: string;
  fieldwork: {
    visitedAt: string;
    basis: string;
    notes: string;
    inheritorIds: string[];
    danceTypeIds: string[];
    mediaIds: string[];
  };
};

export type DanceType = {
  id: string;
  name: string;
  sample: boolean;
  ethnicGroupId: string;
  parentGenre: string;
  countyIds: string[];
  instrument: string;
  summary: string;
};

export type Inheritor = {
  id: string;
  name: string;
  sample: boolean;
  ethnicGroupId: string;
  countyId: string;
  villageId: string;
  danceTypeIds: string[];
  title: string;
  bio: string;
  mediaIds: string[];
};

export type OriginalWork = {
  id: string;
  title: string;
  sample: boolean;
  year: number;
  ethnicGroupIds: string[];
  countyIds: string[];
  danceTypeIds: string[];
  durationMin: number;
  synopsis: string;
  mediaIds: string[];
};

export type Program = {
  id: string;
  title: string;
  sample: boolean;
  date: string;
  place: string;
  synopsis: string;
  workIds: string[];
  repertoireIds: string[];
  mediaIds: string[];
};

export type RepertoireItem = {
  id: string;
  title: string;
  sample: boolean;
  ethnicGroupId: string;
  countyId: string;
  danceTypeId: string;
  form: string;
  summary: string;
  mediaIds: string[];
};

export type Textbook = {
  id: string;
  title: string;
  sample: boolean;
  audience: string;
  synopsis: string;
  mediaIds: string[];
};

export type Course = {
  id: string;
  title: string;
  sample: boolean;
  hours: string;
  synopsis: string;
  mediaIds: string[];
};

export type PlaceStory = {
  id: string;
  title: string;
  sample: boolean;
  place: string;
  story: string;
  mediaIds: string[];
};

export type MediaItem = {
  id: string;
  kind: "image" | "video";
  src: string;
  fallbackSrc?: string;
  caption: string;
  sample: boolean;
  refType: string;
  refId: string;
  slot: string;
};

export type PublishedStat = {
  id: string;
  value: string;
  unit: string;
  ledgerKey?:
    | "counties"
    | "villages"
    | "danceTypes"
    | "inheritors"
    | "originalWorks"
    | "programs"
    | "repertoire";
  href?: string;
};

export type SelectionBasis = {
  title: string;
  sample: boolean;
  paragraphs: string[];
  criteria: { title: string; text: string }[];
};

export type SiteInfo = {
  name: string;
  campaign: string;
  org: string;
  sampleBanner: string;
};
