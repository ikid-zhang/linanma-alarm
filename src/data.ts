export const types = ["森林火灾", "盗砍盗伐", "人员求助", "野生动物", "其他报警"];
export const colors = [
  "#2677ff",
  "#19c4b4",
  "#ffab32",
  "#8566ee",
  "#48c2f7",
  "#f27579",
  "#435bb9",
  "#85c64a",
  "#d879cb",
  "#2093a4",
];
const names =
  "张建国 李明华 王志强 陈晓燕 刘伟 赵丽华 周建军 吴海涛 徐敏 孙志远 林涛 黄勇 杨帆 何文杰 郑小芳".split(
    " ",
  );
const addresses = [
  "锦城街道青山湖森林公园北门",
  "天目山镇西天目山景区入口",
  "太湖源镇白沙村后山",
  "昌化镇大明山林区巡护道",
  "青山湖街道石山村林区",
  "清凉峰镇龙岗山林场",
  "於潜镇千茂村东侧山坡",
  "板桥镇上田村竹林",
  "龙岗镇浙西大峡谷步道",
  "河桥镇柳溪江林区",
];
const texts = [
  ["发现山坡有浓烟，疑似发生山火", "林地有明火，火势正在蔓延", "有人在林区违规用火"],
  ["发现有人非法砍伐林木", "有人使用电锯砍树并装车", "发现多棵树木被盗伐"],
  ["登山途中迷路，请求救援", "有游客脚踝扭伤无法下山", "同行人员失联，需要帮助"],
  ["发现受伤的野生动物", "发现捕猎野生动物的陷阱", "野猪进入村庄附近农田"],
  ["林区道路被倒木阻断", "发现有人倾倒建筑垃圾", "巡护步道护栏损坏"],
];
const regions = addresses.map((address) => address.match(/^.+?(?:街道|镇|乡)/)?.[0] ?? "其他区域");
export function dateKey(days: number) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
let n = 0;
export const rows = Array.from({ length: 60 }, (_, day) => {
  const count = [32, 24, 38, 18, 29, 16, 22][day] ?? (day === 59 ? 47 : 14 + ((day * 7) % 12));
  return Array.from({ length: count }, (_, i) => {
    const id = ++n,
      area = (id - 1 + day) % 10,
      k = (id * 37) % 100;
    const type =
      [0, 1, 2, 3, 0, 4, 1, 2, 0, 3][id - 1] ??
      (k < 36 ? 0 : k < 61 ? 1 : k < 79 ? 2 : k < 92 ? 3 : 4);
    const seconds =
      (day ? 85160 : 56603) - Math.floor((i * (day ? 74000 : 55000)) / count) - ((i * 13) % 60);
    const time = dateKey(day) + " " + new Date(seconds * 1000).toISOString().slice(11, 19);
    return {
      id,
      day,
      time,
      name: names[(id - 1) % names.length],
      phone: ["138", "159", "137", "186", "135"][id % 5] + "****" + (1000 + ((id * 3571) % 9000)),
      identity: "330185********" + (1000 + ((id * 263) % 9000)),
      type,
      address: addresses[area],
      region: regions[area],
      area,
      content: texts[type][Math.floor((id - 1) / 5) % 3],
      x: (119.35 + area * 0.04123).toFixed(6),
      y: (30.19 + area * 0.018347).toFixed(6),
      cancelled: id % 19 === 0,
    };
  });
}).flat();
export type Alarm = (typeof rows)[number];
export function details(r: Alarm) {
  const audit = (label: string) =>
    Object.fromEntries(
      Object.entries({
        时间: r.time,
        人姓名: r.name,
        人ID: "RY" + (100000 + r.id),
        人部门: "林安码小程序",
        人部门ID: "33018501",
        IP: "192.0.2." + (1 + (r.id % 250)),
        设备类型: r.id % 2 ? "Android" : "iOS",
        手机号: r.phone,
        手机IMEI: "86*********" + r.phone.slice(-4),
        手机经度: r.x,
        手机纬度: r.y,
      }).map(([k, v]) => [label + k, v]),
    );
  return {
    报警信息: {
      主键ID: "BJ" + String(r.id).padStart(8, "0"),
      人员ID: "RY" + (100000 + r.id),
      报警人姓名: r.name,
      报警人电话: r.phone,
      身份证号: r.identity,
      报警时间: r.time,
      报警类型: types[r.type],
      报警地址ID: "DZ100" + r.area,
      报警坐标X: r.x,
      报警坐标Y: r.y,
      报警地址名称: r.address,
      报警内容: r.content,
      备注: "—",
    },
    录入信息: audit("录入"),
    最后修改信息: audit("最后修改"),
    注销信息: {
      注销标志: r.cancelled ? "已注销" : "未注销",
      注销原因: r.cancelled ? "重复报警" : "—",
      注销原因备注: r.cancelled ? "同一事件已登记" : "—",
      时间戳: r.time,
    },
  };
}
