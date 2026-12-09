import { mediaFor, programs, workById } from "../../lib/catalog";

export type ShowWork = {
  id: string;
  title: string;
  chapter?: string;
  synopsis: string;
  credit?: string;
  images: string[];
  /** 卡片中部的照片。没有剧照时用示意图。 */
  cover: string | null;
  video?: string;
  /** 剧照用 cover，字幕卡用 contain，避免裁掉演职员。 */
  fit: "cover" | "contain";
  sample: boolean;
};

export type Show = {
  id: string;
  title: string;
  date: string;
  place: string;
  synopsis: string;
  story: string;
  poster: string | null;
  stills: string[];
  /** 专场获奖。没有记载时界面显示「暂无记载」。 */
  awards?: string;
  /** 总导演、编剧等。 */
  director?: string;
  works: ShowWork[];
  sample: boolean;
  wash: string;
};

const WASHES = [
  "linear-gradient(165deg, #f8efe4 0%, #e7cbb0 100%)",
  "linear-gradient(165deg, #f4e6d4 0%, #ddb892 100%)",
  "linear-gradient(165deg, #f7ece1 0%, #e4c4a4 100%)",
  "linear-gradient(165deg, #f3e4d4 0%, #d2b094 100%)",
  "linear-gradient(165deg, #faf3ea 0%, #e8d0b6 100%)",
  "linear-gradient(165deg, #f6e7d6 0%, #c9a07c 100%)",
];

function asset(...parts: string[]) {
  return ["/shows/panhu", ...parts.map((part) => encodeURIComponent(part))].join("/");
}

function shots(folder: string, files: string[]) {
  return files.map((file) => asset(folder, file));
}

const POSTER = asset(
  "1.伍彦谚、龚倩舞蹈诗《盘瓠的传说》——“湘韵新传” 中南大学瑶族舞蹈文化专场暨2018级舞蹈表演专业研究生（MFA）毕业舞蹈专场(2).jpg",
);

