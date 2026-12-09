/**
 * 检查 data/ 台账是否自洽：引用闭合，村落坐标落在所属县内。
 * npm run check:data
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "..");

function read(name) {
  return JSON.parse(readFileSync(join(root, "data", name), "utf8"));
}

function fail(errors) {
  for (const error of errors) console.error(`- ${error}`);
  console.error(`\n数据检查未通过：${errors.length} 个问题`);
  process.exit(1);
}

function inRing(point, ring) {
  const [x, y] = point;
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function inGeom(point, geometry) {
  const polygons = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
  return polygons.some((polygon) => {
    if (!inRing(point, polygon[0])) return false;
    for (let hole = 1; hole < polygon.length; hole += 1) {
      if (inRing(point, polygon[hole])) return false;
    }
    return true;
  });
}

const ethnicGroups = read("ethnic-groups.json");
const counties = read("counties.json");
const villages = read("villages.json");
const danceTypes = read("dance-types.json");
const inheritors = read("inheritors.json");
const originalWorks = read("original-works.json");
const programs = read("programs.json");
const repertoire = read("repertoire.json");
const textbooks = read("textbooks.json");
const courses = read("courses.json");
const communities = read("communities.json");
const campuses = read("campuses.json");
const mountainSites = read("mountain-sites.json");
const manifest = read("media-manifest.json");
const published = read("published-stats.json");
const selection = read("selection-basis.json");
const site = read("site.json");
const geo = JSON.parse(readFileSync(join(root, "public/geo/hunan-counties.json"), "utf8"));

const errors = [];
const expect = (cond, message) => {
  if (!cond) errors.push(message);
};

const ethnicIds = new Set(ethnicGroups.map((item) => item.id));
const countyById = new Map(counties.map((item) => [item.id, item]));
const featureByAdcode = new Map(geo.features.map((feature) => [feature.properties.adcode, feature]));
const danceIds = new Set(danceTypes.map((item) => item.id));
const villageIds = new Set(villages.map((item) => item.id));
const workIds = new Set(originalWorks.map((item) => item.id));
const repertoireIds = new Set(repertoire.map((item) => item.id));

expect(counties.length === 22, `重点县域应为 22，实际 ${counties.length}`);
expect(villages.length === 149, `古村落应为 149，实际 ${villages.length}`);
expect(danceTypes.length === 54, `核心舞种应为 54，实际 ${danceTypes.length}`);
expect(programs.length === 18, `专题演出应为 18，实际 ${programs.length}`);
expect(inheritors.length > 0 && originalWorks.length > 0, "传承人或原创作品为空");
expect(repertoire.length > 0 && textbooks.length > 0 && courses.length > 0, "舞台作品、教材或课程为空");
expect(communities.length > 0 && campuses.length > 0 && mountainSites.length > 0, "美育三类地点有空表");
expect(selection.criteria?.length === 4, "遴选依据缺少四条标准");
expect(Boolean(site.name && site.campaign), "site.json 缺少名称");

const campaign = [
  ["22", "重点县域"],
  ["149", "古村落"],
  ["54", "核心舞种"],
  ["200+", "传承人"],
  ["60+", "原创作品"],
  ["150万+", "辐射受众"],
];
campaign.forEach(([value, unit], index) => {
  const item = published.heritage?.[index];
  expect(item?.value === value && item.unit.includes(unit), `公布口径第 ${index + 1} 项应为 ${value}${unit}`);
});
expect(published.heritage?.[4]?.href === "/transform#works", "原创作品指标应链到双创转化");
expect(published.stage?.[0]?.value === "18", "专题演出公布口径应为 18");
expect(published.stage?.[1]?.value === "100+", "舞台作品公布口径应为 100+");
expect(published.stage?.[2]?.value === "60+", "舞台页原创公布口径应为 60+");

const seenCounty = new Set();
for (const county of counties) {
  expect(!seenCounty.has(county.id), `县域 id 重复 ${county.id}`);
  seenCounty.add(county.id);
  expect(featureByAdcode.has(county.adcode), `${county.name} 的 adcode 不在地图里`);
  const feature = featureByAdcode.get(county.adcode);
  expect(feature?.properties?.name === county.mapName, `${county.name} 的 mapName 与地图不一致`);
  for (const ethnicId of county.ethnicGroupIds) {
    expect(ethnicIds.has(ethnicId), `${county.name} 的族群 ${ethnicId} 不存在`);
  }
}

const seenVillage = new Set();
for (const village of villages) {
  expect(!seenVillage.has(village.id), `村落 id 重复 ${village.id}`);
  seenVillage.add(village.id);
  expect(typeof village.sample === "boolean", `${village.id} 缺少 sample`);
  const county = countyById.get(village.countyId);
  expect(county, `${village.name} 的县域不存在`);
  expect(ethnicIds.has(village.ethnicGroupId), `${village.name} 的族群不存在`);
  expect(Number.isFinite(village.lng) && Number.isFinite(village.lat), `${village.name} 坐标无效`);
  if (county) {
    const feature = featureByAdcode.get(county.adcode);
    if (feature) {
      expect(inGeom([village.lng, village.lat], feature.geometry), `${village.name} 的坐标不在 ${county.name} 内`);
    }
  }
  for (const danceId of village.fieldwork.danceTypeIds) {
    expect(danceIds.has(danceId), `${village.name} 的舞种 ${danceId} 不存在`);
  }
}

for (const dance of danceTypes) {
  expect(ethnicIds.has(dance.ethnicGroupId), `${dance.name} 族群不存在`);
  for (const countyId of dance.countyIds) expect(countyById.has(countyId), `${dance.name} 县域 ${countyId} 不存在`);
}

for (const person of inheritors) {
  expect(villageIds.has(person.villageId), `${person.name} 的村落不存在`);
  expect(countyById.has(person.countyId), `${person.name} 的县域不存在`);
  for (const danceId of person.danceTypeIds) expect(danceIds.has(danceId), `${person.name} 的舞种不存在`);
}

const mediaById = new Map();
for (const item of manifest.items) {
  expect(!mediaById.has(item.id), `媒体 id 重复 ${item.id}`);
  mediaById.set(item.id, item);
  expect(item.kind === "image" || item.kind === "video", `${item.id} 的 kind 无效`);
  expect(typeof item.src === "string" && item.src.startsWith("/media/"), `${item.id} 的 src 必须以 /media/ 开头`);
  if (item.fallbackSrc) {
    expect(item.fallbackSrc.startsWith("/media/"), `${item.id} 的 fallbackSrc 必须以 /media/ 开头`);
    const file = join(root, "public", item.fallbackSrc);
    expect(existsSync(file), `${item.id} 的示意图不存在：${item.fallbackSrc}`);
  }
  if (item.kind === "video") expect(!item.fallbackSrc, `${item.id} 视频不应使用示意图兜底`);
}

const buckets = {
  village: villages,
  inheritor: inheritors,
  work: originalWorks,
  program: programs,
  repertoire,
  textbook: textbooks,
  course: courses,
  community: communities,
  campus: campuses,
  mountain: mountainSites,
};

function mediaIdsOf(record) {
  if (Array.isArray(record.mediaIds)) return record.mediaIds;
  if (record.fieldwork && Array.isArray(record.fieldwork.mediaIds)) return record.fieldwork.mediaIds;
  return [];
}

const referenced = new Set();
for (const [refType, records] of Object.entries(buckets)) {
  const ids = new Set(records.map((record) => record.id));
  for (const record of records) {
    const mediaIds = mediaIdsOf(record);
    expect(mediaIds.length > 0, `${record.id} 没有媒体空位`);
    for (const mediaId of mediaIds) {
      const media = mediaById.get(mediaId);
      expect(media, `${record.id} 引用了不存在的媒体 ${mediaId}`);
      if (media) {
        expect(media.refType === refType && media.refId === record.id, `${mediaId} 的 ref 与 ${record.id} 不一致`);
        referenced.add(mediaId);
      }
    }
  }
  for (const item of manifest.items) {
    if (item.refType === refType) expect(ids.has(item.refId), `${item.id} 指向不存在的 ${refType} ${item.refId}`);
  }
}

for (const item of manifest.items) {
  expect(referenced.has(item.id), `媒体 ${item.id} 没有任何记录引用`);
}

for (const program of programs) {
  for (const workId of program.workIds) expect(workIds.has(workId), `${program.id} 的作品 ${workId} 不存在`);
  for (const repertoireId of program.repertoireIds) {
    expect(repertoireIds.has(repertoireId), `${program.id} 的剧目 ${repertoireId} 不存在`);
  }
}

const featured = villages.filter((village) => village.featured).length;
expect(featured === counties.length, `重点村落标记应为每县 1 条，实际 ${featured}`);

if (errors.length) fail(errors);
console.log(
  `数据检查通过：${counties.length} 县，${villages.length} 村，${danceTypes.length} 舞种，${inheritors.length} 位示例传承人，${originalWorks.length} 部原创，${programs.length} 场演出，${repertoire.length} 条剧目，${manifest.items.length} 个媒体空位。`,
);
