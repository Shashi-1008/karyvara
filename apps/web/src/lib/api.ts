/** Typed client for the Karyvara API. No mystery JSON. */

export type AgentState = "live" | "decision" | "verified" | "risk" | "idle";

export type Agent = {
  id: string;
  name: string;
  role: string;
  department: string;
  kind: string;
  state: AgentState;
  focus: string | null;
  skills: string[];
  tools: string[];
  budget_limit_usd: number;
  is_active: boolean;
};

export type Brief = {
  workspace: string;
  agents_total: number;
  agents_live: number;
  approvals_pending: number;
  projects_active: number;
  tasks_blocked: number;
};

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

async function getJson<T>(path: string): Promise<T | null> {
  try {
    const response = await fetch(`${API_URL}${path}`, { cache: "no-store" });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export function getAgents(): Promise<Agent[] | null> {
  return getJson<Agent[]>("/agents");
}

export function getBrief(): Promise<Brief | null> {
  return getJson<Brief>("/brief");
}

export type Approval = {
  id: string;
  kind: string;
  title: string;
  why: string;
  cost_usd: number;
  risk: string;
  confidence: number;
  recommendation: string;
  status: string;
  created_at: string;
};

export function getApprovals(): Promise<Approval[] | null> {
  return getJson<Approval[]>("/approvals");
}
