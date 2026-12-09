# 台账怎么改

页面只读这个目录。改完保存，开发服务器会更新；如果没有，刷新浏览器即可。

带 `"sample": true` 的条目，页面上会显示「示例」。换成正式内容后把它改成 `false`。

不要运行 `node scripts/generate-sample-data.mjs`。它会覆盖整个示例台账。

## 这一层有什么

| 文件 | 内容 |
| --- | --- |
| `site.json` | 站点名称、栏目副题、示例提示 |
| `published-stats.json` | 对外公布口径。大数字来自这里 |
| `selection-basis.json` | 非遗传承页左侧的遴选依据 |
| `ethnic-groups.json` | 族群和地图上的颜色 |
| `counties.json` | 22 个重点县域，`mapName` 必须和地图里的县名一致 |
| `villages.json` | 古村落。族群、县域、经纬度、田野笔记、媒体 |
| `dance-types.json` | 核心舞种 |
| `inheritors.json` | 传承人。示例姓名不是在册人名 |
| `original-works.json` | 原创作品 |
| `programs.json` | 专题演出 |
| `repertoire.json` | 舞台作品库里的改编短章 |
| `textbooks.json` | 教材 |
| `courses.json` | 课程 |
| `communities.json` | 进入社区 |
| `campuses.json` | 进入校园 |
| `mountain-sites.json` | 山那边支教 |
| `media-manifest.json` | 全部图片、视频空位，`src` 指向 `public/media/...` |

公布口径写在指标卡的大数字上：22 个重点县域、149 座古村落、54 个核心舞种、200+ 位传承人、60+ 部原创作品、150万+ 辐射受众；舞台另有 18 场专题演出、100+ 部舞台作品。第二行的「台账」是对应 JSON 数组的实际条数。两边可以不同，页面会标明。

坐标若写着「县域内示例」，就还不是实测 GPS。

## 新增一座村落

1. 在 `villages.json` 末尾加一条。`id` 不要和已有的重复。`countyId`、`ethnicGroupId` 用现有文件里的 id。
2. 经纬度要落在该县里面，否则 `npm run check:data` 不会通过。
3. 在 `media-manifest.json` 的 `items` 里为它加图片或视频，再把这些 `id` 填进 `fieldwork.mediaIds`。
4. 若要挂传承人或舞种，把已有 id 写进 `inheritorIds`、`danceTypeIds`，或按下面的办法新建。

```json
{
  "id": "v-huayuan-09",
  "name": "新寨",
  "sample": true,
  "featured": false,
  "ethnicGroupId": "miao",
  "countyId": "huayuan",
  "lng": 109.48,
  "lat": 28.52,
  "coordinateNote": "实测坐标替换这句说明。",
  "summary": "一句话介绍。",
  "fieldwork": {
    "visitedAt": "2026-04-01",
    "basis": "为什么把它选进来。",
    "notes": "田野笔记。",
    "inheritorIds": [],
    "danceTypeIds": ["d-01"],
    "mediaIds": ["med-v-huayuan-09-img-1"]
  }
}
```

## 新增一部作品

在 `original-works.json` 加一条，媒体同样写进 `media-manifest.json`。

```json
{
  "id": "work-19",
  "title": "新作品名",
  "sample": true,
  "year": 2026,
  "ethnicGroupIds": ["miao"],
  "countyIds": ["huayuan"],
  "danceTypeIds": ["d-01"],
  "durationMin": 12,
  "synopsis": "作品说明。",
  "mediaIds": ["med-work-19-img", "med-work-19-vid"]
}
```

专题演出在 `programs.json`，用 `workIds` 挂原创作品。舞台短章在 `repertoire.json`。

## 新增一门课程

在 `courses.json` 加一条。教材是 `textbooks.json`，字段差不多，多一个 `audience`。

```json
{
  "id": "course-09",
  "title": "新课程",
  "sample": true,
  "hours": "2 学时",
  "synopsis": "课程说明。",
  "mediaIds": ["med-course-09-img", "med-course-09-vid"]
}
```

## 添加一个媒体文件

1. 按 `src` 把文件放到 `public/` 下面。例如 `src` 为 `/media/villages/v-huayuan-01/01.jpg` 时，文件就是 `public/media/villages/v-huayuan-01/01.jpg`。
2. 在 `media-manifest.json` 增加一条，并把它的 `id` 写进对应记录的 `mediaIds`。`refType` 用 `village`、`work`、`course`、`program`、`repertoire`、`textbook`、`inheritor`、`community`、`campus`、`mountain` 之一，`refId` 是那条记录的 id。

```json
{
  "id": "med-v-huayuan-09-img-1",
  "kind": "image",
  "src": "/media/villages/v-huayuan-09/01.jpg",
  "caption": "田野照片说明。",
  "sample": true,
  "refType": "village",
  "refId": "v-huayuan-09",
  "slot": "field-photo"
}
```

视频把 `kind` 写成 `"video"`，路径用 `.mp4`。视频没有示意图兜底，文件还没放进去时，页面只显示路径。

图片可以加可选的 `fallbackSrc`，指向 `public/media/samples/` 里的示意图。正式文件不存在时先显示示意图，并标「示意图」；文件放好后会改显示正式图。

不要把大体积成片提交进仓库也可以，只要运行站点的机器上，`public/media` 的相对路径和 `src` 一致。
