"use client";

import { useEffect, useMemo, useRef, useState } from "react";

const foods = [
  ["火锅", "♨", "适合慢慢吃，也适合慢慢聊天。"],
  ["烤肉", "◒", "热气腾腾，心情也会跟着变好。"],
  ["日料", "◐", "安静一点，把话慢慢说完。"],
  ["咖啡和甜品", "☕", "不用赶时间，坐很久也没关系。"],
  ["你来安排", "✦", "把一点点决定权，放心交给我。"],
  ["其他", "+", "也许你刚好有一个想去的地方。"],
];
const activities = [
  ["散步聊天", "↝"], ["看电影", "▶"], ["逛一逛", "⌁"],
  ["拍照", "◎"], ["找个地方坐着聊天", "◡"], ["其他", "+"],
];

type Draft = {
  date: string;
  customDate: string;
  dateNote: string;
  food: string;
  customFood: string;
  activities: string[];
  customActivity: string;
  message: string;
};

const emptyDraft: Draft = { date: "", customDate: "", dateNote: "", food: "", customFood: "", activities: [], customActivity: "", message: "" };

function getClientKey() {
  const stored = localStorage.getItem("special-invite-key");
  if (stored) return stored;
  const key = crypto.randomUUID();
  localStorage.setItem("special-invite-key", key);
  return key;
}

function Character({ small = false }: { small?: boolean }) {
  return (
    <div className={`character-wrap ${small ? "small" : ""}`} aria-hidden="true">
      <span className="float-heart heart-one">♥</span><span className="float-heart heart-two">♥</span>
      <span className="spark spark-one">✦</span><span className="spark spark-two">✦</span>
      <img src="/character.png" alt="" />
    </div>
  );
}

function Progress({ step }: { step: number }) {
  if (step < 2 || step > 6) return null;
  return <div className="progress" aria-label={`第 ${step - 1} 步，共 5 步`}><span style={{ width: `${((step - 1) / 5) * 100}%` }} /></div>;
}

