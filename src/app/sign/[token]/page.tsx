import type { Metadata } from "next";
import Link from "next/link";
import { getServiceClient } from "@/lib/supabase";
import { isValidSignToken, isSignableStatus, isCompletedStatus, isSignableDocType, type SignDocType } from "@/lib/signing";
import SignForm from "./SignForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign Document | WYZ Design",
  robots: { index: false, follow: false },
};

type DocRow = {
  doc_type: SignDocType;
  title: string;
  body: string;
  status: string;
  amount_cents: number | null;
  due_date: string | null;
  payment_method: string | null;
  signed_at: string | null;
  signer_name: string | null;
  project_id: string | null;
};

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-white dark:bg-[#111] pb-20">
      <div className="max-w-3xl mx-auto px-5 sm:px-6 pt-28 lg:pt-36">
        <div className="text-center mb-8 sm:mb-10">
          <p className="text-[#DF3131] font-heading font-bold tracking-[0.25em] uppercase text-[11px] mb-2">WYZ Design</p>
          <h1 className="font-heading font-black uppercase tracking-[0.08em] text-[#333] dark:text-[#e0e0e0] text-[1.6rem] sm:text-[2.1rem]">
            Secure Document
          </h1>
        </div>
        {children}
      </div>
    </main>
  );
}

function Unavailable({ message }: { message: string }) {
  return (
    <Shell>
      <div className="bg-white dark:bg-[#1a1a1a] border border-[#E2E2E2] dark:border-white/10 p-8 text-center">
        <p className="text-[15px] text-[#555] dark:text-white/70 leading-relaxed max-w-md mx-auto">{message}</p>
        <p className="text-[13px] text-[#777] dark:text-white/50 mt-4">
          Need help? Email <a className="text-[#DF3131] underline" href="mailto:info@wyzdesign.com">info@wyzdesign.com</a> or text (213) 399-9610.
        </p>
        <Link href="/" className="inline-block mt-6 text-[12px] font-bold tracking-[0.12em] uppercase text-[#333] dark:text-white/80 underline">
          Back to wyzdesign.com
        </Link>
      </div>
    </Shell>
  );
}

