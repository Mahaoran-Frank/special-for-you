"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { invitationConfig as config } from "../config/invitation";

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
      <Image src={config.site.characterImage} alt="" width={1254} height={1254} priority={!small} />
    </div>
  );
}

function Progress({ step }: { step: number }) {
  if (step < 2 || step > 6) return null;
  return <div className="progress" aria-label={`第 ${step - 1} 步，共 5 步`}><span style={{ width: `${((step - 1) / 5) * 100}%` }} /></div>;
}

export default function InvitationExperience({ demoMode = false }: { demoMode?: boolean }) {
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
    if (demoMode) return;
    const timeout = window.setTimeout(() => {
      setClientKey(getClientKey());
      const saved = localStorage.getItem("special-invite-draft");
      if (saved) try { setDraft({ ...emptyDraft, ...JSON.parse(saved) }); } catch { /* ignore invalid local draft */ }
    }, 0);
    return () => window.clearTimeout(timeout);
  }, [demoMode]);

  useEffect(() => {
    if (!demoMode && clientKey) localStorage.setItem("special-invite-draft", JSON.stringify(draft));
  }, [draft, clientKey, demoMode]);

  const patch = (next: Partial<Draft>) => setDraft((current) => ({ ...current, ...next }));
  const go = (next: number) => { setStep(next); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const summaryActivities = useMemo(() => draft.activities.join("、"), [draft.activities]);

  async function defer() {
    go(-1);
    if (demoMode || !clientKey) return;
    await fetch("/api/submissions", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ clientKey, invitationStatus: "暂未继续" }) }).catch(() => undefined);
  }

  function returnToOpening() {
    runawayCountRef.current = 0;
    suppressRunawayClickRef.current = false;
    setRunawayCount(0);
    setRunawayOffset({ x: 0, y: 0 });
    go(0);
  }

  function restartDemo() {
    setDraft(emptyDraft);
    setIsSubmitting(false);
    setSendError(false);
    returnToOpening();
  }

  function dodgeDeferredButton(event: React.PointerEvent<HTMLButtonElement>, suppressNextClick = false) {
    const attempt = runawayCountRef.current;
    if (attempt >= config.behavior.runawayAttempts) return;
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
    else if (draft.activities.length < config.activity.maxSelections) patch({ activities: [...draft.activities, name] });
  }

  async function submit() {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setSendError(false);
    go(7);
    if (demoMode) {
      window.setTimeout(() => go(8), 900);
      return;
    }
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
        {demoMode && <div className="demo-badge" role="status">演示模式 · 不会保存任何内容</div>}
        <Progress step={step} />
        {step === 0 && <div className="opening page-enter">
          <div className="opening-copy"><span className="eyebrow">{config.opening.eyebrow}</span><h1>{config.opening.title}<span className="title-dot">。</span></h1><p className="preline">{config.opening.lead}</p><p className="soft-copy">{config.opening.supporting}</p><p className="nervous-note">{config.opening.nervousNote}</p><div className="actions"><button className="primary-button" onClick={() => go(1)}>{config.opening.openButton} <span>→</span></button><button className="text-button runaway-button" style={{ transform: `translate(${runawayOffset.x}px, ${runawayOffset.y}px) rotate(${runawayCount % 2 ? 2 : -1}deg)` }} onPointerEnter={(event) => event.pointerType === "mouse" && dodgeDeferredButton(event)} onPointerDown={(event) => event.pointerType !== "mouse" && dodgeDeferredButton(event, true)} onClick={(event) => { if (suppressRunawayClickRef.current) { suppressRunawayClickRef.current = false; event.preventDefault(); return; } if (runawayCountRef.current < config.behavior.runawayAttempts) event.preventDefault(); else defer(); }}>{config.opening.deferButton}</button></div></div>
          <Character />
        </div>}
        {step === -1 && <div className="center-page page-enter"><div className="tiny-envelope">♡</div><span className="eyebrow">{config.deferred.eyebrow}</span><h2>{config.deferred.title}</h2><p className="preline">{config.deferred.body}</p><p className="soft-copy">{config.deferred.note}</p><button className="secondary-button" onClick={returnToOpening}>{config.deferred.returnButton}</button></div>}
        {step === 1 && <div className="letter-page page-enter"><Character small /><div className="letter-copy"><span className="eyebrow">{config.invitation.eyebrow}</span><h2>{config.invitation.titleBeforeAccent}<br /><em>{config.invitation.titleAccent}</em></h2><p className="preline">{config.invitation.body}</p><div className="actions"><button className="primary-button" onClick={() => go(2)}>{config.invitation.button} <span>→</span></button></div></div></div>}
        {step === 2 && <ChoicePage eyebrow="01 · WHEN" title={config.schedule.title} note={config.schedule.note} onBack={() => go(1)} onNext={() => go(3)} nextDisabled={!draft.customDate && !draft.dateNote.trim()}>
          <div className="reveal-fields date-fields"><label>{config.schedule.dateLabel}<input type="date" value={draft.customDate} onChange={(e) => patch({ customDate: e.target.value })} /></label><label>{config.schedule.freeTextLabel}<input value={draft.dateNote} onChange={(e) => patch({ dateNote: e.target.value })} placeholder={config.schedule.freeTextPlaceholder} /></label></div>
        </ChoicePage>}
        {step === 3 && <ChoicePage eyebrow="02 · EAT" title={config.food.title} note={config.food.note} onBack={() => go(2)} onNext={() => go(4)} nextDisabled={!draft.food}>
          <div className="option-grid">{config.food.options.map(({ name, icon, description }) => <button className={`option-card ${draft.food === name ? "selected" : ""}`} onClick={() => patch({ food: name })} key={name}><b>{icon}</b><span><strong>{name}</strong><small>{description}</small></span><i>{draft.food === name ? "✓" : ""}</i></button>)}</div>
          {draft.food === config.food.otherOptionName && <div className="reveal-fields single"><label>想吃什么？<input value={draft.customFood} onChange={(e) => patch({ customFood: e.target.value })} placeholder={config.food.otherPlaceholder} /></label></div>}
        </ChoicePage>}
        {step === 4 && <ChoicePage eyebrow="03 · AFTER" title={config.activity.title} note={config.activity.note} onBack={() => go(3)} onNext={() => go(5)} nextDisabled={!draft.activities.length}>
          <div className="activity-grid">{config.activity.options.map(({ name, icon }) => { const selected = draft.activities.includes(name); const disabled = !selected && draft.activities.length >= config.activity.maxSelections; return <button disabled={disabled} className={`activity-card ${selected ? "selected" : ""}`} onClick={() => toggleActivity(name)} key={name}><b>{icon}</b><span>{name}</span><i>{selected ? "✓" : ""}</i></button>; })}</div>
          <div className="selection-count">已选择 {draft.activities.length} / {config.activity.maxSelections}</div>
          {draft.activities.includes(config.activity.otherOptionName) && <div className="reveal-fields single"><label>你的计划<input value={draft.customActivity} onChange={(e) => patch({ customActivity: e.target.value })} placeholder={config.activity.otherPlaceholder} /></label></div>}
        </ChoicePage>}
        {step === 5 && <ChoicePage eyebrow="04 · A LITTLE MORE" title={config.message.title} note={<span className="preline">{config.message.note}</span>} onBack={() => go(4)} onNext={() => go(6)} nextLabel="看看我的选择">
          <label className="message-box"><textarea maxLength={config.message.maxLength} value={draft.message} onChange={(e) => patch({ message: e.target.value })} placeholder={config.message.placeholder} /><span>{draft.message.length} / {config.message.maxLength}</span></label>
        </ChoicePage>}
        {step === 6 && <div className="form-page confirm-page page-enter"><header><span className="eyebrow">05 · OUR LITTLE PLAN</span><h2>{config.confirmation.title}</h2><p>{config.confirmation.note}</p></header><div className="summary-list">
          <Summary label="时间" value={draft.customDate || draft.dateNote.trim()} onEdit={() => go(2)} />
          <Summary label="吃什么" value={`${draft.food}${draft.customFood ? ` · ${draft.customFood}` : ""}`} onEdit={() => go(3)} />
          <Summary label="做什么" value={`${summaryActivities}${draft.customActivity ? ` · ${draft.customActivity}` : ""}`} onEdit={() => go(4)} />
          <Summary label="补充想法" value={draft.message || "没有补充，留一点空白也很好。"} onEdit={() => go(5)} />
        </div><div className="form-actions"><button className="secondary-button" onClick={() => go(5)}>我再改一改</button><button className="primary-button" onClick={submit} disabled={isSubmitting}>{isSubmitting ? "正在保存…" : config.confirmation.submitButton} <span>→</span></button></div></div>}
        {step === 7 && <div className="center-page sending-page page-enter"><div className="envelope-animation"><span>♥</span></div><h2>{sendError ? "好像没有成功送达。" : "正在把你的选择送过去…"}</h2>{sendError ? <div className="actions"><button className="primary-button" onClick={submit}>再试一次</button><button className="secondary-button" onClick={() => go(6)}>返回检查</button></div> : <div className="bouncing-hearts"><i>♥</i><i>♥</i><i>♥</i></div>}</div>}
        {step === 8 && <div className="success-page center-page page-enter"><div className="confetti" aria-hidden="true">✦　♥　✦</div><Character small /><span className="eyebrow">{config.success.eyebrow}</span><h2>{config.success.title}</h2><p className="preline">{config.success.body}</p><p className="soft-copy">{demoMode ? "刚才的内容只是演示，没有保存。" : config.success.note}</p>{demoMode ? <button className="primary-button" onClick={restartDemo}>重新体验 <span>↻</span></button> : <a className="primary-button" href={config.site.profileUrl}>{config.success.profileButton} <span>→</span></a>}</div>}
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
