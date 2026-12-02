"use client";

import { FormEvent, useState } from "react";

type RecordRow = {
  id: number;
  submission_time: string;
  invitation_status: string;
  selected_date: string | null;
  custom_date: string | null;
  selected_food: string | null;
  custom_food: string | null;
  selected_activities: string | null;
  custom_activity: string | null;
  additional_message: string | null;
};

export default function AdminView() {
  const [password, setPassword] = useState("");
  const [rows, setRows] = useState<RecordRow[] | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function unlock(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const response = await fetch("/api/admin", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ password }),
    });
    const data = await response.json();
    setLoading(false);
    if (!response.ok) return setError(data.error || "暂时打不开");
    setRows(data.submissions || []);
  }

  if (!rows) {
    return (
      <main className="admin-shell">
        <form className="admin-login" onSubmit={unlock}>
          <span className="eyebrow">PRIVATE CORNER</span>
          <h1>邀请结果</h1>
          <p>这里是只给发起者看的小角落。</p>
          <label>
            访问密码
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoFocus />
          </label>
          {error && <p className="error-text">{error}</p>}
          <button className="primary-button" disabled={!password || loading}>{loading ? "正在打开…" : "打开结果"}</button>
        </form>
      </main>
    );
  }

  return (
    <main className="admin-shell admin-results">
      <header><span className="eyebrow">PRIVATE CORNER</span><h1>邀请结果</h1><p>共收到 {rows.length} 条记录</p></header>
      <div className="result-grid">
        {rows.length === 0 && <article className="result-card empty-card">还没有新的选择，先把期待放在这里。</article>}
        {rows.map((row) => {
          let activities: string[] = [];
          try { activities = JSON.parse(row.selected_activities || "[]"); } catch { activities = []; }
          return (
            <article className="result-card" key={row.id}>
              <div className="result-top"><span className={`status ${row.invitation_status === "已提交" ? "done" : "waiting"}`}>{row.invitation_status}</span><time>{new Date(row.submission_time).toLocaleString("zh-CN")}</time></div>
              <dl>
                <div><dt>时间</dt><dd>{row.selected_date || "—"}{row.custom_date ? ` · ${row.custom_date}` : ""}</dd></div>
                <div><dt>吃什么</dt><dd>{row.selected_food || "都可以，你来安排"}{row.custom_food ? ` · ${row.custom_food}` : ""}</dd></div>
                <div><dt>做什么</dt><dd>{activities.length ? activities.join("、") : "都可以，你来安排"}{row.custom_activity ? ` · ${row.custom_activity}` : ""}</dd></div>
                <div><dt>悄悄话</dt><dd>{row.additional_message || "没有补充，留一点空白也很好。"}</dd></div>
              </dl>
            </article>
          );
        })}
      </div>
    </main>
  );
}
