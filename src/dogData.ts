import { dateKey } from "./data";
export const breeds = [
  "中华田园犬",
  "柴犬",
  "贵宾犬",
  "比熊犬",
  "金毛犬",
  "柯基犬",
  "边境牧羊犬",
  "拉布拉多犬",
  "博美犬",
  "雪纳瑞",
];
export const sizes = ["大型犬", "中型犬", "小型犬"];
export const statuses = ["已通过", "待审批", "已驳回"];
const names =
  "财财 黄辣丁 土豆 小白 小黄 闹闹 二美 二胖 三胖 豆豆 奶糖 元宝 汤圆 琪琪 可乐 花卷 旺财 奶茶 糯米 布丁 团子 小七 点点 麦穗 阿福".split(
    " ",
  );
const people = "陈明 李晓慧 周晓宁 王海 孙梦瑶 林浩 刘敏 吴嘉 赵建国 方悦 何文涛 徐佳".split(" ");
export const places = ["锦城", "青山湖", "天目山", "昌化", "於潜"];
const daily = [6, 4, 8, 3, 6, 2, 4];
export const dogs = Array.from({ length: 101 }, (_, i) => {
  const n = i + 1,
    id = "QZ" + String(n).padStart(6, "0");
  let day = 0,
    offset = i;
  while (offset >= (daily[day] ?? 1 + ((day * 7) % 5))) {
    offset -= daily[day] ?? 1 + ((day * 7) % 5);
    day++;
  }
  const time =
    dateKey(day) +
    " " +
    new Date((54240 - offset * 2900 - (i % 60)) * 1000).toISOString().slice(11, 19);
  const k = (i * 37) % 101;
  const breedIndex =
    [0, 1, 0, 3, 1, 0, 2, 2, 2, 4][i] ??
    [23, 41, 55, 67, 77, 85, 91, 96, 99, 101].findIndex((limit) => k < limit);
  const area = (i * 3 + day) % 5,
    place = places[area],
    dept = place + "派出所";
  const review =
    statuses[[0, 0, 1, 0, 2, 1, 0, 0, 0, 0][i] ?? (i % 11 === 0 ? 2 : i % 5 === 0 ? 1 : 0)];
  const status = (i % 13 === 4 || i % 17 === 5) && review === statuses[0] ? statuses[1] : review;
  const weight = [14, 9, 5, 6, 25, 11, 17, 27, 3, 7][breedIndex] + (i % 3);
  const years = 1 + ((i * 5) % 7);
  const owner =
    i % 13 === 4 || i % 17 === 5
      ? null
      : {
          id: "YQR" + (1001 + i),
          name: people[i % people.length],
          phone: "13" + (i % 10) + "****" + (1000 + i * 31),
          card: "330185********" + (3010 + i * 19),
          address: place + (area < 2 ? "街道" : "镇") + "安和路" + (n + 18) + "号",
          adopted: dateKey(years * 320),
        };
  const vaccines =
    i % 17 === 5
      ? []
      : ["狂犬病疫苗", "犬四联疫苗"].slice(0, i % 4 === 1 ? 1 : 2).map((type, j) => ({
          type,
          date: dateKey(day + 15 + (i % 70) + 30 * j),
          place: place + "动物诊疗中心",
          id: `YM${n}-${j + 1}`,
        }));
  return {
    id,
    day,
    time,
    name: names[i % names.length],
    sex: (i * 3) % 7 < 3 ? "公" : "母",
    breed: breeds[breedIndex],
    years,
    weight,
    bodySize: weight >= 25 ? sizes[0] : weight >= 10 ? sizes[1] : sizes[2],
    height: [42, 36, 26, 25, 54, 26, 49, 56, 20, 32][breedIndex] + (i % 4),
    color: ["黄白", "赤色", "棕色", "白色", "金色", "黄白", "黑白", "黑色", "白色", "椒盐色"][
      breedIndex
    ],
    operator: people[(i + 3) % people.length],
    dept,
    reviewer: status === statuses[1] ? "" : "陈晓东",
    approvalUnit: status === statuses[1] ? "" : dept,
    area,
    jurisdiction: place,
    status,
    owner,
    vaccines,
    certificate: `LA${time.slice(0, 4)}${String(n).padStart(6, "0")}`,
    reviewTime: status === statuses[1] ? "" : time.slice(0, 10) + " 16:28:30",
  };
});
export type DogRecord = (typeof dogs)[number];
export const breedRanking = breeds
  .map((breed) => ({ breed, count: dogs.filter((d) => d.breed === breed).length }))
  .filter((item) => item.count > 0)
  .sort((a, b) => b.count - a.count)
  .slice(0, 10);
export function dogDetails(d: DogRecord) {
  const o = d.owner,
    reviewed = d.status !== statuses[1],
    code = "3301850" + (d.area + 1);
  const basic = {
    犬只昵称: d.name,
    犬只编号: d.id,
    犬只品种: d.breed,
    犬只性别: d.sex,
    犬只年龄: d.years + " 岁",
    犬只体型: d.bodySize,
    犬只体重: d.weight + " kg",
    犬只身高: d.height + " cm",
    犬只毛色: d.color,
    其他特征: "—",
    备注: "—",
  };
  const sections: {
    title: string;
    rows: Record<string, string>[];
    more?: Record<string, string>;
  }[] = [
    {
      title: "犬只主人信息",
      rows: o
        ? [
            {
              犬只主人: o.name,
              联系电话: o.phone,
              证件号码: o.card,
              居住地址: o.address,
              领养时间: o.adopted,
            },
          ]
        : [],
      more: o
        ? {
            关联编号: "GL" + d.id,
            养犬人ID: o.id,
            证件类型: "居民身份证",
            居住地地址ID: "DZ" + o.id,
            关联备注: "—",
          }
        : undefined,
    },
    {
      title: "疫苗接种记录",
      rows: d.vaccines.map((v) => ({
        接种编号: v.id,
        接种类型: v.type,
        接种时间: v.date,
        接种地点: v.place,
        备注: "—",
      })),
    },
    {
      title: "审批信息",
      rows: [
        {
          审批状态: d.status,
          审批部门: d.approvalUnit,
          审批人: d.reviewer,
          审批时间: d.reviewTime,
          审批意见: !reviewed
            ? "—"
            : d.status === statuses[0]
              ? "符合登记要求"
              : "请补充养犬人及免疫证明材料",
        },
      ],
      more: reviewed
        ? {
            审批人员ID: "SH10003",
            审批部门代码: code,
            犬只证号: d.status === statuses[0] ? d.certificate : "—",
          }
        : undefined,
    },
    {
      title: "录入及管辖信息",
      rows: [
        {
          录入人: d.operator,
          录入时间: d.time,
          录入部门: d.dept,
          辖区: d.jurisdiction,
          管辖派出所: d.jurisdiction + "派出所",
        },
      ],
      more: {
        市局代码: "330100",
        分县局代码: "330185",
        派出所代码: code,
        责任区代码: code + "01",
        管辖市局代码: "330100",
        管辖分县局代码: "330185",
        管辖派出所代码: code,
        管辖责任区代码: code + "01",
      },
    },
  ];
  return { basic, sections };
}
