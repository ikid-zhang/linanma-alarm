export const categories = [
  "重点人员比对",
  "多居住轨迹",
  "辖区内居住人员未落房屋",
  "超24小时未审批预警",
];
export const roles = ["派出所民警", "责任区民警", "分局治安大队", "市局治安支队"];
export const branches = [
  "巴宜区分局",
  "米林市公安局",
  "工布江达县公安局",
  "波密县公安局",
  "察隅县公安局",
  "墨脱县公安局",
  "朗县公安局",
];
export const stations = [
  ["八一镇", "百巴镇"],
  ["米林镇", "扎西绕登"],
  ["工布江达镇", "巴河镇"],
  ["扎木镇", "古乡"],
  ["竹瓦根镇", "下察隅镇"],
  ["墨脱镇", "背崩乡"],
  ["朗镇", "洞嘎镇"],
]
  .flat()
  .map((s) => s + "派出所");
export const areas = ["第一责任区", "第二责任区", "第三责任区"];
export const states = ["待签收", "待处置", "已处置", "草稿"];
export const hour = 3600000;
export const stamp = (time: number) =>
  new Date(time).toLocaleString("sv-SE", { hour12: false }).slice(0, 16);
export type AlertTask = {
  id: string;
  type: number;
  scene: string;
  person: string;
  station: number;
  area: number;
  created: number;
  due: number;
  status: string;
  note: string;
  events: { name: string; time: number; text: string; files?: File[] }[];
};
const people = [
  "张某明",
  "李某华",
  "王某",
  "林芝阳光公寓",
  "刘某平",
  "陈某伟",
  "赵某芳",
  "次某",
  "何某东",
  "杨某",
  "周某军",
  "徐某梅",
];
const notes = [
  "居住登记信息触发人员比对预警，请人工核实身份、实际居住情况及活动状态。",
  "发现新增居住地址，请核实迁居情况及历史居住关系，必要时到来源业务办理注销。",
  "居住轨迹超过24小时仍未关联房屋，请核查实际居住地址及房屋码登记情况。",
  "业务申请超过24小时未审批，请到对应业务入口办理并反馈结果。",
];
export function initialTasks(): AlertTask[] {
  const now = Date.now();
  return Array.from({ length: 86 }, (_, i) => {
    const type = i % 4,
      station = i < 26 ? 0 : 1 + ((i - 26) % 13),
      area = i % 3,
      done = i % 26 >= 18,
      signed = done || (i % 3 !== 0 && i % 5 !== 0);
    const due =
      now +
      [-2.5, 3.6, 7.25, 12, -1, 16, 18, 20, 5, 9, 14, 6, -8, 20, 10, 15, 18, 11][i % 18] * hour;
    const created = due - (type === 0 ? 24 : 120) * hour;
    const events: AlertTask["events"] = [];
    if (i % 5 === 0 || i === 3)
      events.push({
        name: "分局督办",
        time: created + hour,
        text: "请尽快完成现场核查并反馈结果。",
      });
    if (signed)
      events.push({ name: "任务签收", time: created + 2 * hour, text: "派出所民警已签收" });
    if (done)
      events.push({
        name: "处置反馈",
        time: created + 3 * hour,
        text: "已完成核实并更新登记信息。",
      });
    return {
      id: "YJ" + new Date().getFullYear() + String(i + 1).padStart(6, "0"),
      person: people[i % people.length],
      type,
      scene: ["新增居住轨迹", "新增居住地址", "居住轨迹关联核验", "租房备案"][type],
      note: notes[type],
      created,
      due,
      station,
      area,
      status: states[done ? 2 : signed ? 1 : 0],
      events,
    };
  });
}
export const pending = (t: AlertTask) => t.status === states[0] || t.status === states[1];
export const urged = (t: AlertTask) => pending(t) && t.events.some((e) => e.name.includes("督办"));
export const inScope = (t: AlertTask, role: number) =>
  role === 3 || (role === 2 && t.station < 2) || (t.station === 0 && (role === 0 || t.area === 0));
