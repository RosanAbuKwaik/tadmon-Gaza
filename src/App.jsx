import { useEffect, useMemo, useState } from "react";
import {
  Droplet,
  Wheat,
  Stethoscope,
  Package,
  Clock,
  CheckCircle2,
  Circle,
  Trash2,
  Search,
  Plus,
  MapPin,
  Building2,
  AlertCircle,
  ClipboardList,
  BarChart3,
  Archive,
  Users,
  RotateCcw,
  Info,
} from "lucide-react";

const STORAGE_KEY = "tadamon_gaza_reports_v1";

const AID_TYPES = {
  water: { label: "Clean Water", icon: Droplet, color: "var(--c-water)" },
  food: { label: "Food Supplies", icon: Wheat, color: "var(--c-food)" },
  medical: { label: "Medical Supplies", icon: Stethoscope, color: "var(--c-medical)" },
  other: { label: "Other Supplies", icon: Package, color: "var(--c-other)" },
};

const STATUSES = {
  available: { label: "Available for Distribution", icon: Circle, color: "var(--s-available)" },
  "in-progress": { label: "In Progress", icon: Clock, color: "var(--s-progress)" },
  completed: { label: "Distributed", icon: CheckCircle2, color: "var(--s-completed)" },
};

const STATUS_ORDER = ["available", "in-progress", "completed"];

const TABS = [
  { key: "reports", label: "Reports", icon: ClipboardList },
  { key: "stats", label: "Statistics", icon: BarChart3 },
  { key: "orgs", label: "Registered Organizations", icon: Users },
  { key: "archive", label: "Archive", icon: Archive },
];

function nextStatus(current) {
  const i = STATUS_ORDER.indexOf(current);
  return STATUS_ORDER[(i + 1) % STATUS_ORDER.length];
}

