export interface CityStat {
  population: number;
  gdp: string;
  area: string;
}

/** 大屏展示用的市州概览，人口单位为万人。 */
const cityData = {
  长沙市: { population: 1042, gdp: "1.52万亿", area: "11819平方公里" },
  株洲市: { population: 388, gdp: "3800亿", area: "11248平方公里" },
  湘潭市: { population: 272, gdp: "2700亿", area: "5006平方公里" },
  衡阳市: { population: 655, gdp: "4300亿", area: "15310平方公里" },
  邵阳市: { population: 646, gdp: "2900亿", area: "20824平方公里" },
  岳阳市: { population: 505, gdp: "4800亿", area: "14858平方公里" },
  常德市: { population: 528, gdp: "4500亿", area: "18190平方公里" },
  张家界市: { population: 151, gdp: "650亿", area: "9533平方公里" },
  益阳市: { population: 385, gdp: "2200亿", area: "12320平方公里" },
  郴州市: { population: 466, gdp: "3300亿", area: "19317平方公里" },
  永州市: { population: 520, gdp: "2700亿", area: "22441平方公里" },
  怀化市: { population: 458, gdp: "2000亿", area: "27564平方公里" },
  娄底市: { population: 382, gdp: "2000亿", area: "8117平方公里" },
  湘西土家族苗族自治州: { population: 248, gdp: "850亿", area: "15462平方公里" },
} satisfies Record<string, CityStat>;

export type CityName = keyof typeof cityData;

export default cityData;

export function hashName(name: string) {
  let h = 2166136261;
  for (const ch of name) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}
