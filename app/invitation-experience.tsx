"use client";

/* A single static portrait is reused by the Next and the static demo build. */
/* eslint-disable @next/next/no-img-element */
import { useEffect, useMemo, useRef, useState } from "react";
import { invitationConfig as config } from "../config/invitation";

type Draft = {
  customDate: string;
  dateNote: string;
  foods: string[];
  customFood: string;
  activities: string[];
  customActivity: string;
  message: string;
};

const emptyDraft: Draft = { customDate: "", dateNote: "", foods: [], customFood: "", activities: [], customActivity: "", message: "" };

function getClientKey() {
  const stored = localStorage.getItem("special-invite-key");
  if (stored) return stored;
  const key = crypto.randomUUID();
  localStorage.setItem("special-invite-key", key);
  return key;
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function toLocalISODate(date: Date) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function earliestInvitationDate() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return toLocalISODate(tomorrow);
}

function Character({ small = false, photo = null }: { small?: boolean; photo?: string | null }) {
  return (
    <div className={`character-wrap ${small ? "small" : ""} ${photo ? "has-photo" : ""}`} aria-hidden="true">
      <span className="float-heart heart-one">♥</span><span className="float-heart heart-two">♥</span>
      <span className="spark spark-one">✦</span><span className="spark spark-two">✦</span>
      {photo ? (
        <PhotoDoll key={photo} photo={photo} />
      ) : (
        <img
          src={config.site.characterImage}
          alt=""
          width={1254}
          height={1254}
          loading={small ? "lazy" : "eager"}
          fetchPriority={small ? "auto" : "high"}
          decoding="async"
        />
      )}
    </div>
  );
}

function PhotoDoll({ photo }: { photo: string }) {
  return (
    <div className="photo-doll">
      <svg className="photo-doll-body" viewBox="0 0 220 250" aria-hidden="true" focusable="false">
        <ellipse cx="110" cy="238" rx="52" ry="8" fill="#d79ba6" opacity=".32" />
        <path d="M80 124 L76 194 C75 202 80 207 88 207 H96 C103 207 107 202 108 196 L110 158 L112 196 C113 202 117 207 124 207 H132 C140 207 145 202 144 194 L140 124 Z" fill="#fffdfb" stroke="#c6949d" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M86 138 C83 162 83 186 85 201" fill="none" stroke="#efb7c2" strokeWidth="4.2" strokeLinecap="round" />
        <path d="M134 138 C137 162 137 186 135 201" fill="none" stroke="#efb7c2" strokeWidth="4.2" strokeLinecap="round" />
        <g stroke="#c6949d" strokeWidth="2.4" strokeLinejoin="round">
          <path d="M74 200 C69 211 71 221 81 223 C92 225 100 220 103 210 L105 200 Z" fill="#fffdfb" />
          <path d="M115 200 L117 210 C120 220 128 225 139 223 C149 221 151 211 146 200 Z" fill="#fffdfb" />
        </g>
        <path d="M77 214 C85 220 95 220 102 216" fill="none" stroke="#efb7c2" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M118 216 C125 220 135 220 143 214" fill="none" stroke="#efb7c2" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M62 53 C45 64 38 85 40 106 C41 115 49 119 55 112 L67 92" fill="#fffdfb" stroke="#c6949d" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M158 53 C175 64 182 85 180 106 C179 115 171 119 165 112 L153 92" fill="#fffdfb" stroke="#c6949d" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M60 55 C64 44 76 38 110 38 C144 38 156 44 160 55 L170 123 C172 133 164 139 155 136 L146 132 H74 L65 136 C56 139 48 133 50 123 Z" fill="#fffdfb" stroke="#c6949d" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M44 103 C48 111 53 114 57 109" fill="none" stroke="#efb7c2" strokeWidth="4" strokeLinecap="round" />
        <path d="M176 103 C172 111 167 114 163 109" fill="none" stroke="#efb7c2" strokeWidth="4" strokeLinecap="round" />
        <path d="M91 61 C99 70 121 70 129 61" fill="none" stroke="#e7a3b2" strokeWidth="5" strokeLinecap="round" />
        <path d="M110 66 L110 128" stroke="#efc3cb" strokeWidth="3" />
        <path d="M110 70 L110 130" fill="none" stroke="#d9909f" strokeWidth="1.1" strokeDasharray="2.5 4" opacity=".8" />
        <path d="M86 51 C92 57 98 61 104 63" fill="none" stroke="#efb7c2" strokeWidth="3.4" strokeLinecap="round" />
        <path d="M134 51 C128 57 122 61 116 63" fill="none" stroke="#efb7c2" strokeWidth="3.4" strokeLinecap="round" />
        <path d="M63 105 C71 111 79 113 86 113" fill="none" stroke="#e5b3bb" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M157 105 C149 111 141 113 134 113" fill="none" stroke="#e5b3bb" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M80 130 C92 135 128 135 140 130" fill="none" stroke="#efc3cb" strokeWidth="3" strokeLinecap="round" opacity=".8" />
        <path d="M87 82 C83 77 76 78 74 84 C72 90 79 95 88 102 C97 94 104 89 101 83 C99 77 91 77 87 82 Z" fill="#eb9cb0" stroke="#fffdfb" strokeWidth="1.6" strokeLinejoin="round" />
      </svg>
      <div className="photo-doll-head">
        <img src={photo} alt="" width={720} height={720} decoding="async" draggable={false} />
        <span className="photo-doll-heart">♥</span>
      </div>
    </div>
  );
}