function makeId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return crypto.randomUUID();
  return `r_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function seedReports() {
  const now = Date.now();
  return [
    {
      id: makeId(),
      initiativeName: "Emergency Committee - Al-Zaytoun Neighborhood",
      aidType: "water",
      status: "available",
      region: "Al-Zaytoun Neighborhood, Gaza City",
      details: "200 bottles of clean drinking water ready for distribution to displaced families in the area.",
      createdAt: new Date(now - 1000 * 60 * 25).toISOString(),
    },
    {
      id: makeId(),
      initiativeName: "Rafah Youth Volunteer Team",
      aidType: "food",
      status: "in-progress",
      region: "Rafah Camp",
      details: "Distributing 150 food parcels to previously registered families; work is currently underway in the eastern sector.",
      createdAt: new Date(now - 1000 * 60 * 60 * 4).toISOString(),
    },
    {
      id: makeId(),
      initiativeName: "Al-Hilal Charitable Association",
      aidType: "medical",
      status: "completed",
      region: "Deir al-Balah",
      details: "Basic medical supplies and chronic disease medications were delivered to a field clinic in the central area.",
      createdAt: new Date(now - 1000 * 60 * 60 * 20).toISOString(),
    },
    {
      id: makeId(),
      initiativeName: "Warmth for Gaza Initiative",
      aidType: "other",
      status: "available",
      region: "Khan Younis - Al-Mawasi",
      details: "Winter blankets and spare tents available for immediate distribution to families in the open.",
      createdAt: new Date(now - 1000 * 60 * 60 * 30).toISOString(),
    },
    {
      id: makeId(),
      initiativeName: "Emergency Committee - Al-Zaytoun Neighborhood",
      aidType: "medical",
      status: "completed",
      region: "Al-Zaytoun Neighborhood, Gaza City",
      details: "Blood pressure and diabetes medications were distributed to 40 previously registered families.",
      createdAt: new Date(now - 1000 * 60 * 60 * 50).toISOString(),
    },
  ];
}

function loadReports() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedReports();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return seedReports();
    return parsed;
  } catch (err) {
    console.error("Failed to read saved data", err);
    return seedReports();
  }
}

function formatRelativeTime(iso) {
  const diffMs = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.floor(hours / 24);
  return `${days} days ago`;
}

const EMPTY_FORM = {
  initiativeName: "",
  aidType: "water",
  status: "available",
  region: "",
  details: "",
};

function validate(form) {
  const errors = {};
  if (!form.initiativeName.trim() || form.initiativeName.trim().length < 2) {
    errors.initiativeName = "Initiative or organization name is required (at least 2 characters)";
  }
  if (!form.region.trim() || form.region.trim().length < 2) {
    errors.region = "Region or location is required";
  }
  if (!form.details.trim() || form.details.trim().length < 5) {
    errors.details = "Add clear details about the aid (at least 5 characters)";
  }
  return errors;
}

function normalize(str) {
  return str.trim().toLowerCase();
}

function findPossibleDuplicate(reports, form) {
  return reports.find(
    (r) =>
      r.status !== "completed" &&
      r.aidType === form.aidType &&
      normalize(r.region) === normalize(form.region)
  );
}

function StatBlock({ value, label }) {
  return (
    <div className="stat-block">
      <span className="stat-value">{String(value).padStart(2, "0")}</span>
      <span className="stat-label">{label}</span>
    </div>
  );
}

function StatusBadge({ status, onClick }) {
  const meta = STATUSES[status];
  const Icon = meta.icon;
  return (
    <button
      type="button"
      onClick={onClick}
      className="status-badge"
      style={{ "--badge-color": meta.color }}
      title={onClick ? "Click to update distribution status" : undefined}
      disabled={!onClick}
    >
      <Icon size={13} strokeWidth={2.4} />
      <span>{meta.label}</span>
    </button>
  );
}

function ReportTicket({ report, onAdvanceStatus, onDelete, onRestore }) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const aid = AID_TYPES[report.aidType];
  const AidIcon = aid.icon;

  return (
    <li className="ticket" style={{ "--stripe-color": aid.color }}>
      <span className="ticket-notch ticket-notch-top" aria-hidden="true" />
      <div className="ticket-head">
        <div className="ticket-org">
          <Building2 size={15} strokeWidth={2} className="ticket-org-icon" />
          <h3>{report.initiativeName}</h3>
        </div>
        <StatusBadge status={report.status} onClick={onAdvanceStatus ? () => onAdvanceStatus(report.id) : undefined} />
      </div>

      <div className="ticket-meta">
        <span className="ticket-region">
          <MapPin size={13} strokeWidth={2} />
          {report.region}
        </span>
        <span className="ticket-aid-type">
          <AidIcon size={13} strokeWidth={2} />
          {aid.label}
        </span>
      </div>

      <p className="ticket-details">{report.details}</p>

      <div className="ticket-foot">
        <time className="ticket-time">{formatRelativeTime(report.createdAt)}</time>
        {confirmingDelete ? (
          <div className="confirm-row">
            <span>Delete report?</span>
            <button type="button" className="confirm-yes" onClick={() => onDelete(report.id)}>
              Confirm
            </button>
            <button type="button" className="confirm-no" onClick={() => setConfirmingDelete(false)}>
              Cancel
            </button>
          </div>
        ) : (
          <div className="ticket-actions">
            {onRestore && (
              <button type="button" className="restore-btn" onClick={() => onRestore(report.id)}>
                <RotateCcw size={13} strokeWidth={2} />
                Restore
              </button>
            )}
            <button
              type="button"
              className="delete-btn"
              onClick={() => setConfirmingDelete(true)}
              aria-label="Delete report"
            >
              <Trash2 size={14} strokeWidth={2} />
              Delete
            </button>
          </div>
        )}
      </div>
      <span className="ticket-notch ticket-notch-bottom" aria-hidden="true" />
    </li>
  );
}

function StatsTab({ reports }) {
  const byAidType = useMemo(() => {
    const counts = Object.keys(AID_TYPES).map((key) => ({
      key,
      count: reports.filter((r) => r.aidType === key).length,
    }));
    const max = Math.max(1, ...counts.map((c) => c.count));
    return { counts, max };
  }, [reports]);

  const byStatus = useMemo(() => {
    const counts = STATUS_ORDER.map((key) => ({
      key,
      count: reports.filter((r) => r.status === key).length,
    }));
    const max = Math.max(1, ...counts.map((c) => c.count));
    return { counts, max };
  }, [reports]);

  const byRegion = useMemo(() => {
    const map = new Map();
    reports.forEach((r) => {
      map.set(r.region, (map.get(r.region) || 0) + 1);
    });
    return Array.from(map.entries())
      .map(([region, count]) => ({ region, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [reports]);

  const maxRegion = Math.max(1, ...byRegion.map((r) => r.count));

  if (reports.length === 0) {
    return (
      <div className="empty-state">
        <BarChart3 size={22} />
        <h4>Not enough data</h4>
        <p>Submit your first report from the "Reports" tab to see statistics here.</p>
      </div>
    );
  }

  return (
    <div className="stats-grid">
      <div className="panel">
        <h2 className="panel-title">Reports by Aid Type</h2>
        <p className="panel-sub">Out of {reports.length} total reports</p>
        <div className="bar-list">
          {byAidType.counts.map(({ key, count }) => {
            const meta = AID_TYPES[key];
            const Icon = meta.icon;
            const pct = Math.round((count / byAidType.max) * 100);
            return (
              <div className="bar-row" key={key}>
                <span className="bar-label">
                  <Icon size={13} strokeWidth={2} />
                  {meta.label}
                </span>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{ width: `${pct}%`, background: meta.color }}
                  />
                </div>
                <span className="bar-count">{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="panel">
        <h2 className="panel-title">Reports by Status</h2>
        <p className="panel-sub">A quick look at current distribution stages</p>
        <div className="bar-list">
          {byStatus.counts.map(({ key, count }) => {
            const meta = STATUSES[key];
            const Icon = meta.icon;
            const pct = Math.round((count / byStatus.max) * 100);
            return (
              <div className="bar-row" key={key}>
                <span className="bar-label">
                  <Icon size={13} strokeWidth={2} />
                  {meta.label}
                </span>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{ width: `${pct}%`, background: meta.color }}
                  />
                </div>
                <span className="bar-count">{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="panel stats-wide">
        <h2 className="panel-title">Regions with the Most Reports</h2>
        <p className="panel-sub">This helps identify the most active regions or those most in need of follow-up</p>
        <div className="bar-list">
          {byRegion.map(({ region, count }) => {
            const pct = Math.round((count / maxRegion) * 100);
            return (
              <div className="bar-row" key={region}>
                <span className="bar-label region-label">
                  <MapPin size={13} strokeWidth={2} />
                  {region}
                </span>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${pct}%`, background: "var(--clay)" }} />
                </div>
                <span className="bar-count">{count}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function OrgsTab({ reports, onSelectOrg }) {
  const orgs = useMemo(() => {
    const map = new Map();
    reports.forEach((r) => {
      const key = r.initiativeName;
      if (!map.has(key)) {
        map.set(key, {
          name: key,
          total: 0,
          active: 0,
          regions: new Set(),
          types: new Set(),
          lastActivity: r.createdAt,
        });
      }
      const entry = map.get(key);
      entry.total += 1;
      if (r.status !== "completed") entry.active += 1;
      entry.regions.add(r.region);
      entry.types.add(r.aidType);
      if (new Date(r.createdAt) > new Date(entry.lastActivity)) entry.lastActivity = r.createdAt;
    });
    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  }, [reports]);

  if (orgs.length === 0) {
    return (
      <div className="empty-state">
        <Users size={22} />
        <h4>No organizations registered yet</h4>
        <p>Organizations that submit reports will appear here automatically along with their report count.</p>
      </div>
    );
  }

  return (
    <ul className="org-list">
      {orgs.map((org) => (
        <li className="org-card" key={org.name}>
          <div className="org-card-head">
            <Building2 size={16} strokeWidth={2} />
            <h3>{org.name}</h3>
          </div>
          <div className="org-stats">
            <span><strong>{org.total}</strong> total reports</span>
            <span><strong>{org.active}</strong> currently active</span>
          </div>
          <div className="org-tags">
            {Array.from(org.types).map((t) => {
              const meta = AID_TYPES[t];
              const Icon = meta.icon;
              return (
                <span className="org-tag" key={t} style={{ "--badge-color": meta.color }}>
                  <Icon size={11} strokeWidth={2} />
                  {meta.label}
                </span>
              );
            })}
          </div>
          <p className="org-regions">
            <MapPin size={12} strokeWidth={2} />
            {Array.from(org.regions).join(" · ")}
          </p>
          <button type="button" className="org-filter-btn" onClick={() => onSelectOrg(org.name)}>
            View this organization's reports
          </button>
        </li>
      ))}
    </ul>
  );
}