export default function InvitationExperience() {
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sendError, setSendError] = useState(false);
  const [clientKey, setClientKey] = useState("");
  const [runawayCount, setRunawayCount] = useState(0);
  const [runawayOffset, setRunawayOffset] = useState({ x: 0, y: 0 });
  const runawayCountRef = useRef(0);
  const suppressRunawayClickRef = useRef(false);

  useEffect(() => {
    setClientKey(getClientKey());
    const saved = localStorage.getItem("special-invite-draft");
    if (saved) try { setDraft({ ...emptyDraft, ...JSON.parse(saved) }); } catch { /* ignore invalid local draft */ }
  }, []);

  useEffect(() => {
    if (clientKey) localStorage.setItem("special-invite-draft", JSON.stringify(draft));
  }, [draft, clientKey]);

  const patch = (next: Partial<Draft>) => setDraft((current) => ({ ...current, ...next }));
  const go = (next: number) => { setStep(next); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const summaryActivities = useMemo(() => draft.activities.join("、"), [draft.activities]);

  async function defer() {
    go(-1);
    if (!clientKey) return;
    await fetch("/api/submissions", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ clientKey, invitationStatus: "暂未继续" }) }).catch(() => undefined);
  }

  function returnToOpening() {
    runawayCountRef.current = 0;
    suppressRunawayClickRef.current = false;
    setRunawayCount(0);
    setRunawayOffset({ x: 0, y: 0 });
    go(0);
  }

  function dodgeDeferredButton(event: React.PointerEvent<HTMLButtonElement>, suppressNextClick = false) {
    const attempt = runawayCountRef.current;
    if (attempt >= 3) return;
    event.preventDefault();
    event.stopPropagation();
    const desktopStops = [{ x: 76, y: -42 }, { x: -62, y: 48 }, { x: 58, y: 58 }];
    const mobileStops = [{ x: 52, y: -34 }, { x: -48, y: 38 }, { x: 44, y: 46 }];
    const stops = window.innerWidth <= 760 ? mobileStops : desktopStops;
    setRunawayOffset(stops[attempt]);
    runawayCountRef.current = attempt + 1;
    setRunawayCount(attempt + 1);
    if (suppressNextClick) suppressRunawayClickRef.current = true;
  }

  function toggleActivity(name: string) {
    const selected = draft.activities.includes(name);
    if (selected) patch({ activities: draft.activities.filter((item) => item !== name) });
    else if (draft.activities.length < 3) patch({ activities: [...draft.activities, name] });
  }

  async function submit() {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setSendError(false);
    go(7);
    try {
      const response = await fetch("/api/submissions", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          clientKey,
          invitationStatus: "已提交",
          selectedDate: draft.customDate || draft.dateNote.trim(),
          customDate: "",
          selectedFood: draft.food,
          customFood: draft.customFood,
          selectedActivities: draft.activities,
          customActivity: draft.customActivity,
          additionalMessage: draft.message,
        }),
      });
      if (!response.ok) throw new Error("send failed");
      localStorage.setItem("special-invite-submitted", "yes");
      window.setTimeout(() => go(8), 1600);
    } catch {
      setIsSubmitting(false);
      setSendError(true);
    }
  }

  return (
    <main className="site-shell">
      <div className="ambient a-one" /><div className="ambient a-two" />
      <section className={`invite-card step-${step}`}>
        <Progress step={step} />
        {step === 0 && <div className="opening page-enter">
          <div className="opening-copy"><span className="eyebrow">A LITTLE NOTE FOR YOU</span><h1>给特别的你<span className="title-dot">。</span></h1><p>有件事想认真，<br />但又不想太严肃地问你。</p><p className="soft-copy">最近发现，有些事情好像更适合和你一起做。</p><p className="nervous-note">此人已紧张到做了一个网页。</p><div className="actions"><button className="primary-button" onClick={() => go(1)}>看看是什么 <span>→</span></button><button className="text-button runaway-button" style={{ transform: `translate(${runawayOffset.x}px, ${runawayOffset.y}px) rotate(${runawayCount % 2 ? 2 : -1}deg)` }} onPointerEnter={(event) => event.pointerType === "mouse" && dodgeDeferredButton(event)} onPointerDown={(event) => event.pointerType !== "mouse" && dodgeDeferredButton(event, true)} onClick={(event) => { if (suppressRunawayClickRef.current) { suppressRunawayClickRef.current = false; event.preventDefault(); return; } if (runawayCountRef.current < 3) event.preventDefault(); else defer(); }}>现在不太方便</button></div></div>
          <Character />
        </div>}
        {step === -1 && <div className="center-page page-enter"><div className="tiny-envelope">♡</div><span className="eyebrow">TAKE YOUR TIME</span><h2>没关系。</h2><p>等你觉得合适的时候，<br />再慢慢看也可以。</p><p className="soft-copy">这个邀请不会过期。</p><button className="secondary-button" onClick={returnToOpening}>我后悔了</button></div>}
        {step === 1 && <div className="letter-page page-enter"><Character small /><div className="letter-copy"><span className="eyebrow">A SMALL INVITATION</span><h2>所以，我想发出一个<br /><em>小小的邀请。</em></h2><p>如果你愿意的话，<br />我们可以找个时间见一面。</p><div className="actions"><button className="primary-button" onClick={() => go(2)}>先看看安排 <span>→</span></button></div></div></div>}
        {step === 2 && <ChoicePage eyebrow="01 · WHEN" title="那你什么时候比较有空？" note="选一个大概日期，或者直接告诉我，都可以。" onBack={() => go(1)} onNext={() => go(3)} nextDisabled={!draft.customDate && !draft.dateNote.trim()}>
          <div className="reveal-fields date-fields"><label>大概日期<input type="date" value={draft.customDate} onChange={(e) => patch({ customDate: e.target.value })} /></label><label>或者直接告诉我<input value={draft.dateNote} onChange={(e) => patch({ dateNote: e.target.value })} placeholder="比如：下周都可以" /></label></div>
        </ChoicePage>}
        {step === 3 && <ChoicePage eyebrow="02 · EAT" title="那我们吃点什么？" note="选你现在更想吃的就好。" onBack={() => go(2)} onNext={() => go(4)} nextDisabled={!draft.food}>
          <div className="option-grid">{foods.map(([name, icon, desc]) => <button className={`option-card ${draft.food === name ? "selected" : ""}`} onClick={() => patch({ food: name })} key={name}><b>{icon}</b><span><strong>{name}</strong><small>{desc}</small></span><i>{draft.food === name ? "✓" : ""}</i></button>)}</div>
          {draft.food === "其他" && <div className="reveal-fields single"><label>想吃什么？<input value={draft.customFood} onChange={(e) => patch({ customFood: e.target.value })} placeholder="写下你突然想吃的东西" /></label></div>}
        </ChoicePage>}
        {step === 4 && <ChoicePage eyebrow="03 · AFTER" title="吃完以后，想做点什么？" note="可以多选，不需要只选一个。最多选三个。" onBack={() => go(3)} onNext={() => go(5)} nextDisabled={!draft.activities.length}>
          <div className="activity-grid">{activities.map(([name, icon]) => { const selected = draft.activities.includes(name); const disabled = !selected && draft.activities.length >= 3; return <button disabled={disabled} className={`activity-card ${selected ? "selected" : ""}`} onClick={() => toggleActivity(name)} key={name}><b>{icon}</b><span>{name}</span><i>{selected ? "✓" : ""}</i></button>; })}</div>
          <div className="selection-count">已选择 {draft.activities.length} / 3</div>
          {draft.activities.includes("其他") && <div className="reveal-fields single"><label>你的计划<input value={draft.customActivity} onChange={(e) => patch({ customActivity: e.target.value })} placeholder="你也可以提出一个更有意思的计划" /></label></div>}
        </ChoicePage>}
        {step === 5 && <ChoicePage eyebrow="04 · A LITTLE MORE" title="还有什么想告诉我的吗？" note={<>不写也没关系。<br />有想法的话，可以偷偷留在这里。</>} onBack={() => go(4)} onNext={() => go(6)} nextLabel="看看我的选择">
          <label className="message-box"><textarea maxLength={200} value={draft.message} onChange={(e) => patch({ message: e.target.value })} placeholder="比如不想去太远、想早点回去，或者突然想到的其他安排……" /><span>{draft.message.length} / 200</span></label>
        </ChoicePage>}
        {step === 6 && <div className="form-page confirm-page page-enter"><header><span className="eyebrow">05 · OUR LITTLE PLAN</span><h2>那我们暂时这样约定？</h2><p>这里只是一个初步计划，之后都可以再商量。</p></header><div className="summary-list">
          <Summary label="时间" value={draft.customDate || draft.dateNote.trim()} onEdit={() => go(2)} />
          <Summary label="吃什么" value={`${draft.food}${draft.customFood ? ` · ${draft.customFood}` : ""}`} onEdit={() => go(3)} />
          <Summary label="做什么" value={`${summaryActivities}${draft.customActivity ? ` · ${draft.customActivity}` : ""}`} onEdit={() => go(4)} />
          <Summary label="补充想法" value={draft.message || "没有补充，留一点空白也很好。"} onEdit={() => go(5)} />
        </div><div className="form-actions"><button className="secondary-button" onClick={() => go(5)}>我再改一改</button><button className="primary-button" onClick={submit} disabled={isSubmitting}>{isSubmitting ? "正在保存…" : "确定"} <span>→</span></button></div></div>}
        {step === 7 && <div className="center-page sending-page page-enter"><div className="envelope-animation"><span>♥</span></div><h2>{sendError ? "好像没有成功送达。" : "正在把你的选择送过去…"}</h2>{sendError ? <div className="actions"><button className="primary-button" onClick={submit}>再试一次</button><button className="secondary-button" onClick={() => go(6)}>返回检查</button></div> : <div className="bouncing-hearts"><i>♥</i><i>♥</i><i>♥</i></div>}</div>}
        {step === 8 && <div className="success-page center-page page-enter"><div className="confetti" aria-hidden="true">✦　♥　✦</div><Character small /><span className="eyebrow">DELIVERED WITH CARE</span><h2>收到啦。</h2><p>接下来的事情，<br />就交给我来认真安排。</p><p className="soft-copy">具体安排我会再来找你确认。</p><a className="primary-button" href="https://mahaoran-frank.github.io/">去看看我的主页 <span>→</span></a></div>}
        <footer className="card-footer"><span>made with a little courage</span><span>{step >= 2 && step <= 6 ? `${step - 1} / 5` : "♡"}</span></footer>
      </section>
    </main>
  );
}

function ChoicePage({ eyebrow, title, note, children, onBack, onNext, nextDisabled = false, nextLabel = "下一步" }: { eyebrow: string; title: string; note: React.ReactNode; children: React.ReactNode; onBack: () => void; onNext: () => void; nextDisabled?: boolean; nextLabel?: string }) {
  return <div className="form-page page-enter"><header><span className="eyebrow">{eyebrow}</span><h2>{title}</h2><p>{note}</p></header><div className="choice-content">{children}</div><div className="form-actions"><button className="back-button" onClick={onBack}>← 上一步</button><button className="primary-button" disabled={nextDisabled} onClick={onNext}>{nextLabel} <span>→</span></button></div></div>;
}

function Summary({ label, value, onEdit }: { label: string; value: string; onEdit: () => void }) {
  return <article className="summary-row"><div><span>{label}</span><strong>{value}</strong></div><button onClick={onEdit}>修改</button></article>;
}
