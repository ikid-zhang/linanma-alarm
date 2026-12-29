import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { colors, dateKey, rows } from "./data";
import Beacon from "./Art";
type Controls = { pick: (value: string) => void; active: string };
export default function Charts({ pick, active }: Controls) {
  return (
    <DashboardCharts
      pick={pick}
      active={active}
      records={rows.map((r) => ({ day: r.day, category: r.region }))}
      title="报警总数"
      unit="起"
      trend="报警趋势"
      distribution="报警区域分布"
      icon={<Beacon />}
      stats={[
        ["今日报警", rows.filter((r) => r.day === 0).length],
        ["近7日报警", rows.filter((r) => r.day < 7).length],
        ["本月报警", rows.filter((r) => r.time.startsWith(dateKey(0).slice(0, 7))).length],
      ]}
    />
  );
}
export function DashboardCharts({
  pick,
  active,
  records,
  title,
  unit,
  trend,
  distribution,
  icon,
  stats,
  children,
}: Controls & {
  children?: React.ReactNode;
  records: { day: number; category: string }[];
  title: string;
  unit: string;
  trend: string;
  distribution: string;
  icon: React.ReactNode;
  stats: [string, number][];
}) {
  const [range, setRange] = useState(7);
  const days = Array.from({ length: range }, (_, i) => range - i - 1);
  const counts = days.map((day) => records.filter((r) => r.day === day).length);
  const max = Math.max(4, Math.ceil(Math.max(...counts) / 4) * 4);
  const x = (i: number) => (i * 400) / (range - 1),
    y = (i: number) => 120 - (120 * counts[i]) / max;
  const line = days
    .map((_, i) =>
      i === 0 ? `M0 ${y(i)}` : `C${x(i - 0.55)} ${y(i - 1)},${x(i - 0.45)} ${y(i)},${x(i)} ${y(i)}`,
    )
    .join(" ");
  const [page, setPage] = useState(0);
  const countsByCategory = new Map<string, number>();
  for (const { category } of records) {
    countsByCategory.set(category, (countsByCategory.get(category) ?? 0) + 1);
  }
  const categories = [...countsByCategory.keys()].sort(
    (a, b) => countsByCategory.get(b)! - countsByCategory.get(a)!,
  );
  const totals = categories.map((category) => countsByCategory.get(category)!);
  const pages = Math.ceil(categories.length / 5);
  return (
    <div className="charts">
      <section className="overview">
        {icon}
        <button className="relative text-left" onClick={() => pick("")}>
          <h2>{title}</h2>
          <strong>{records.length.toLocaleString("en-US")}</strong> {unit}
        </button>
        <div className="stats">
          {stats.map(([s, count]) => (
            <button key={s} className={active === s ? "active" : ""} onClick={() => pick(s)}>
              {s}
              <b>{count}</b>
            </button>
          ))}
        </div>
      </section>
      <section>
        <div className="flex justify-between items-center">
          <h2>{trend}</h2>
          <select
            aria-label="趋势时间范围"
            value={range}
            onChange={(e) => setRange(+e.target.value)}
          >
            {[7, 14, 30].map((n) => (
              <option value={n} key={n}>
                近{n}天
              </option>
            ))}
          </select>
        </div>
        <div className="trend">
          {[0, 1, 2, 3, 4].map((j) => (
            <div className="gridline" style={{ bottom: j * 25 + "%" }} key={j}>
              <span>{(max * j) / 4}</span>
            </div>
          ))}
          <svg
            viewBox="0 0 400 120"
            preserveAspectRatio="none"
            className="absolute size-full overflow-visible"
          >
            <defs>
              <linearGradient id="area" x2="0" y2="1">
                <stop stopColor="#379bff" stopOpacity=".35" />
                <stop offset="1" stopColor="#379bff" stopOpacity=".02" />
              </linearGradient>
            </defs>
            <path d={line + " V120 H0Z"} fill="url(#area)" />
            <path
              d={line}
              fill="none"
              stroke="#237dff"
              strokeWidth="2.6"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          {days.map((day, i) => {
            const d = dateKey(day);
            return (
              <button
                key={day}
                className={"point " + (active === d ? "active" : "")}
                style={{ left: x(i) / 4 + "%", width: `${85 / range}%` }}
                onClick={() => pick(d)}
                aria-label={`${d} ${counts[i]}${unit}`}
              >
                <i style={{ top: y(i) / 1.2 + "%" }}>
                  <em>
                    {d.slice(5)} · {counts[i]}
                    {unit}
                  </em>
                </i>
                {i % Math.ceil(range / 7) === 0 && (
                  <span className={i % (2 * Math.ceil(range / 7)) ? "minorDate" : ""}>
                    {d.slice(5).replace("-", "/")}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>
      {children}
      <section>
        <div className="flex items-center justify-between">
          <h2>{distribution}</h2>
          {pages > 1 && (
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <button
                aria-label="上一页图例"
                disabled={page === 0}
                onClick={() => setPage(page - 1)}
              >
                <ChevronLeft size={16} />
              </button>
              {page + 1} / {pages}
              <button
                aria-label="下一页图例"
                disabled={page === pages - 1}
                onClick={() => setPage(page + 1)}
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
        <div className="distribution">
          <div className="donut">
            <svg viewBox="0 0 120 120">
              {totals.map((n, i) => {
                const pct = (n / records.length) * 100;
                return (
                  <circle
                    key={i}
                    cx="60"
                    cy="60"
                    r="49"
                    pathLength="100"
                    transform="rotate(-90 60 60)"
                    fill="none"
                    stroke={colors[i]}
                    strokeWidth={active === categories[i] ? 21 : 17}
                    strokeDasharray={`${Math.max(0, pct - 0.45)} ${100 - pct + 0.45}`}
                    strokeDashoffset={
                      (-totals.slice(0, i).reduce((a, b) => a + b, 0) / records.length) * 100
                    }
                    onClick={() => {
                      setPage(Math.floor(i / 5));
                      pick(categories[i]);
                    }}
                  >
                    <title>
                      {categories[i]} {n}
                      {unit}
                    </title>
                  </circle>
                );
              })}
            </svg>
            <button onClick={() => pick("")}>
              <b>{records.length.toLocaleString("en-US")}</b>
              {title}
            </button>
          </div>
          <div className="legend">
            {categories.map(
              (s, i) =>
                Math.floor(i / 5) === page && (
                  <button key={s} className={active === s ? "active" : ""} onClick={() => pick(s)}>
                    <i style={{ background: colors[i] }} />
                    {s}
                    <b>{totals[i]}</b>
                    <span>{((100 * totals[i]) / records.length).toFixed(1)}%</span>
                  </button>
                ),
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