export default function App() {
  const [reports, setReports] = useState(loadReports);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [toast, setToast] = useState("");
  const [storageError, setStorageError] = useState("");
  const [activeTab, setActiveTab] = useState("reports");
  const [duplicateWarning, setDuplicateWarning] = useState(null);
  const [orgFilter, setOrgFilter] = useState(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
      setStorageError("");
    } catch (err) {
      console.error("Failed to save data locally", err);
      setStorageError("Failed to save data in this browser. Check your storage settings.");
    }
  }, [reports]);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(""), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const stats = useMemo(() => {
    return {
      total: reports.length,
      available: reports.filter((r) => r.status === "available").length,
      pending: reports.filter((r) => r.status === "in-progress").length,
    };
  }, [reports]);

  const activeReports = useMemo(() => reports.filter((r) => r.status !== "completed"), [reports]);
  const archivedReports = useMemo(() => reports.filter((r) => r.status === "completed"), [reports]);

  const filteredReports = useMemo(() => {
    const query = search.trim().toLowerCase();
    const source = orgFilter ? reports.filter((r) => r.initiativeName === orgFilter) : activeReports;
    return source.filter((r) => {
      const matchesCategory = activeCategory === "all" || r.aidType === activeCategory;
      const matchesQuery =
        !query ||
        r.initiativeName.toLowerCase().includes(query) ||
        r.region.toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });
  }, [activeReports, reports, orgFilter, search, activeCategory]);

  const filteredArchive = useMemo(() => {
    const query = search.trim().toLowerCase();
    return archivedReports.filter((r) => {
      const matchesCategory = activeCategory === "all" || r.aidType === activeCategory;
      const matchesQuery =
        !query ||
        r.initiativeName.toLowerCase().includes(query) ||
        r.region.toLowerCase().includes(query);
      return matchesCategory && matchesQuery;
    });
  }, [archivedReports, search, activeCategory]);

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
    if (field === "region" || field === "aidType") setDuplicateWarning(null);
  }

  function handleSubmit(e) {
    e.preventDefault();
    const nextErrors = validate(form);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const duplicate = findPossibleDuplicate(reports, form);
    if (duplicate && !duplicateWarning) {
      setDuplicateWarning(duplicate);
      return;
    }

    const newReport = {
      id: makeId(),
      initiativeName: form.initiativeName.trim(),
      aidType: form.aidType,
      status: form.status,
      region: form.region.trim(),
      details: form.details.trim(),
      createdAt: new Date().toISOString(),
    };
    setReports((prev) => [newReport, ...prev]);
    setForm(EMPTY_FORM);
    setErrors({});
    setDuplicateWarning(null);
    setToast("Report submitted successfully");
  }

  function handleAdvanceStatus(id) {
    setReports((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: nextStatus(r.status) } : r))
    );
  }

  function handleRestore(id) {
    setReports((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: "in-progress" } : r))
    );
    setToast("Report restored to In Progress");
  }

  function handleDelete(id) {
    setReports((prev) => prev.filter((r) => r.id !== id));
    setToast("Report deleted");
  }

  function handleSelectOrg(name) {
    setOrgFilter(name);
    setActiveTab("reports");
    setSearch("");
    setActiveCategory("all");
  }

  return (
    <div dir="ltr" lang="en" className="app-root">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Rakkas&family=Cairo:wght@600;700;800&family=Tajawal:wght@400;500;700&family=JetBrains+Mono:wght@500;700&display=swap');

        .app-root {
          --ink: #16302E;
          --ink-2: #1F3F3B;
          --paper: #F3ECDC;
          --paper-2: #E9DFC5;
          --line: #C9BB98;
          --clay: #B5502E;
          --c-water: #2E6DA4;
          --c-food: #B4862A;
          --c-medical: #A6392A;
          --c-other: #5B5470;
          --s-available: #2F7D5E;
          --s-progress: #B8860B;
          --s-completed: #35507C;
          font-family: 'Tajawal', sans-serif;
          background: var(--paper);
          color: var(--ink);
          min-height: 100vh;
          width: 100%;
        }
        .app-root * { box-sizing: border-box; }

        .top-bar {
          background: var(--ink);
          color: var(--paper);
          padding: 28px 24px 0;
        }
        .top-bar-inner {
          max-width: 1180px;
          margin: 0 auto;
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 16px;
          padding-bottom: 24px;
          border-bottom: 1px solid rgba(243,236,220,0.16);
        }
        .brand-title {
          font-family: 'Rakkas', serif;
          font-size: clamp(30px, 4.2vw, 44px);
          line-height: 1;
          margin: 0;
          color: var(--paper);
        }
        .brand-sub {
          font-family: 'Tajawal', sans-serif;
          font-size: 13.5px;
          color: rgba(243,236,220,0.72);
          margin: 8px 0 0;
          max-width: 420px;
          line-height: 1.6;
        }
        .brand-mark {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .brand-mark-dot {
          width: 10px;
          height: 10px;
          border-radius: 999px;
          background: var(--clay);
          flex-shrink: 0;
          box-shadow: 0 0 0 4px rgba(181,80,46,0.22);
        }
        .live-tag {
          font-family: 'JetBrains Mono', monospace;
          font-size: 11px;
          letter-spacing: 0.08em;
          color: rgba(243,236,220,0.6);
        }

        .ticker {
          max-width: 1180px;
          margin: 0 auto;
          display: flex;
          gap: 0;
        }
        .stat-block {
          flex: 1;
          padding: 18px 20px 20px;
          border-left: 1px solid rgba(243,236,220,0.14);
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .stat-block:last-child { border-left: none; }
        .stat-value {
          font-family: 'JetBrains Mono', monospace;
          font-size: 30px;
          font-weight: 700;
          color: var(--paper);
        }
        .stat-label {
          font-size: 12.5px;
          color: rgba(243,236,220,0.62);
        }

        .tab-bar {
          background: var(--ink-2);
          border-top: 1px solid rgba(243,236,220,0.1);
        }
        .tab-bar-inner {
          max-width: 1180px;
          margin: 0 auto;
          display: flex;
          gap: 4px;
          padding: 0 24px;
          overflow-x: auto;
        }
        .tab-btn {
          display: flex;
          align-items: center;
          gap: 7px;
          padding: 13px 16px;
          background: none;
          border: none;
          color: rgba(243,236,220,0.6);
          font-family: 'Tajawal', sans-serif;
          font-size: 13.5px;
          font-weight: 700;
          cursor: pointer;
          white-space: nowrap;
          border-bottom: 2px solid transparent;
          transition: color 0.15s ease, border-color 0.15s ease;
        }
        .tab-btn:hover { color: var(--paper); }
        .tab-btn.active {
          color: var(--paper);
          border-bottom-color: var(--clay);
        }
        .tab-count {
          font-family: 'JetBrains Mono', monospace;
          font-size: 11px;
          background: rgba(243,236,220,0.12);
          padding: 1px 6px;
          border-radius: 999px;
        }
        .tab-btn.active .tab-count {
          background: rgba(181,80,46,0.28);
        }

        .storage-warning, .org-filter-banner {
          max-width: 1180px;
          margin: 16px auto 0;
          padding: 10px 16px;
          border-radius: 8px;
          font-size: 13px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
        }
        .storage-warning {
          background: rgba(166,57,42,0.12);
          border: 1px solid rgba(166,57,42,0.35);
          color: var(--c-medical);
        }
        .org-filter-banner {
          background: rgba(31,63,59,0.08);
          border: 1px solid var(--line);
          color: var(--ink-2);
        }
        .org-filter-banner .banner-left {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .org-filter-banner button {
          background: none;
          border: 1px solid var(--line);
          border-radius: 6px;
          padding: 4px 10px;
          font-size: 12px;
          font-weight: 700;
          color: var(--ink-2);
          cursor: pointer;
        }

        .layout {
          max-width: 1180px;
          margin: 0 auto;
          padding: 28px 24px 64px;
          display: grid;
          grid-template-columns: 340px 1fr;
          gap: 24px;
          align-items: start;
        }
        .layout.single-column {
          grid-template-columns: 1fr;
        }
        @media (max-width: 860px) {
          .layout { grid-template-columns: 1fr; }
        }

        .panel {
          background: #FBF8EF;
          border: 1px solid var(--line);
          border-radius: 12px;
          padding: 20px;
        }
        .panel-title {
          font-family: 'Cairo', sans-serif;
          font-weight: 800;
          font-size: 17px;
          margin: 0 0 4px;
          color: var(--ink);
        }
        .panel-sub {
          font-size: 12.5px;
          color: #6B6252;
          margin: 0 0 18px;
        }

        .field { margin-bottom: 15px; }
        .field label {
          display: block;
          font-size: 13px;
          font-weight: 700;
          margin-bottom: 6px;
          color: var(--ink-2);
        }
        .field input,
        .field select,
        .field textarea {
          width: 100%;
          font-family: 'Tajawal', sans-serif;
          font-size: 14px;
          padding: 10px 12px;
          border-radius: 8px;
          border: 1px solid var(--line);
          background: #fff;
          color: var(--ink);
          outline: none;
          transition: border-color 0.15s ease, box-shadow 0.15s ease;
        }
        .field input:focus,
        .field select:focus,
        .field textarea:focus {
          border-color: var(--ink-2);
          box-shadow: 0 0 0 3px rgba(31,63,59,0.12);
        }
        .field textarea { resize: vertical; min-height: 76px; }
        .field.has-error input,
        .field.has-error textarea { border-color: var(--c-medical); }
        .field-error {
          display: flex;
          align-items: center;
          gap: 5px;
          font-size: 12px;
          color: var(--c-medical);
          margin-top: 5px;
        }
        .field-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }

        .duplicate-warning {
          display: flex;
          gap: 8px;
          background: rgba(184,134,11,0.12);
          border: 1px solid rgba(184,134,11,0.4);
          color: #8A6300;
          border-radius: 8px;
          padding: 10px 12px;
          font-size: 12.5px;
          line-height: 1.6;
          margin-bottom: 14px;
        }
        .duplicate-warning strong { display: block; margin-bottom: 2px; }

        .submit-btn {
          width: 100%;
          background: var(--ink);
          color: var(--paper);
          font-family: 'Tajawal', sans-serif;
          font-weight: 700;
          font-size: 14.5px;
          border: none;
          border-radius: 8px;
          padding: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          cursor: pointer;
          transition: background 0.15s ease;
        }
        .submit-btn:hover { background: var(--ink-2); }

        .toast {
          position: sticky;
          top: 8px;
          z-index: 5;
          background: var(--ink);
          color: var(--paper);
          padding: 9px 14px;
          border-radius: 8px;
          font-size: 13px;
          margin-bottom: 14px;
          display: flex;
          align-items: center;
          gap: 8px;
          width: fit-content;
        }

        .toolbar {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-bottom: 18px;
          align-items: center;
        }
        .search-box {
          position: relative;
          flex: 1;
          min-width: 220px;
        }
        .search-box svg {
          position: absolute;
          top: 50%;
          right: 12px;
          transform: translateY(-50%);
          color: #8A8069;
        }
        .search-box input {
          width: 100%;
          padding: 10px 38px 10px 12px;
          border-radius: 8px;
          border: 1px solid var(--line);
          background: #FBF8EF;
          font-family: 'Tajawal', sans-serif;
          font-size: 14px;
          outline: none;
        }
        .search-box input:focus {
          border-color: var(--ink-2);
          box-shadow: 0 0 0 3px rgba(31,63,59,0.1);
        }
        .filter-chips {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }
        .chip {
          font-family: 'Tajawal', sans-serif;
          font-size: 13px;
          font-weight: 700;
          padding: 9px 14px;
          border-radius: 999px;
          border: 1px solid var(--line);
          background: #FBF8EF;
          color: var(--ink-2);
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 6px;
          transition: all 0.15s ease;
        }
        .chip.active {
          background: var(--ink);
          border-color: var(--ink);
          color: var(--paper);
        }

        .report-list {
          list-style: none;
          margin: 0;
          padding: 0;
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 16px;
        }

        .ticket {
          position: relative;
          background: #FBF8EF;
          border: 1px dashed var(--line);
          border-radius: 10px;
          padding: 16px 16px 14px;
          padding-right: 20px;
          border-right: 4px solid var(--stripe-color);
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .ticket-notch {
          position: absolute;
          right: -1px;
          width: 16px;
          height: 16px;
          background: var(--paper);
          border: 1px dashed var(--line);
          border-radius: 999px;
        }
        .ticket-notch-top { top: -9px; }
        .ticket-notch-bottom { bottom: -9px; }

        .ticket-head {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 10px;
        }
        .ticket-org {
          display: flex;
          align-items: center;
          gap: 7px;
          min-width: 0;
        }
        .ticket-org-icon { color: #8A8069; flex-shrink: 0; }
        .ticket-org h3 {
          font-family: 'Cairo', sans-serif;
          font-weight: 700;
          font-size: 14.5px;
          margin: 0;
          color: var(--ink);
          line-height: 1.35;
        }

        .status-badge {
          display: flex;
          align-items: center;
          gap: 5px;
          font-family: 'Tajawal', sans-serif;
          font-size: 11.5px;
          font-weight: 700;
          padding: 5px 10px;
          border-radius: 999px;
          border: 1px solid var(--badge-color);
          color: var(--badge-color);
          background: transparent;
          cursor: pointer;
          white-space: nowrap;
          flex-shrink: 0;
        }
        .status-badge:disabled { cursor: default; opacity: 0.85; }

        .ticket-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          font-size: 12.5px;
          color: #6B6252;
        }
        .ticket-meta span {
          display: flex;
          align-items: center;
          gap: 5px;
        }

        .ticket-details {
          font-size: 13px;
          line-height: 1.65;
          color: var(--ink-2);
          margin: 0;
        }

        .ticket-foot {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-top: 10px;
          border-top: 1px dashed var(--line);
          margin-top: 2px;
        }
        .ticket-time {
          font-family: 'JetBrains Mono', monospace;
          font-size: 11px;
          color: #9C927A;
        }
        .ticket-actions {
          display: flex;
          align-items: center;
          gap: 4px;
        }
        .delete-btn, .restore-btn {
          display: flex;
          align-items: center;
          gap: 5px;
          font-size: 12.5px;
          font-weight: 700;
          background: none;
          border: none;
          cursor: pointer;
          padding: 4px 6px;
        }
        .delete-btn { color: var(--c-medical); }
        .restore-btn { color: var(--s-progress); }
        .confirm-row {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 12.5px;
          color: var(--ink-2);
        }
        .confirm-yes, .confirm-no {
          font-size: 12px;
          font-weight: 700;
          border-radius: 6px;
          padding: 4px 9px;
          border: 1px solid var(--line);
          cursor: pointer;
        }
        .confirm-yes {
          background: var(--c-medical);
          border-color: var(--c-medical);
          color: #fff;
        }
        .confirm-no { background: #fff; color: var(--ink-2); }

        .empty-state {
          grid-column: 1 / -1;
          text-align: center;
          padding: 48px 20px;
          color: #8A8069;
          border: 1px dashed var(--line);
          border-radius: 12px;
          background: #FBF8EF;
        }
        .empty-state h4 {
          font-family: 'Cairo', sans-serif;
          font-size: 15px;
          color: var(--ink-2);
          margin: 10px 0 4px;
        }
        .empty-state p { font-size: 13px; margin: 0; }

        /* Stats tab */
        .stats-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }
        .stats-wide { grid-column: 1 / -1; }
        @media (max-width: 720px) {
          .stats-grid { grid-template-columns: 1fr; }
        }
        .bar-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .bar-row {
          display: grid;
          grid-template-columns: 140px 1fr 30px;
          align-items: center;
          gap: 10px;
        }
        .bar-label {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 12.5px;
          font-weight: 700;
          color: var(--ink-2);
        }
        .region-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .bar-track {
          height: 10px;
          background: var(--paper-2);
          border-radius: 999px;
          overflow: hidden;
        }
        .bar-fill {
          height: 100%;
          border-radius: 999px;
          transition: width 0.4s ease;
        }
        .bar-count {
          font-family: 'JetBrains Mono', monospace;
          font-size: 13px;
          font-weight: 700;
          color: var(--ink);
          text-align: left;
        }

        /* Orgs tab */
        .org-list {
          list-style: none;
          margin: 0;
          padding: 0;
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 16px;
        }
        .org-card {
          background: #FBF8EF;
          border: 1px solid var(--line);
          border-radius: 12px;
          padding: 18px;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }
        .org-card-head {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        .org-card-head h3 {
          font-family: 'Cairo', sans-serif;
          font-weight: 700;
          font-size: 14.5px;
          margin: 0;
          color: var(--ink);
        }
        .org-stats {
          display: flex;
          gap: 16px;
          font-size: 12.5px;
          color: var(--ink-2);
        }
        .org-stats strong {
          font-family: 'JetBrains Mono', monospace;
          color: var(--ink);
        }
        .org-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 6px;
        }
        .org-tag {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 11px;
          font-weight: 700;
          padding: 3px 8px;
          border-radius: 999px;
          border: 1px solid var(--badge-color);
          color: var(--badge-color);
        }
        .org-regions {
          display: flex;
          align-items: flex-start;
          gap: 5px;
          font-size: 12px;
          color: #6B6252;
          margin: 0;
          line-height: 1.5;
        }
        .org-filter-btn {
          margin-top: 4px;
          background: var(--ink);
          color: var(--paper);
          border: none;
          border-radius: 8px;
          padding: 9px;
          font-size: 12.5px;
          font-weight: 700;
          cursor: pointer;
        }
        .org-filter-btn:hover { background: var(--ink-2); }
      `}</style>

      <header className="top-bar">
        <div className="top-bar-inner">
          <div>
            <div className="brand-mark">
              <span className="brand-mark-dot" />
              <span className="live-tag">Live Update</span>
            </div>
            <h1 className="brand-title">Gaza Solidarity</h1>
            <p className="brand-sub">
              A field coordination platform for emergency committees and volunteer teams to record and track the distribution of in-kind aid, and prevent duplicate support between organizations.
            </p>
          </div>
        </div>
        <div className="ticker">
          <StatBlock value={stats.total} label="Total Registered Reports" />
          <StatBlock value={stats.available} label="Aid Available for Distribution" />
          <StatBlock value={stats.pending} label="Requests In Progress" />
        </div>
        <nav className="tab-bar">
          <div className="tab-bar-inner">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const count =
                tab.key === "reports"
                  ? activeReports.length
                  : tab.key === "archive"
                  ? archivedReports.length
                  : null;
              return (
                <button
                  key={tab.key}
                  type="button"
                  className={`tab-btn ${activeTab === tab.key ? "active" : ""}`}
                  onClick={() => {
                    setActiveTab(tab.key);
                    if (tab.key !== "reports") setOrgFilter(null);
                  }}
                >
                  <Icon size={15} strokeWidth={2.2} />
                  {tab.label}
                  {count !== null && <span className="tab-count">{count}</span>}
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      {storageError && (
        <div className="storage-warning">
          <AlertCircle size={15} />
          {storageError}
        </div>
      )}

      {activeTab === "reports" && orgFilter && (
        <div className="org-filter-banner">
          <span className="banner-left">
            <Building2 size={14} />
            Showing reports for: <strong>{orgFilter}</strong>
          </span>
          <button type="button" onClick={() => setOrgFilter(null)}>
            Clear Filter
          </button>
        </div>
      )}

      <main className={`layout ${activeTab !== "reports" ? "single-column" : ""}`}>
        {activeTab === "reports" && (
          <>
            <section className="panel">
              <h2 className="panel-title">Submit New Aid Report</h2>
              <p className="panel-sub">Enter the batch or initiative details accurately to avoid duplicate distribution in the same region.</p>

              {duplicateWarning && (
                <div className="duplicate-warning">
                  <Info size={16} style={{ flexShrink: 0, marginTop: 1 }} />
                  <div>
                    <strong>Possible Duplicate</strong>
                    The organization "{duplicateWarning.initiativeName}" registered similar aid in the same region and it's still incomplete.
                    Click "Submit Report" again if you're sure this is a genuinely different report.
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate>
                <div className={`field ${errors.initiativeName ? "has-error" : ""}`}>
                  <label htmlFor="initiativeName">Initiative or Organization Name</label>
                  <input
                    id="initiativeName"
                    type="text"
                    placeholder="e.g. Emergency Committee - Shuja'iyya Neighborhood"
                    value={form.initiativeName}
                    onChange={(e) => updateField("initiativeName", e.target.value)}
                  />
                  {errors.initiativeName && (
                    <span className="field-error">
                      <AlertCircle size={12} />
                      {errors.initiativeName}
                    </span>
                  )}
                </div>

                <div className="field-row">
                  <div className="field">
                    <label htmlFor="aidType">Aid Type</label>
                    <select
                      id="aidType"
                      value={form.aidType}
                      onChange={(e) => updateField("aidType", e.target.value)}
                    >
                      {Object.entries(AID_TYPES).map(([key, meta]) => (
                        <option key={key} value={key}>
                          {meta.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor="status">Distribution Status</label>
                    <select
                      id="status"
                      value={form.status}
                      onChange={(e) => updateField("status", e.target.value)}
                    >
                      {Object.entries(STATUSES).map(([key, meta]) => (
                        <option key={key} value={key}>
                          {meta.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className={`field ${errors.region ? "has-error" : ""}`}>
                  <label htmlFor="region">Region or Location</label>
                  <input
                    id="region"
                    type="text"
                    placeholder="e.g. Al-Tuffah Neighborhood, Gaza City"
                    value={form.region}
                    onChange={(e) => updateField("region", e.target.value)}
                  />
                  {errors.region && (
                    <span className="field-error">
                      <AlertCircle size={12} />
                      {errors.region}
                    </span>
                  )}
                </div>

                <div className={`field ${errors.details ? "has-error" : ""}`}>
                  <label htmlFor="details">Additional Details</label>
                  <textarea
                    id="details"
                    placeholder="Quantity, target group, and any important field notes..."
                    value={form.details}
                    onChange={(e) => updateField("details", e.target.value)}
                  />
                  {errors.details && (
                    <span className="field-error">
                      <AlertCircle size={12} />
                      {errors.details}
                    </span>
                  )}
                </div>

                <button type="submit" className="submit-btn">
                  <Plus size={16} strokeWidth={2.4} />
                  Submit Report
                </button>
              </form>
            </section>

            <section>
              {toast && <div className="toast">{toast}</div>}

              <div className="toolbar">
                <div className="search-box">
                  <input
                    type="text"
                    placeholder="Search by initiative name or region..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                  <Search size={16} />
                </div>
                <div className="filter-chips">
                  <button
                    type="button"
                    className={`chip ${activeCategory === "all" ? "active" : ""}`}
                    onClick={() => setActiveCategory("all")}
                  >
                    All
                  </button>
                  {Object.entries(AID_TYPES).map(([key, meta]) => {
                    const Icon = meta.icon;
                    return (
                      <button
                        key={key}
                        type="button"
                        className={`chip ${activeCategory === key ? "active" : ""}`}
                        onClick={() => setActiveCategory(key)}
                      >
                        <Icon size={13} />
                        {meta.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <ul className="report-list">
                {filteredReports.length === 0 ? (
                  <li className="empty-state">
                    <Search size={22} />
                    <h4>No matching reports</h4>
                    <p>Try adjusting your search term or choosing a different category, or submit your first report using the form.</p>
                  </li>
                ) : (
                  filteredReports.map((report) => (
                    <ReportTicket
                      key={report.id}
                      report={report}
                      onAdvanceStatus={handleAdvanceStatus}
                      onDelete={handleDelete}
                    />
                  ))
                )}
              </ul>
            </section>
          </>
        )}

        {activeTab === "stats" && <StatsTab reports={reports} />}

        {activeTab === "orgs" && <OrgsTab reports={reports} onSelectOrg={handleSelectOrg} />}

        {activeTab === "archive" && (
          <section>
            <div className="toolbar">
              <div className="search-box">
                <input
                  type="text"
                  placeholder="Search the archive by initiative name or region..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <Search size={16} />
              </div>
              <div className="filter-chips">
                <button
                  type="button"
                  className={`chip ${activeCategory === "all" ? "active" : ""}`}
                  onClick={() => setActiveCategory("all")}
                >
                  All
                </button>
                {Object.entries(AID_TYPES).map(([key, meta]) => {
                  const Icon = meta.icon;
                  return (
                    <button
                      key={key}
                      type="button"
                      className={`chip ${activeCategory === key ? "active" : ""}`}
                      onClick={() => setActiveCategory(key)}
                    >
                      <Icon size={13} />
                      {meta.label}
                    </button>
                  );
                })}
              </div>
            </div>
            <ul className="report-list">
              {filteredArchive.length === 0 ? (
                <li className="empty-state">
                  <Archive size={22} />
                  <h4>Archive is empty</h4>
                  <p>Reports that reach the "Distributed" status are automatically moved here.</p>
                </li>
              ) : (
                filteredArchive.map((report) => (
                  <ReportTicket
                    key={report.id}
                    report={report}
                    onDelete={handleDelete}
                    onRestore={handleRestore}
                  />
                ))
              )}
            </ul>
          </section>
        )}
      </main>
    </div>
  );
}
