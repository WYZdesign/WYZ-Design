"use client";

// Manage tab components (Forms/Users/Newsletter/Chats/Content)
// extracted from src/app/admin/page.tsx (oversized-file split, board
// S1). Moved verbatim, no behavior change.

import { useState, Fragment } from "react";
import { logger } from "@/lib/logger";
import type { FormEntry, User, Subscriber, ChatsData, ChatSession, NsfwAdminData } from "@/lib/types/admin";
import { Empty } from "@/components/admin/AdminShared";

import { FiArrowDown as GlArrowDown } from "@/components/icons/wyz-icons";
function fieldPreview(data: Record<string, unknown>): string {
  const keys = ["name", "fullName", "email", "service", "topic", "message"];
  const parts: string[] = [];
  for (const k of keys) {
    const v = data[k];
    if (v !== undefined && v !== null && String(v).trim() !== "") parts.push(String(v));
    if (parts.length >= 2) break;
  }
  if (parts.length) return parts.join(" \u2014 ");
  const firstVal = Object.values(data).find((v) => v !== undefined && v !== null && String(v).trim() !== "");
  return firstVal ? String(firstVal) : "(no preview available)";
}

export function FormsTab({ data }: { data: FormEntry[] }) {
  // Hooks must run before the early return below, or React throws
  // 'Rendered more hooks than during the previous render' the moment
  // this tab goes from empty data to populated data while mounted.
  const [filter, setFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);
  if (!data.length) return <Empty>No form submissions yet</Empty>;

  const types = [...new Set(data.map(f => f.formType))];
  const q = search.trim().toLowerCase();
  const fromMs = from ? new Date(from).getTime() : null;
  const toMs = to ? new Date(to).getTime() + 86_400_000 - 1 : null; // inclusive end of day

  const filtered = data.filter((f) => {
    if (filter !== "all" && f.formType !== filter) return false;
    const t = new Date(f.submittedAt).getTime();
    if (fromMs !== null && t < fromMs) return false;
    if (toMs !== null && t > toMs) return false;
    if (q && !JSON.stringify(f.data).toLowerCase().includes(q) && !f.formType.toLowerCase().includes(q)) return false;
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 flex-wrap">
        <button onClick={() => setFilter("all")} className={`px-4 py-2 text-[11px] font-heading font-bold tracking-[0.1em] uppercase border transition-all ${filter === "all" ? "bg-[#DF3131]/20 text-[#DF3131] border-[#DF3131]/30" : "bg-white/5 text-white/50 border-white/10 hover:text-white/60"}`}>All ({data.length})</button>
        {types.map(t => (
          <button key={t} onClick={() => setFilter(t)} className={`px-4 py-2 text-[11px] font-heading font-bold tracking-[0.1em] uppercase border transition-all ${filter === t ? "bg-[#DF3131]/20 text-[#DF3131] border-[#DF3131]/30" : "bg-white/5 text-white/50 border-white/10 hover:text-white/60"}`}>{t.replace(/-/g," ")} ({data.filter(f => f.formType === t).length})</button>
        ))}
      </div>
      <div className="flex items-center gap-3 flex-wrap">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, email, message..."
          className="px-3 py-2 text-[12px] bg-white/5 border border-white/10 text-white/80 placeholder:text-white/30 focus:outline-none focus:border-[#DF3131]/40 min-w-[220px]"
        />
        <label className="flex items-center gap-2 text-[11px] text-white/40 font-heading font-bold tracking-[0.05em] uppercase">
          From
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="px-2 py-1.5 text-[12px] bg-white/5 border border-white/10 text-white/70 focus:outline-none focus:border-[#DF3131]/40" />
        </label>
        <label className="flex items-center gap-2 text-[11px] text-white/40 font-heading font-bold tracking-[0.05em] uppercase">
          To
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="px-2 py-1.5 text-[12px] bg-white/5 border border-white/10 text-white/70 focus:outline-none focus:border-[#DF3131]/40" />
        </label>
        {(search || from || to || filter !== "all") && (
          <button
            onClick={() => { setSearch(""); setFrom(""); setTo(""); setFilter("all"); }}
            className="px-3 py-1.5 text-[11px] text-white/40 hover:text-[#DF3131] font-heading font-bold tracking-[0.05em] uppercase transition-colors"
          >
            Clear filters
          </button>
        )}
        <span className="text-[11px] text-white/30 ml-auto">{filtered.length} of {data.length}</span>
      </div>
      {!filtered.length ? (
        <Empty>No submissions match these filters</Empty>
      ) : (
        <div className="bg-white/5 border border-white/10 overflow-x-auto">
          <table className="w-full text-left min-w-[700px]">
            <thead><tr className="border-b border-white/10">
              <th className="px-5 py-3 text-[10px] text-white/50 font-heading font-bold tracking-[0.1em] uppercase">Type</th>
              <th className="px-5 py-3 text-[10px] text-white/50 font-heading font-bold tracking-[0.1em] uppercase">Preview</th>
              <th className="px-5 py-3 text-[10px] text-white/50 font-heading font-bold tracking-[0.1em] uppercase">Date</th>
              <th className="px-5 py-3 text-[10px] text-white/50 font-heading font-bold tracking-[0.1em] uppercase"></th>
            </tr></thead>
            <tbody>
              {filtered.map((f) => (
                <Fragment key={f.id}>
                  <tr className="border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors">
                    <td className="px-5 py-3"><span className="px-2 py-1 bg-[#DF3131]/10 text-[#DF3131] text-[10px] font-heading font-bold tracking-[0.05em] uppercase">{f.formType}</span></td>
                    <td className="px-5 py-3 text-[12px] text-white/60 max-w-md truncate">{fieldPreview(f.data)}</td>
                    <td className="px-5 py-3 text-[12px] text-white/60 whitespace-nowrap">{new Date(f.submittedAt).toLocaleDateString()} <span className="text-white/30">{new Date(f.submittedAt).toLocaleTimeString()}</span></td>
                    <td className="px-5 py-3 text-right">
                      <button
                        onClick={() => setExpanded(expanded === f.id ? null : f.id)}
                        className="text-[11px] text-white/40 hover:text-[#DF3131] font-heading font-bold tracking-[0.05em] uppercase transition-colors"
                      >
                        {expanded === f.id ? "Hide" : "View"}
                      </button>
                    </td>
                  </tr>
                  {expanded === f.id && (
                    <tr className="border-b border-white/5 last:border-0">
                      <td colSpan={4} className="px-5 py-4 bg-black/20">
                        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
                          {Object.entries(f.data).map(([k, v]) => (
                            <div key={k} className="flex gap-2 text-[12px]">
                              <dt className="text-white/40 font-heading font-bold tracking-[0.05em] uppercase shrink-0">{k.replace(/([A-Z])/g, " $1")}:</dt>
                              <dd className="text-white/70 break-words">{String(v)}</dd>
                            </div>
                          ))}
                          <div className="flex gap-2 text-[12px]"><dt className="text-white/40 font-heading font-bold tracking-[0.05em] uppercase shrink-0">IP:</dt><dd className="text-white/50">{f.ip}</dd></div>
                        </dl>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ─── USERS TAB ───
export function UsersTab({ data }: { data: User[] }) {
  if (!data.length) return <Empty>No users found</Empty>;
  return (
    <div className="bg-white/5 border border-white/10 overflow-x-auto">
      <table className="w-full text-left min-w-[600px]">
        <thead><tr className="border-b border-white/10">
          <th className="px-5 py-3 text-[10px] text-white/50 font-heading font-bold tracking-[0.1em] uppercase">Email</th>
          <th className="px-5 py-3 text-[10px] text-white/50 font-heading font-bold tracking-[0.1em] uppercase">Name</th>
          <th className="px-5 py-3 text-[10px] text-white/50 font-heading font-bold tracking-[0.1em] uppercase">Role</th>
          <th className="px-5 py-3 text-[10px] text-white/50 font-heading font-bold tracking-[0.1em] uppercase">Provider</th>
        </tr></thead>
        <tbody>
          {data.map((u) => (
            <tr key={u.email} className="border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors">
              <td className="px-5 py-3 text-[13px] text-white/70">{u.email}</td>
              <td className="px-5 py-3 text-[13px] text-white/50">{u.name || "-"}</td>
              <td className="px-5 py-3"><span className={`px-2 py-1 text-[10px] font-heading font-bold tracking-[0.05em] uppercase ${u.role === "admin" ? "bg-[#C00000]/10 text-[#C00000]" : "bg-white/5 text-white/50"}`}>{u.role}</span></td>
              <td className="px-5 py-3 text-[12px] text-white/60">{u.provider}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── NEWSLETTER TAB ───
export function NewsletterTab({ data }: { data: Subscriber[] }) {
  if (!data.length) return <Empty>No subscribers yet</Empty>;
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-[13px] text-white/50">{data.length} subscriber{data.length !== 1 ? "s" : ""}</p>
        <a href="/api/admin?tab=newsletter&format=csv" className="px-4 py-2 bg-white/5 text-white/50 border border-white/10 text-[11px] font-heading font-bold tracking-[0.1em] uppercase hover:bg-white/10 transition-all inline-block"><GlArrowDown aria-hidden="true" /> Export CSV</a>
      </div>
      <div className="bg-white/5 border border-white/10 overflow-hidden">
        {data.map((s, i) => (
          <div key={i} className="flex items-center justify-between px-5 py-3 border-b border-white/5 last:border-0">
            <span className="text-[13px] text-white/70">{s.email}</span>
            <span className="text-[12px] text-white/50">{new Date(s.subscribedAt).toLocaleDateString()}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── CHATS TAB ───
export function ChatsTab({ data }: { data: ChatsData }) {
  const sessions: ChatSession[] = data?.sessions || [];
  if (!sessions.length) return <Empty>No chat sessions</Empty>;
  return (
    <div className="space-y-4">
      {sessions.map((s) => (
        <div key={s.sessionId} className="bg-white/5 border border-white/10 p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[12px] text-white/50 font-mono">{s.sessionId.slice(0, 12)}...</span>
            <span className="text-[11px] text-white/50">{s.messages} messages</span>
          </div>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {s.preview?.map((m, i: number) => (
              <div key={i} className={`text-[12px] px-3 py-2 ${m.role === "user" ? "bg-white/5 text-white/60 ml-8" : "bg-[#DF3131]/10 text-white/80 mr-8"}`}>
                <span className="text-[10px] font-heading font-bold uppercase mr-2 opacity-50">{m.role}</span>
                {m.content?.slice(0, 200)}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── HEALTH TAB ───

export function NsfwContentTab({ data, onRefresh }: { data: NsfwAdminData; onRefresh: () => void }) {
  const [clearing, setClearing] = useState(false);

  const handleClearCache = async (path: string) => {
    if (!confirm(`Clear scan cache for ${path}?`)) return;
    setClearing(true);
    try {
      await fetch(`/api/nsfw/admin`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imagePath: path }),
      });
      onRefresh();
    } catch (e) {
      logger.warn("nsfw-admin", `Clear failed: ${e}`);
    }
    setClearing(false);
  };

  const cachedEntries: { path: string; label: string; confidence: number; ts: number }[] = data?.cachedEntries || [];
  const verifiedUsers: { email: string; ts: number }[] = data?.verifiedUsers || [];
  const gatedCategories: string[] = data?.gatedCategories || [];

  return (
    <div className="space-y-8">
      {/* Overview */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Gated Categories", value: gatedCategories.length },
          { label: "Scanned Images", value: cachedEntries.length },
          { label: "NSFW Detected", value: cachedEntries.filter(e => e.label !== "Neutral").length },
          { label: "Verified Users", value: verifiedUsers.length },
        ].map(s => (
          <div key={s.label} className="bg-white/5 border border-white/10 p-4">
            <p className="text-[10px] text-white/40 font-heading font-bold tracking-[0.1em] uppercase">{s.label}</p>
            <p className="text-[24px] font-heading font-bold text-white mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Gated Categories */}
      <div className="bg-white/5 border border-white/10 p-6">
        <h3 className="text-size-13 font-heading font-bold tracking-[0.1em] uppercase text-white/60 mb-4 text-left">Gated Categories</h3>
        <div className="flex flex-wrap gap-2">
          {gatedCategories.map(cat => (
            <span key={cat} className="px-3 py-1.5 bg-[#DF3131]/10 border border-[#DF3131]/30 text-[#DF3131] text-[11px] font-heading font-bold tracking-[0.05em] uppercase">
              {cat}
            </span>
          ))}
          {gatedCategories.length === 0 && (
            <p className="text-[12px] text-white/30">No gated categories configured.</p>
          )}
        </div>
        <p className="text-[11px] text-white/30 mt-3">NSFW categories are defined in <code className="text-white/50">src/lib/nsfw.ts</code> (NSFW_CATEGORIES).</p>
      </div>

      {/* Scan Results */}
      <div className="bg-white/5 border border-white/10 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-size-13 font-heading font-bold tracking-[0.1em] uppercase text-white/60 text-left">Scan Results</h3>
          <button onClick={onRefresh} className="text-[11px] text-white/40 hover:text-white/60 transition-colors font-heading font-bold tracking-[0.05em] uppercase">
            Refresh
          </button>
        </div>
        {cachedEntries.length === 0 ? (
          <p className="text-[12px] text-white/30">No scan results cached yet. Images are scanned client-side when users view them.</p>
        ) : (
          <div className="bg-[#111] border border-white/10 overflow-x-auto max-h-96 overflow-y-auto admin-scrollbar">
            <table className="w-full text-left min-w-[600px]">
              <thead className="sticky top-0 bg-[#111]">
                <tr className="border-b border-white/10">
                  <th className="px-4 py-2.5 text-[10px] text-white/50 font-heading font-bold tracking-[0.1em] uppercase">Image</th>
                  <th className="px-4 py-2.5 text-[10px] text-white/50 font-heading font-bold tracking-[0.1em] uppercase">Label</th>
                  <th className="px-4 py-2.5 text-[10px] text-white/50 font-heading font-bold tracking-[0.1em] uppercase">Confidence</th>
                  <th className="px-4 py-2.5 text-[10px] text-white/50 font-heading font-bold tracking-[0.1em] uppercase">Scanned</th>
                  <th className="px-4 py-2.5 text-[10px] text-white/50 font-heading font-bold tracking-[0.1em] uppercase">Actions</th>
                </tr>
              </thead>
              <tbody>
                {cachedEntries.map((entry) => (
                  <tr key={entry.path} className="border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors">
                    <td className="px-4 py-2.5 text-[11px] text-white/50 max-w-[250px] truncate font-mono">{entry.path}</td>
                    <td className="px-4 py-2.5">
                      <span className={`px-2 py-0.5 text-[10px] font-heading font-bold tracking-[0.05em] uppercase ${
                        entry.label === "Neutral" ? "bg-[#DF3131]/10 text-[#DF3131]" : "bg-[#C00000]/10 text-[#C00000]"
                      }`}>
                        {entry.label}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-[12px] text-white/50">{(entry.confidence * 100).toFixed(1)}%</td>
                    <td className="px-4 py-2.5 text-[11px] text-white/40">{new Date(entry.ts).toLocaleDateString()}</td>
                    <td className="px-4 py-2.5">
                      <button onClick={() => handleClearCache(entry.path)} disabled={clearing} className="text-[11px] text-[#C00000]/60 hover:text-[#C00000] transition-colors disabled:opacity-30">
                        Clear
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Verified Users */}
      <div className="bg-white/5 border border-white/10 p-6">
        <h3 className="text-size-13 font-heading font-bold tracking-[0.1em] uppercase text-white/60 mb-4 text-left">Age-Verified Users</h3>
        {verifiedUsers.length === 0 ? (
          <p className="text-[12px] text-white/30">No users have verified age yet.</p>
        ) : (
          <div className="bg-[#111] border border-white/10 overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="px-4 py-2.5 text-[10px] text-white/50 font-heading font-bold tracking-[0.1em] uppercase">Email</th>
                  <th className="px-4 py-2.5 text-[10px] text-white/50 font-heading font-bold tracking-[0.1em] uppercase">Verified</th>
                </tr>
              </thead>
              <tbody>
                {verifiedUsers.map(u => (
                  <tr key={u.email} className="border-b border-white/5 last:border-0">
                    <td className="px-4 py-2.5 text-[12px] text-white/60">{u.email}</td>
                    <td className="px-4 py-2.5 text-[11px] text-white/40">{new Date(u.ts).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
