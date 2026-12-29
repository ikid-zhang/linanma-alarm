import { useEffect, useState } from "react";
import {
  Shield,
  TreePine,
  ChevronDown,
  ChevronRight,
  Dog,
  PanelLeftClose,
  House,
  Siren,
  MapPinned,
  ChartNoAxesCombined,
  Users,
  Bell,
  Maximize,
  UserRound,
  Search,
  RotateCcw,
  Download,
  CalendarDays,
  X,
  ArrowUpDown,
  Menu,
  Clock3,
  Settings,
} from "lucide-react";
import AlertCenter from "./AlertCenter";
import Dogs from "./Dogs";
import Pagination from "./Pagination";
import Charts from "./Charts";
import { Forest } from "./Art";
import PushDetails, { PushStatus, initialFailure } from "./PushDetails";
import { rows, dateKey, details, type Alarm } from "./data";

const blank = { q: "", status: "", from: "", to: "", region: "" };
const groups = [
  ["首页", House, []],
  ["协同预警中心", Bell, []],
  ["报警管理", Siren, ["一键报警"]],
  ["犬只管理", Dog, []],
  ["人员管理", Users, ["报警人信息"]],
  ["林区管理", MapPinned, ["报警地址统计"]],
  ["统计分析", ChartNoAxesCombined, ["每日报警统计"]],
  ["系统设置", Settings, ["列表设置"]],
] as const;
const headers = [
  "序号",
  "报警人姓名",
  "报警人电话",
  "报警时间",
  "注销状态",
  "报警地址名称",
  "报警内容",
  "110推送状态",
  "操作",
];
function Clock() {
  const [now, set] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => set(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  return (
    <div className="flex gap-2 items-center">
      <Clock3 size={16} />
      {dateKey(0)} {now.toTimeString().slice(0, 8)}
    </div>
  );
}
function download(list: Alarm[]) {
  const values = list.map((r) => Object.assign({}, ...Object.values(details(r))));
  const csv = [Object.keys(values[0]), ...values.map((r) => Object.values(r))]
    .map((row) => row.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(","))
    .join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" }));
  a.download = "报警记录.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 500);
}
export default function App() {
  const [route, setRoute] = useState(location.hash);
  const dogs = route !== "#alarms";
  const dogId = route.startsWith("#dogs/") ? route.slice(6) : "";
  useEffect(() => {
    function switchPage() {
      setRoute(location.hash);
      setOpen(location.hash === "#alarms" ? "报警管理" : "");
      show("");
      window.scrollTo(0, 0);
    }
    window.addEventListener("hashchange", switchPage);
    return () => window.removeEventListener("hashchange", switchPage);
  }, []);
  const [retries, setRetries] = useState<Record<number, number>>({});
  const [collapsed, collapse] = useState(false),
    [open, setOpen] = useState(dogs ? "" : "报警管理"),
    [modal, show] = useState(""),
    [alarm, inspect] = useState<Alarm>(),
    [draft, edit] = useState(blank),
    [filters, apply] = useState(blank),
    [active, setActive] = useState(""),
    [page, go] = useState(1),
    [size, resize] = useState(10),
    [asc, sort] = useState(false),
    [calendar, toggle] = useState(false),
    [compact, density] = useState(false),
    [read, mark] = useState(false);
  useEffect(() => {
    function close(e: KeyboardEvent) {
      if (e.key === "Escape") {
        show("");
        toggle(false);
      }
    }
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);
  function search(f = blank, label = f.region) {
    edit(f);
    apply(f);
    setActive(label);
    go(1);
    toggle(false);
  }
  function pick(s: string) {
    if (!s || active === s) return search();
    const d =
      s === "今日报警"
        ? dateKey(0)
        : s === "近7日报警"
          ? dateKey(6)
          : s === "本月报警"
            ? dateKey(0).slice(0, 8) + "01"
            : s;
    search(
      rows.some((r) => r.region === s)
        ? { ...blank, region: s }
        : { ...blank, from: d, to: s === d ? d : dateKey(0) },
      s,
    );
  }
  const list = rows.filter(
    (r) =>
      (!filters.region || r.region === filters.region) &&
      (!filters.status || r.status === filters.status) &&
      r.time >= filters.from &&
      (!filters.to || r.time.slice(0, 10) <= filters.to) &&
      [r.name, r.phone, r.address, r.content, r.identity].some((v) => v.includes(filters.q.trim())),
  );
  if (asc) list.reverse();
  const start = (page - 1) * size;
  function navigate(s: string) {
    show("");
    if (s === "协同预警中心") {
      location.hash = "alerts";
      return;
    }
    if (s === "犬只管理") {
      location.hash = "dogs";
      return;
    }
    if (["首页", "一键报警"].includes(s)) {
      location.hash = "alarms";
      setOpen("报警管理");
      search();
      sort(false);
      window.scrollTo(0, 0);
    } else show(s);
  }
  function detail(r: Alarm) {
    inspect(r);
    show("报警详情");
  }
  const dimension = (r: Alarm) => (modal === "报警地址统计" ? r.address : r.time.slice(0, 10));
  if (!route || route === "#alerts") return <AlertCenter />;
  return (
    <div
      className={`${collapsed ? "collapsed" : ""} ${compact ? "compact" : ""}`}
      onClick={() => toggle(false)}
    >
      <header>
        <div className="logo">
          <Shield size={40} fill="#eaf8ff" />
          <TreePine size={25} color="#085abe" strokeWidth={2.6} />
        </div>
        <strong>林安码</strong>
        <span className="brand">综合管理平台</span>
        <div className="ml-auto flex items-center gap-6 relative">
          <Clock />
          <button
            title="全屏"
            onClick={() =>
              document.fullscreenElement
                ? document.exitFullscreen()
                : document.documentElement.requestFullscreen().catch(() => show("全屏提示"))
            }
          >
            <Maximize size={18} />
          </button>
          <button
            title="消息通知"
            className="relative"
            onClick={() => {
              show("消息通知");
              mark(true);
            }}
          >
            <Bell size={19} />
            {!read && <i className="alert" />}
          </button>
          <button className="user" onClick={() => show("个人信息")}>
            <span>
              <UserRound size={20} />
            </span>
            管理员
            <ChevronDown size={14} />
          </button>
        </div>
      </header>
      <aside>
        <Forest />
        {groups.map(([name, Icon, items]) => (
          <div className="relative" key={name}>
            <button
              title={name}
              className={
                "nav " +
                (dogs
                  ? name === "犬只管理"
                    ? "chosen"
                    : ""
                  : name === "报警管理"
                    ? "current"
                    : "")
              }
              onClick={() => {
                if (!items.length) return navigate(name);
                collapse(false);
                setOpen(open === name && !collapsed ? "" : name);
              }}
            >
              <Icon size={18} />
              {!collapsed && (
                <>
                  {name}
                  {!!items.length && (
                    <ChevronDown
                      size={15}
                      className={"ml-auto " + (open === name ? "rotate-180" : "")}
                    />
                  )}
                </>
              )}
            </button>
            {!collapsed &&
              open === name &&
              items.map((s) => (
                <button
                  className={"sub " + (!dogs && s === "一键报警" ? "chosen" : "")}
                  key={s}
                  onClick={() => navigate(s)}
                >
                  {s}
                </button>
              ))}
          </div>
        ))}
      </aside>
      <main>
        <nav>
          <button onClick={() => collapse(!collapsed)} title="切换侧边栏">
            {collapsed ? <Menu size={18} /> : <PanelLeftClose size={18} />}
          </button>
          <button onClick={() => navigate("首页")}>首页</button>
          <ChevronRight />
          {dogs ? (
            dogId ? (
              <>
                <a href="#dogs">犬只管理</a>
                <ChevronRight />
                <b>犬只详情</b>
                <a className="btn ml-auto" href="#dogs">
                  返回列表
                </a>
              </>
            ) : (
              <b>犬只管理</b>
            )
          ) : (
            <>
              报警管理
              <ChevronRight />
              <b>一键报警</b>
            </>
          )}
        </nav>
        <div hidden={!dogs}>
          <Dogs visible={dogs} dogId={dogId} />
        </div>
        {!dogs && (
          <div className="workspace">
            <Charts active={active} pick={pick} />
            <section className="records">
              <div className="flex items-center justify-between">
                <h2>
                  报警记录
                  <span className="text-xs font-normal text-slate-500">110 推送演示</span>
                  {active && (
                    <button className="chip" onClick={() => search()}>
                      {active}
                      <X size={13} />
                    </button>
                  )}
                </h2>
                <button
                  className="btn export"
                  disabled={!list.length}
                  onClick={() => download(list)}
                >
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
                    placeholder="请输入报警人姓名、电话或地址"
                    value={draft.q}
                    onChange={(e) => edit({ ...draft, q: e.target.value })}
                  />
                </label>
                <label>
                  注销状态
                  <select
                    value={draft.status}
                    onChange={(e) => edit({ ...draft, status: e.target.value })}
                  >
                    <option value="">全部状态</option>
                    {["未注销", "已注销"].map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </label>
                <div
                  className="relative flex items-center gap-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  报警时间
                  <button type="button" className="date" onClick={() => toggle(!calendar)}>
                    <CalendarDays size={15} />
                    {draft.from || "开始日期"}
                    <span>至</span>
                    {draft.to || "结束日期"}
                  </button>
                  {calendar && (
                    <div className="calendar">
                      {(["from", "to"] as const).map((key, i) => (
                        <label key={key}>
                          {i ? "结束" : "开始"}日期
                          <input
                            type="date"
                            value={draft[key]}
                            min={i ? draft.from : undefined}
                            max={i ? dateKey(0) : draft.to || dateKey(0)}
                            onChange={(e) => edit({ ...draft, [key]: e.target.value })}
                          />
                        </label>
                      ))}
                      <div className="flex justify-end gap-3">
                        <button type="button" onClick={() => edit({ ...draft, from: "", to: "" })}>
                          清空
                        </button>
                        <button className="btn primary">确定</button>
                      </div>
                    </div>
                  )}
                </div>
                <button className="btn primary">
                  <Search />
                  查询
                </button>
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    search();
                    sort(false);
                  }}
                >
                  <RotateCcw />
                  重置
                </button>
              </form>
              <table>
                <thead>
                  <tr>
                    {headers.map((s, i) => (
                      <th key={s}>
                        {i === 3 ? (
                          <button
                            onClick={() => {
                              sort(!asc);
                              go(1);
                            }}
                          >
                            {s}
                            <ArrowUpDown size={13} className="inline ml-1" />
                          </button>
                        ) : (
                          s
                        )}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {list.slice(start, start + size).map((r, i) => (
                    <tr key={r.id}>
                      <td>{start + i + 1}</td>
                      <td>{r.name}</td>
                      <td>{r.phone}</td>
                      <td>{r.time}</td>
                      <td>
                        <span className={r.cancelled ? "tag cancelled" : "tag"}>{r.status}</span>
                      </td>
                      <td title={r.address}>{r.address}</td>
                      <td title={r.content}>{r.content}</td>
                      <td>
                        <PushStatus failed={initialFailure(r) && !retries[r.id]} />
                      </td>
                      <td>
                        <button className="link" onClick={() => detail(r)}>
                          查看详情
                        </button>
                        {initialFailure(r) && !retries[r.id] && (
                          <button
                            className="retry"
                            onClick={() => {
                              inspect(r);
                              show("重新推送");
                            }}
                          >
                            推送
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!list.length && (
                <div className="text-center py-14 text-slate-500">
                  暂无符合条件的报警记录　
                  <button className="link" onClick={() => search()}>
                    清除筛选
                  </button>
                </div>
              )}
              <Pagination total={list.length} page={page} size={size} go={go} resize={resize} />
            </section>
          </div>
        )}
      </main>
      {modal && (
        <div className="overlay" onClick={() => show("")}>
          <article role="dialog" aria-label={modal} onClick={(e) => e.stopPropagation()}>
            <div className="dialogHead">
              <h2>{modal}</h2>
              <button onClick={() => show("")}>
                <X size={19} />
              </button>
            </div>
            {modal === "重新推送" && alarm && (
              <div>
                <h3>确认模拟推送至 110 报警平台？</h3>
                <p>
                  {alarm.name}　{alarm.time}　{alarm.status}
                </p>
                <p className="mt-2">
                  {alarm.address} · {alarm.content}
                </p>
                <p className="my-5 text-slate-500">
                  仅演示重推流程，不会发送真实报警。刷新页面后恢复初始状态。
                </p>
                <div className="flex justify-end gap-3">
                  <button className="btn" onClick={() => show("")}>
                    取消
                  </button>
                  <button
                    className="btn primary"
                    onClick={() => {
                      const time = Math.max(
                        Date.now(),
                        new Date(alarm.time.replace(" ", "T")).getTime() + 10000,
                      );
                      setRetries((prev) => ({ ...prev, [alarm.id]: time }));
                      show("");
                    }}
                  >
                    确认模拟推送
                  </button>
                </div>
              </div>
            )}
            {modal === "报警详情" &&
              alarm &&
              Object.entries(details(alarm)).map(([title, fields]) => (
                <div key={title}>
                  <h3>{title}</h3>
                  <dl>
                    {Object.entries(fields).map(([k, v]) => (
                      <div key={k}>
                        <dt>{k}</dt>
                        <dd>{String(v)}</dd>
                      </div>
                    ))}
                  </dl>
                  {title === "报警信息" && <PushDetails alarm={alarm} retry={retries[alarm.id]} />}
                </div>
              ))}
            {modal === "个人信息" && <p>管理员　｜　林安码综合管理平台　｜　系统管理员</p>}
            {modal === "全屏提示" && <p>当前浏览器限制了全屏显示，请使用浏览器的全屏功能。</p>}
            {modal === "列表设置" && (
              <label>
                <input type="checkbox" checked={compact} onChange={() => density(!compact)} />
                紧凑行距
              </label>
            )}
            {(modal === "消息通知" || modal === "报警人信息") &&
              rows.slice(0, modal === "消息通知" ? 5 : 15).map((r) => (
                <button className="entry" key={r.id} onClick={() => detail(r)}>
                  {r.name}　
                  {modal === "消息通知" ? r.content + "　" + r.time : r.phone + "　" + r.identity}
                  <ChevronRight size={15} />
                </button>
              ))}
            {modal.endsWith("统计") &&
              [...new Set(rows.map(dimension))].map((k) => (
                <button
                  key={k}
                  className="entry"
                  onClick={() => {
                    location.hash = "alarms";
                    search(
                      modal === "报警地址统计" ? { ...blank, q: k } : { ...blank, from: k, to: k },
                      k,
                    );
                    show("");
                  }}
                >
                  {k}
                  <span>{rows.filter((r) => dimension(r) === k).length} 起　›</span>
                </button>
              ))}
          </article>
        </div>
      )}
    </div>
  );
}
