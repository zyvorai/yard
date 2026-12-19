// Copyright 2026 Zyvor AI Labs · https://zyvor.dev
// SPDX-License-Identifier: LicenseRef-Zyvor-Production-2.0

import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { Ring } from "../components/art";
import { useDialogA11y } from "../lib/useDialogA11y";

type Step = { id: string; title: string; body: string; done?: boolean; href?: string };

function CheckIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

function StepPanel({ step, index, onClose }: { step: Step; index: number; onClose: () => void }) {
  const cardRef = useRef<HTMLDivElement>(null);
  useDialogA11y(cardRef, true, onClose);
  return (
    <div className="step-overlay" role="presentation" onClick={onClose}>
      <div ref={cardRef} className="step-card" role="dialog" aria-modal="true" aria-labelledby="step-panel-title" tabIndex={-1} onClick={(e) => e.stopPropagation()}>
        <button type="button" className="icon-btn step-card-close" aria-label="Close" onClick={onClose}>
          <CloseIcon />
        </button>
        <div className="step-icon">{index + 1}</div>
        <h2 id="step-panel-title">{step.title}</h2>
        <p>{step.body}</p>
        <div className="step-actions">
          {step.href ? (
            <Link className="btn accent" to={step.href} onClick={onClose}>Continue</Link>
          ) : (
            <button type="button" className="btn accent" onClick={onClose}>Got it</button>
          )}
          <button type="button" className="btn ghost" onClick={onClose}>Not now</button>
        </div>
      </div>
    </div>
  );
}

export default function Onboarding() {
  const [steps, setSteps] = useState<Step[]>([]);
  const [completed, setCompleted] = useState(0);
  const [total, setTotal] = useState(0);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);

  useEffect(() => {
    api<{ steps: Step[]; completed: number; total: number }>("/api/v1/onboarding").then((r) => {
      setSteps(r.steps || []);
      setCompleted(r.completed || 0);
      setTotal(r.total || r.steps?.length || 0);
    });
  }, []);

  const focused = focusedIndex !== null ? steps[focusedIndex] : undefined;

  return (
    <>
      <div className="topbar">
        <div>
          <h1>Get started</h1>
          <p className="lede">Yard works alone — connectors are optional.</p>
        </div>
        <Link className="btn accent" to="/">Open Overview</Link>
      </div>
      <div className="pl-onb-hero card">
        <Ring
          size={132}
          thickness={12}
          segments={[{ value: completed, tone: "ok", label: "done" }, { value: Math.max(0, total - completed), tone: "stale", label: "remaining" }]}
          center={<div className="pl-ring-center"><b>{completed}</b><span>of {total}</span></div>}
        />
        <div>
          <h2>{total > 0 && completed >= total ? "You are all set" : "Set up your yard"}</h2>
          <p className="lede">{completed} of {total} steps complete.</p>
          <div className="onboarding-progress" aria-label={`${completed} of ${total} steps complete`}>
            {steps.map((s) => (
              <span key={s.id} className={`dot${s.done ? " done" : ""}`} />
            ))}
          </div>
        </div>
      </div>
      <ol className="pl-steps-list">
        {steps.map((s, i) => {
          const inner = (
            <>
              <span className="pl-numeral" aria-hidden="true">{s.done ? <CheckIcon /> : i + 1}</span>
              <span className="pl-step-body"><span className="pl-step-title">{s.title}</span><span className="pl-step-text">{s.body}</span></span>
              {s.done ? <span className="pill ok">Done</span> : <span className="chevron" aria-hidden="true">›</span>}
            </>
          );
          return (
            <li key={s.id} style={{ animationDelay: `${i * 60}ms` }}>
              {s.done ? (
                <div className="pl-step done">{inner}</div>
              ) : (
                <button type="button" className="pl-step" onClick={() => setFocusedIndex(i)}>{inner}</button>
              )}
            </li>
          );
        })}
      </ol>
      {focused && focusedIndex !== null && (
        <StepPanel step={focused} index={focusedIndex} onClose={() => setFocusedIndex(null)} />
      )}
    </>
  );
}
