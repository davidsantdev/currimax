import "server-only";
import fs from "node:fs";
import path from "node:path";
import { createClient, type Client, type InValue, type Row } from "@libsql/client";
import type { Diagnosis, Profile, Resume, ResumeStats } from "@/lib/ai/schemas";

/* ────────────────────────────────────────────────────────────
 * Conexão
 * ──────────────────────────────────────────────────────────── */

let client: Client | null = null;
let schemaReady: Promise<void> | null = null;

function resolveDatabaseUrl(): string {
  if (process.env.DATABASE_URL) return process.env.DATABASE_URL;
  if (process.env.VERCEL) {
    console.warn(
      "[db] DATABASE_URL não configurada na Vercel — usando /tmp (dados NÃO persistem entre instâncias). Configure um banco Turso antes de vender.",
    );
    return "file:/tmp/curriculo-prime.db";
  }
  const dir = path.join(process.cwd(), "data");
  fs.mkdirSync(dir, { recursive: true });
  return `file:${path.join(dir, "curriculo-prime.db").replace(/\\/g, "/")}`;
}

function getClient(): Client {
  if (!client) {
    client = createClient({
      url: resolveDatabaseUrl(),
      authToken: process.env.DATABASE_AUTH_TOKEN,
    });
  }
  return client;
}

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS analyses (
    id TEXT PRIMARY KEY,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL,
    mode TEXT NOT NULL,
    status TEXT NOT NULL,
    target_role TEXT,
    job_description TEXT,
    source_name TEXT,
    input_text TEXT NOT NULL,
    profile_json TEXT,
    stats_json TEXT,
    diagnosis_json TEXT,
    resume_json TEXT,
    paid_at INTEGER,
    payment_provider TEXT,
    payment_ref TEXT,
    amount_cents INTEGER,
    currency TEXT,
    customer_email TEXT,
    generation_started_at INTEGER,
    error TEXT,
    demo INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE INDEX IF NOT EXISTS idx_analyses_created ON analyses (created_at)`,
  `CREATE TABLE IF NOT EXISTS payments (
    id TEXT PRIMARY KEY,
    analysis_id TEXT NOT NULL,
    provider TEXT NOT NULL,
    status TEXT NOT NULL,
    amount_cents INTEGER,
    currency TEXT,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS idx_payments_analysis ON payments (analysis_id)`,
];

async function db(): Promise<Client> {
  const c = getClient();
  if (!schemaReady) {
    schemaReady = c
      .batch(SCHEMA, "write")
      .then(() => undefined)
      .catch((err) => {
        schemaReady = null;
        throw err;
      });
  }
  await schemaReady;
  return c;
}

/* ────────────────────────────────────────────────────────────
 * Tipos
 * ──────────────────────────────────────────────────────────── */

export type AnalysisMode = "upload" | "create";
export type AnalysisStatus =
  | "analyzing"
  | "diagnosed"
  | "failed"
  | "paid"
  | "generating"
  | "generated";

export interface AnalysisRecord {
  id: string;
  createdAt: number;
  updatedAt: number;
  mode: AnalysisMode;
  status: AnalysisStatus;
  targetRole: string | null;
  jobDescription: string | null;
  sourceName: string | null;
  inputText: string;
  profile: Profile | null;
  stats: ResumeStats | null;
  diagnosis: Diagnosis | null;
  resume: Resume | null;
  paidAt: number | null;
  paymentProvider: string | null;
  paymentRef: string | null;
  amountCents: number | null;
  currency: string | null;
  customerEmail: string | null;
  generationStartedAt: number | null;
  error: string | null;
  demo: boolean;
}

function parseJson<T>(value: unknown): T | null {
  if (typeof value !== "string" || !value) return null;
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
}

function num(value: unknown): number | null {
  if (value === null || value === undefined) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function str(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

function toRecord(row: Row): AnalysisRecord {
  return {
    id: String(row.id),
    createdAt: Number(row.created_at),
    updatedAt: Number(row.updated_at),
    mode: row.mode as AnalysisMode,
    status: row.status as AnalysisStatus,
    targetRole: str(row.target_role),
    jobDescription: str(row.job_description),
    sourceName: str(row.source_name),
    inputText: String(row.input_text ?? ""),
    profile: parseJson<Profile>(row.profile_json),
    stats: parseJson<ResumeStats>(row.stats_json),
    diagnosis: parseJson<Diagnosis>(row.diagnosis_json),
    resume: parseJson<Resume>(row.resume_json),
    paidAt: num(row.paid_at),
    paymentProvider: str(row.payment_provider),
    paymentRef: str(row.payment_ref),
    amountCents: num(row.amount_cents),
    currency: str(row.currency),
    customerEmail: str(row.customer_email),
    generationStartedAt: num(row.generation_started_at),
    error: str(row.error),
    demo: Number(row.demo) === 1,
  };
}

/* ────────────────────────────────────────────────────────────
 * Repositório
 * ──────────────────────────────────────────────────────────── */

export async function createAnalysis(input: {
  id: string;
  mode: AnalysisMode;
  targetRole: string | null;
  jobDescription: string | null;
  sourceName: string | null;
  inputText: string;
  profile: Profile | null;
  stats: ResumeStats | null;
  demo: boolean;
}): Promise<void> {
  const c = await db();
  const now = Date.now();
  await c.execute({
    sql: `INSERT INTO analyses (id, created_at, updated_at, mode, status, target_role, job_description, source_name, input_text, profile_json, stats_json, demo)
          VALUES (?, ?, ?, ?, 'analyzing', ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      input.id,
      now,
      now,
      input.mode,
      input.targetRole,
      input.jobDescription,
      input.sourceName,
      input.inputText,
      input.profile ? JSON.stringify(input.profile) : null,
      input.stats ? JSON.stringify(input.stats) : null,
      input.demo ? 1 : 0,
    ],
  });
}

