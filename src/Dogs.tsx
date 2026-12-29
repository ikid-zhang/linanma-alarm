import { useEffect, useState } from "react";
import {
  ChevronDown,
  Download,
  Search,
  RotateCcw,
  X,
  PawPrint,
  ShieldCheck,
  Dog,
} from "lucide-react";
import { DashboardCharts } from "./Charts";
import Pagination from "./Pagination";
import {
  dogs,
  breeds,
  breedRanking,
  places,
  statuses,
  sizes,
  dogDetails,
  type DogRecord,
} from "./dogData";

const empty = {
  q: "",
  breed: "",
  bodySize: "",
  jurisdiction: "",
  status: "",
  sex: "",
  owner: "",
  vaccine: "",
  from: "",
  to: "",
};
const headings = [
  "犬只昵称",
  "关联养犬人",
  "犬只品种",
  "犬只性别",
  "操作人",
  "操作时间",
  "操作人部门",
  "审批状态",
  "操作",
];
const sizeCounts = sizes.map((label) => dogs.filter((d) => d.bodySize === label).length);
function DogBadge() {
  return (
    <div className="beacon dogBadge" aria-hidden="true">
      <div>
        <Dog size={58} strokeWidth={1.65} />
      </div>
    </div>
  );
}
export default function Dogs({ visible }: { visible: boolean }) {
  const [filters, apply] = useState(empty),
    [draft, edit] = useState(empty),
    [active, select] = useState(""),
    [page, go] = useState(1),
    [size, resize] = useState(10),
    [advanced, expand] = useState(false);
  const [dialog, show] = useState<{ dog: DogRecord; title: string }>(),
    [reason, setReason] = useState(""),
    [cancelled, cancel] = useState<Record<string, string>>({});
  useEffect(() => {
    if (!visible) {
      show(undefined);
      return;
    }
    function close(e: KeyboardEvent) {
      if (e.key === "Escape") show(undefined);
    }
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [visible]);
  if (!visible) return null;
  function search(next = empty, label = next.bodySize || next.jurisdiction || next.breed) {
    edit(next);
    apply(next);
    select(label);
    go(1);
  }
  function pick(key: string) {
    if (!key || active === key) return search();
    const field = breeds.includes(key)
      ? { breed: key }
      : places.includes(key)
        ? { jurisdiction: key }
        : statuses.includes(key) || key === "已注销"
          ? { status: key }
          : { bodySize: key };
    search({ ...empty, ...field }, key);
  }
  const status = (d: DogRecord) => (cancelled[d.id] ? "已注销" : d.status);
  const list = dogs.filter(
    (d) =>
      (!filters.bodySize || filters.bodySize === d.bodySize) &&
      (!filters.breed || filters.breed === d.breed) &&
      (!filters.jurisdiction || filters.jurisdiction === d.jurisdiction) &&
      (!filters.status || filters.status === status(d)) &&
      (!filters.sex || d.sex === filters.sex) &&
      (!filters.owner || !!d.owner === (filters.owner === "已关联")) &&
      (!filters.vaccine || !!d.vaccines.length === (filters.vaccine === "有记录")) &&
      d.time >= filters.from &&
      (!filters.to || d.time.slice(0, 10) <= filters.to) &&
      [d.name, d.id, d.operator, d.dept, d.owner?.name, d.owner?.phone].some((s) =>
        s?.includes(filters.q.trim()),
      ),
  );
  const current = Math.min(page, Math.max(1, Math.ceil(list.length / size)));
  function field(
    key: "bodySize" | "breed" | "jurisdiction" | "status" | "sex" | "owner" | "vaccine",
    label: string,
    options: string[],
  ) {
    return (
      <label>
        {label}
        <select value={draft[key]} onChange={(e) => edit({ ...draft, [key]: e.target.value })}>
          <option value="">全部</option>
          {options.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </label>
    );
  }
  function open(dog: DogRecord, title: string) {
    show({ dog, title });
    setReason("");
  }
  function exportDogs() {
    const values = list.map((d) => [
      d.name,
      d.owner ? "是" : "否",
      d.breed,
      d.sex,
      d.operator,
      d.time,
      d.dept,
      status(d),
    ]);
    const csv = [headings.slice(0, -1), ...values].map((row) => row.join(",")).join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" }));
    a.download = "犬只管理列表.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 500);
  }
  const dog = dialog?.dog;
  return (
    <div className="workspace dogs">
      <DashboardCharts
        title="犬只总数"
        unit="只"
        distribution="辖区分布"
        pick={pick}
        active={active}
        icon={<DogBadge />}
        stats={statuses.map((s) => [s, dogs.filter((d) => status(d) === s).length])}
        records={dogs.map((d) => ({ day: d.day, category: d.jurisdiction }))}
      >
        <section>
          <h2>犬只体型分布</h2>
          <div className="sizeBars">
            {sizes.map((label, i) => {
              const count = sizeCounts[i];
              return (
                <button
                  key={label}
                  aria-pressed={filters.bodySize === label}
                  onClick={() => pick(label)}
                >
                  <div>
                    <i style={{ height: `${(count / Math.max(...sizeCounts)) * 78}%` }}>
                      <b>{count} 只</b>
                    </i>
                  </div>
                  {label}
                  <span>{((count / dogs.length) * 100).toFixed(1)}%</span>
                </button>
              );
            })}
          </div>
          <p className="text-center text-xs text-slate-500">
            体重分界：小型 &lt; 10 kg，大型 ≥ 25 kg
          </p>
        </section>
        <section>
          <h2>犬只品种 Top 10</h2>
          <div className="breedRanking">
            {breedRanking.map(({ breed, count }, i) => (
              <button
                key={breed}
                aria-pressed={filters.breed === breed}
                onClick={() => pick(breed)}
              >
                <span>{i + 1}</span>
                {breed}
                <i>
                  <i style={{ width: `${(100 * count) / breedRanking[0].count}%` }} />
                </i>
                <b>{count}</b>
              </button>
            ))}
          </div>
        </section>
      </DashboardCharts>
      <section className="records">
        <div className="flex justify-between items-center">
          <h2>
            犬只管理列表
            {active && (
              <button className="chip" onClick={() => search()}>
                {active}
                <X size={13} />
              </button>
            )}
            {active !== "已注销" && Object.keys(cancelled).length > 0 && (
              <button className="chip" onClick={() => pick("已注销")}>
                已注销 {Object.keys(cancelled).length}
              </button>
            )}
          </h2>
          <button className="btn export" disabled={!list.length} onClick={exportDogs}>
            <Download />
            导出
          </button>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            search(draft);
          }}
        >
          <label>
            关键词
            <input
              placeholder="请输入犬只昵称、养犬人或操作人"
              value={draft.q}
              onChange={(e) => edit({ ...draft, q: e.target.value })}
            />
          </label>
          {field("breed", "犬只品种", breeds)}
          {field("status", "审批状态", [...statuses, "已注销"])}
          <button className="btn primary">
            <Search />
            查询
          </button>
          <button type="button" className="btn" onClick={() => search()}>
            <RotateCcw />
            重置
          </button>
          <button
            type="button"
            className="link flex gap-1 items-center"
            aria-expanded={advanced}
            onClick={() => expand(!advanced)}
          >
            高级搜索
            <ChevronDown size={15} className={advanced ? "rotate-180" : ""} />
          </button>
          <div className="extra" hidden={!advanced}>
            {field("bodySize", "犬只体型", sizes)}
            {field("jurisdiction", "管辖区域", places)}
            {field("sex", "犬只性别", ["公", "母"])}
            {field("owner", "养犬人", ["已关联", "未关联"])}
            {field("vaccine", "疫苗接种", ["有记录", "无记录"])}
            <label>
              登记时间
              <input
                type="date"
                max={draft.to}
                value={draft.from}
                onChange={(e) => edit({ ...draft, from: e.target.value })}
              />
              至
              <input
                type="date"
                min={draft.from}
                value={draft.to}
                onChange={(e) => edit({ ...draft, to: e.target.value })}
              />
            </label>
          </div>
        </form>
        <table>
          <thead>
            <tr>
              {headings.map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {list.slice((current - 1) * size, current * size).map((d) => (
              <tr key={d.id}>
                <td>{d.name}</td>
                <td title={d.owner?.name}>{d.owner ? "是" : "否"}</td>
                <td>{d.breed}</td>
                <td>{d.sex}</td>
                <td>{d.operator}</td>
                <td>{d.time}</td>
                <td>{d.dept}</td>
                <td>
                  <span className={"tag review" + statuses.indexOf(status(d))}>{status(d)}</span>
                </td>
                <td>
                  <div className="dogActions">
                    <button className="link" onClick={() => open(d, "犬只详情")}>
                      查看
                    </button>
                    {status(d) === statuses[0] && (
                      <button className="link" onClick={() => open(d, "犬只证")}>
                        犬只证查看
                      </button>
                    )}
                    {!cancelled[d.id] && (
                      <button className="text-red-500" onClick={() => open(d, "注销犬只")}>
                        注销
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!list.length && (
          <div className="text-center py-14 text-slate-500">
            暂无符合条件的犬只记录　
            <button className="link" onClick={() => search()}>
              清除筛选
            </button>
          </div>
        )}
        <Pagination total={list.length} page={current} size={size} go={go} resize={resize} />
      </section>
      {dialog && dog && (
        <div className="overlay" onClick={() => show(undefined)}>
          <article role="dialog" aria-label={dialog.title} onClick={(e) => e.stopPropagation()}>
            <div className="dialogHead">
              <h2>{dialog.title}</h2>
              <button aria-label="关闭" onClick={() => show(undefined)}>
                <X size={19} />
              </button>
            </div>
            {dialog.title === "犬只详情" && (
              <>
                {cancelled[dog.id] && (
                  <p className="p-3 bg-slate-100 break-all">已注销 · {cancelled[dog.id]}</p>
                )}
                {dogDetails(dog).map(([title, fields]) => (
                  <div key={title}>
                    <h3>{title}</h3>
                    <dl>
                      {Object.entries(fields).map(([k, v]) => (
                        <div key={k}>
                          <dt>{k}</dt>
                          <dd>{v}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ))}
              </>
            )}
            {dialog.title === "犬只证" && (
              <div className="dogCert">
                <div className="flex items-center gap-3 text-xl font-bold">
                  <ShieldCheck size={30} />
                  电子犬只证<span className="ml-auto text-sm font-normal">演示样证</span>
                </div>
                <p className="mt-3 mb-6">证号　{dog.certificate}</p>
                <PawPrint className="float-right opacity-15" size={118} />
                <b className="text-2xl">{dog.name}</b>
                <p>
                  {dog.breed}　{dog.sex}　{dog.color}　{dog.years} 岁
                </p>
                <p>
                  养犬人　{dog.owner?.name ?? "未关联"}　{dog.owner?.phone}
                </p>
                <p>
                  签发单位　{dog.dept}　　签发日期　{dog.reviewTime.slice(0, 10)}
                </p>
              </div>
            )}
            {dialog.title === "注销犬只" && (
              <>
                <h3>确认注销「{dog.name}」的登记？</h3>
                <p>
                  {dog.id}　{dog.breed}　养犬人：{dog.owner?.name ?? "未关联"}
                </p>
                <p className="my-4 text-slate-500">
                  注销后保留档案，犬只证将不再显示。本次模拟操作仅在当前页面有效。
                </p>
                <label>
                  注销原因
                  <input
                    className="flex-1"
                    placeholder="请输入注销原因"
                    maxLength={100}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                  />
                </label>
                <div className="flex justify-end mt-5 gap-3">
                  <button className="btn" onClick={() => show(undefined)}>
                    取消
                  </button>
                  <button
                    className="btn primary"
                    disabled={!reason.trim()}
                    onClick={() => {
                      cancel({ ...cancelled, [dog.id]: reason.trim() });
                      show(undefined);
                    }}
                  >
                    确认注销
                  </button>
                </div>
              </>
            )}
          </article>
        </div>
      )}
    </div>
  );
}
