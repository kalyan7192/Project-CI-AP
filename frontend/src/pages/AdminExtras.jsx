import React, { useEffect, useState } from "react";
import { Building2, HelpCircle, MessageSquare, Plus, Search, ShieldCheck, Trash2, Users } from "lucide-react";
import api from "../api";
import { Avatar, ConfirmModal, StatusBadge } from "../components/ui";

export function AdminInquiriesTab({ setToast, onChanged }) {
  const [rows, setRows] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [drafts, setDrafts] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = () => {
    api.get("/admin/inquiries", { params: statusFilter ? { status: statusFilter } : {} })
      .then(r => {
        setRows(r.data);
        const next = {};
        r.data.forEach(item => {
          next[item._id] = { status: item.status, reply: item.reply || "" };
        });
        setDrafts(next);
      })
      .catch(err => setToast({ type: "error", text: err.response?.data?.message || "Could not load inquiries." }));
  };

  useEffect(() => { load(); }, [statusFilter]);

  async function save(id) {
    setToast(null);
    const d = drafts[id];
    try {
      await api.patch(`/admin/inquiries/${id}`, { status: d.status, reply: d.reply });
      setToast({ type: "success", text: "Inquiry updated." });
      load();
      if (onChanged) onChanged();
    } catch (err) {
      setToast({ type: "error", text: err.response?.data?.message || "Could not update inquiry." });
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setToast(null);
    try {
      await api.delete(`/admin/inquiries/${deleteTarget._id}`);
      setToast({ type: "success", text: "Inquiry deleted." });
      load();
      if (onChanged) onChanged();
    } catch (err) {
      setToast({ type: "error", text: err.response?.data?.message || "Could not delete inquiry." });
    } finally {
      setDeleteTarget(null);
    }
  }

  return (
    <section className="panel fade-in-panel">
      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete inquiry?"
        message={`Remove inquiry "${deleteTarget?.subject}" from MongoDB?`}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
      <div className="section-head tight">
        <h2>Admission inquiries</h2>
        <select style={{ width: "auto", minWidth: 150 }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">All statuses</option>
          {["Open", "Answered", "Closed"].map(s => <option key={s}>{s}</option>)}
        </select>
      </div>

      {rows.length > 0 ? (
        <div className="stack-list">
          {rows.map(inq => {
            const d = drafts[inq._id] || { status: inq.status, reply: inq.reply || "" };
            return (
              <article className="doc-group" key={inq._id}>
                <div className="app-top">
                  <div>
                    <span className="eyebrow">{inq.name} · {inq.email} · {new Date(inq.createdAt).toLocaleDateString()}</span>
                    <h4 style={{ margin: "6px 0 4px" }}>{inq.subject}</h4>
                    <p className="muted" style={{ margin: 0, fontSize: 13.5 }}>{inq.message}</p>
                  </div>
                  <StatusBadge status={inq.status === "Answered" ? "Approved" : inq.status === "Closed" ? "Rejected" : "Pending"} />
                </div>
                <div className="inquiry-admin-controls">
                  <textarea
                    placeholder="Write official admissions reply…"
                    style={{ minHeight: 68 }}
                    value={d.reply}
                    onChange={e => setDrafts(prev => ({ ...prev, [inq._id]: { ...d, reply: e.target.value } }))}
                  />
                  <div className="inline-row">
                    <select
                      value={d.status}
                      onChange={e => setDrafts(prev => ({ ...prev, [inq._id]: { ...d, status: e.target.value } }))}
                    >
                      {["Open", "Answered", "Closed"].map(s => <option key={s}>{s}</option>)}
                    </select>
                    <button type="button" className="btn sm" onClick={() => save(inq._id)}>Save reply</button>
                    <button type="button" className="textbtn danger" onClick={() => setDeleteTarget(inq)}>
                      <Trash2 size={14} /> Delete
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="empty-card flat">
          <div className="empty-icon"><MessageSquare size={24} /></div>
          <h3>No inquiries yet</h3>
          <p className="muted">Questions submitted on the College Info & Helpdesk page appear here.</p>
        </div>
      )}
    </section>
  );
}

export function AdminUsersTab({ currentUser, setToast, onChanged }) {
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState("");

  const load = () => {
    api.get("/admin/users", { params: q ? { q } : {} })
      .then(r => setRows(r.data))
      .catch(err => setToast({ type: "error", text: err.response?.data?.message || "Could not load users." }));
  };

  useEffect(() => { load(); }, [q]);

  async function toggleRole(u) {
    const nextRole = u.role === "admin" ? "student" : "admin";
    setToast(null);
    try {
      await api.patch(`/admin/users/${u._id}/role`, { role: nextRole });
      setToast({ type: "success", text: `${u.name} is now ${nextRole}.` });
      load();
      if (onChanged) onChanged();
    } catch (err) {
      setToast({ type: "error", text: err.response?.data?.message || "Could not change role." });
    }
  }

  return (
    <section className="panel fade-in-panel">
      <div className="section-head tight">
        <h2>Registered users</h2>
        <span className="muted">{rows.length} accounts</span>
      </div>
      <div className="filters">
        <label>
          <Search size={16} />
          <input placeholder="Search by name, email or role" value={q} onChange={e => setQ(e.target.value)} />
        </label>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>User</th><th>Phone</th><th>Role</th><th>Applications</th><th>Joined</th><th>Action</th></tr>
          </thead>
          <tbody>
            {rows.map(u => (
              <tr key={u._id}>
                <td>
                  <div className="cell-user">
                    <Avatar name={u.name} size="sm" />
                    <div><b>{u.name}</b><small>{u.email}</small></div>
                  </div>
                </td>
                <td>{u.phone || "—"}</td>
                <td>
                  <span className={`verify-pill ${u.role === "admin" ? "is-verified" : ""}`}>
                    {u.role === "admin" ? <><ShieldCheck size={11} /> admin</> : "student"}
                  </span>
                </td>
                <td><b>{u.applicationsCount}</b></td>
                <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                <td>
                  {String(u._id) === String(currentUser?._id)
                    ? <span className="muted">You</span>
                    : (
                      <button type="button" className="btn secondary sm" onClick={() => toggleRole(u)}>
                        Make {u.role === "admin" ? "student" : "admin"}
                      </button>
                    )}
                </td>
              </tr>
            ))}
            {!rows.length && (
              <tr><td colSpan={6} className="muted center-text"><Users size={15} /> No users found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

const emptyInfo = {
  name: "", tagline: "", about: "", establishedYear: "", accreditation: "",
  email: "", phone: "", address: "", website: "", officeHours: "", admissionWindow: ""
};

export function AdminCollegeTab({ setToast }) {
  const [info, setInfo] = useState(emptyInfo);
  const [faqs, setFaqs] = useState([]);
  const [faq, setFaq] = useState({ question: "", answer: "", category: "" });
  const [deleteFaq, setDeleteFaq] = useState(null);

  const load = () => {
    api.get("/college").then(r => { if (r.data) setInfo({ ...emptyInfo, ...r.data }); }).catch(() => {});
    api.get("/faqs").then(r => setFaqs(r.data)).catch(() => {});
  };

  useEffect(() => { load(); }, []);

  async function saveInfo(e) {
    e.preventDefault();
    setToast(null);
    try {
      await api.put("/college", info);
      setToast({ type: "success", text: "College information saved to MongoDB." });
      load();
    } catch (err) {
      setToast({ type: "error", text: err.response?.data?.message || "Could not save college info." });
    }
  }

  async function addFaq(e) {
    e.preventDefault();
    setToast(null);
    try {
      await api.post("/faqs", faq);
      setFaq({ question: "", answer: "", category: "" });
      setToast({ type: "success", text: "FAQ added." });
      load();
    } catch (err) {
      setToast({ type: "error", text: err.response?.data?.message || "Could not add FAQ." });
    }
  }

  async function confirmDeleteFaq() {
    if (!deleteFaq) return;
    setToast(null);
    try {
      await api.delete(`/faqs/${deleteFaq._id}`);
      setToast({ type: "success", text: "FAQ deleted." });
      load();
    } catch (err) {
      setToast({ type: "error", text: err.response?.data?.message || "Could not delete FAQ." });
    } finally {
      setDeleteFaq(null);
    }
  }

  return (
    <div className="stack-list fade-in-panel">
      <ConfirmModal
        open={Boolean(deleteFaq)}
        title="Delete FAQ?"
        message={`Remove "${deleteFaq?.question}" from MongoDB?`}
        onConfirm={confirmDeleteFaq}
        onCancel={() => setDeleteFaq(null)}
      />

      <section className="panel">
        <div className="section-head tight">
          <h2><Building2 size={20} style={{ verticalAlign: "middle", marginRight: 6 }} /> College information</h2>
        </div>
        <form className="form-grid" onSubmit={saveInfo}>
          <label>Institution name<input required placeholder="College or university name" value={info.name} onChange={e => setInfo({ ...info, name: e.target.value })} /></label>
          <label>Tagline<input placeholder="Short motto or headline" value={info.tagline} onChange={e => setInfo({ ...info, tagline: e.target.value })} /></label>
          <label>Established year<input placeholder="e.g. 1998" value={info.establishedYear} onChange={e => setInfo({ ...info, establishedYear: e.target.value })} /></label>
          <label>Accreditation<input placeholder="e.g. NAAC A+ / AICTE" value={info.accreditation} onChange={e => setInfo({ ...info, accreditation: e.target.value })} /></label>
          <label>Admission window<input placeholder="e.g. Open till July 31" value={info.admissionWindow} onChange={e => setInfo({ ...info, admissionWindow: e.target.value })} /></label>
          <label>Office hours<input placeholder="e.g. Mon–Sat, 9 AM – 5 PM" value={info.officeHours} onChange={e => setInfo({ ...info, officeHours: e.target.value })} /></label>
          <label>Contact email<input type="email" placeholder="admissions@college.edu" value={info.email} onChange={e => setInfo({ ...info, email: e.target.value })} /></label>
          <label>Contact phone<input placeholder="Admissions helpline" value={info.phone} onChange={e => setInfo({ ...info, phone: e.target.value })} /></label>
          <label>Website<input placeholder="https://..." value={info.website} onChange={e => setInfo({ ...info, website: e.target.value })} /></label>
          <label>Campus address<input placeholder="Full campus address" value={info.address} onChange={e => setInfo({ ...info, address: e.target.value })} /></label>
          <label className="full">About the institution<textarea placeholder="Overview displayed on the public College Info page…" value={info.about} onChange={e => setInfo({ ...info, about: e.target.value })} /></label>
          <button className="btn btn-sheen full">Save college information</button>
        </form>
      </section>

      <section className="panel">
        <div className="section-head tight">
          <h2><HelpCircle size={20} style={{ verticalAlign: "middle", marginRight: 6 }} /> Manage FAQs</h2>
          <span className="muted">{faqs.length} items</span>
        </div>
        <form className="stack-form" onSubmit={addFaq}>
          <div className="form-grid">
            <label>Question<input required placeholder="Common student question" value={faq.question} onChange={e => setFaq({ ...faq, question: e.target.value })} /></label>
            <label>Category<input placeholder="e.g. Admissions, Documents, Eligibility" value={faq.category} onChange={e => setFaq({ ...faq, category: e.target.value })} /></label>
            <label className="full">Answer<textarea required placeholder="Clear, helpful answer…" value={faq.answer} onChange={e => setFaq({ ...faq, answer: e.target.value })} /></label>
          </div>
          <div><button className="btn"><Plus size={15} /> Add FAQ</button></div>
        </form>
        {faqs.length > 0 && (
          <div className="stack-list mt-20">
            {faqs.map(f => (
              <div className="doc-item" key={f._id}>
                <div>
                  {f.category && <span className="tag" style={{ marginRight: 8 }}>{f.category}</span>}
                  <b>{f.question}</b>
                  <p className="muted" style={{ margin: "4px 0 0", fontSize: 12.5 }}>{f.answer}</p>
                </div>
                <button type="button" className="textbtn danger" onClick={() => setDeleteFaq(f)}>
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
