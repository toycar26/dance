/**
 * 覆盖 data/ 下的示例台账，并重写 public/media/samples 示意图。
 * 正式记录开始录入后不要再运行：
 *   node scripts/generate-sample-data.mjs
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const geo = JSON.parse(readFileSync(join(root, "public/geo/hunan-counties.json"), "utf8"));
const featureByAdcode = new Map(geo.features.map((feature) => [feature.properties.adcode, feature]));

const ethnicGroups = [
  { id: "miao", name: "苗族", color: "#3ddeb4", sample: true },
  { id: "tujia", name: "土家族", color: "#f0c14a", sample: true },
  { id: "dong", name: "侗族", color: "#5eb6ff", sample: true },
  { id: "yao", name: "瑶族", color: "#ff8b6a", sample: true },
  { id: "bai", name: "白族", color: "#d2a6ff", sample: true },
  { id: "han", name: "汉族", color: "#9ad7c8", sample: true },
];
const ethnicName = Object.fromEntries(ethnicGroups.map((item) => [item.id, item.name]));

const counties = [
  {
    id: "fenghuang",
    name: "凤凰县",
    adcode: 433123,
    prefecture: "湘西土家族苗族自治州",
    defaultEthnic: "miao",
    reason: "示例。腊尔山台地的苗族鼓舞、接龙与跳香仍跟着年节发生。",
    villages: ["老家寨", "勾良苗寨", "老洞苗寨", "黄毛坪村", "米良村", "麻冲村", "舒家塘村", "拉毫村", "早岗村", "板畔村"],
  },
  {
    id: "huayuan",
    name: "花垣县",
    adcode: 433124,
    prefecture: "湘西土家族苗族自治州",
    defaultEthnic: "miao",
    reason: "示例。十八洞一带的猴儿鼓、四面鼓是苗族鼓舞的核心田野区。",
    villages: ["十八洞村", "板栗村", "金龙村", "张刀村", "猫儿村", "排碧村", "董马库村", "狮子桥村"],
  },
  {
    id: "jishou",
    name: "吉首市",
    adcode: 433101,
    prefecture: "湘西土家族苗族自治州",
    defaultEthnic: "miao",
    reason: "示例。德夯、矮寨保留苗鼓展演，坪朗、丹青则更靠近土家舍巴。",
    villages: [
      ["德夯村", "miao"],
      ["矮寨村", "miao"],
      ["寨阳村", "miao"],
      ["小溪村", "miao"],
      ["坪朗村", "tujia"],
      ["丹青村", "tujia"],
    ],
  },
  {
    id: "luxi",
    name: "泸溪县",
    adcode: 433122,
    prefecture: "湘西土家族苗族自治州",
    defaultEthnic: "miao",
    reason: "示例。浦市、踏虎一线仍能访到苗鼓与山乡节庆舞蹈。",
    villages: ["浦市镇", "洗溪村", "踏虎村", "合水村", "潭溪村", "八什坪村"],
  },
  {
    id: "baojing",
    name: "保靖县",
    adcode: 433125,
    prefecture: "湘西土家族苗族自治州",
    defaultEthnic: "miao",
    reason: "示例。吕洞苗鼓与碗米坡土家铜铃在同一县里分开记录。",
    villages: [
      ["吕洞村", "miao"],
      ["水田村", "miao"],
      ["葫芦村", "miao"],
      ["普戎村", "miao"],
      ["比耳村", "miao"],
      ["夯沙村", "miao"],
      ["碗米坡村", "tujia"],
    ],
  },
  {
    id: "guzhang",
    name: "古丈县",
    adcode: 433126,
    prefecture: "湘西土家族苗族自治州",
    defaultEthnic: "tujia",
    reason: "示例。默戎、高峰一带的摆手与铜铃还进摆手堂。",
    villages: ["默戎村", "高峰村", "坪坝村", "岩头寨村", "热溪村", "毛坪村"],
  },
  {
    id: "yongshun",
    name: "永顺县",
    adcode: 433127,
    prefecture: "湘西土家族苗族自治州",
    defaultEthnic: "tujia",
    reason: "示例。老司城、双凤是土家族摆手舞不能绕开的村落带。",
    villages: ["双凤村", "老司城村", "司城村", "和平村", "颗砂村", "大坝村", "西歧村", "首车村", "对山村", "高坪村"],
  },
  {
    id: "longshan",
    name: "龙山县",
    adcode: 433130,
    prefecture: "湘西土家族苗族自治州",
    defaultEthnic: "tujia",
    reason: "示例。捞车、农车的毛古斯仍与舍巴日连在一起。",
    villages: ["捞车村", "洗车河村", "里耶村", "苗儿滩村", "靛房村", "坡脚村", "农车村", "他砂村"],
  },
  {
    id: "tongdao",
    name: "通道侗族自治县",
    adcode: 431230,
    prefecture: "怀化市",
    defaultEthnic: "dong",
    reason: "示例。皇都、坪坦的芦笙与多耶是侗族舞蹈的活态样本。",
    villages: ["皇都侗寨", "芋头村", "坪坦村", "阳烂村", "黄土村", "横岭村", "马田村", "坪阳村", "陇城村", "播阳村"],
  },
  {
    id: "jingzhou",
    name: "靖州苗族侗族自治县",
    adcode: 431229,
    prefecture: "怀化市",
    defaultEthnic: "dong",
    reason: "示例。地笋苗族歌鼟踏歌与藕团侗族芦笙同县并存。",
    villages: [
      ["地笋村", "miao"],
      ["岩脚村", "dong"],
      ["新厂村", "dong"],
      ["三锹村", "miao"],
      ["藕团村", "dong"],
      ["平茶村", "dong"],
      ["寨牙村", "dong"],
    ],
  },
  {
    id: "zhijiang",
    name: "芷江侗族自治县",
    adcode: 431228,
    prefecture: "怀化市",
    defaultEthnic: "dong",
    reason: "示例。侗乡芦笙与节庆舞队仍在乡镇出场。",
    villages: ["碧涌村", "罗卜田村", "大树坳村", "梨溪口村", "冷水溪村", "楠木坪村"],
  },
  {
    id: "xinhuang",
    name: "新晃侗族自治县",
    adcode: 431227,
    prefecture: "怀化市",
    defaultEthnic: "dong",
    reason: "示例。凉伞多耶与贡溪拦路舞是两种不同的进寨方式。",
    villages: ["凉伞村", "贡溪村", "扶罗村", "禾滩村", "李树村", "沙田村"],
  },
  {
    id: "huitong",
    name: "会同县",
    adcode: 431225,
    prefecture: "怀化市",
    defaultEthnic: "dong",
    reason: "示例。高椅古村把侗族哆耶留在宗族节庆里。",
    villages: ["高椅村", "金子村", "岩头村", "沙溪村", "炮团村", "蒲稳村", "地灵村"],
  },
  {
    id: "mayang",
    name: "麻阳苗族自治县",
    adcode: 431226,
    prefecture: "怀化市",
    defaultEthnic: "miao",
    reason: "示例。盘瓠祭与苗族花鼓是县域里两条舞蹈主线。",
    villages: ["谭家寨村", "郭公坪村", "岩门村", "兰里村", "拖冲村", "锦和村"],
  },
  {
    id: "chengbu",
    name: "城步苗族自治县",
    adcode: 430529,
    prefecture: "邵阳市",
    defaultEthnic: "miao",
    reason: "示例。长安营、南山一线能访到苗族吊龙与鼓舞。",
    villages: ["长安营村", "兰蓉村", "丹口村", "清源村", "汀坪村", "白毛坪村", "南山村", "五团村"],
  },
  {
    id: "suining",
    name: "绥宁县",
    adcode: 430527,
    prefecture: "邵阳市",
    defaultEthnic: "miao",
    reason: "示例。苗族芦笙与黄桑侗族哆耶交叉分布，分村记录。",
    villages: [
      ["寨市村", "miao"],
      ["黄桑村", "dong"],
      ["关峡村", "miao"],
      ["东山村", "miao"],
      ["鹅公村", "miao"],
      ["联民村", "dong"],
    ],
  },
  {
    id: "jianghua",
    name: "江华瑶族自治县",
    adcode: 431129,
    prefecture: "永州市",
    defaultEthnic: "yao",
    reason: "示例。瑶族长鼓舞的村寨传授与盘王节仪式都还在。",
    villages: ["宝镜村", "井头湾村", "大圩村", "水口村", "白芒营村", "涛圩村", "湘江村"],
  },
  {
    id: "jiangyong",
    name: "江永县",
    adcode: 431125,
    prefecture: "永州市",
    defaultEthnic: "yao",
    reason: "示例。勾蓝、兰溪等瑶寨保留长鼓与盘王舞的地方路径。",
    villages: ["勾蓝瑶寨", "兰溪村", "夏层铺村", "松柏村", "千家峒村", "允山村"],
  },
  {
    id: "sangzhi",
    name: "桑植县",
    adcode: 430822,
    prefecture: "张家界市",
    defaultEthnic: "bai",
    reason: "示例。芙蓉桥一带白族仗鼓舞、九子鞭、霸王鞭常常同场。",
    villages: ["芙蓉桥村", "洪家关村", "刘家坪村", "马合口村", "淋溪河村", "瑞塔铺村", "官地坪村"],
  },
  {
    id: "rucheng",
    name: "汝城县",
    adcode: 431026,
    prefecture: "郴州市",
    defaultEthnic: "han",
    reason: "示例。香火龙是湘南汉族社火里身体技术最完整的一种。",
    villages: ["南洞村", "热水村", "田庄村", "土桥村"],
  },
  {
    id: "anhua",
    name: "安化县",
    adcode: 430923,
    prefecture: "益阳市",
    defaultEthnic: "han",
    reason: "示例。梅山傩舞与狩猎祭舞留在高城、唐家观一线。",
    villages: ["高城村", "唐家观村"],
  },
  {
    id: "longhui",
    name: "隆回县",
    adcode: 430524,
    prefecture: "邵阳市",
    defaultEthnic: "yao",
    reason: "示例。虎形山花瑶呜哇是歌舞一体，步伐和歌声要一起记。",
    villages: ["虎形山村", "崇木凼村", "茅坳村", "大托村", "水洞村", "小沙江村"],
  },
];

const flagshipNotes = {
  fenghuang: "示例。老家寨在腊尔山台地上。年节和接龙时，鼓手站在场坝中央，妇女以步点应鼓。本条只留下结构，鼓点谱和受访人名待补。",
  huayuan: "示例。十八洞是花垣被外面叫得最多的苗寨。猴儿鼓、四面鼓先挂在舞种表上，击鼓身段和传授关系等正式访谈再写。",
  jishou: "示例。德夯的苗鼓既在迎宾的场上，也在村民自己的排练里。示例记录不把旅游展演当成全部。",
  luxi: "示例。浦市是沅水边的老街，周边苗寨仍把鼓点用在节庆里。踏虎、浦市两条路径都先归到县里，等分村补记。",
  baojing: "示例。吕洞山的苗鼓和碗米坡的土家铜铃不在同一个村子。此条只记吕洞的苗鼓。",
  guzhang: "示例。默戎的摆手堂是土家族舞蹈还在发生的地方。小摆手的步伐和锣鼓点子留待测记。",
  yongshun: "示例。双凤与老司城都是摆手舞不能绕开的点。本条以双凤为入口，它和司城舞队的差别还没写完。",
  longshan: "示例。捞车的毛古斯常和舍巴日连在一起。示例笔记只标明狩猎、生产、祭祀三段，分镜以后再补。",
  tongdao: "示例。皇都侗寨的鼓楼坪是芦笙踩堂和多耶的场子。夜间场次和日间传授要分开记，现在都还是空位。",
  jingzhou: "示例。地笋以苗族歌鼟出名，踏歌是它进入这张舞蹈台账的理由。侗族芦笙在本县的其他村子另记。",
  zhijiang: "示例。芷江侗乡的芦笙舞队仍随节庆出门。碧涌这一条用来占住县域入口，曲目单尚未核对。",
  xinhuang: "示例。凉伞的多耶和贡溪的拦路舞是新晃两种不同的进寨方式。此条先记多耶。",
  huitong: "示例。高椅古村的房子很完整，舞蹈记录反而薄。哆耶先标成示例，等宗族节庆的日期核对后再改。",
  mayang: "示例。麻阳盘瓠祭不只是故事，步伐也在。花鼓是另一条更日常的线，此条以谭家寨为入口。",
  chengbu: "示例。长安营在南山深处。吊龙和鼓舞都先挂在城步的舞种表上，村与村的差别待写。",
  suining: "示例。绥宁的苗族芦笙和黄桑的侗族哆耶同县不同村。寨市这一条走苗族芦笙。",
  jianghua: "示例。江华瑶族长鼓舞在盘王节里最完整。宝镜用来记村寨传授，不代替已有的申遗文本。",
  jiangyong: "示例。勾蓝能看见的长鼓展演，和兰溪夜里本族人跳的盘王舞，要分开写。此条先占勾蓝。",
  sangzhi: "示例。芙蓉桥一带白族仗鼓舞、九子鞭、霸王鞭常常同场。此条以仗鼓舞为主标签。",
  rucheng: "示例。汝城香火龙是社火，也是一套身体技术。南洞这一条先占舞队，不写尚未核实的传承谱系。",
  anhua: "示例。梅山傩舞和唐家观的狩猎祭不混成一个节目。高城只预留傩步、法器和开坛顺序三个空字段。",
  longhui: "示例。花瑶呜哇是歌舞，不只是歌。虎形山这一条要求以后的录像同时留下歌声和步伐。",
};

const danceRows = [
  ["花垣苗族猴儿鼓舞", "miao", ["huayuan"], "苗族鼓舞", "猴儿鼓"],
  ["花垣苗族四面鼓", "miao", ["huayuan"], "苗族鼓舞", "四面鼓"],
  ["凤凰苗族鼓舞", "miao", ["fenghuang"], "苗族鼓舞", "花鼓"],
  ["凤凰苗族接龙舞", "miao", ["fenghuang"], "苗族接龙舞", "鼓与唢呐"],
  ["凤凰腊尔山跳香", "miao", ["fenghuang"], "苗族跳香", "锣鼓"],
  ["吉首德夯苗鼓", "miao", ["jishou"], "苗族鼓舞", "苗鼓"],
  ["吉首矮寨团圆鼓舞", "miao", ["jishou"], "苗族鼓舞", "团圆鼓"],
  ["泸溪踏虎苗鼓", "miao", ["luxi"], "苗族鼓舞", "苗鼓"],
  ["保靖吕洞鼓舞", "miao", ["baojing"], "苗族鼓舞", "大鼓"],
  ["麻阳盘瓠祭舞", "miao", ["mayang"], "苗族祭舞", "鼓与号"],
  ["麻阳苗族花鼓", "miao", ["mayang"], "苗族鼓舞", "花鼓"],
  ["城步苗族吊龙舞", "miao", ["chengbu"], "苗族吊龙", "龙鼓"],
  ["城步长安营鼓舞", "miao", ["chengbu"], "苗族鼓舞", "大鼓"],
  ["绥宁苗族芦笙舞", "miao", ["suining"], "苗族芦笙舞", "芦笙"],
  ["靖州地笋歌鼟踏歌", "miao", ["jingzhou"], "苗族歌鼟", "歌与踏步"],
  ["泸溪浦市苗鼓", "miao", ["luxi"], "苗族鼓舞", "苗鼓"],
  ["永顺双凤摆手舞", "tujia", ["yongshun"], "土家族摆手舞", "锣鼓"],
  ["永顺老司城摆手舞", "tujia", ["yongshun"], "土家族摆手舞", "锣鼓"],
  ["永顺颗砂大摆手", "tujia", ["yongshun"], "土家族摆手舞", "大锣"],
  ["龙山捞车毛古斯", "tujia", ["longshan"], "土家族毛古斯", "身体与呼号"],
  ["龙山农车毛古斯", "tujia", ["longshan"], "土家族毛古斯", "身体与呼号"],
  ["龙山靛房摆手舞", "tujia", ["longshan"], "土家族摆手舞", "锣鼓"],
  ["古丈默戎摆手舞", "tujia", ["guzhang"], "土家族摆手舞", "锣鼓"],
  ["古丈高峰铜铃舞", "tujia", ["guzhang"], "土家族铜铃舞", "八宝铜铃"],
  ["保靖碗米坡八宝铜铃", "tujia", ["baojing"], "土家族铜铃舞", "八宝铜铃"],
  ["吉首丹青舍巴舞", "tujia", ["jishou"], "土家族舍巴日", "摆手锣鼓"],
  ["龙山洗车河摆手舞", "tujia", ["longshan"], "土家族摆手舞", "锣鼓"],
  ["永顺和平小摆手", "tujia", ["yongshun"], "土家族摆手舞", "锣鼓"],
  ["通道皇都芦笙舞", "dong", ["tongdao"], "侗族芦笙舞", "芦笙"],
  ["通道坪坦多耶", "dong", ["tongdao"], "侗族多耶", "多耶歌"],
  ["会同高椅哆耶", "dong", ["huitong"], "侗族哆耶", "哆耶歌"],
  ["会同金子岩哆耶", "dong", ["huitong"], "侗族哆耶", "哆耶歌"],
  ["芷江碧涌芦笙舞", "dong", ["zhijiang"], "侗族芦笙舞", "芦笙"],
  ["芷江罗卜田多耶", "dong", ["zhijiang"], "侗族多耶", "多耶歌"],
  ["新晃凉伞多耶", "dong", ["xinhuang"], "侗族多耶", "多耶歌"],
  ["新晃贡溪拦路舞", "dong", ["xinhuang"], "侗族拦路舞", "拦路歌"],
  ["靖州藕团侗族芦笙", "dong", ["jingzhou"], "侗族芦笙舞", "芦笙"],
  ["绥宁黄桑哆耶", "dong", ["suining"], "侗族哆耶", "哆耶歌"],
  ["江华瑶族长鼓舞", "yao", ["jianghua"], "瑶族长鼓舞", "长鼓"],
  ["江华宝镜盘王舞", "yao", ["jianghua"], "瑶族盘王舞", "长鼓"],
  ["江华水口长鼓舞", "yao", ["jianghua"], "瑶族长鼓舞", "长鼓"],
  ["江永勾蓝瑶族长鼓舞", "yao", ["jiangyong"], "瑶族长鼓舞", "长鼓"],
  ["江永兰溪盘王舞", "yao", ["jiangyong"], "瑶族盘王舞", "长鼓"],
  ["隆回花瑶呜哇歌舞", "yao", ["longhui"], "花瑶呜哇山歌", "歌声与踏步"],
  ["隆回虎形山讨僚饭歌舞", "yao", ["longhui"], "花瑶讨僚饭", "歌声与踏步"],
  ["江华大圩长鼓舞", "yao", ["jianghua"], "瑶族长鼓舞", "长鼓"],
  ["桑植白族仗鼓舞", "bai", ["sangzhi"], "白族仗鼓舞", "仗鼓"],
  ["桑植九子鞭", "bai", ["sangzhi"], "白族九子鞭", "九子鞭"],
  ["桑植霸王鞭", "bai", ["sangzhi"], "白族霸王鞭", "霸王鞭"],
  ["桑植游神舞", "bai", ["sangzhi"], "白族游神", "锣鼓"],
  ["安化梅山傩舞", "han", ["anhua"], "梅山傩舞", "傩面与锣"],
  ["安化唐家观狩猎祭舞", "han", ["anhua"], "梅山祭祀舞", "法器"],
  ["汝城香火龙", "han", ["rucheng"], "汝城香火龙", "龙灯与锣鼓"],
  ["汝城南洞香火龙", "han", ["rucheng"], "汝城香火龙", "龙灯与锣鼓"],
];

if (danceRows.length !== 54) throw new Error(`舞种应为 54，实际 ${danceRows.length}`);

const danceTypes = danceRows.map(([name, ethnicGroupId, countyIds, parentGenre, instrument], index) => {
  const id = `d-${String(index + 1).padStart(2, "0")}`;
  return {
    id,
    name,
    sample: true,
    ethnicGroupId,
    parentGenre,
    countyIds,
    instrument,
    summary: `示例归纳。${name}归入「${parentGenre}」，发生在对应县域的村寨节庆或仪式里。台账先记下${instrument}、步伐和举行场合，正式舞蹈志稿可以整段替换这段话。`,
  };
});

const countyById = Object.fromEntries(counties.map((county) => [county.id, county]));

function dancesFor(countyId, ethnicGroupId) {
  const local = danceTypes.filter(
    (dance) => dance.ethnicGroupId === ethnicGroupId && dance.countyIds.includes(countyId),
  );
  if (local.length) return local;
  return danceTypes.filter((dance) => dance.ethnicGroupId === ethnicGroupId);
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

function bboxOf(geometry) {
  const box = [Infinity, Infinity, -Infinity, -Infinity];
  const walk = (coords) => {
    if (typeof coords[0] === "number") {
      box[0] = Math.min(box[0], coords[0]);
      box[1] = Math.min(box[1], coords[1]);
      box[2] = Math.max(box[2], coords[0]);
      box[3] = Math.max(box[3], coords[1]);
      return;
    }
    coords.forEach(walk);
  };
  walk(geometry.coordinates);
  return box;
}

function makeRng(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function samplePoints(feature, count, seed) {
  const rand = makeRng(seed);
  const [minX, minY, maxX, maxY] = bboxOf(feature.geometry);
  const centroid = feature.properties.centroid;
  const points = [];
  if (centroid && inGeom(centroid, feature.geometry)) points.push([centroid[0], centroid[1]]);
  let minDist = 0.045;
  for (let round = 0; round < 8 && points.length < count; round += 1) {
    let guard = 0;
    while (points.length < count && guard < count * 8000) {
      guard += 1;
      const point = [minX + rand() * (maxX - minX), minY + rand() * (maxY - minY)];
      if (!inGeom(point, feature.geometry)) continue;
      const far = points.every((other) => {
        const dx = other[0] - point[0];
        const dy = other[1] - point[1];
        return dx * dx + dy * dy >= minDist * minDist;
      });
      if (!far) continue;
      points.push(point);
    }
    minDist *= 0.62;
  }
  if (points.length < count) {
    throw new Error(`${feature.properties.name} 只采样到 ${points.length}/${count}`);
  }
  return points.slice(0, count);
}

const mediaItems = [];

function addMedia({ id, kind, src, fallbackSrc, caption, refType, refId, slot }) {
  const item = { id, kind, src, caption, sample: true, refType, refId, slot };
  if (fallbackSrc) item.fallbackSrc = fallbackSrc;
  mediaItems.push(item);
  return id;
}

const fallbackByEthnic = {
  miao: "/media/samples/miao.svg",
  tujia: "/media/samples/tujia.svg",
  dong: "/media/samples/dong.svg",
  yao: "/media/samples/yao.svg",
  bai: "/media/samples/bai.svg",
  han: "/media/samples/han.svg",
};

function imageAndVideo(refType, refId, folder, captionStem, fallbackSrc) {
  const imageId = addMedia({
    id: `med-${refId}-img`,
    kind: "image",
    src: `/media/${folder}/${refId}/01.jpg`,
    fallbackSrc,
    caption: `示例。${captionStem}照片尚未放入，当前若看到图，是族群或栏目示意图。`,
    refType,
    refId,
    slot: "photo",
  });
  const videoId = addMedia({
    id: `med-${refId}-vid`,
    kind: "video",
    src: `/media/${folder}/${refId}/main.mp4`,
    caption: `示例。${captionStem}视频空位。把成片放到该路径即可，不必改页面。`,
    refType,
    refId,
    slot: "video",
  });
  return [imageId, videoId];
}

const villages = [];
const seenNames = new Set();
let villageOrdinal = 0;

for (const county of counties) {
  const feature = featureByAdcode.get(county.adcode);
  if (!feature) throw new Error(`地图中没有 ${county.name} ${county.adcode}`);
  const points = samplePoints(feature, county.villages.length, county.adcode);
  county.villages.forEach((entry, index) => {
    villageOrdinal += 1;
    const name = Array.isArray(entry) ? entry[0] : entry;
    const ethnicGroupId = Array.isArray(entry) ? entry[1] : county.defaultEthnic;
    if (seenNames.has(name)) throw new Error(`村落重名：${name}`);
    seenNames.add(name);
    const id = `v-${county.id}-${String(index + 1).padStart(2, "0")}`;
    const pool = dancesFor(county.id, ethnicGroupId);
    if (!pool.length) throw new Error(`${county.id} ${ethnicGroupId} 没有舞种`);
    const danceTypeIds = [pool[index % pool.length].id];
    if (pool.length > 1) danceTypeIds.push(pool[(index + 1) % pool.length].id);
    const danceNames = danceTypeIds
      .map((danceId) => danceTypes.find((dance) => dance.id === danceId).name)
      .join("、");
    const featured = index === 0;
    const note = featured
      ? `${flagshipNotes[county.id]}照片、录像和口述录音都还没有放入对应文件夹。`
      : `示例田野笔记。选择${name}，是因为它落在${county.name}的${ethnicName[ethnicGroupId]}舞蹈分布里，舞种暂记为${danceNames}。到访日期、受访人和媒体都是占位，替换时请保留字段结构。`;
    const photoA = addMedia({
      id: `med-${id}-img-1`,
      kind: "image",
      src: `/media/villages/${id}/01.jpg`,
      fallbackSrc: fallbackByEthnic[ethnicGroupId],
      caption: "示例。田野照片待放入。文件未就位时显示族群示意图。",
      refType: "village",
      refId: id,
      slot: "field-photo",
    });
    const photoB = addMedia({
      id: `med-${id}-img-2`,
      kind: "image",
      src: `/media/villages/${id}/02.jpg`,
      caption: "示例。第二张田野照片空位，放入后将直接显示，不再用示意图。",
      refType: "village",
      refId: id,
      slot: "field-photo-2",
    });
    const video = addMedia({
      id: `med-${id}-vid`,
      kind: "video",
      src: `/media/villages/${id}/field.mp4`,
      caption: "示例。田野视频空位。",
      refType: "village",
      refId: id,
      slot: "field-video",
    });
    const start = new Date(Date.UTC(2023, 2, 6));
    start.setUTCDate(start.getUTCDate() + ((villageOrdinal * 5) % 640));
    villages.push({
      id,
      name,
      sample: true,
      featured,
      ethnicGroupId,
      countyId: county.id,
      lng: Number(points[index][0].toFixed(5)),
      lat: Number(points[index][1].toFixed(5)),
      coordinateNote: "示例。点位落在所属县域多边形内，不是实测 GPS。正式录入时请改成田野定位。",
      summary: featured
        ? flagshipNotes[county.id]
        : `示例。${county.name}的${ethnicName[ethnicGroupId]}村落，关联${danceNames}。`,
      fieldwork: {
        visitedAt: start.toISOString().slice(0, 10),
        basis: "活态舞蹈、可访舞队、村寨空间仍在（示例标准）。",
        notes: note,
        inheritorIds: [],
        danceTypeIds,
        mediaIds: [photoA, photoB, video],
      },
    });
  });
}

if (villages.length !== 149) throw new Error(`村落应为 149，实际 ${villages.length}`);

const surnames = {
  miao: ["龙", "石", "吴", "麻", "施"],
  tujia: ["彭", "向", "田", "覃", "符"],
  dong: ["杨", "吴", "姚", "陆", "石"],
  yao: ["盘", "赵", "奉", "邓", "沈"],
  bai: ["谷", "王", "钟", "熊", "侯"],
  han: ["陈", "李", "刘", "张", "黄"],
};
const givenNames = ["鼓生", "月华", "银花", "木生", "秋娘", "吉保", "玉兰", "岩生", "小满", "阿妹", "竹生", "彩云"];
const usedNames = new Set();

function nextPersonName(ethnicGroupId) {
  const family = surnames[ethnicGroupId];
  for (let index = 0; index < family.length * givenNames.length; index += 1) {
    const personName = `${family[index % family.length]}${givenNames[Math.floor(index / family.length) % givenNames.length]}`;
    const key = `${ethnicGroupId}:${personName}`;
    if (!usedNames.has(key)) {
      usedNames.add(key);
      return personName;
    }
  }
  throw new Error(`姓名用尽 ${ethnicGroupId}`);
}

const inheritors = [];
for (const county of counties) {
  const localVillages = villages.filter((village) => village.countyId === county.id).slice(0, 2);
  localVillages.forEach((village, index) => {
    const id = `inh-${county.id}-${index + 1}`;
    const dances = village.fieldwork.danceTypeIds.map((danceId) => danceTypes.find((dance) => dance.id === danceId));
    const personName = nextPersonName(village.ethnicGroupId);
    const inheritor = {
      id,
      name: personName,
      sample: true,
      ethnicGroupId: village.ethnicGroupId,
      countyId: county.id,
      villageId: village.id,
      danceTypeIds: village.fieldwork.danceTypeIds,
      title: index === 0 ? "村寨舞队教员（示例）" : "县级项目代表性传承人（示例）",
      bio: `示例人物，不是在册传承人。姓名用于把${village.name}、${dances.map((dance) => dance.name).join("、")}和传承人表连起来，正式名录请整条替换。`,
      mediaIds: [
        addMedia({
          id: `med-${id}-img`,
          kind: "image",
          src: `/media/inheritors/${id}/portrait.jpg`,
          fallbackSrc: fallbackByEthnic[village.ethnicGroupId],
          caption: "示例。肖像空位。请在取得肖像授权后再放入照片。",
          refType: "inheritor",
          refId: id,
          slot: "portrait",
        }),
      ],
    };
    village.fieldwork.inheritorIds.push(id);
    inheritors.push(inheritor);
  });
}

const originalWorks = [
  ["鼓从苗山来", 2024, ["miao"], ["huayuan"], ["d-01"], 16],
  ["边城一鼓", 2024, ["miao"], ["fenghuang"], ["d-03"], 14],
  ["德夯星夜", 2024, ["miao"], ["jishou"], ["d-06"], 12],
  ["摆手司城", 2024, ["tujia"], ["yongshun"], ["d-17"], 18],
  ["毛古斯·捞车", 2024, ["tujia"], ["longshan"], ["d-20"], 15],
  ["铜铃八宝", 2025, ["tujia"], ["baojing"], ["d-25"], 11],
  ["芦笙夜话", 2024, ["dong"], ["tongdao"], ["d-29"], 13],
  ["多耶坪坦", 2024, ["dong"], ["tongdao"], ["d-30"], 10],
  ["高椅哆耶", 2025, ["dong"], ["huitong"], ["d-31"], 12],
  ["长鼓盘王", 2024, ["yao"], ["jianghua"], ["d-39"], 17],
  ["勾蓝瑶色", 2024, ["yao"], ["jiangyong"], ["d-42"], 12],
  ["呜哇花瑶", 2024, ["yao"], ["longhui"], ["d-44"], 14],
  ["仗鼓少年", 2024, ["bai"], ["sangzhi"], ["d-47"], 11],
  ["九子鞭", 2025, ["bai"], ["sangzhi"], ["d-48"], 9],
  ["梅山火", 2025, ["han"], ["anhua"], ["d-51"], 13],
  ["香火龙", 2025, ["han"], ["rucheng"], ["d-53"], 12],
  ["山那边的课", 2025, ["miao", "tujia", "dong", "yao"], ["huayuan", "tongdao", "jianghua"], ["d-01", "d-29", "d-39"], 20],
  ["两创赋美", 2025, ["miao", "tujia", "dong", "yao", "bai", "han"], ["jishou", "yongshun", "tongdao"], ["d-06", "d-17", "d-29"], 22],
].map(([title, year, ethnicGroupIds, countyIds, danceTypeIds, durationMin], index) => {
  const id = `work-${String(index + 1).padStart(2, "0")}`;
  const primary = ethnicGroupIds[0];
  return {
    id,
    title,
    sample: true,
    year,
    ethnicGroupIds,
    countyIds,
    danceTypeIds,
    durationMin,
    synopsis: `示例原创。以${danceTypeIds
      .map((danceId) => danceTypes.find((dance) => dance.id === danceId).name)
      .join("、")}的动作为动机，在舞台上重排队列与节奏，不把村寨仪式的顺序打散。演职员、舞美和成片都还是空位。`,
    mediaIds: imageAndVideo("work", id, "works", `原创作品《${title}》的`, fallbackByEthnic[primary]),
  };
});

const repertoireRows = [
  ["苗鼓联奏", "miao", "huayuan", "d-01"],
  ["四面鼓·舞台版", "miao", "huayuan", "d-02"],
  ["接龙舞短章", "miao", "fenghuang", "d-04"],
  ["跳香·课堂版", "miao", "fenghuang", "d-05"],
  ["德夯苗鼓联排", "miao", "jishou", "d-06"],
  ["团圆鼓舞·开场", "miao", "jishou", "d-07"],
  ["踏虎鼓点", "miao", "luxi", "d-08"],
  ["吕洞鼓乐", "miao", "baojing", "d-09"],
  ["盘瓠祭·片段", "miao", "mayang", "d-10"],
  ["麻阳花鼓", "miao", "mayang", "d-11"],
  ["吊龙入场", "miao", "chengbu", "d-12"],
  ["长安营鼓阵", "miao", "chengbu", "d-13"],
  ["绥宁芦笙迎宾", "miao", "suining", "d-14"],
  ["地笋踏歌", "miao", "jingzhou", "d-15"],
  ["浦市鼓乐", "miao", "luxi", "d-16"],
  ["双凤摆手·小摆手", "tujia", "yongshun", "d-17"],
  ["司城大摆手", "tujia", "yongshun", "d-18"],
  ["颗砂摆手歌", "tujia", "yongshun", "d-19"],
  ["捞车毛古斯·开场", "tujia", "longshan", "d-20"],
  ["农车毛古斯·狩猎段", "tujia", "longshan", "d-21"],
  ["靛房摆手", "tujia", "longshan", "d-22"],
  ["默戎摆手", "tujia", "guzhang", "d-23"],
  ["高峰铜铃", "tujia", "guzhang", "d-24"],
  ["八宝铜铃", "tujia", "baojing", "d-25"],
  ["丹青舍巴", "tujia", "jishou", "d-26"],
  ["洗车河摆手", "tujia", "longshan", "d-27"],
  ["和平小摆手·校园版", "tujia", "yongshun", "d-28"],
  ["皇都芦笙踩堂", "dong", "tongdao", "d-29"],
  ["坪坦多耶", "dong", "tongdao", "d-30"],
  ["高椅哆耶", "dong", "huitong", "d-31"],
  ["碧涌芦笙", "dong", "zhijiang", "d-33"],
  ["凉伞多耶", "dong", "xinhuang", "d-35"],
  ["宝镜长鼓", "yao", "jianghua", "d-40"],
  ["勾蓝长鼓", "yao", "jiangyong", "d-42"],
  ["仗鼓三人舞", "bai", "sangzhi", "d-47"],
  ["香火龙·舞台版", "han", "rucheng", "d-53"],
];

const repertoire = repertoireRows.map(([title, ethnicGroupId, countyId, danceTypeId], index) => {
  const id = `rep-${String(index + 1).padStart(2, "0")}`;
  return {
    id,
    title,
    sample: true,
    ethnicGroupId,
    countyId,
    danceTypeId,
    form: "舞台或课堂改编（示例）",
    summary: `示例。把${danceTypes.find((dance) => dance.id === danceTypeId).name}压缩成可在剧场或教室演的短章，动作动机仍来自该舞种。`,
    mediaIds: imageAndVideo("repertoire", id, "repertoire", `剧目《${title}》的`, fallbackByEthnic[ethnicGroupId]),
  };
});

const programs = [
  ["鼓舞潇湘 · 长沙专场", "2024-11-16", "长沙（示例剧场）", ["work-18", "work-01", "work-04"], ["rep-01", "rep-16"]],
  ["边城鼓乐夜", "2024-08-20", "凤凰古城（示例）", ["work-02"], ["rep-03", "rep-04"]],
  ["苗岭鼓声", "2024-09-12", "花垣县（示例）", ["work-01"], ["rep-01", "rep-02"]],
  ["德夯之夜", "2024-07-06", "吉首德夯（示例）", ["work-03"], ["rep-05", "rep-06"]],
  ["摆手司城", "2024-10-01", "永顺老司城（示例）", ["work-04"], ["rep-16", "rep-17"]],
  ["捞车毛古斯展演", "2024-10-18", "龙山捞车（示例）", ["work-05"], ["rep-19", "rep-20"]],
  ["皇都芦笙夜", "2024-11-02", "通道皇都（示例）", ["work-07"], ["rep-28"]],
  ["坪坦多耶歌会", "2024-11-23", "通道坪坦（示例）", ["work-08"], ["rep-29"]],
  ["高椅古韵", "2025-01-08", "会同高椅（示例）", ["work-09"], ["rep-30"]],
  ["盘王长鼓", "2024-11-28", "江华县（示例）", ["work-10"], ["rep-33"]],
  ["勾蓝瑶寨专场", "2024-12-06", "江永勾蓝（示例）", ["work-11"], ["rep-34"]],
  ["花瑶呜哇", "2024-08-30", "隆回虎形山（示例）", ["work-12"], ["rep-33"]],
  ["仗鼓白族", "2024-09-22", "桑植芙蓉桥（示例）", ["work-13", "work-14"], ["rep-35"]],
  ["梅山祭", "2025-02-14", "安化县（示例）", ["work-15"], []],
  ["香火龙夜", "2025-02-20", "汝城县（示例）", ["work-16"], ["rep-36"]],
  ["校园非遗季", "2025-04-12", "长沙高校美育点（示例）", ["work-17", "work-04"], ["rep-04", "rep-27"]],
  ["山那边汇报展演", "2025-05-18", "吉首（示例）", ["work-17"], ["rep-01", "rep-28", "rep-33"]],
  ["两创赋美成果展演", "2025-06-08", "长沙（示例剧场）", ["work-18", "work-10", "work-13"], ["rep-05", "rep-16", "rep-35"]],
].map(([title, date, place, workIds, repertoireIds], index) => {
  const id = `prog-${String(index + 1).padStart(2, "0")}`;
  const workTitles = workIds.map((workId) => originalWorks.find((work) => work.id === workId).title).join("、");
  return {
    id,
    title,
    sample: true,
    date,
    place,
    synopsis: `示例专题演出。在${place}串起《${workTitles}》。票务、演职员表和全场录像都还是空位。`,
    workIds,
    repertoireIds,
    mediaIds: imageAndVideo("program", id, "programs", `专题演出「${title}」的`, "/media/samples/stage.svg"),
  };
});

if (programs.length !== 18) throw new Error("专题演出应为 18");

const textbooks = [
  ["湖南民族舞蹈田野读本", "工作坊学员", "按苗、土家、侗、瑶、白和梅山、湘南社火分章的田野导读。"],
  ["鼓舞进课堂教师用书", "中小学教师", "课堂步骤、队形和安全提示，供美育课直接取用。"],
  ["苗鼓基础教程", "零基础学员", "猴儿鼓与花鼓的基本击法、站位和轮换。"],
  ["摆手舞校园读本", "中学社团", "小摆手步伐、摆手歌选段和教室队形。"],
  ["侗族芦笙舞步", "社团与社区", "踩堂、多耶的入门节奏，可用替代乐器上课。"],
  ["瑶族长鼓十二段", "有基础的学员", "长鼓段落结构笔记，先学握鼓和前四段。"],
  ["非遗舞蹈美育指南", "教研组", "目标、评价，以及拍摄、署名和回访的伦理。"],
  ["山那边课程手册", "支教志愿者", "三日课程、回访提纲和不能做的事。"],
].map(([title, audience, synopsis], index) => {
  const id = `book-${String(index + 1).padStart(2, "0")}`;
  return {
    id,
    title,
    sample: true,
    audience,
    synopsis: `示例教材。${synopsis}封面与样章都还没放入。`,
    mediaIds: imageAndVideo("textbook", id, "textbooks", `教材《${title}》的`, "/media/samples/book.svg"),
  };
});

const courses = [
  ["苗鼓体验课", "3 学时", "社区和校园都能上的击鼓入门，不要求自备鼓。"],
  ["摆手舞工作坊", "4 学时", "小摆手步伐，并说明摆手堂里什么可以学、什么只观看。"],
  ["芦笙节奏课", "3 学时", "用简易芦笙或替代乐器建立踩堂的基本节奏。"],
  ["长鼓入门", "4 学时", "盘王长鼓的握鼓，和十二段里适合课堂的前四段。"],
  ["美育教师研修", "16 学时", "给在职教师的非遗舞蹈美育课，含一次说课。"],
  ["田野方法工作坊", "8 学时", "访谈、拍摄同意、坐标和台账怎么写回 JSON。"],
  ["校园舞蹈社团课", "一学期", "周课，后半学期对接一部原创作品的排练。"],
  ["支教志愿者培训", "2 日", "行前培训：课程、安全、肖像同意和回访。"],
].map(([title, hours, synopsis], index) => {
  const id = `course-${String(index + 1).padStart(2, "0")}`;
  return {
    id,
    title,
    sample: true,
    hours,
    synopsis: `示例课程。${synopsis}`,
    mediaIds: imageAndVideo("course", id, "courses", `课程「${title}」的`, "/media/samples/classroom.svg"),
  };
});

function placeEntries(rows, refType, folder, fallbackSrc, prefix) {
  return rows.map(([title, place, story], index) => {
    const id = `${prefix}-${String(index + 1).padStart(2, "0")}`;
    return {
      id,
      title,
      sample: true,
      place,
      story: `示例。${story}`,
      mediaIds: imageAndVideo(refType, id, folder, `${title}的`, fallbackSrc),
    };
  });
}

const communities = placeEntries(
  [
    ["岳麓鼓圈", "长沙市岳麓区社区点（示例）", "周末在社区活动室教一小节苗鼓，家长和孩子同一圈。不对外宣称已与某一居委会签约。"],
    ["乾州夜校", "吉首市乾州街道社区点（示例）", "晚上八点的短课，居民跳自己的鼓，工作坊只负责记录和借鼓。"],
    ["鹤城多耶角", "怀化市鹤城区社区点（示例）", "把通道、会同学来的多耶步伐放进社区广场，歌曲用简谱，不替代侗寨夜场。"],
    ["大祥美育站", "邵阳市大祥区社区点（示例）", "城步、隆回的学员回城之后的练习点，花瑶与苗鼓分晚上。"],
    ["冷水滩长鼓课", "永州市冷水滩区社区点（示例）", "面向在城工作的江华、江永籍居民，长鼓课先学握鼓。"],
    ["永定仗鼓角", "张家界市永定区社区点（示例）", "桑植籍居民的仗鼓练习，九子鞭因为场地窄，只做分解动作。"],
  ],
  "community",
  "communities",
  "/media/samples/community.svg",
  "community",
);

const campuses = placeEntries(
  [
    ["师范院校美育课", "长沙一所师范院校（示例）", "公共艺术选修里的四周单元。作业是一份课堂设计，不是汇演名次。学校名称待正式协议后再写。"],
    ["地方高校工作坊", "吉首一所高校（示例）", "与舞蹈、民族学专业的学生一起做台账校对。示例不代表已经签了合作。"],
    ["怀化校园社团", "怀化一所高校的社团（示例）", "社团周课对接合会同、通道的短章，期末在校内小剧场走台。"],
    ["邵阳校园读本试课", "邵阳一所高校（示例）", "用《鼓舞进课堂教师用书》的样章给师范生试讲，收集改稿意见。"],
    ["州中学美育课", "湘西州一所中学（示例）", "初中美育的四课时：认识鼓、站队、学习同意拍摄、回村询问长辈。"],
    ["凤凰县中学兴趣组", "凤凰县一所中学（示例）", "兴趣组只学凤凰苗鼓的基本点，不把学生编排成旅游演出版。"],
  ],
  "campus",
  "campuses",
  "/media/samples/classroom.svg",
  "campus",
);

const mountainSites = placeEntries(
  [
    ["十八洞小学教学点", "花垣县十八洞小学（示例）", "三日课：第一天听鼓，第二天站位，第三天只做学生自己愿意展示的八拍。不拍摄未同意的儿童正脸。"],
    ["里耶镇教学点", "龙山县里耶镇教学点（示例）", "摆手舞只教小摆手的基本步，毛古斯涉及仪式，课堂上不模仿祭祀段。"],
    ["坪坦乡教学点", "通道县坪坦乡教学点（示例）", "多耶放在课间操的位置试验，芦笙由当地老师吹，志愿者不代替。"],
    ["水口镇教学点", "江华县水口镇教学点（示例）", "长鼓较重，小学段只用纸筒替代教握法和方向，真鼓留给高年级兴趣组。"],
    ["南山教学点", "城步县南山教学点（示例）", "吊龙需要人数和场地，短课只拆步伐和鼓点，不扎龙。天气不好就改室内鼓圈。"],
    ["洪家关教学点", "桑植县洪家关教学点（示例）", "仗鼓、九子鞭分两天。课程结束把鼓留下，并约下次回访，不办告别汇演。"],
  ],
  "mountain",
  "mountain",
  "/media/samples/mountain.svg",
  "mountain",
);

const countyRecords = counties.map((county) => ({
  id: county.id,
  name: county.name,
  mapName: county.name,
  adcode: county.adcode,
  prefecture: county.prefecture,
  ethnicGroupIds: [...new Set(villages.filter((village) => village.countyId === county.id).map((village) => village.ethnicGroupId))],
  reason: county.reason,
  sample: true,
}));

const publishedStats = {
  heritage: [
    { id: "keyCounties", value: "22", unit: "个重点县域", ledgerKey: "counties" },
    { id: "villages", value: "149", unit: "座古村落", ledgerKey: "villages" },
    { id: "danceTypes", value: "54", unit: "个核心舞种", ledgerKey: "danceTypes" },
    { id: "inheritors", value: "200+", unit: "位传承人", ledgerKey: "inheritors" },
    { id: "originalWorks", value: "60+", unit: "部原创作品", ledgerKey: "originalWorks", href: "/transform#works" },
    { id: "audience", value: "150万+", unit: "辐射受众" },
  ],
  stage: [
    { id: "performances", value: "18", unit: "场专题演出", ledgerKey: "programs" },
    { id: "stageWorks", value: "100+", unit: "部舞台作品", ledgerKey: "repertoire" },
    { id: "originalWorks", value: "60+", unit: "部原创作品", ledgerKey: "originalWorks", href: "/transform#works" },
  ],
};

const selectionBasis = {
  title: "遴选依据",
  sample: true,
  paragraphs: [
    "这条线以“舞蹈还在村寨里被跳”为第一标准。二十二个重点县域沿武陵山、雪峰山和南岭展开，覆盖苗族、土家族、侗族、瑶族、白族，以及梅山、湘南汉族古村。",
    "地图上的点位和左侧名录来自当前台账。指标卡上的大数字是项目公布口径；第二行是台账已经录入的条数。带“示例”的句子、人名和坐标都可以整段替换。",
  ],
  criteria: [
    { title: "活态", text: "近五年仍有公开表演、传授或仪式场合。" },
    { title: "可访", text: "至少一位传承人或一支村寨舞队愿意受访。" },
    { title: "空间", text: "鼓楼、摆手堂、盘王庙或场坝还辨认得出来。" },
    { title: "覆盖", text: "族群和地理不挤在同一个州县，便于对照。" },
  ],
};

const site = {
  name: "鼓舞潇湘",
  campaign: "两创赋美",
  org: "湖南非遗舞蹈校园工作坊",
  sampleBanner: "当前文字、人名、坐标和示意图都是示例。按 data/README.md 放入文件并改 JSON，即可换成正式台账。",
};

function writeJson(name, value) {
  const path = join(root, "data", name);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`);
}

writeJson("ethnic-groups.json", ethnicGroups);
writeJson("counties.json", countyRecords);
writeJson("villages.json", villages);
writeJson("dance-types.json", danceTypes);
writeJson("inheritors.json", inheritors);
writeJson("original-works.json", originalWorks);
writeJson("programs.json", programs);
writeJson("repertoire.json", repertoire);
writeJson("textbooks.json", textbooks);
writeJson("courses.json", courses);
writeJson("communities.json", communities);
writeJson("campuses.json", campuses);
writeJson("mountain-sites.json", mountainSites);
writeJson("media-manifest.json", { items: mediaItems });
writeJson("published-stats.json", publishedStats);
writeJson("selection-basis.json", selectionBasis);
writeJson("site.json", site);

const sampleSvg = ({ accent, title, subtitle }) => `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" role="img" aria-label="${title}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#12324d"/>
      <stop offset="1" stop-color="#071018"/>
    </linearGradient>
  </defs>
  <rect width="640" height="400" fill="url(#bg)"/>
  <circle cx="470" cy="168" r="92" fill="none" stroke="${accent}" stroke-width="2" opacity="0.8"/>
  <circle cx="470" cy="168" r="36" fill="${accent}" opacity="0.9"/>
  <path d="M70 292c70-90 150-90 230 0" fill="none" stroke="${accent}" stroke-width="3"/>
  <path d="M40 40h24v24H40z" fill="none" stroke="${accent}" stroke-width="2"/>
  <text x="48" y="92" fill="${accent}" font-size="22" font-family="WenQuanYi Micro Hei, Microsoft YaHei, sans-serif">${title}</text>
  <text x="48" y="250" fill="#e7f2fb" font-size="34" font-family="WenQuanYi Micro Hei, Microsoft YaHei, sans-serif">${subtitle}</text>
  <text x="48" y="348" fill="#8eabc0" font-size="16" font-family="WenQuanYi Micro Hei, Microsoft YaHei, sans-serif">示例示意图 · 非正式田野照片</text>
</svg>
`;

const samples = [
  ["miao.svg", "#3ddeb4", "苗族", "鼓舞"],
  ["tujia.svg", "#f0c14a", "土家族", "摆手"],
  ["dong.svg", "#5eb6ff", "侗族", "芦笙"],
  ["yao.svg", "#ff8b6a", "瑶族", "长鼓"],
  ["bai.svg", "#d2a6ff", "白族", "仗鼓"],
  ["han.svg", "#9ad7c8", "梅山 · 湘南", "傩与龙"],
  ["stage.svg", "#7ad7ff", "舞台转换", "专场"],
  ["book.svg", "#e6c27a", "教材", "读本"],
  ["classroom.svg", "#8fd0ff", "课堂", "美育课"],
  ["community.svg", "#7ad7ff", "社区", "鼓圈"],
  ["mountain.svg", "#e6c27a", "山那边", "支教"],
];

const sampleDir = join(root, "public/media/samples");
mkdirSync(sampleDir, { recursive: true });
for (const [file, accent, title, subtitle] of samples) {
  writeFileSync(join(sampleDir, file), sampleSvg({ accent, title, subtitle }));
}

for (const folder of [
  "villages",
  "works",
  "programs",
  "repertoire",
  "textbooks",
  "courses",
  "communities",
  "campuses",
  "mountain",
  "inheritors",
]) {
  const dir = join(root, "public/media", folder);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, ".gitkeep"), "");
}

const byEthnic = Object.fromEntries(ethnicGroups.map((item) => [item.id, 0]));
for (const village of villages) byEthnic[village.ethnicGroupId] += 1;
console.log(`villages ${villages.length}`);
console.log(`dances ${danceTypes.length} inheritors ${inheritors.length} works ${originalWorks.length}`);
console.log(`programs ${programs.length} repertoire ${repertoire.length} media ${mediaItems.length}`);
console.log(byEthnic);
console.log(
  "counties",
  countyRecords.map((county) => `${county.name}:${villages.filter((village) => village.countyId === county.id).length}`).join(" "),
);