function money(cents: number | null | undefined): string | null {
  if (cents == null) return null;
  return "$" + (cents / 100).toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

type ProjectLite = { client_name?: string | null; client_email?: string | null; shoot_date?: string | null; location?: string | null };

async function loadSignDocument(token: string): Promise<{ ok: true; doc: DocRow; project: ProjectLite | null } | { ok: false; reason: "missing" | "error" }> {
  try {
    const supabase = getServiceClient();
    const { data, error } = await supabase
      .from("project_documents")
      .select("doc_type,title,body,status,amount_cents,due_date,payment_method,signed_at,signer_name,project_id")
      .eq("sign_token", token)
      .single();
    if (error || !data) return { ok: false, reason: "missing" };
    const doc = data as DocRow;
    let project: ProjectLite | null = null;
    if (doc.project_id) {
      const { data: p } = await supabase
        .from("projects")
        .select("client_name, client_email, shoot_date, location")
        .eq("id", doc.project_id)
        .single();
      project = p || null;
    }
    return { ok: true, doc, project };
  } catch {
    return { ok: false, reason: "error" };
  }
}

export default async function SignPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!isValidSignToken(token)) {
    return <Unavailable message="This link isn't valid. Double check the link from your email, or ask us to resend it." />;
  }

  const loaded = await loadSignDocument(token);
  if (!loaded.ok) {
    return (
      <Unavailable
        message={
          loaded.reason === "missing"
            ? "We couldn't find this document. It may have been replaced, or the link may be incomplete."
            : "This document link isn't available right now. Please try again in a moment, or reply to the email we sent you."
        }
      />
    );
  }
  const doc = loaded.doc;
  const project = loaded.project;

  if (!isSignableDocType(doc.doc_type)) {
    return <Unavailable message="We couldn't find this document. It may have been replaced, or the link may be incomplete." />;
  }
  if (!isSignableStatus(doc.status) && !isCompletedStatus(doc.status)) {
    return <Unavailable message="This document isn't available to sign yet. If you were expecting a link, ask us to resend it once it's ready." />;
  }

  const label = doc.doc_type === "model_release" ? "Model Release" : doc.doc_type === "invoice" ? "Invoice" : doc.doc_type === "event_waiver" ? "Event Waiver" : "Contract";
  const amount = money(doc.amount_cents);
  const completed = isCompletedStatus(doc.status);

  return (
    <Shell>
      <div className="space-y-6">
        <div className="bg-white dark:bg-[#1a1a1a] border border-[#E2E2E2] dark:border-white/10 p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#DF3131] mb-1">{label}</p>
              <h2 className="font-heading font-black uppercase tracking-[0.04em] text-[#333] dark:text-white text-[1.2rem] sm:text-[1.45rem]">
                {doc.title}
              </h2>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-[0.14em] px-2.5 py-1 border border-[#E2E2E2] dark:border-white/20 text-[#666] dark:text-white/60">
              {doc.status}
            </span>
          </div>

          {(project?.client_name || project?.shoot_date || project?.location || amount || doc.due_date) && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5 text-[12px]">
              {project?.client_name && (
                <div>
                  <p className="text-[10px] uppercase tracking-[0.12em] text-[#888] mb-0.5">Client</p>
                  <p className="font-bold text-[#333] dark:text-white/85">{project.client_name}</p>
                </div>
              )}
              {project?.shoot_date && (
                <div>
                  <p className="text-[10px] uppercase tracking-[0.12em] text-[#888] mb-0.5">Shoot date</p>
                  <p className="font-bold text-[#333] dark:text-white/85">{project.shoot_date}</p>
                </div>
              )}
              {amount && (
                <div>
                  <p className="text-[10px] uppercase tracking-[0.12em] text-[#888] mb-0.5">Amount</p>
                  <p className="font-bold text-[#333] dark:text-white/85">{amount}</p>
                </div>
              )}
              {doc.due_date && (
                <div>
                  <p className="text-[10px] uppercase tracking-[0.12em] text-[#888] mb-0.5">Due date</p>
                  <p className="font-bold text-[#333] dark:text-white/85">{doc.due_date}</p>
                </div>
              )}
            </div>
          )}

          <div className="border-t border-[#E2E2E2] dark:border-white/10 pt-5">
            <div className="whitespace-pre-wrap text-[14px] leading-relaxed text-[#333] dark:text-white/80 font-sans">
              {doc.body}
            </div>
          </div>

          {doc.payment_method && (
            <p className="text-[12px] text-[#666] dark:text-white/55 mt-5">
              Payment method on file: <strong className="uppercase">{doc.payment_method}</strong>
            </p>
          )}
        </div>

        {completed ? (
          <div className="bg-white dark:bg-[#1a1a1a] border border-[#E2E2E2] dark:border-white/10 p-6 sm:p-8 text-center">
            <p className="text-[#DF3131] font-heading font-bold tracking-[0.2em] uppercase text-[11px] mb-2">Already signed</p>
            <p className="text-[14px] text-[#555] dark:text-white/70">
              Signed by <strong>{doc.signer_name || "client"}</strong>
              {doc.signed_at ? ` on ${new Date(doc.signed_at).toLocaleString("en-US", { dateStyle: "long", timeStyle: "short" })}` : ""}.
            </p>
            <p className="text-[12px] text-[#777] dark:text-white/50 mt-2">No further action needed. A copy was emailed at signing.</p>
          </div>
        ) : (
          <SignForm token={token} docType={doc.doc_type} title={doc.title} defaultEmail={project?.client_email || ""} />
        )}
      </div>
    </Shell>
  );
}