function Progress({ step }: { step: number }) {
  if (step < 2 || step > 6) return null;
  const current = step - 1;
  return (
    <div
      className="progress"
      role="progressbar"
      aria-label="邀请进度"
      aria-valuemin={1}
      aria-valuemax={5}
      aria-valuenow={current}
      aria-valuetext={`第 ${current} 步，共 5 步`}
    >
      <span style={{ width: `${(current / 5) * 100}%` }} />
    </div>
  );
}

export default function InvitationExperience({ demoMode = false }: { demoMode?: boolean }) {
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sendError, setSendError] = useState(false);
  const [clientKey, setClientKey] = useState("");
  const [runawayCount, setRunawayCount] = useState(0);
  const [runawayOffset, setRunawayOffset] = useState({ x: 0, y: 0 });
  const [runawayHint, setRunawayHint] = useState(false);
  const [showDemoIntro, setShowDemoIntro] = useState(demoMode);
  const [minDate, setMinDate] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [photoLoading, setPhotoLoading] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const pendingSubmission = useRef<{ payload: string; id: string } | null>(null);
  const runawayCountRef = useRef(0);
  const suppressRunawayClickRef = useRef(false);
  const cardRef = useRef<HTMLElement>(null);
  const introRef = useRef<HTMLElement>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const shouldFocusRef = useRef(false);
  const previousStepRef = useRef(step);
  const previousIntroRef = useRef(showDemoIntro);

  useEffect(() => {
    const timeout = window.setTimeout(() => setMinDate(earliestInvitationDate()), 0);
    return () => window.clearTimeout(timeout);
  }, []);

  useEffect(() => {
    if (demoMode) return;
    const timeout = window.setTimeout(() => {
      setClientKey(getClientKey());
      const saved = localStorage.getItem("special-invite-draft");
      if (!saved) return;
      try {
        const parsed = JSON.parse(saved) as Partial<Draft> & { food?: string };
        const restored: Draft = { ...emptyDraft, ...parsed, foods: Array.isArray(parsed.foods) ? parsed.foods : parsed.food ? [parsed.food] : [] };
        if (restored.customDate && restored.customDate < earliestInvitationDate()) restored.customDate = "";
        setDraft(restored);
      } catch { /* ignore invalid local draft */ }
    }, 0);
    return () => window.clearTimeout(timeout);
  }, [demoMode]);

  useEffect(() => {
    if (!demoMode && clientKey) localStorage.setItem("special-invite-draft", JSON.stringify(draft));
  }, [draft, clientKey, demoMode]);

  useEffect(() => {
    const introChanged = previousIntroRef.current !== showDemoIntro;
    const stepChanged = previousStepRef.current !== step;
    previousIntroRef.current = showDemoIntro;
    previousStepRef.current = step;
    if ((!introChanged && !stepChanged) || !shouldFocusRef.current) return;
    shouldFocusRef.current = false;
    const scope = showDemoIntro ? introRef.current : cardRef.current;
    const heading = scope?.querySelector<HTMLElement>("h1, h2");
    if (!heading) return;
    heading.setAttribute("tabindex", "-1");
    heading.focus({ preventScroll: true });
  }, [step, showDemoIntro]);

  const patch = (next: Partial<Draft>) => setDraft((current) => ({ ...current, ...next }));
  const go = (next: number) => {
    shouldFocusRef.current = true;
    setStep(next);
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };
  const summaryFoods = useMemo(() => draft.foods.join("、"), [draft.foods]);
  const summaryActivities = useMemo(() => draft.activities.join("、"), [draft.activities]);
  const dateInvalid = Boolean(draft.customDate && draft.customDate < (minDate || earliestInvitationDate()));

  function defer() {
    go(-1);
    if (demoMode || !clientKey) return;
    void fetch("/api/submissions", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ clientKey, invitationStatus: "暂未继续" }) }).catch(() => undefined);
  }

  function returnToOpening() {
    runawayCountRef.current = 0;
    suppressRunawayClickRef.current = false;
    setRunawayCount(0);
    setRunawayOffset({ x: 0, y: 0 });
    setRunawayHint(false);
    go(0);
  }

  function restartDemo() {
    setDraft(emptyDraft);
    setIsSubmitting(false);
    setSendError(false);
    setPhoto(null);
    setPhotoLoading(false);
    setPhotoError("");
    returnToOpening();
  }

  function openPhotoPicker() {
    if (photoLoading) return;
    setPhotoError("");
    photoInputRef.current?.click();
  }

  async function usePhoto(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.type && !file.type.startsWith("image/")) {
      setPhotoError("请选择一张图片文件。");
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      setPhotoError("这张照片有点大，换一张小于 12MB 的试试。");
      return;
    }
    setPhotoError("");
    setPhotoLoading(true);
    const objectUrl = URL.createObjectURL(file);
    try {
      const image = await loadPhoto(objectUrl);
      setPhoto(cropPhotoToSticker(image));
    } catch {
      setPhotoError("这张照片没能读出来，换一张 JPG 或 PNG 试试。");
    } finally {
      URL.revokeObjectURL(objectUrl);
      setPhotoLoading(false);
    }
  }

  function resetPhoto() {
    setPhoto(null);
    setPhotoError("");
  }

  function closeDemoIntro() {
    shouldFocusRef.current = true;
    setShowDemoIntro(false);
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }

  function openDemoIntro() {
    shouldFocusRef.current = true;
    setShowDemoIntro(true);
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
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
    setRunawayHint(true);
    if (suppressNextClick) suppressRunawayClickRef.current = true;
  }

  function toggleFood(name: string) {
    const selected = draft.foods.includes(name);
    patch({ foods: selected ? draft.foods.filter((item) => item !== name) : [...draft.foods, name] });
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
      const reply = {
        clientKey,
        invitationStatus: "已提交",
        selectedDate: draft.customDate || draft.dateNote.trim(),
        customDate: "",
        selectedFood: summaryFoods,
        customFood: draft.foods.includes(config.food.otherOptionName) ? draft.customFood : "",
        selectedActivities: draft.activities,
        customActivity: draft.activities.includes(config.activity.otherOptionName) ? draft.customActivity : "",
        additionalMessage: draft.message,
      };
      const payload = JSON.stringify(reply);
      if (pendingSubmission.current?.payload !== payload) {
        pendingSubmission.current = { payload, id: crypto.randomUUID() };
      }
      const response = await fetch("/api/submissions", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...reply, submissionId: pendingSubmission.current.id }),
      });
      if (!response.ok) throw new Error("send failed");
      localStorage.setItem("special-invite-submitted", "yes");
      window.setTimeout(() => go(8), 1600);
    } catch {
      setIsSubmitting(false);
      setSendError(true);
    }
  }

  if (demoMode && showDemoIntro) {
    return (
      <main className="site-shell">
        <div className="ambient a-one" /><div className="ambient a-two" />
        <section className="invite-card demo-intro-card" ref={introRef} aria-labelledby="demo-intro-title">
          <div className="demo-intro">
            <span className="eyebrow">2026 QODER CAMPUS · LIFEHACK</span>
            <h1 id="demo-intro-title">这是一个可以亲手<br />走一遍的<em>互动邀请</em><span className="title-dot">。</span></h1>
            <p className="intro-lead">「给特别的你」是一个可配置的线下邀约网页。<br className="intro-lead-br" />把链接发给朋友或喜欢的人，选好时间、餐饮和活动，<br className="intro-lead-br" />再把答案交回给你。</p>
            <ol className="intro-steps">
              <li><b>01</b><span>看一封不太严肃的邀请</span></li>
              <li><b>02</b><span>选时间、餐饮和活动</span></li>
              <li><b>03</b><span>确认这份小小的计划</span></li>
            </ol>
            <p className="intro-play"><b>✦ 小彩蛋</b>{" "}上传一张照片，就能把自己变成页面里的小人。</p>
            <p className="demo-note"><strong>这是公开演示</strong>：不会保存，也不会发送你填写的任何内容。<br />照片也只在你的设备上处理，约 1 分钟，随时可以重来。</p>
            <div className="actions">
              <button className="primary-button" type="button" onClick={closeDemoIntro}>{step === 0 ? "开始体验" : "回到刚才的位置"} <span>→</span></button>
            </div>
          </div>
          <Character small photo={photo} />
          <footer className="card-footer"><span>made with a little courage</span><span>DEMO</span></footer>
        </section>
      </main>
    );
  }

  return (
    <main className="site-shell">
      <div className="ambient a-one" /><div className="ambient a-two" />
      <section className={`invite-card step-${step} ${demoMode ? "demo-mode" : ""}`} ref={cardRef}>
        {demoMode && <><div className="demo-badge" role="status">演示模式 · 不保存、不发送</div><button className="demo-help" type="button" onClick={openDemoIntro} aria-label="查看演示说明">这是什么？</button></>}
        <Progress step={step} />
        {step === 0 && <div className="opening page-enter">
          <div className="opening-copy"><span className="eyebrow">{config.opening.eyebrow}</span><h1>{config.opening.title}<span className="title-dot">。</span></h1><p className="preline">{config.opening.lead}</p><p className="soft-copy">{config.opening.supporting}</p><p className="nervous-note">{config.opening.nervousNote}</p><div className="actions"><button className="primary-button" type="button" onClick={() => go(1)}>{config.opening.openButton} <span>→</span></button><button className="text-button runaway-button" type="button" aria-describedby={runawayHint ? "runaway-hint" : undefined} style={{ transform: `translate(${runawayOffset.x}px, ${runawayOffset.y}px) rotate(${runawayCount % 2 ? 2 : -1}deg)` }} onPointerEnter={(event) => event.pointerType === "mouse" && dodgeDeferredButton(event)} onPointerDown={(event) => event.pointerType !== "mouse" && dodgeDeferredButton(event, true)} onClick={(event) => { if (event.detail === 0) { defer(); return; } if (suppressRunawayClickRef.current) { suppressRunawayClickRef.current = false; event.preventDefault(); return; } if (runawayCountRef.current < config.behavior.runawayAttempts) event.preventDefault(); else defer(); }}>{config.opening.deferButton}</button></div>{runawayHint && <p className="runaway-hint" id="runaway-hint" role="status">它有点害羞，再点几次就好。</p>}</div>
          <div className="opening-portrait">
            <Character photo={photo} />
            {demoMode && <div className="portrait-controls">
              <input ref={photoInputRef} className="visually-hidden" type="file" accept="image/*" tabIndex={-1} aria-label="上传照片，生成小人贴纸" onChange={usePhoto} />
              <p className="visually-hidden" role="status" aria-live="polite">{photoLoading ? "正在把照片变成小人" : photo ? "已经换成你的照片小人" : ""}</p>
              {photo ? (
                <>
                  <p className="portrait-status" id="portrait-note">现在的小人是你啦。照片只在浏览器本地处理，不会上传。</p>
                  <div className="portrait-actions">
                    <button className="portrait-pill" type="button" onClick={openPhotoPicker} disabled={photoLoading}>{photoLoading ? "正在变…" : "换一张照片"}</button>
                    <button className="portrait-link" type="button" onClick={resetPhoto} disabled={photoLoading}>恢复原来的小人</button>
                  </div>
                </>
              ) : (
                <>
                  <button className="portrait-pill" type="button" onClick={openPhotoPicker} disabled={photoLoading} aria-describedby={photoError ? "portrait-error" : "portrait-note"}>
                    <span aria-hidden="true">✦</span>{photoLoading ? "正在把照片变成小人…" : "上传照片，变成小人"}
                  </button>
                  <p className="portrait-note" id="portrait-note">现在的小人是我。照片只在浏览器本地处理，不会上传。</p>
                </>
              )}
              {photoError && <p className="portrait-error" id="portrait-error" role="alert">{photoError}</p>}
            </div>}
          </div>
        </div>}
        {step === -1 && <div className="center-page page-enter"><div className="tiny-envelope">♡</div><span className="eyebrow">{config.deferred.eyebrow}</span><h2>{config.deferred.title}</h2><p className="preline">{config.deferred.body}</p><p className="soft-copy">{config.deferred.note}</p><button className="secondary-button" type="button" onClick={returnToOpening}>{config.deferred.returnButton}</button></div>}
        {step === 1 && <div className="letter-page page-enter"><Character small photo={photo} /><div className="letter-copy"><span className="eyebrow">{config.invitation.eyebrow}</span><h2>{config.invitation.titleBeforeAccent}<br /><em>{config.invitation.titleAccent}</em></h2><p className="preline">{config.invitation.body}</p><div className="actions"><button className="primary-button" type="button" onClick={() => go(2)}>{config.invitation.button} <span>→</span></button></div></div></div>}
        {step === 2 && <ChoicePage eyebrow="01 · WHEN" title={config.schedule.title} note={config.schedule.note} onBack={() => go(1)} onNext={() => go(3)} nextDisabled={dateInvalid || (!draft.customDate && !draft.dateNote.trim())}>
          <div className="reveal-fields date-fields"><label>{config.schedule.dateLabel}<input type="date" min={minDate} value={draft.customDate} aria-invalid={dateInvalid} aria-describedby={dateInvalid ? "date-error" : undefined} onChange={(e) => patch({ customDate: e.target.value })} /></label><label>{config.schedule.freeTextLabel}<input value={draft.dateNote} onChange={(e) => patch({ dateNote: e.target.value })} placeholder={config.schedule.freeTextPlaceholder} /></label></div>
          {dateInvalid && <p className="date-error" id="date-error" role="alert">只能选明天或之后的日期。还没定的话，可以直接写个大概时间。</p>}
        </ChoicePage>}
        {step === 3 && <ChoicePage eyebrow="02 · EAT" title={config.food.title} note={config.food.note} onBack={() => go(2)} onNext={() => go(4)} footerNote={<div className="selection-count" aria-live="polite">已选 {draft.foods.length} 项 · 可以多选，也可以不选</div>}>
          <div className="option-grid" role="group" aria-label={config.food.title}>{config.food.options.map(({ name, icon, description }) => { const selected = draft.foods.includes(name); return <button className={`option-card ${selected ? "selected" : ""}`} type="button" aria-pressed={selected} onClick={() => toggleFood(name)} key={name}><b aria-hidden="true">{icon}</b><span><strong>{name}</strong><small>{description}</small></span><i aria-hidden="true">{selected ? "✓" : ""}</i></button>; })}</div>
          {draft.foods.includes(config.food.otherOptionName) && <div className="reveal-fields single"><label>想吃什么？<input value={draft.customFood} onChange={(e) => patch({ customFood: e.target.value })} placeholder={config.food.otherPlaceholder} /></label></div>}
        </ChoicePage>}
        {step === 4 && <ChoicePage eyebrow="03 · AFTER" title={config.activity.title} note={config.activity.note} onBack={() => go(3)} onNext={() => go(5)} footerNote={<div className="selection-count" aria-live="polite">已选择 {draft.activities.length} / {config.activity.maxSelections} · 也可以不选</div>}>
          <div className="activity-grid" role="group" aria-label={config.activity.title}>{config.activity.options.map(({ name, icon }) => { const selected = draft.activities.includes(name); const disabled = !selected && draft.activities.length >= config.activity.maxSelections; return <button disabled={disabled} className={`activity-card ${selected ? "selected" : ""}`} type="button" aria-pressed={selected} onClick={() => toggleActivity(name)} key={name}><b aria-hidden="true">{icon}</b><span>{name}</span><i aria-hidden="true">{selected ? "✓" : ""}</i></button>; })}</div>
          {draft.activities.includes(config.activity.otherOptionName) && <div className="reveal-fields single"><label>你的计划<input value={draft.customActivity} onChange={(e) => patch({ customActivity: e.target.value })} placeholder={config.activity.otherPlaceholder} /></label></div>}
        </ChoicePage>}
        {step === 5 && <ChoicePage eyebrow="04 · A LITTLE MORE" title={config.message.title} note={<span className="preline">{config.message.note}</span>} onBack={() => go(4)} onNext={() => go(6)} nextLabel="看看我的选择">
          <label className="message-box"><textarea aria-label={config.message.title} maxLength={config.message.maxLength} value={draft.message} onChange={(e) => patch({ message: e.target.value })} placeholder={config.message.placeholder} /><span>{draft.message.length} / {config.message.maxLength}</span></label>
        </ChoicePage>}
        {step === 6 && <div className="form-page confirm-page page-enter"><header><span className="eyebrow">05 · OUR LITTLE PLAN</span><h2>{config.confirmation.title}</h2><p>{config.confirmation.note}</p></header><div className="summary-list">
          <Summary label="时间" value={formatDate(draft.customDate || draft.dateNote.trim())} onEdit={() => go(2)} />
          <Summary label="吃什么" value={formatSelection(summaryFoods, draft.foods.includes(config.food.otherOptionName) ? draft.customFood : "", "都可以，你来安排")} onEdit={() => go(3)} />
          <Summary label="做什么" value={formatSelection(summaryActivities, draft.activities.includes(config.activity.otherOptionName) ? draft.customActivity : "", "都可以，你来安排")} onEdit={() => go(4)} />
          <Summary label="补充想法" value={draft.message || "没有补充，留一点空白也很好。"} onEdit={() => go(5)} />
        </div><div className="form-actions"><button className="secondary-button" type="button" onClick={() => go(5)}>我再改一改</button><button className="primary-button" type="button" onClick={submit} disabled={isSubmitting}>{isSubmitting ? (demoMode ? "正在准备…" : "正在保存…") : config.confirmation.submitButton} <span>→</span></button></div>{demoMode && <p className="demo-submit-note">演示模式：点击后只展示成功页，不会发送给任何人。</p>}</div>}
        {step === 7 && <div className="center-page sending-page page-enter"><div className="envelope-animation"><span>♥</span></div><h2 role="status">{sendError ? "好像没有成功送达。" : demoMode ? "正在把这一页轻轻收好…" : "正在把你的选择送过去…"}</h2>{sendError ? <div className="actions"><button className="primary-button" type="button" onClick={submit}>再试一次</button><button className="secondary-button" type="button" onClick={() => go(6)}>返回检查</button></div> : <div className="bouncing-hearts" aria-hidden="true"><i>♥</i><i>♥</i><i>♥</i></div>}</div>}
        {step === 8 && <div className="success-page center-page page-enter"><div className="confetti" aria-hidden="true">✦　♥　✦</div><Character small photo={photo} /><span className="eyebrow">{demoMode ? "A LITTLE REHEARSAL" : config.success.eyebrow}</span><h2>{config.success.title}</h2><p className="preline">{config.success.body}</p><p className="soft-copy">{demoMode ? "刚才的内容只是演示，没有保存，也没有发送。" : config.success.note}</p>{demoMode ? <div className="actions success-actions"><button className="primary-button" type="button" onClick={restartDemo}>重新体验 <span>↻</span></button><button className="text-button" type="button" onClick={openDemoIntro}>查看演示说明</button></div> : config.site.profileUrl ? <a className="primary-button" href={config.site.profileUrl}>{config.success.profileButton} <span>→</span></a> : null}</div>}
        <footer className="card-footer"><span>made with a little courage</span><span>{step >= 2 && step <= 6 ? `${step - 1} / 5` : demoMode ? "DEMO" : "♡"}</span></footer>
      </section>
    </main>
  );
}

