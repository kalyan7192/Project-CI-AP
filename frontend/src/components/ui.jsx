import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, CheckCircle2, Clock, Eye, Info, X, XCircle } from "lucide-react";

/** Scroll-triggered reveal animation wrapper */
export function Reveal({ children, className = "", delay = 0, as: Tag = "div" }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      className={`reveal ${visible ? "is-visible" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </Tag>
  );
}

/** Smooth animated count-up for live numeric database stats */
export function AnimatedNumber({ value, duration = 650 }) {
  const target = Number(value || 0);
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!Number.isFinite(target)) {
      setDisplay(0);
      return;
    }
    let raf;
    const start = performance.now();
    const from = display;
    const diff = target - from;
    if (diff === 0) return;

    const tick = now => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(from + diff * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  return <>{display.toLocaleString()}</>;
}

/** Floating dismissible toast message */
export function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(onClose, 4200);
    return () => clearTimeout(t);
  }, [toast, onClose]);

  if (!toast) return null;
  const isErr = toast.type === "error";
  const Icon = isErr ? AlertTriangle : CheckCircle2;

  return createPortal(
    <div className={`toast ${isErr ? "toast-error" : "toast-success"}`} role="status" aria-live="polite">
      <Icon size={18} />
      <span>{toast.text}</span>
      <button type="button" className="toast-close" onClick={onClose} aria-label="Dismiss notification">
        <X size={15} />
      </button>
    </div>,
    document.body
  );
}

/** Shimmer skeleton cards while fetching data from MongoDB */
export function SkeletonCards({ count = 3 }) {
  return (
    <div className="cards">
      {Array.from({ length: count }).map((_, i) => (
        <div className="card skeleton-card" key={i}>
          <div className="sk sk-tag" />
          <div className="sk sk-title" />
          <div className="sk sk-line" />
          <div className="sk sk-line short" />
          <div className="sk sk-bar" />
        </div>
      ))}
    </div>
  );
}

/** Accessible animated confirmation modal (replaces window.confirm) */
export function ConfirmModal({ open, title, message, confirmLabel = "Delete", onConfirm, onCancel }) {
  useEffect(() => {
    if (!open) return;
    const onKey = e => { if (e.key === "Escape") onCancel(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onCancel]);

  if (!open) return null;
  return createPortal(
    <div className="modal-backdrop" onClick={onCancel} role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="modal-card" onClick={e => e.stopPropagation()}>
        <div className="modal-icon">
          <AlertTriangle size={22} />
        </div>
        <h3 id="modal-title">{title}</h3>
        <p>{message}</p>
        <div className="modal-actions">
          <button type="button" className="btn secondary" onClick={onCancel}>Cancel</button>
          <button type="button" className="btn danger-btn" onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </div>,
    document.body
  );
}

/** Refined status badge with subtle pulse indicator for active states */
export function StatusBadge({ status }) {
  const slug = String(status || "").toLowerCase().replace(/\s+/g, "-");
  const isActive = status === "Pending" || status === "Under Review";
  const Icon = status === "Approved" ? CheckCircle2 : status === "Rejected" ? XCircle : status === "Under Review" ? Eye : Clock;
  return (
    <span className={`status ${slug}`}>
      <span className={`status-dot ${isActive ? "pulse" : ""}`} />
      <Icon size={12} />
      {status}
    </span>
  );
}

/** Visual 3-stage application progress tracker */
export function ApplicationProgress({ status }) {
  const isRejected = status === "Rejected";
  const isApproved = status === "Approved";
  const isReview = status === "Under Review";

  const step1 = "done";
  const step2 = isApproved || isRejected ? "done" : isReview ? "active" : "pending";
  const step3 = isApproved ? "done" : isRejected ? "rejected" : "pending";
  const fillWidth = isApproved || isRejected ? "100%" : isReview ? "50%" : "14%";

  return (
    <div className="app-stepper" aria-label={`Application progress: ${status}`}>
      <div className="stepper-track">
        <div className={`stepper-fill ${isRejected ? "is-rejected" : ""}`} style={{ width: fillWidth }} />
      </div>
      <div className="stepper-nodes">
        <div className={`stepper-node ${step1}`}>
          <span className="node-dot"><CheckCircle2 size={12} /></span>
          <small>Submitted</small>
        </div>
        <div className={`stepper-node ${step2}`}>
          <span className="node-dot">{step2 === "done" ? <CheckCircle2 size={12} /> : <Clock size={12} />}</span>
          <small>Under Review</small>
        </div>
        <div className={`stepper-node ${step3}`}>
          <span className="node-dot">
            {isApproved ? <CheckCircle2 size={12} /> : isRejected ? <XCircle size={12} /> : <Info size={12} />}
          </span>
          <small>{isRejected ? "Rejected" : isApproved ? "Approved" : "Decision"}</small>
        </div>
      </div>
    </div>
  );
}

/** Initials avatar chip for header, profile, and tables */
export function Avatar({ name, size = "md" }) {
  const initials = String(name || "U")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(w => w[0]?.toUpperCase() || "")
    .join("");
  return <span className={`avatar avatar-${size}`} aria-hidden="true">{initials || "U"}</span>;
}