const panhuWorks: ShowWork[] = ([
  {
    id: "panhu-home",
    title: "瑶·家园",
    chapter: "序 · 远古的诉说",
    synopsis: "序幕。把瑶族迁徙和家园的由来放在全场的开头。",
    credit: "编导 伍彦谚、龚倩、朱晖、申璇、钟雪可 · 作曲 黄逸歆、郑人友、张悦晨",
    images: shots("瑶·家园", [
      "微信图片_20261208180850_35_156.jpg",
      "微信图片_20261208180851_36_156.jpg",
      "微信图片_20261208180851_37_156.jpg",
    ]),
    fit: "contain",
    sample: false,
  },
  {
    id: "panhu-serve",
    title: "盘瓠报国",
    chapter: "第一篇章 · 缔结良缘",
    synopsis: "第一篇章的开篇，写盘瓠领旨报国。",
    credit: "编导 王峥 · 作曲 郑人友",
    images: shots("盘瓠报国", [
      "微信图片_20261208180853_39_156.jpg",
      "微信图片_20261208180853_40_156.jpg",
      "微信图片_20261208180854_41_156.jpg",
      "微信图片_20261208180855_42_156.jpg",
    ]),
    fit: "contain",
    sample: false,
  },
  {
    id: "panhu-princess",
    title: "公主思春",
    chapter: "第一篇章 · 缔结良缘",
    synopsis: "三公主的一段心事，接在报国之后。",
    credit: "编导 李文婷 · 作曲 张渠、王倩婷",
    images: shots("公主思春", [
      "微信图片_20261208180855_43_156.jpg",
      "微信图片_20261208180856_44_156.jpg",
      "微信图片_20261208180857_45_156.jpg",
    ]),
    fit: "contain",
    sample: false,
  },
  {
    id: "panhu-union",
    title: "永结同心",
    chapter: "第一篇章 · 缔结良缘",
    synopsis: "双人舞。盘瓠与三公主在这一段结缘。",
    credit: "编导 李文婷、张晨宇 · 作曲 张渠",
    images: shots("永结同心", [
      "微信图片_20261208180857_46_156.jpg",
      "微信图片_20261208180858_47_156.jpg",
      "微信图片_20261208180858_48_156.jpg",
    ]),
    fit: "contain",
    sample: false,
  },
  {
    id: "panhu-house",
    title: "敲梆起屋",
    chapter: "第二篇章 · 美丽家园",
    synopsis: "敲梆建屋，把家安进瑶寨。",
    credit: "编导 陈言婕 · 作曲 郑人友、章邵同",
    images: shots("敲梆起屋", [
      "微信图片_20261208180859_49_156.jpg",
      "微信图片_20261208180900_50_156.jpg",
      "微信图片_20261208180900_51_156.jpg",
    ]),
    fit: "contain",
    sample: false,
  },
  {
    id: "panhu-brew",
    title: "春酿十八",
    chapter: "第二篇章 · 美丽家园",
    synopsis: "以春酿和年岁为题，写寨里的生长。",
    credit: "编导 阳秀春、蒋明洋、赵轩艺 · 作曲 盘琴",
    images: shots("春酿十八", [
      "微信图片_20261208180901_52_156.jpg",
      "微信图片_20261208180902_53_156.jpg",
      "微信图片_20261208180902_54_156.jpg",
    ]),
    fit: "contain",
    sample: false,
  },
  {
    id: "panhu-millet",
    title: "小禾小禾",
    chapter: "第二篇章 · 美丽家园",
    synopsis: "本场带有舞台剧照和成片，打开后可以直接看。",
    credit: "编导 李晶莹、卫怡",
    images: shots("小禾小禾", ["DSC_1674.jpg", "DSC_1767.jpg"]),
    video: asset("小禾小禾", "小禾小禾.mp4"),
    fit: "cover",
    sample: false,
  },
  {
    id: "panhu-joy",
    title: "瑶山喜足",
    chapter: "第二篇章 · 美丽家园",
    synopsis: "家园一段的群舞，把瑶山的富足跳出来。",
    credit: "编导 伍彦谚 · 作曲 李亮华",
    images: shots("瑶山喜足", [
      "微信图片_20261208180903_55_156.jpg",
      "微信图片_20261208180904_56_156.jpg",
      "微信图片_20261208180904_57_156.jpg",
      "微信图片_20261208180905_58_156.jpg",
    ]),
    fit: "contain",
    sample: false,
  },
  {
    id: "panhu-hunt",
    title: "狩猎群山",
    chapter: "第三篇章 · 苍天泣泪",
    synopsis: "第三篇章的开篇，行猎走进群山。",
    credit: "编导 伍彦谚 · 作曲 谢坚强",
    images: shots("狩猎群山", [
      "微信图片_20261208180906_59_156.jpg",
      "微信图片_20261208180906_60_156.jpg",
    ]),
    fit: "contain",
    sample: false,
  },
  {
    id: "panhu-umbrella",
    title: "盘王化伞",
    chapter: "第三篇章 · 苍天泣泪",
    synopsis: "以盘王化伞为题。",
    credit: "编导 卫怡、王红杉 · 作曲 阿鲲",
    images: shots("盘王化伞", [
      "微信图片_20261208180907_61_156.jpg",
      "微信图片_20261208180908_62_156.jpg",
      "微信图片_20261208180908_63_156.jpg",
    ]),
    fit: "contain",
    sample: false,
  },
  {
    id: "panhu-lamp",
    title: "挂灯之礼",
    chapter: "第三篇章 · 苍天泣泪",
    synopsis: "挂灯是瑶族成人礼仪里的一环，这一段以此为题。",
    credit: "编导 张梦茹 · 作曲 张渠、郭思达",
    images: shots("挂灯之礼", [
      "微信图片_20261208180909_64_156.jpg",
      "微信图片_20261208180910_65_156.jpg",
      "微信图片_20261208180911_66_156.jpg",
    ]),
    fit: "contain",
    sample: false,
  },
  {
    id: "panhu-drum",
    title: "长鼓·祭",
    chapter: "尾声 · 永远的爱恋",
    synopsis: "尾声。长鼓把祭祀收在全场最后。",
    credit: "编导 李晶莹、廖佳慧 · 作曲 张渠、韦吉兴",
    images: shots("长鼓·祭", [
      "微信图片_20261208180852_38_156.jpg",
      "微信图片_20261208180911_67_156.jpg",
      "微信图片_20261208180912_68_156.jpg",
      "微信图片_20261208180912_69_156.jpg",
    ]),
    fit: "cover",
    sample: false,
  },
] satisfies Omit<ShowWork, "cover">[]).map((work) => ({ ...work, cover: work.images[0] ?? null }));