export async function getAnalysis(id: string): Promise<AnalysisRecord | null> {
  if (!/^[A-Za-z0-9_-]{10,40}$/.test(id)) return null;
  const c = await db();
  const res = await c.execute({ sql: `SELECT * FROM analyses WHERE id = ?`, args: [id] });
  const row = res.rows[0];
  return row ? toRecord(row) : null;
}

export async function saveDiagnosis(id: string, diagnosis: Diagnosis): Promise<void> {
  const c = await db();
  await c.execute({
    sql: `UPDATE analyses SET diagnosis_json = ?, status = CASE WHEN paid_at IS NULL THEN 'diagnosed' ELSE 'paid' END, error = NULL, updated_at = ? WHERE id = ?`,
    args: [JSON.stringify(diagnosis), Date.now(), id],
  });
}

export async function markFailed(id: string, error: string): Promise<void> {
  const c = await db();
  await c.execute({
    sql: `UPDATE analyses SET status = 'failed', error = ?, updated_at = ? WHERE id = ? AND status = 'analyzing'`,
    args: [error.slice(0, 500), Date.now(), id],
  });
}

/** Marca como pago. Idempotente: chamadas repetidas (webhook + retorno) não duplicam nada. */
export async function markPaid(
  id: string,
  payment: {
    provider: string;
    ref: string;
    amountCents: number | null;
    currency: string | null;
    email: string | null;
  },
): Promise<boolean> {
  const c = await db();
  const now = Date.now();
  const res = await c.execute({
    sql: `UPDATE analyses SET
            paid_at = COALESCE(paid_at, ?),
            status = CASE WHEN status IN ('diagnosed', 'failed') THEN 'paid' ELSE status END,
            payment_provider = COALESCE(payment_provider, ?),
            payment_ref = COALESCE(payment_ref, ?),
            amount_cents = COALESCE(amount_cents, ?),
            currency = COALESCE(currency, ?),
            customer_email = COALESCE(customer_email, ?),
            updated_at = ?
          WHERE id = ?`,
    args: [
      now,
      payment.provider,
      payment.ref,
      payment.amountCents,
      payment.currency,
      payment.email,
      now,
      id,
    ],
  });
  return res.rowsAffected > 0;
}

