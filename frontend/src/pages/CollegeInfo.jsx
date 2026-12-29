import React, { useEffect, useState } from "react";
import {
  Award,
  Building2,
  Calendar,
  ChevronDown,
  Clock,
  Globe,
  HelpCircle,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send
} from "lucide-react";
import api from "../api";
import { Reveal, SkeletonCards, StatusBadge, Toast } from "../components/ui";

export function CollegeInfo({ user }) {
  const [info, setInfo] = useState(null);
  const [faqs, setFaqs] = useState([]);
  const [myInquiries, setMyInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openFaq, setOpenFaq] = useState(null);
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    Promise.all([
      api.get("/college").then(r => setInfo(r.data)).catch(() => {}),
      api.get("/faqs").then(r => setFaqs(r.data)).catch(() => {})
    ]).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (user) {
      setForm(prev => ({
        ...prev,
        name: prev.name || user.name || "",
        email: prev.email || user.email || ""
      }));
      api.get("/inquiries/mine").then(r => setMyInquiries(r.data)).catch(() => {});
    }
  }, [user]);

  async function submitInquiry(e) {
    e.preventDefault();
    setToast(null);
    setSubmitting(true);
    try {
      await api.post("/inquiries", form);
      setToast({ type: "success", text: "Inquiry submitted! Our admissions team will respond soon." });
      setForm(prev => ({ ...prev, subject: "", message: "" }));
      if (user) {
        api.get("/inquiries/mine").then(r => setMyInquiries(r.data)).catch(() => {});
      }
    } catch (err) {
      setToast({ type: "error", text: err.response?.data?.message || "Could not submit inquiry." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <Toast toast={toast} onClose={() => setToast(null)} />

      <div className="page-title">
        <span className="eyebrow">INSTITUTION PROFILE</span>
        <h1>{info?.name || "College information & helpdesk"}</h1>
        <p>{info?.tagline || "Institution details, admission contact information, FAQs, and direct inquiry support backed by MongoDB."}</p>
      </div>

      {loading ? (
        <SkeletonCards count={2} />
      ) : info ? (
        <Reveal>
          <section className="panel info-hero-card">
            <div className="info-main">
              <div className="info-badges">
                {info.establishedYear && (
                  <span className="tag"><Calendar size={12} /> Est. {info.establishedYear}</span>
                )}
                {info.accreditation && (
                  <span className="cap-pill"><Award size={12} /> {info.accreditation}</span>
                )}
                {info.admissionWindow && (
                  <span className="verify-pill is-verified"><Clock size={12} /> {info.admissionWindow}</span>
                )}
              </div>
              {info.about && <p className="info-about">{info.about}</p>}
            </div>

            <div className="contact-grid">
              {info.email && (
                <div className="contact-tile">
                  <div className="contact-icon"><Mail size={17} /></div>
                  <div><small>Email</small><a href={`mailto:${info.email}`}>{info.email}</a></div>
                </div>
              )}
              {info.phone && (
                <div className="contact-tile">
                  <div className="contact-icon"><Phone size={17} /></div>
                  <div><small>Phone</small><a href={`tel:${info.phone}`}>{info.phone}</a></div>
                </div>
              )}
              {info.address && (
                <div className="contact-tile">
                  <div className="contact-icon"><MapPin size={17} /></div>
                  <div><small>Campus address</small><span>{info.address}</span></div>
                </div>
              )}
              {info.officeHours && (
                <div className="contact-tile">
                  <div className="contact-icon"><Clock size={17} /></div>
                  <div><small>Office hours</small><span>{info.officeHours}</span></div>
                </div>
              )}
              {info.website && (
                <div className="contact-tile">
                  <div className="contact-icon"><Globe size={17} /></div>
                  <div>
                    <small>Website</small>
                    <a href={info.website.startsWith("http") ? info.website : `https://${info.website}`} target="_blank" rel="noreferrer">
                      {info.website}
                    </a>
                  </div>
                </div>
              )}
            </div>
          </section>
        </Reveal>
      ) : (
        <div className="empty-card">
          <div className="empty-icon"><Building2 size={24} /></div>
          <h3>Institution profile not configured yet</h3>
          <p className="muted">An administrator can add college overview, accreditation, and contact details from the Admin dashboard.</p>
        </div>
      )}

      {/* FAQs */}
      <section className="about-section">
        <div className="section-head">
          <div>
            <span className="eyebrow">FREQUENTLY ASKED</span>
            <h2>Admission FAQs</h2>
          </div>
        </div>
        {faqs.length > 0 ? (
          <div className="faq-list">
            {faqs.map(f => {
              const isOpen = openFaq === f._id;
              return (
                <div className={`faq-item ${isOpen ? "is-open" : ""}`} key={f._id}>
                  <button
                    type="button"
                    className="faq-q"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : f._id)}
                  >
                    <div>
                      {f.category && <span className="tag faq-cat">{f.category}</span>}
                      <span>{f.question}</span>
                    </div>
                    <ChevronDown size={18} className="faq-chev" />
                  </button>
                  {isOpen && <div className="faq-a"><p>{f.answer}</p></div>}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="empty-card flat">
            <div className="empty-icon"><HelpCircle size={24} /></div>
            <h3>No FAQs added yet</h3>
            <p className="muted">Common admission questions published by the admin will appear here.</p>
          </div>
        )}
      </section>

      {/* Inquiry Form */}
      <section className="about-section">
        <div className="section-head">
          <div>
            <span className="eyebrow">ADMISSIONS HELPDESK</span>
            <h2>Ask a question</h2>
          </div>
        </div>
        <div className="panel">
          <form onSubmit={submitInquiry} className="stack-form">
            <div className="form-grid">
              <label>
                Your name
                <input required placeholder="Enter your full name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
              </label>
              <label>
                Email address
                <input required type="email" placeholder="you@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
              </label>
              <label className="full">
                Subject
                <input required placeholder="e.g. Eligibility query, document deadline, seat availability" value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} />
              </label>
              <label className="full">
                Message
                <textarea required placeholder="Write your question clearly for our admissions office…" value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} />
              </label>
            </div>
            <div>
              <button className="btn btn-sheen" disabled={submitting}>
                {submitting ? <><span className="spinner-sm" /> Sending…</> : <>Submit inquiry <Send size={15} /></>}
              </button>
            </div>
          </form>
        </div>

        {user && myInquiries.length > 0 && (
          <div className="stack-list mt-20">
            <h3><MessageSquare size={17} /> My submitted inquiries</h3>
            {myInquiries.map(inq => (
              <article className="panel inquiry-card" key={inq._id}>
                <div className="app-top">
                  <div>
                    <span className="eyebrow">{new Date(inq.createdAt).toLocaleDateString()}</span>
                    <h4>{inq.subject}</h4>
                  </div>
                  <StatusBadge status={inq.status === "Answered" ? "Approved" : inq.status === "Closed" ? "Rejected" : "Pending"} />
                </div>
                <p className="muted">{inq.message}</p>
                {inq.reply && (
                  <div className="admin-note-box">
                    <MessageSquare size={15} />
                    <span><b>Admissions reply:</b> {inq.reply}</span>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
