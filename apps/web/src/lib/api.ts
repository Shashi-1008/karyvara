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
  tasks_in_progress: number;
  tasks_done: number;
  leads_new: number;
  leads_qualified: number;
};

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

async function authHeaders(): Promise<Record<string, string>> {
  try {
    const { cookies } = await import("next/headers");
    const token = (await cookies()).get("karyvara_token")?.value;
    return token ? { Authorization: `Bearer ${token}` } : {};
  } catch {
    return {};
  }
}

async function getJson<T>(path: string): Promise<T | null> {
  try {
    const response = await fetch(`${API_URL}${path}`, { cache: "no-store", headers: await authHeaders() });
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

export type ProjectTask = {
  id: string;
  title: string;
  description: string;
  phase: string;
  status: string;
  definition_of_done: string;
  position: number;
  assignee_agent_id: string | null;
  blocked_reason: string | null;
  deliverable: string;
  review_feedback: string;
};

export type Project = {
  id: string;
  name: string;
  client_name: string | null;
  status: string;
  budget_limit_usd: number;
  budget_spent_usd: number;
  created_at: string;
};

export type ProjectDetail = Project & { tasks: ProjectTask[] };

export function getProjects(): Promise<Project[] | null> {
  return getJson<Project[]>("/projects");
}

export function getProject(id: string): Promise<ProjectDetail | null> {
  return getJson<ProjectDetail>(`/projects/${id}`);
}

export type BrainItem = {
  id: string;
  title: string;
  body: string;
  kind: string;
  visibility: string;
  department: string | null;
  created_at: string;
};

export type AuditEntry = {
  id: string;
  actor: string;
  action: string;
  detail: string;
  entity_type: string | null;
  created_at: string;
};

export function getBrain(): Promise<BrainItem[] | null> {
  return getJson<BrainItem[]>("/brain");
}

export function getAudit(): Promise<AuditEntry[] | null> {
  return getJson<AuditEntry[]>("/audit");
}

export type Lead = {
  id: string;
  company_name: string;
  contact_name: string | null;
  contact_role: string | null;
  source: string;
  industry: string;
  status: string;
  score: number | null;
  notes: string;
  next_action: string | null;
  converted_project_id: string | null;
  created_at: string;
};

export function getLeads(): Promise<Lead[] | null> {
  return getJson<Lead[]>("/leads");
}


export type Booking = {
  id: string;
  customer_name: string;
  customer_phone: string | null;
  service: string;
  industry: string;
  starts_at: string;
  duration_minutes: number;
  status: string;
  reminder_sent: boolean;
  notes: string;
  created_at: string;
};

export function getBookings(): Promise<Booking[] | null> {
  return getJson<Booking[]>("/bookings");
}
