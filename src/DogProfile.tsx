import { CircleChevronUp, Dog } from "lucide-react";
import { dogDetails, statuses, type DogRecord } from "./dogData";

export default function DogProfile({ dog, reason }: { dog: DogRecord; reason?: string }) {
  const { basic, sections } = dogDetails(dog);
  if (reason)
    sections.unshift({ title: "注销信息", rows: [{ 登记状态: "已注销", 注销原因: reason }] });
  return (
    <div className="workspace profile">
      <section className="dogIdentity">
        <h1>犬只基本信息</h1>
        <div className="dogPortrait" aria-label="犬只默认头像">
          <Dog size={82} strokeWidth={1.3} />
        </div>
        <div className="mb-4 text-center">
          <span className={"tag review" + (reason ? -1 : statuses.indexOf(dog.status))}>
            {reason ? "已注销" : dog.status}
          </span>
        </div>
        <dl>
          {Object.entries(basic).map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>
      <div className="profileGroups">
        {sections.map(({ title, rows, more }) => (
          <section key={title}>
            <details open>
              <summary>
                <h2>
                  {title}
                  {title === "疫苗接种记录" && <small>{rows.length} 条</small>}
                </h2>
                <CircleChevronUp size={17} />
              </summary>
              {rows.length ? (
                <table aria-label={title}>
                  <thead>
                    <tr>
                      {Object.keys(rows[0]).map((k) => (
                        <th key={k}>{k}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row, i) => (
                      <tr key={i}>
                        {Object.entries(row).map(([key, value]) => (
                          <td key={key}>
                            {key === "审批状态" ? (
                              <span className={"tag review" + statuses.indexOf(value)}>
                                {value}
                              </span>
                            ) : (
                              value
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="text-center py-5 text-slate-400">
                  {title === "犬只主人信息" ? "未关联犬只主人" : "暂无接种记录"}
                </p>
              )}
              {more && (
                <details className="profileMore">
                  <summary>更多信息</summary>
                  <dl>
                    {Object.entries(more).map(([k, v]) => (
                      <div key={k}>
                        <dt>{k}</dt>
                        <dd>{v}</dd>
                      </div>
                    ))}
                  </dl>
                </details>
              )}
            </details>
          </section>
        ))}
      </div>
    </div>
  );
}