function ChoicePage({ eyebrow, title, note, children, onBack, onNext, nextDisabled = false, nextLabel = "下一步", footerNote }: { eyebrow: string; title: string; note: React.ReactNode; children: React.ReactNode; onBack: () => void; onNext: () => void; nextDisabled?: boolean; nextLabel?: string; footerNote?: React.ReactNode }) {
  return <div className="form-page page-enter"><header><span className="eyebrow">{eyebrow}</span><h2>{title}</h2><p>{note}</p></header><div className="choice-content">{children}</div><div className="form-actions">{footerNote && <div className="form-note">{footerNote}</div>}<button className="back-button" type="button" onClick={onBack}>← 上一步</button><button className="primary-button" type="button" disabled={nextDisabled} onClick={onNext}>{nextLabel} <span>→</span></button></div></div>;
}

function loadPhoto(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("image load failed"));
    image.src = src;
  });
}

function cropPhotoToSticker(image: HTMLImageElement) {
  const side = Math.min(image.naturalWidth, image.naturalHeight);
  if (!side) throw new Error("empty image");
  const size = Math.min(900, side);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("canvas unavailable");
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.fillStyle = "#fffaf5";
  context.fillRect(0, 0, size, size);
  const sourceX = (image.naturalWidth - side) / 2;
  const sourceY = (image.naturalHeight - side) * 0.34;
  context.drawImage(image, sourceX, sourceY, side, side, 0, 0, size, size);
  return canvas.toDataURL("image/jpeg", 0.86);
}

function formatDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return match ? `${match[1]} 年 ${Number(match[2])} 月 ${Number(match[3])} 日` : value;
}

function formatSelection(selected: string, custom: string, fallback: string) {
  return [selected, custom.trim()].filter(Boolean).join(" · ") || fallback;
}

function Summary({ label, value, onEdit }: { label: string; value: string; onEdit: () => void }) {
  return <article className="summary-row"><div><span>{label}</span><strong>{value}</strong></div><button type="button" onClick={onEdit}>修改</button></article>;
}
