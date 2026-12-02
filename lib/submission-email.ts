type SubmissionEmailInput = {
  selectedDate?: string;
  selectedFood?: string;
  customFood?: string;
  selectedActivities?: string[];
  customActivity?: string;
  additionalMessage?: string;
  submittedAt: string;
};

type EmailEnv = {
  RESEND_API_KEY?: string;
  NOTIFICATION_EMAIL?: string;
  NOTIFICATION_FROM?: string;
  SITE_URL?: string;
};

export type EmailStatus = "sent" | "skipped" | "failed";

const emptySelection = "都可以，你来安排";

function oneLine(value: string) {
  return value.replace(/\s+/g, " ").trim();
}

function display(value: string | undefined | null, fallback: string) {
  return value?.trim() || fallback;
}

function formatDate(value: string | undefined) {
  if (!value) return "时间待商量";
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return match ? `${match[1]} 年 ${Number(match[2])} 月 ${Number(match[3])} 日` : value;
}

function formatSelection(selected: string, custom: string, fallback: string) {
  return [selected, custom.trim()].filter(Boolean).join(" · ") || fallback;
}

const htmlEntities: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => htmlEntities[character] || character);
}

function emailRows(date: string, food: string, activity: string, message: string) {
  return [
    ["时间", date],
    ["吃什么", food],
    ["做什么", activity],
    ["悄悄话", message],
  ].map(([label, value]) => `<tr><td style="padding:12px 0;border-top:1px solid #efd9db;color:#7d676d;font-size:12px;width:72px;vertical-align:top;">${escapeHtml(label)}</td><td style="padding:12px 0;border-top:1px solid #efd9db;font-size:14px;line-height:1.65;">${escapeHtml(value)}</td></tr>`).join("");
}

export function formatSubmissionEmail(input: SubmissionEmailInput, siteUrl?: string) {
  const date = formatDate(input.selectedDate);
  const food = formatSelection(input.selectedFood || "", input.customFood || "", emptySelection);
  const activity = formatSelection((input.selectedActivities || []).join("、"), input.customActivity || "", emptySelection);
  const message = display(input.additionalMessage, "没有补充，留一点空白也很好。");
  const submittedAt = new Date(input.submittedAt).toLocaleString("zh-CN", { timeZone: "Asia/Shanghai", hour12: false });
  const cleanSiteUrl = siteUrl?.trim().replace(/\/+$/, "");
  const adminUrl = cleanSiteUrl ? `${cleanSiteUrl}/admin` : "";
  const subject = `新的邀请回复 · ${oneLine(date)}`;
  const text = [
    "新的邀请回复",
    "",
    `时间：${date}`,
    `吃什么：${food}`,
    `做什么：${activity}`,
    `悄悄话：${message}`,
    "",
    `提交时间：${submittedAt}`,
    ...(adminUrl ? ["", `去后台查看：${adminUrl}`] : []),
  ].join("\n");
  const html = `<!doctype html>
<html lang="zh-CN">
  <body style="margin:0;padding:24px;background:#f8eee8;color:#43363a;font-family:-apple-system,BlinkMacSystemFont,'PingFang SC','Hiragino Sans GB','Microsoft YaHei',sans-serif;">
    <div style="max-width:560px;margin:0 auto;padding:32px;border:1px solid #efd9db;border-radius:24px;background:#fffaf5;">
      <p style="margin:0 0 14px;color:#bb506d;font-size:11px;font-weight:700;letter-spacing:.18em;">A LITTLE REPLY</p>
      <h1 style="margin:0 0 8px;font-family:'Songti SC','STSong',serif;font-size:30px;line-height:1.25;font-weight:600;">收到一份新的邀请回复。</h1>
      <p style="margin:0 0 22px;color:#7d676d;font-size:13px;line-height:1.7;">${escapeHtml(date)}</p>
      <table role="presentation" style="width:100%;border-collapse:collapse;">${emailRows(date, food, activity, message)}</table>
      <p style="margin:22px 0 0;color:#7d676d;font-size:11px;line-height:1.7;">提交时间：${escapeHtml(submittedAt)}</p>
      ${adminUrl ? `<p style="margin:18px 0 0;"><a href="${escapeHtml(adminUrl)}" style="display:inline-block;padding:11px 18px;border-radius:999px;background:#43363a;color:#fff;font-size:13px;font-weight:700;text-decoration:none;">去后台查看</a></p>` : ""}
      <p style="margin:26px 0 0;color:#b9a4a9;font-size:10px;letter-spacing:.14em;">给特别的你 · SPECIAL FOR YOU</p>
    </div>
  </body>
</html>`;
  return { subject, text, html };
}

export async function sendSubmissionEmail(env: EmailEnv, input: SubmissionEmailInput): Promise<EmailStatus> {
  const apiKey = env.RESEND_API_KEY?.trim();
  const to = env.NOTIFICATION_EMAIL?.trim();
  const from = env.NOTIFICATION_FROM?.trim();
  if (!apiKey || !to || !from) return "skipped";
  const email = formatSubmissionEmail(input, env.SITE_URL);
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${apiKey}`, "content-type": "application/json" },
      body: JSON.stringify({ from, to: [to], subject: email.subject, text: email.text, html: email.html }),
      signal: AbortSignal.timeout(6000),
    });
    if (!response.ok) {
      console.error("submission email failed", response.status);
      return "failed";
    }
    return "sent";
  } catch (error) {
    console.error("submission email failed", error instanceof Error ? error.message : "unknown");
    return "failed";
  }
}
