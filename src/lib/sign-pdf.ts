/**
 * Minimal dependency-free PDF writer for signed documents.
 * Produces a printable multi-page US Letter PDF (Helvetica, text only) so
 * clients and the admin get a durable copy of what was signed, including the
 * typed signature, timestamp, and IP recorded at signing.
 */

import { wrapLine } from "@/lib/signing";

export interface SignedPdfInput {
  docTitle: string;
  docType: string;
  body: string;
  signerName: string;
  signerEmail: string;
  signerIp: string;
  signedAt: string;
  signerDob?: string | null;
  approvedAt?: string | null;
}

function escPdfText(s: string): string {
  // PDF text strings + ASCII safety (Helvetica standard encoding).
  const ascii = s.normalize("NFKD").replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/[\u2013\u2014]/g, "-").replace(/[^\x20-\x7E]/g, "?");
  return ascii.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

export function buildSignedDocumentPdf(input: SignedPdfInput): Buffer {
  const label = input.docType === "model_release" ? "MODEL RELEASE" : input.docType === "invoice" ? "INVOICE" : input.docType === "event_waiver" ? "EVENT WAIVER" : input.docType === "client_intake" ? "CLIENT INTAKE" : "CONTRACT";
  const lines: string[] = [];
  lines.push(`WYZ DESIGN LLC - SIGNED ${label}`);
  lines.push(`Document: ${input.docTitle}`);
  lines.push("");
  for (const raw of input.body.split(/\r?\n/)) {
    lines.push(...wrapLine(raw, 88));
  }
  lines.push("");
  lines.push("ELECTRONIC SIGNATURE");
  lines.push(`Signed by: ${input.signerName}`);
  lines.push(`Email: ${input.signerEmail}`);
  if (input.signerDob) lines.push(`Date of birth: ${input.signerDob}`);
  lines.push(`Signed at (UTC): ${input.signedAt}`);
  lines.push(`Signer IP: ${input.signerIp}`);
  if (input.approvedAt) lines.push(`Approved by WYZ Design LLC at (UTC): ${input.approvedAt}`);
  lines.push("Photographer: Torree Harris, WYZ Design LLC");

  const PAGE_LINES = 52;
  const pages: string[][] = [];
  for (let i = 0; i < lines.length; i += PAGE_LINES) pages.push(lines.slice(i, i + PAGE_LINES));

  const objects: string[] = [];
  // 1: catalog, 2: pages, 3: font, then (page, content) pairs.
  const pageObjIds: number[] = [];
  let nextId = 4;
  for (let p = 0; p < pages.length; p++) {
    const content = pages[p]
      .map((line, idx) => `BT /F1 10 Tf 1 0 0 1 54 ${742 - idx * 13.2} Tm (${escPdfText(line)}) Tj ET`)
      .join("\n");
    const contentId = nextId++;
    const pageId = nextId++;
    pageObjIds.push(pageId);
    objects[contentId] = `<< /Length ${Buffer.byteLength(content, "latin1")} >>\nstream\n${content}\nendstream`;
    objects[pageId] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents ${contentId} 0 R >>`;
  }
  objects[1] = `<< /Type /Catalog /Pages 2 0 R >>`;
  objects[2] = `<< /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageObjIds.length} >>`;
  objects[3] = `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>`;

  const chunks: Buffer[] = [Buffer.from("%PDF-1.4\n", "latin1")];
  const offsets: number[] = [];
  let offset = chunks[0].length;
  const maxId = nextId - 1;
  for (let id = 1; id <= maxId; id++) {
    offsets[id] = offset;
    const obj = Buffer.from(`${id} 0 obj\n${objects[id] || "<< >>"}\nendobj\n`, "latin1");
    chunks.push(obj);
    offset += obj.length;
  }
  const xrefStart = offset;
  let xref = `xref\n0 ${maxId + 1}\n0000000000 65535 f \n`;
  for (let id = 1; id <= maxId; id++) {
    xref += `${String(offsets[id]).padStart(10, "0")} 00000 n \n`;
  }
  xref += `trailer\n<< /Size ${maxId + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;
  chunks.push(Buffer.from(xref, "latin1"));
  return Buffer.concat(chunks);
}
