import { details, type Alarm } from "./data";

export function initialFailure(alarm: Alarm) {
  return alarm.id % 5 === 2;
}

export function PushStatus({ failed }: { failed: boolean }) {
  return (
    <span className={"pushStatus " + (failed ? "failed" : "")}>
      {failed ? "推送失败" : "推送成功"}
    </span>
  );
}

function timestamp(value: number) {
  const date = new Date(value);
  return new Date(value - date.getTimezoneOffset() * 60000)
    .toISOString()
    .replace("T", " ")
    .slice(0, -1);
}

function Attempt({ alarm, retry }: { alarm: Alarm; retry?: number }) {
  const info = details(alarm).报警信息;
  const failed = !retry && initialFailure(alarm);
  const start = retry ?? new Date(alarm.time.replace(" ", "T")).getTime() + 1000;
  const duration = failed ? 1024 : 240 + (alarm.id % 300);
  const end = timestamp(start + duration);
  const ticket = failed ? "—" : `DEMO110${String(alarm.id).padStart(8, "0")}`;
  const reason = failed ? "平台服务暂不可用，请稍后重试" : "—";
  const operator = retry ? "管理员" : "系统自动推送";
  const user = retry ? "ADMIN01" : "SYSTEM";
  const ip = retry ? "192.0.2.12" : "192.0.2.10";
  const summary = {
    推送记录ID: `TS${info.主键ID.slice(2)}-${retry ? 2 : 1}`,
    关联报警ID: info.主键ID,
    发起时间: timestamp(start),
    回传时间: end,
    耗时: `${duration} 毫秒`,
    接警单号: ticket,
  };
  const audit = {
    录入时间: timestamp(start),
    录入人姓名: operator,
    录入人ID: user,
    录入IP: ip,
    最后修改时间: end,
    最后修改人姓名: operator,
    最后修改人ID: user,
    最后修改IP: ip,
    注销标志: "未注销",
    注销原因: "—",
    注销原因备注: "—",
    时间戳: end,
  };
  const request = {
    spbjid: info.主键ID,
    bjrxm: alarm.name,
    bjrdh: alarm.phone,
    bjsj: alarm.time,
    bjlx: info.报警类型,
    bjdzmc: alarm.address,
    bj_zbx: alarm.x,
    bj_zby: alarm.y,
    bjnr: alarm.content,
  };
  const response = failed ? { tszt: 0, sbyy: reason } : { tszt: 1, jjdh: ticket };
  return (
    <div className="attempt">
      <div className="flex items-center justify-between mb-3">
        <b>{retry ? "第 2 次 · 手动重推" : "第 1 次 · 自动推送"}</b>
        <PushStatus failed={failed} />
      </div>
      {failed && <p className="mb-3 text-red-600">失败原因：{reason}</p>}
      <dl>
        {Object.entries(summary).map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      {Object.entries({ 推送报文: request, 回传报文: response }).map(([key, value]) => (
        <details key={key}>
          <summary>{key}</summary>
          <pre>{JSON.stringify(value, null, 2)}</pre>
        </details>
      ))}
      <details>
        <summary>录入、修改及注销信息</summary>
        <dl>
          {Object.entries(audit).map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </details>
    </div>
  );
}
export default function PushDetails({ alarm, retry }: { alarm: Alarm; retry?: number }) {
  return (
    <>
      <h3>
        110 报警平台推送详情 <span className="text-xs text-slate-500 font-normal">模拟数据</span>
      </h3>
      {retry && <Attempt alarm={alarm} retry={retry} />}
      <Attempt alarm={alarm} />
    </>
  );
}
