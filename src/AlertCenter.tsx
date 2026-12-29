import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Search,
  SlidersHorizontal,
  ChevronRight,
  Plus,
  UserRound,
  House,
  Clock3,
  ClipboardList,
  ChartColumn,
  UserRoundSearch,
  MapPin,
  Route,
  FileClock,
  Check,
  X,
  AlarmClock,
  ClipboardCheck,
  MailOpen,
  Ellipsis,
  Paperclip,
  Building2,
  CheckCircle2,
} from "lucide-react";
import {
  initialTasks,
  states,
  categories,
  roles,
  stations,
  branches,
  areas,
  stamp,
  hour,
  pending,
  urged,
  inScope,
  type AlertTask,
} from "./alertData";
import AlertArt from "./AlertArt";
import "./alerts.css";
const icons = [UserRoundSearch, Route, House, FileClock];
const tabs = ["全部", "待签收", "待处置", "督办中", "已处置"];
const nav = ["预警任务", "统计分析", "我的"];
const empty = { type: "", station: "", area: "", late: false, from: "", to: "" };
const sheets = [
  "任务详情",
  "确认签收",
  "处置反馈",
  "任务督办",
  "任务推送",
  "新建任务",
  "筛选任务",
  "更多操作",
];
function downloadFile(file: File) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(file);
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
export default function AlertCenter() {
  const [tasks, setTasks] = useState(initialTasks),
    [role, setRole] = useState(0),
    [screen, page] = useState(0),
    [tab, choose] = useState("全部"),
    [sheet, open] = useState(-1),
    [id, select] = useState(""),
    [q, search] = useState(""),
    [filters, apply] = useState(empty),
    [draft, edit] = useState(empty),
    [notice, say] = useState(""),
    [now, tick] = useState(Date.now),
    [text, write] = useState(""),
    [target, sendTo] = useState(""),
    [files, attach] = useState<File[]>([]),
    [error, fail] = useState("");
  const supervisor = role > 1;
  const org = ["八一镇派出所", "八一镇派出所 · 第一责任区", "巴宜区分局", "林芝市公安局"][role];
  const scoped = tasks.filter((t) => inScope(t, role) && (supervisor || t.status !== "草稿"));
  const task = scoped.find((t) => t.id === id);
  const late = (t: AlertTask) => pending(t) && t.due < now;
  const stock = scoped.filter(pending);
  const units = stations.filter((_, i) => role === 3 || i < (role === 2 ? 2 : 1));
  const list = scoped.filter(
    (t) =>
      (tab === "全部" ||
        (tab === "待办" ? pending(t) : tab === "督办中" ? urged(t) : t.status === tab)) &&
      (!filters.late || late(t)) &&
      (!filters.type || categories[t.type] === filters.type) &&
      (!filters.station || stations[t.station] === filters.station) &&
      (!filters.area || areas[t.area] === filters.area) &&
      (!filters.from || stamp(t.created).slice(0, 10) >= filters.from) &&
      (!filters.to || stamp(t.created).slice(0, 10) <= filters.to) &&
      [t.person, t.id, t.scene, categories[t.type]].some((s) => s.includes(q.trim())),
  );
  const close = () => open(-1);
  useEffect(() => {
    const timer = setInterval(() => tick(Date.now()), 30000);
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", esc);
    return () => {
      clearInterval(timer);
      window.removeEventListener("keydown", esc);
    };
  }, []);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => say(""), 2400);
    return () => clearTimeout(timer);
  }, [notice]);
  function reset(key = "全部", next = empty) {
    apply(next);
    choose(key);
    search("");
    page(0);
    close();
  }
  function action(mode: number, t?: AlertTask) {
    select(t?.id || "");
    open(mode);
    fail("");
    attach([]);
    edit(filters);
    write(
      mode === 4 && t
        ? `${t.person} · ${categories[t.type]}，请于 ${stamp(t.due)} 前核实并反馈。`
        : "",
    );
    sendTo(t ? areas[t.area] + "民警" : "");
  }
  function deadline(t: AlertTask) {
    const diff = Math.ceil(Math.abs(t.due - now) / 60000);
    return (
      (late(t) ? "已超时 " : "剩余 ") +
      (diff >= 60 ? Math.floor(diff / 60) + "小时" : "") +
      (diff % 60 ? (diff % 60) + "分" : "")
    );
  }
  function submit() {
    if (!task || !pending(task)) return;
    if (sheet !== 1 && !text.trim())
      return fail("请先填写" + ["", "", "处置内容", "督办内容", "推送内容"][sheet]);
    const status = sheet === 1 ? "待处置" : sheet === 2 ? "已处置" : task.status;
    const event = {
      name: ["", "任务签收", "处置反馈", "任务督办", "任务推送"][sheet],
      time: Date.now(),
      text: `${org} · ${roles[role]}${sheet === 4 ? " → " + target : ""}：${sheet === 1 ? "已签收" : text.trim()}`,
      files,
    };
    setTasks(tasks.map((t) => (t.id === id ? { ...t, status, events: [...t.events, event] } : t)));
    close();
    say(
      [
        "",
        "签收成功，已转入待处置",
        "反馈已提交，任务已处置",
        "已下达督办要求",
        "已模拟推送至" + target,
      ][sheet],
    );
  }
  function create(form: HTMLFormElement, draftOnly: boolean) {
    const values = new FormData(form);
    const get = (k: string) => String(values.get(k) ?? "").trim();
    const due = new Date(get("due")).getTime();
    if (!get("person") || !get("scene") || !text.trim())
      return fail("请填写任务标题、关联人或单位及核实要求");
    if (!draftOnly && !(due > Date.now())) return fail("反馈截止时间需晚于当前时间");
    const created = Date.now();
    const added: AlertTask = {
      id: task?.id || "YJ" + created,
      type: +get("type"),
      person: get("person"),
      station: +get("station"),
      area: +get("area"),
      scene: get("scene"),
      note: text.trim(),
      created,
      due: due || created + 24 * hour,
      status: draftOnly ? "草稿" : "待签收",
      events: draftOnly
        ? []
        : [
            {
              name: "任务推送",
              text: `${org} · 已分派至${stations[+get("station")]}${areas[+get("area")]}`,
              time: created,
            },
          ],
    };
    setTasks([added, ...tasks.filter((t) => t.id !== added.id)]);
    reset();
    say(draftOnly ? "草稿已保存" : "任务已创建并模拟推送");
  }
  function actions(t: AlertTask) {
    if (t.status === "草稿")
      return (
        <button
          className="acMain"
          onClick={() => {
            action(5, t);
            write(t.note);
          }}
        >
          编辑草稿
        </button>
      );
    if (!pending(t))
      return (
        <button className="acLight" onClick={() => action(0, t)}>
          查看反馈
        </button>
      );
    return supervisor ? (
      <>
        <button className="acLight" onClick={() => action(4, t)}>
          推送
        </button>
        <button className="acMain" onClick={() => action(3, t)}>
          督办
        </button>
      </>
    ) : (
      <button className="acMain" onClick={() => action(t.status === "待签收" ? 1 : 2, t)}>
        {t.status === "待签收" ? "签收" : "去处置"}
      </button>
    );
  }
  function picker(key: "type" | "station" | "area", title: string, options: string[]) {
    return (
      <label>
        {title}
        <select value={draft[key]} onChange={(e) => edit({ ...draft, [key]: e.target.value })}>
          <option value="">全部</option>
          {options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      </label>
    );
  }
  function status(t: AlertTask) {
    return <span className={"acState s" + states.indexOf(t.status)}>{t.status}</span>;
  }
  const picks = Object.values(filters).filter(Boolean).length;
  return (
    <div className="acStage">
      <div className="acShell">
        <div className={"acHead " + (screen ? "short" : "")}>
          <div className="acTitle">
            <a href="#dogs" aria-label="返回管理平台">
              <ArrowLeft />
            </a>
            <strong>{screen ? nav[screen] : "协同预警中心"}</strong>
            <button aria-label="更多操作" onClick={() => action(7)}>
              <Ellipsis />
            </button>
          </div>
          {!screen && (
            <>
              <AlertArt />
              <button className="acHero" onClick={() => reset("待办")}>
                <span>
                  当前待办 <ChevronRight size={15} />
                </span>
                <div>
                  {stock.length}
                  <small>件</small>
                </div>
              </button>
            </>
          )}
        </div>
        <div className="acScroll" key={screen + ":" + role + ":" + tab + JSON.stringify(filters)}>
          {!screen && (
            <>
              <div className="acStats">
                {[MailOpen, ClipboardCheck, AlarmClock].map((Icon, i) => {
                  const label = ["待签收", "待处置", "已超时"][i];
                  return (
                    <button
                      key={label}
                      onClick={() => reset(i === 2 ? "全部" : label, { ...empty, late: i === 2 })}
                    >
                      <span>
                        <Icon size={16} />
                        {label}
                      </span>
                      <b>{stock.filter((t) => (i === 2 ? late(t) : t.status === label)).length}</b>
                    </button>
                  );
                })}
              </div>
              <div className="acSearch">
                <div>
                  <Search size={18} />
                  <input
                    value={q}
                    onChange={(e) => search(e.target.value)}
                    placeholder="搜索关联人、单位或任务编号"
                  />
                  {q && (
                    <button aria-label="清除" onClick={() => search("")}>
                      <X size={16} />
                    </button>
                  )}
                </div>
                <button className={picks ? "on" : ""} onClick={() => action(6)}>
                  <SlidersHorizontal size={17} />
                  筛选{picks || ""}
                </button>
                {supervisor && (
                  <button className="on" onClick={() => action(5)}>
                    <Plus size={17} />
                    新建
                  </button>
                )}
              </div>
              <div className="acTabs">
                {tabs.map((s) => (
                  <button key={s} className={tab === s ? "on" : ""} onClick={() => choose(s)}>
                    {s}
                  </button>
                ))}
              </div>
              {(picks > 0 || !tabs.includes(tab)) && (
                <button className="acClear" onClick={() => reset()}>
                  {[
                    !tabs.includes(tab) && tab,
                    filters.late && "已超时",
                    filters.type,
                    filters.station,
                    filters.area,
                    filters.from,
                    filters.to,
                  ]
                    .filter(Boolean)
                    .join(" · ")}{" "}
                  <X size={14} />
                </button>
              )}
              {list.map((t) => {
                const Icon = icons[t.type];
                return (
                  <div key={t.id} className="acCard">
                    <button className="acInfo" onClick={() => action(0, t)}>
                      <span className={"acIcon c" + t.type}>
                        <Icon size={22} />
                      </span>
                      <strong>{categories[t.type]}</strong>
                      {status(t)}
                      <div>
                        <span>
                          <UserRound />
                          {t.person}
                        </span>
                        <span>
                          <MapPin />
                          {stations[t.station]} · {areas[t.area]}
                        </span>
                      </div>
                    </button>
                    <div className="acFoot">
                      <button onClick={() => action(0, t)} className={late(t) ? "acLate" : ""}>
                        <Clock3 size={15} />
                        {pending(t) ? deadline(t) : stamp(t.created)}
                        {urged(t) && <small>督办</small>}
                      </button>
                      {actions(t)}
                    </div>
                  </div>
                );
              })}
              {!list.length && (
                <div className="acEmpty">
                  暂无符合条件的任务
                  <button className="acLight" onClick={() => reset()}>
                    重置筛选
                  </button>
                </div>
              )}
              <p className="acEnd">共 {list.length} 件 · 演示数据</p>
            </>
          )}
          {screen === 1 && (
            <>
              <div className="acPanel">
                <strong>待办概览</strong>
                <p>{org}</p>
                <div className="acSummary">
                  <button onClick={() => reset("待办")}>
                    {stock.length}
                    <small>当前待办</small>
                  </button>
                  <button onClick={() => reset("全部", { ...empty, late: true })}>
                    {stock.filter(late).length}
                    <small>超时未处置</small>
                  </button>
                  <button onClick={() => reset("已处置")}>
                    {scoped.filter((t) => t.status === "已处置").length}
                    <small>已处置</small>
                  </button>
                </div>
              </div>
              {[categories, role > 1 ? units : areas].map((group, i) => (
                <div className="acPanel" key={i}>
                  <strong>{i ? "辖区待办分布" : "待办类型分布"}</strong>
                  {group.map((s) => {
                    const key = i ? (role > 1 ? "station" : "area") : "type";
                    const count = stock.filter(
                      (t) =>
                        (i
                          ? role > 1
                            ? stations[t.station]
                            : areas[t.area]
                          : categories[t.type]) === s,
                    ).length;
                    return (
                      <button
                        className="acBar"
                        key={s}
                        onClick={() => reset("待办", { ...empty, [key]: s })}
                      >
                        {s}
                        <b>{count} 件</b>
                        <i>
                          <i style={{ width: `${(100 * count) / (stock.length || 1)}%` }} />
                        </i>
                      </button>
                    );
                  })}
                </div>
              ))}
            </>
          )}
          {screen === 2 && (
            <>
              <div className="acPanel">
                <strong>{roles[role]}</strong>
                <p>{org}</p>
              </div>
              <div className="acPanel">
                <strong>切换演示身份</strong>
                {roles.map((s, i) => (
                  <button
                    className="acRow"
                    key={s}
                    onClick={() => {
                      setRole(i);
                      reset();
                    }}
                  >
                    {s}
                    <span>{i < 2 ? "签收、处置" : "督办、推送"}</span>
                    {i === role ? <Check size={18} /> : <ChevronRight size={18} />}
                  </button>
                ))}
              </div>
              <div className="acPanel">
                <strong>警务通 · 协同预警中心</strong>
                <p>演示环境，仅使用模拟信息。操作仅在当前页面有效，不发送真实通知。</p>
                <a className="acRow" href="#dogs">
                  返回管理平台
                  <ChevronRight size={17} />
                </a>
              </div>
            </>
          )}
        </div>
        <div className="acNav">
          {[ClipboardList, ChartColumn, UserRound].map((Icon, i) => (
            <button key={i} className={screen === i ? "on" : ""} onClick={() => page(i)}>
              <Icon size={23} />
              {nav[i]}
            </button>
          ))}
        </div>
        {notice && (
          <div className="acToast" role="status">
            <CheckCircle2 size={18} />
            {notice}
          </div>
        )}
        {sheet >= 0 && (
          <div className="acShade" onClick={close}>
            <div
              className="acSheet"
              role="dialog"
              aria-modal="true"
              aria-label={sheets[sheet]}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="acSheetTitle">
                {sheet === 5 && task ? "编辑草稿" : sheets[sheet]}
                <button aria-label="关闭" onClick={close}>
                  <X size={21} />
                </button>
              </div>
              {sheet === 7 && (
                <>
                  {supervisor && (
                    <button className="acRow" onClick={() => action(5)}>
                      <Plus size={18} />
                      新建任务
                    </button>
                  )}
                  <button
                    className="acRow"
                    onClick={() => {
                      close();
                      page(2);
                    }}
                  >
                    <UserRound size={18} />
                    切换身份 · {roles[role]}
                  </button>
                  <a className="acRow" href="#dogs">
                    <Building2 size={18} />
                    返回管理平台
                  </a>
                  <p>警务通演示环境，所有操作均为模拟。</p>
                </>
              )}
              {sheet === 6 && (
                <>
                  {picker("type", "任务类型", categories)}
                  {picker("station", "所属派出所", units)}
                  {picker("area", "责任区", role === 1 ? areas.slice(0, 1) : areas)}
                  <label>创建日期</label>
                  <div className="acDates">
                    <input
                      aria-label="开始日期"
                      type="date"
                      value={draft.from}
                      onChange={(e) => edit({ ...draft, from: e.target.value })}
                    />
                    至
                    <input
                      aria-label="结束日期"
                      type="date"
                      value={draft.to}
                      onChange={(e) => edit({ ...draft, to: e.target.value })}
                    />
                  </div>
                  <label className="acCheck">
                    <input
                      type="checkbox"
                      checked={draft.late}
                      onChange={(e) => edit({ ...draft, late: e.target.checked })}
                    />
                    仅看超时未处置
                  </label>
                  <div className="acButtons">
                    <button className="acLight" onClick={() => reset()}>
                      重置
                    </button>
                    <button
                      className="acMain"
                      onClick={() => {
                        if (draft.to && draft.from > draft.to)
                          return fail("结束日期不能早于开始日期");
                        apply(draft);
                        close();
                      }}
                    >
                      应用筛选
                    </button>
                  </div>
                </>
              )}
              {sheet === 5 && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    create(e.currentTarget, false);
                  }}
                >
                  <label>
                    任务类型
                    <select name="type" defaultValue={task?.type}>
                      {categories.map((s, i) => (
                        <option key={s} value={i}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    任务标题
                    <input name="scene" defaultValue={task?.scene} maxLength={50} />
                  </label>
                  <label>
                    关联人 / 单位
                    <input name="person" defaultValue={task?.person} maxLength={30} />
                  </label>
                  <label>
                    所属派出所
                    <select name="station" defaultValue={task?.station}>
                      {units.map((s, i) => (
                        <option key={s} value={i}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    责任区
                    <select name="area" defaultValue={task?.area}>
                      {areas.map((s, i) => (
                        <option key={s} value={i}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    反馈截止时间
                    <input
                      type="datetime-local"
                      name="due"
                      defaultValue={stamp(task?.due ?? Date.now() + 24 * hour).replace(" ", "T")}
                    />
                  </label>
                  <label>
                    核实要求
                    <textarea
                      value={text}
                      onChange={(e) => write(e.target.value)}
                      maxLength={500}
                    />
                  </label>
                  <div className="acButtons">
                    <button
                      type="button"
                      className="acLight"
                      onClick={(e) => create(e.currentTarget.form!, true)}
                    >
                      保存草稿
                    </button>
                    <button className="acMain">提交并推送</button>
                  </div>
                </form>
              )}
              {task && sheet < 5 && (
                <>
                  <div className="acDescription">
                    <strong>{categories[task.type]}</strong>
                    {status(task)}
                    <p>
                      {task.person} · {task.scene}
                    </p>
                    <p>
                      {branches[Math.floor(task.station / 2)]} / {stations[task.station]} /{" "}
                      {areas[task.area]}
                    </p>
                    <p className={late(task) ? "acLate" : ""}>截止时间　{stamp(task.due)}</p>
                  </div>
                  <p className="acNote">{task.note}</p>
                  {sheet === 0 && (
                    <>
                      <p>任务编号　{task.id}</p>
                      <p>创建时间　{stamp(task.created)}</p>
                      <h3>办理记录</h3>
                      {!task.events.length && <p>暂无办理记录</p>}
                      {task.events
                        .slice()
                        .reverse()
                        .map((e, i) => (
                          <div className="acEvent" key={i}>
                            <b>{e.name}</b>　{stamp(e.time)}
                            <p>{e.text}</p>
                            {e.files?.map((file, i) => (
                              <button key={i} className="on" onClick={() => downloadFile(file)}>
                                {file.name}
                              </button>
                            ))}
                          </div>
                        ))}
                      <div className="acButtons">
                        {task.status === "已处置" ? (
                          <button className="acLight" onClick={close}>
                            关闭
                          </button>
                        ) : (
                          actions(task)
                        )}
                      </div>
                    </>
                  )}
                  {sheet === 1 && <p>签收后进入待处置，原截止时间不变。</p>}
                  {sheet === 4 && (
                    <label>
                      推送对象
                      <select value={target} onChange={(e) => sendTo(e.target.value)}>
                        <option>{areas[task.area]}民警</option>
                        <option>{stations[task.station]}民警</option>
                        <option>{branches[Math.floor(task.station / 2)]}治安大队</option>
                      </select>
                    </label>
                  )}
                  {sheet >= 2 && (
                    <label>
                      {["", "", "处置内容", "督办要求", "推送内容"][sheet]}
                      <textarea
                        maxLength={sheet === 3 ? 200 : 500}
                        placeholder={sheet === 2 ? "请填写核实结果及处置措施" : "请输入具体内容"}
                        value={text}
                        onChange={(e) => write(e.target.value)}
                      />
                    </label>
                  )}
                  {sheet === 2 && (
                    <label className="acUpload">
                      <Paperclip size={16} />
                      {files.length
                        ? files.map((f) => f.name).join("、")
                        : "添加照片或视频（选填）"}
                      <input
                        hidden
                        type="file"
                        multiple
                        accept="image/*,video/*"
                        onChange={(e) => attach(Array.from(e.target.files || []))}
                      />
                    </label>
                  )}
                  {sheet > 0 && (
                    <div className="acButtons">
                      <button className="acLight" onClick={close}>
                        取消
                      </button>
                      <button className="acMain" onClick={submit}>
                        {["", "确认签收", "提交反馈", "确认督办", "模拟推送"][sheet]}
                      </button>
                    </div>
                  )}
                </>
              )}
              {error && (
                <p className="acLate" role="alert">
                  {error}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