const panhu: Show = {
  id: "show-panhu",
  title: "盘瓠的传说",
  date: "2021-03-27",
  place: "中南大学南校区礼堂",
  synopsis: "湘韵新传 · 瑶族舞蹈文化专场。总导演伍彦谚，编剧龚倩。从盘瓠传说写到迁徙、结缘、家园和祭鼓。",
  story:
    "原创舞蹈诗《盘瓠的传说》演出于 2021 年 3 月 27 日，中南大学南校区礼堂。这是“湘韵新传”瑶族舞蹈文化专场，也是 2018 级舞蹈表演专业研究生毕业专场。节目按序、三个篇章和尾声排列：远古的诉说、缔结良缘、美丽家园、苍天泣泪、永远的爱恋。右侧卡片即本场原创，点开可看介绍；《小禾小禾》另有剧照和成片。",
  poster: POSTER,
  director: "总导演 伍彦谚 · 编剧 龚倩",
  stills: [
    asset("98be0114a582c0d2c862b4e4856a7d91.jpg"),
    asset("c05536f7918e0759b3f37bb83a7dfbd3.jpg"),
    asset("93d7473bf3e118c76ccfa784ddcad2a8.jpg"),
    asset("长鼓·祭", "微信图片_20261208180852_38_156.jpg"),
    asset("小禾小禾", "DSC_1674.jpg"),
    asset("小禾小禾", "DSC_1767.jpg"),
  ],
  works: panhuWorks,
  sample: false,
  wash: WASHES[0],
};

function worksForProgram(programId: string, workIds: string[]): ShowWork[] {
  const ids = programId === "prog-10" && !workIds.includes("work-19") ? [...workIds, "work-19"] : workIds;
  return ids.flatMap((id) => {
    const work = workById.get(id);
    if (!work) return [];
    const media = mediaFor(work.mediaIds);
    const real = media.filter((item) => !item.sample);
    const video = real.find((item) => item.kind === "video");
    const images = real.filter((item) => item.kind === "image").map((item) => item.src);
    const sampleImage = media.find((item) => item.kind === "image");
    return [
      {
        id: work.id,
        title: work.title,
        synopsis: work.synopsis,
        credit: `${work.year} · ${work.durationMin} 分钟`,
        images,
        cover: images[0] ?? sampleImage?.fallbackSrc ?? null,
        video: video?.src,
        fit: "cover" as const,
        sample: work.sample,
      },
    ];
  });
}

const ledgerShows: Show[] = programs.map((program, index) => ({
  id: program.id,
  title: program.title,
  date: program.date,
  place: program.place,
  synopsis: program.synopsis,
  story: program.synopsis,
  poster: null,
  stills: [],
  works: worksForProgram(program.id, program.workIds),
  sample: program.sample,
  wash: WASHES[index % WASHES.length],
}));

/** 演示专场放在最前，其余专场沿用台账，方便左右滚动时看到前后渐显。 */
export const shows: Show[] = [panhu, ...ledgerShows];

export function prettyDate(value: string) {
  return value.slice(0, 10).replaceAll("-", ".");
}