const GENERATION_STALE_MS = 6 * 60 * 1000;

/**
 * Reserva a geração do currículo (trava otimista). Retorna true se este
 * processo ganhou o direito de gerar.
 */
export async function claimGeneration(id: string): Promise<boolean> {
  const c = await db();
  const now = Date.now();
  const res = await c.execute({
    sql: `UPDATE analyses SET status = 'generating', generation_started_at = ?, error = NULL, updated_at = ?
          WHERE id = ? AND paid_at IS NOT NULL AND diagnosis_json IS NOT NULL
            AND (status = 'paid' OR (status = 'generating' AND (generation_started_at IS NULL OR generation_started_at < ?)))`,
    args: [now, now, id, now - GENERATION_STALE_MS],
  });
  return res.rowsAffected > 0;
}

export async function saveResume(id: string, resume: Resume): Promise<void> {
  const c = await db();
  await c.execute({
    sql: `UPDATE analyses SET resume_json = ?, status = 'generated', error = NULL, updated_at = ? WHERE id = ?`,
    args: [JSON.stringify(resume), Date.now(), id],
  });
}

/** Atualiza o currículo editado pelo usuário (apenas após geração). */
export async function updateResume(id: string, resume: Resume): Promise<boolean> {
  const c = await db();
  const res = await c.execute({
    sql: `UPDATE analyses SET resume_json = ?, updated_at = ? WHERE id = ? AND status = 'generated' AND paid_at IS NOT NULL`,
    args: [JSON.stringify(resume), Date.now(), id],
  });
  return res.rowsAffected > 0;
}

export async function releaseGeneration(id: string, error: string): Promise<void> {
  const c = await db();
  await c.execute({
    sql: `UPDATE analyses SET status = 'paid', error = ?, updated_at = ? WHERE id = ? AND status = 'generating'`,
    args: [error.slice(0, 500), Date.now(), id],
  });
}

export async function deleteAnalysis(id: string): Promise<void> {
  const c = await db();
  await c.batch(
    [
      { sql: `DELETE FROM payments WHERE analysis_id = ?`, args: [id] },
      { sql: `DELETE FROM analyses WHERE id = ?`, args: [id] },
    ],
    "write",
  );
}

export async function upsertPayment(p: {
  id: string;
  analysisId: string;
  provider: string;
  status: string;
  amountCents: number | null;
  currency: string | null;
}): Promise<void> {
  const c = await db();
  const now = Date.now();
  const args: InValue[] = [p.id, p.analysisId, p.provider, p.status, p.amountCents, p.currency, now, now];
  await c.execute({
    sql: `INSERT INTO payments (id, analysis_id, provider, status, amount_cents, currency, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(id) DO UPDATE SET status = excluded.status, amount_cents = excluded.amount_cents,
            currency = excluded.currency, updated_at = excluded.updated_at`,
    args,
  });
}

/** Rotina de retenção (LGPD): remove dados antigos. Retorna quantos registros saíram. */
export async function purgeExpired(opts: { unpaidDays: number; paidDays: number }): Promise<number> {
  const c = await db();
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;
  const unpaidCutoff = now - opts.unpaidDays * day;
  const paidCutoff = now - opts.paidDays * day;
  const res = await c.batch(
    [
      {
        sql: `DELETE FROM payments WHERE analysis_id IN (
                SELECT id FROM analyses WHERE (paid_at IS NULL AND created_at < ?) OR (paid_at IS NOT NULL AND created_at < ?))`,
        args: [unpaidCutoff, paidCutoff],
      },
      {
        sql: `DELETE FROM analyses WHERE (paid_at IS NULL AND created_at < ?) OR (paid_at IS NOT NULL AND created_at < ?)`,
        args: [unpaidCutoff, paidCutoff],
      },
    ],
    "write",
  );
  return res[1]?.rowsAffected ?? 0;
}
