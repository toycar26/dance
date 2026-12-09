import ethnicGroupsJson from "../../data/ethnic-groups.json";
import countiesJson from "../../data/counties.json";
import villagesJson from "../../data/villages.json";
import danceTypesJson from "../../data/dance-types.json";
import inheritorsJson from "../../data/inheritors.json";
import originalWorksJson from "../../data/original-works.json";
import programsJson from "../../data/programs.json";
import repertoireJson from "../../data/repertoire.json";
import textbooksJson from "../../data/textbooks.json";
import coursesJson from "../../data/courses.json";
import communitiesJson from "../../data/communities.json";
import campusesJson from "../../data/campuses.json";
import mountainSitesJson from "../../data/mountain-sites.json";
import mediaManifestJson from "../../data/media-manifest.json";
import publishedStatsJson from "../../data/published-stats.json";
import selectionBasisJson from "../../data/selection-basis.json";
import siteJson from "../../data/site.json";
import type {
  County,
  Course,
  DanceType,
  EthnicGroup,
  Inheritor,
  MediaItem,
  OriginalWork,
  PlaceStory,
  Program,
  PublishedStat,
  RepertoireItem,
  SelectionBasis,
  SiteInfo,
  Textbook,
  Village,
} from "../types";

export const ethnicGroups = ethnicGroupsJson as unknown as EthnicGroup[];
export const counties = countiesJson as unknown as County[];
export const villages = villagesJson as unknown as Village[];
export const danceTypes = danceTypesJson as unknown as DanceType[];
export const inheritors = inheritorsJson as unknown as Inheritor[];
export const originalWorks = originalWorksJson as unknown as OriginalWork[];
export const programs = programsJson as unknown as Program[];
export const repertoire = repertoireJson as unknown as RepertoireItem[];
export const textbooks = textbooksJson as unknown as Textbook[];
export const courses = coursesJson as unknown as Course[];
export const communities = communitiesJson as unknown as PlaceStory[];
export const campuses = campusesJson as unknown as PlaceStory[];
export const mountainSites = mountainSitesJson as unknown as PlaceStory[];
export const mediaItems = (mediaManifestJson as unknown as { items: MediaItem[] }).items;
export const publishedStats = publishedStatsJson as unknown as {
  heritage: PublishedStat[];
  stage: PublishedStat[];
};
export const selectionBasis = selectionBasisJson as unknown as SelectionBasis;
export const site = siteJson as unknown as SiteInfo;

export const ethnicById = new Map(ethnicGroups.map((item) => [item.id, item]));
export const countyById = new Map(counties.map((item) => [item.id, item]));
export const villageById = new Map(villages.map((item) => [item.id, item]));
export const danceById = new Map(danceTypes.map((item) => [item.id, item]));
export const inheritorById = new Map(inheritors.map((item) => [item.id, item]));
export const workById = new Map(originalWorks.map((item) => [item.id, item]));
export const mediaById = new Map(mediaItems.map((item) => [item.id, item]));
export const keyCountyNames = counties.map((county) => county.mapName);

export const ledger = {
  counties: counties.length,
  villages: villages.length,
  danceTypes: danceTypes.length,
  inheritors: inheritors.length,
  originalWorks: originalWorks.length,
  programs: programs.length,
  repertoire: repertoire.length,
};

export function mediaFor(ids: string[]) {
  return ids.flatMap((id) => {
    const item = mediaById.get(id);
    return item ? [item] : [];
  });
}
