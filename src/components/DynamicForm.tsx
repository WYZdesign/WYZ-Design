"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { trackMetaEvent, trackTikTokEvent } from "@/components/AnalyticsProvider";
import { captureFirstTouch, getFormAttribution } from "@/lib/attribution";

export type FieldType = "text" | "email" | "tel" | "select" | "textarea" | "date" | "checkbox" | "number" | "file";

export interface FormField {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  placeholder?: string;
  options?: { value: string; label: string }[];
  halfWidth?: boolean;
  page?: number;
}

export interface DynamicFormProps {
  fields: FormField[];
  formType: string;
  endpoint?: string;
  submitLabel?: string;
  onSuccess?: () => void;
  onError?: (msg: string) => void;
  className?: string;
  initialData?: Record<string, string>;
  paginated?: boolean;
}

export default function DynamicForm({
  fields,
  formType,
  endpoint = "/api/forms",
  submitLabel = "SUBMIT",
  onSuccess,
  onError,
  className = "",
  initialData = {},
  paginated = false,
}: DynamicFormProps) {
  const [form, setForm] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    fields.forEach((f) => { init[f.name] = initialData[f.name] || ""; });
    return init;
  });
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [page, setPage] = useState(0);
  const [uploads, setUploads] = useState<Record<string, { status: "idle" | "uploading" | "done" | "error"; name?: string; error?: string }>>({});

  useEffect(() => {
    captureFirstTouch(window.location.search, window.location.pathname, document.referrer || "");
  }, []);

  const maxPage = paginated ? Math.max(...fields.map(f => f.page ?? 0)) : 0;
  const visibleFields = paginated ? fields.filter(f => (f.page ?? 0) === page) : fields;
  const isLastPage = page === maxPage;

  const update = (name: string, value: string) => {
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const nextPage = () => {
    const required = visibleFields.filter((f) => f.required);
    for (const f of required) {
      if (!form[f.name]?.trim()) {
        setErrorMsg(`${f.label} is required`);
        return;
      }
    }
    setErrorMsg("");
    setPage((p) => Math.min(p + 1, maxPage));
  };

  const prevPage = () => {
    setErrorMsg("");
    setPage((p) => Math.max(p - 1, 0));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (paginated && !isLastPage) {
      nextPage();
      return;
    }
    const required = fields.filter((f) => f.required);
    for (const f of required) {
      if (!form[f.name]?.trim()) {
        setErrorMsg(`${f.label} is required`);
        return;
      }
    }
    const emailField = fields.find((f) => f.type === "email");
    if (emailField && form[emailField.name]?.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(form[emailField.name].trim())) {
        setErrorMsg("Please enter a valid email address");
        return;
      }
    }
    const telField = fields.find((f) => f.type === "tel");
    if (telField && form[telField.name]?.trim()) {
      const phoneRegex = /^[\d\s\-\+\(\)\.]{7,}$/;
      if (!phoneRegex.test(form[telField.name].trim())) {
        setErrorMsg("Please enter a valid phone number");
        return;
      }
    }
    setLoading(true);
    setErrorMsg("");
    try {
      const attributed = { ...getFormAttribution(), ...form };
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ formType, data: attributed }),
      });
      if (!res.ok) {
        let data: { error?: string } = {};
        try { data = await res.json(); } catch { /* empty or non-JSON body */ }
        throw new Error(data.error || "Submission failed. Please try again.");
      }
      toast.success("Submitted successfully!");
      setSubmitted(true);
      trackMetaEvent("Lead");
      trackTikTokEvent("SubmitForm");
      onSuccess?.();
    } catch (err: any) {
      const msg = err.message || "Something went wrong";
      toast.error(msg);
      setErrorMsg(msg);
      onError?.(msg);
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className={`text-center py-12 ${className}`}>
        <div className="w-14 h-14 bg-[#DF3131] rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
        </div>
        <h3 className="text-[18px] font-heading font-bold text-[#333] dark:text-[#e0e0e0] mb-2">Submitted!</h3>
        <p className="text-[15px] text-[#666] dark:text-[#666]">We&apos;ll get back to you within 24 hours.</p>
      </div>
    );
  }

  const autoCompleteFor = (field: FormField): string | undefined => {
    if (field.type === "email") return "email";
    if (field.type === "tel") return "tel";
    if (/name/i.test(field.name)) return "name";
    return undefined;
  };

  const handleFile = async (field: FormField, file: File | null) => {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setUploads((u) => ({ ...u, [field.name]: { status: "error", error: "File exceeds the 10MB limit" } }));
      return;
    }
    setUploads((u) => ({ ...u, [field.name]: { status: "uploading", name: file.name } }));
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload/intake/", { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Upload failed");
      update(field.name, data.path);
      setUploads((u) => ({ ...u, [field.name]: { status: "done", name: file.name } }));
    } catch (e) {
      setUploads((u) => ({ ...u, [field.name]: { status: "error", error: (e as Error).message || "Upload failed" } }));
    }
  };

  const renderField = (field: FormField) => {
    const inputClasses = "w-full px-4 py-3 border border-[#E2E2E2] dark:border-[#555] text-[14px] text-center placeholder:text-[#666] text-[#333] dark:text-white dark:bg-[#252528] focus:border-[#DF3131] focus:ring-1 focus:ring-[#DF3131]/20 outline-none transition-all";
    const wrapperClass = field.halfWidth ? "" : "sm:col-span-2";

    return (
      <div key={`${field.name}-${field.label}`} className={wrapperClass}>
        {field.type !== "checkbox" && (
          <label htmlFor={field.name} className="block text-center text-[13px] font-heading font-semibold tracking-[0.08em] uppercase text-[#333] dark:text-[#e0e0e0] mb-2">
            {field.label}{field.required && " *"}
          </label>
        )}
        {field.type === "file" ? (
          <div>
            <input
              id={field.name}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime"
              onChange={(e) => handleFile(field, e.target.files?.[0] || null)}
              className="block w-full text-center text-[13px] text-[#666] file:mr-3 file:px-4 file:py-2 file:border-0 file:bg-[#333] file:text-white file:text-[12px] file:font-bold file:tracking-[0.08em] file:uppercase hover:file:bg-[#DF3131] file:cursor-pointer"
            />
            <div className="mt-2 text-center text-[12px]">
              {uploads[field.name]?.status === "uploading" && <span className="text-[#666]">Uploading {uploads[field.name]?.name}...</span>}
              {uploads[field.name]?.status === "done" && <span className="text-[#2E7D32]">Attached: {uploads[field.name]?.name}</span>}
              {uploads[field.name]?.status === "error" && <span className="text-[#DF3131]">{uploads[field.name]?.error}</span>}
              {!uploads[field.name] && <span className="text-[#666] dark:text-[#aaa]">Optional. Images, PDF or video, max 10MB.</span>}
            </div>
          </div>
        ) : field.type === "textarea" ? (
          <textarea
            id={field.name}
            value={form[field.name] || ""}
            onChange={(e) => update(field.name, e.target.value)}
            required={field.required}
            rows={4}
            placeholder={field.placeholder}
            className={`${inputClasses} resize-none`}
          />
        ) : field.type === "select" ? (
          <select
            id={field.name}
            value={form[field.name] || ""}
            onChange={(e) => update(field.name, e.target.value)}
            required={field.required}
            className={inputClasses}
          >
            <option value="">{field.placeholder || "Select..."}</option>
            {field.options?.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        ) : field.type === "checkbox" ? (
          <label className="flex items-center justify-center gap-3 cursor-pointer text-center">
            <input
              type="checkbox"
              checked={form[field.name] === "true"}
              onChange={(e) => update(field.name, e.target.checked ? "true" : "")}
              className="w-4 h-4 accent-[#DF3131] cursor-pointer"
            />
            <span className="text-[13px] text-[#666] text-center">{field.label}</span>
          </label>
        ) : (
          <input
            id={field.name}
            type={field.type}
            value={form[field.name] || ""}
            onChange={(e) => update(field.name, e.target.value)}
            required={field.required}
            placeholder={field.placeholder}
            autoComplete={autoCompleteFor(field)}
            className={inputClasses}
          />
        )}
      </div>
    );
  };

  return (
    <form onSubmit={handleSubmit} className={className} noValidate>
      {paginated && (
        <div className="flex items-center justify-center gap-2 mb-6">
          {Array.from({ length: maxPage + 1 }, (_, i) => (
            <div key={i} className={`w-2 h-2 rounded-full transition-all ${i === page ? "bg-[#DF3131] scale-125" : i < page ? "bg-[#DF3131]/50" : "bg-gray-300"}`} />
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {visibleFields.map(renderField)}
      </div>

      {errorMsg && <p className="text-[#DF3131] text-[13px] mt-3 text-center">{errorMsg}</p>}

      {paginated ? (
        <div className="flex justify-center gap-3 mt-6">
          {page > 0 && (
            <button type="button" onClick={prevPage}
              className="flex-1 py-3.5 border border-[#E2E2E2] dark:border-[#555] text-[#333] dark:text-[#e0e0e0] font-heading font-bold text-sm tracking-[0.1em] uppercase hover:bg-gray-50 dark:hover:bg-[#333] transition-all">
              BACK
            </button>
          )}
          {isLastPage ? (
            <button type="submit" disabled={loading}
              className="flex-1 py-3.5 bg-[#DF3131] text-white font-heading font-bold text-sm tracking-[0.1em] uppercase hover:bg-[#B82020] transition-all disabled:opacity-50">
              {loading ? "SENDING..." : submitLabel}
            </button>
          ) : (
            <button type="button" onClick={nextPage}
              className="flex-1 py-3.5 bg-[#DF3131] text-white font-heading font-bold text-sm tracking-[0.1em] uppercase hover:bg-[#B82020] transition-all">
              NEXT
            </button>
          )}
        </div>
      ) : (
        <button type="submit" disabled={loading}
          className="mt-6 w-full py-3.5 bg-[#DF3131] text-white font-heading font-bold text-sm tracking-[0.1em] uppercase hover:bg-[#B82020] transition-all disabled:opacity-50">
          {loading ? "SENDING..." : submitLabel}
        </button>
      )}
    </form>
  );
}
