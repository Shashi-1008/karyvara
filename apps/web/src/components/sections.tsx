import { BookingActions } from "@/components/booking-actions";
import { BookingAdd } from "@/components/booking-add";
import { connection } from "next/server";
import { DecisionCard } from "@/components/decision-card";
import { GlassPanel } from "@/components/glass-panel";
import { TaskActions } from "@/components/task-actions";
import { BrainAdd } from "@/components/brain-add";
import { BrainGraph, type GraphNode } from "@/components/brain-graph";
import { AgentAdd } from "@/components/agent-add";
import { LeadAdd } from "@/components/lead-add";
import { LeadActions } from "@/components/lead-actions";
import { PresenceOrb } from "@/components/presence-orb";
import {

  getAgents,
  getApprovals,
  getAudit,
  getBookings,
  getBrain,
  getBrief,
  getLeads,
  getProject,
  getProjects,
} from "@/lib/api";


function initials(name: string): string {
  return name
    .split(/[\s/]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export async function CompanySection() {
  await connection();
  const [agents, brief] = await Promise.all([getAgents(), getBrief()]);
  const apiOnline = agents !== null && brief !== null;

  return (
    <>
      <p className="text-center text-sm text-faint">
        {apiOnline
          ? `${brief.workspace} workspace · ${brief.agents_total} agents · ${brief.agents_live} live · ${brief.approvals_pending} decisions waiting`
          : "API offline — start it with: cd apps/api && uv run uvicorn app.main:app --port 8000"}
      </p>
      <GlassPanel className="p-6">
        <h2 className="text-xs font-semibold tracking-[0.3em] text-muted uppercase">
          The company
        </h2>
        {apiOnline ? (
          <ul className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <li className="flex items-center gap-3">
              <PresenceOrb initials="SH" state="live" label="Shashi, Head, live" />
              <div>
                <p className="text-sm font-medium text-paper">Shashi</p>
                <p className="text-xs text-faint">Head</p>
              </div>
            </li>
            {agents.map((agent) => (
              <li key={agent.id} className="flex items-center gap-3">
                <PresenceOrb
                  initials={initials(agent.name)}
                  state={agent.state}
                  label={`${agent.name}, ${agent.role}, ${agent.state}`}
                />
                <div>
                  <p className="text-sm font-medium text-paper">{agent.name}</p>
                  <p className="text-xs text-faint">{agent.role}</p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-sm text-muted">
            The company roster loads from PostgreSQL through the API. Start the
            API and refresh — no fake data is shown here.
          </p>
        )}
        {apiOnline ? <AgentAdd /> : null}
      </GlassPanel>
    </>
  );
}

function BudgetBar({ spent, limit }: { spent: number; limit: number }) {
  const percent = limit > 0 ? Math.min(100, Math.round((spent / limit) * 100)) : 0;
  const remaining = Math.max(0, limit - spent);
  const barClass = percent >= 90 ? "bg-risk" : percent >= 70 ? "bg-decision" : "bg-live";
  const money = (value: number) => `$${value.toFixed(2)}`;
  return (
    <div className="mt-5 rounded-2xl border border-line bg-ink-950/50 p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-xs font-semibold tracking-[0.25em] text-muted uppercase">Budget guardrail</p>
        <p className="text-sm text-paper tabular-nums">
          {money(spent)} <span className="text-faint">of</span> {money(limit)}
          <span className="ml-2 text-muted">{percent}% used</span>
        </p>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-ink-700" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label="Budget used">
        <div className={`h-full rounded-full transition-all ${barClass}`} style={{ width: `${percent}%` }} />
      </div>
      <p className="mt-2 text-xs text-muted">
        {money(remaining)} remaining. Agent-run costs record here; spending past the limit needs your approval.
      </p>
    </div>
  );
}

export async function ProjectsSection() {
  await connection();
  const projects = await getProjects();
  if (!projects || projects.length === 0) return null;
  const details = await Promise.all(projects.map((project) => getProject(project.id)));
  return (
    <div className="flex flex-col gap-6">
      {details.map((project) =>
        project ? (
          <GlassPanel key={project.id} className="p-6">
            <p className="text-xs font-semibold tracking-[0.3em] text-live uppercase">
              Project · {project.status.replaceAll("_", " ")}
            </p>
            <h2 className="mt-3 text-xl font-semibold text-paper">{project.name}</h2>
            {project.client_name && project.client_name !== project.name ? (
              <p className="mt-1 text-sm text-muted">{project.client_name}</p>
            ) : null}
            <BudgetBar spent={project.budget_spent_usd} limit={project.budget_limit_usd} />
            <ol className="mt-5 flex flex-col gap-3">
              {project.tasks.map((task) => (
                <li key={task.id} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm">
                  <span className="w-6 shrink-0 text-faint tabular-nums">{task.position}</span>
                  <span className="w-24 shrink-0 text-xs tracking-widest text-muted uppercase">
                    {task.phase}
                  </span>
                  <span className="text-paper">{task.title}</span>
                  {task.status === "in_progress" || task.status === "blocked" || task.status === "in_review" ? (
                    <TaskActions taskId={task.id} status={task.status} />
                  ) : (
                    <span className="ml-auto shrink-0 text-xs text-faint">
                      {task.status.replaceAll("_", " ")}
                    </span>
                  )}
                  {task.status === "blocked" && task.blocked_reason ? (
                    <span className="w-full pl-10 text-xs text-decision">Blocked: {task.blocked_reason}</span>
                  ) : null}
                  {task.deliverable ? (
                    <details className="w-full pl-10">
                      <summary className="cursor-pointer text-xs font-semibold tracking-widest text-live uppercase">Agent deliverable</summary>
                      <pre className="mt-2 max-h-96 overflow-auto rounded-xl border border-line bg-ink-950/60 p-4 text-xs leading-6 whitespace-pre-wrap text-muted">{task.deliverable}</pre>
                    </details>
                  ) : null}
                </li>
              ))}
            </ol>
          </GlassPanel>
        ) : null,
      )}
    </div>
  );
}

export async function BriefSection() {
  await connection();
  const brief = await getBrief();
  if (!brief) return null;
  const stats = [
    { label: "Done", value: brief.tasks_done },
    { label: "In progress", value: brief.tasks_in_progress },
    { label: "Blocked", value: brief.tasks_blocked },
    { label: "Needs you", value: brief.approvals_pending },
    { label: "New leads", value: brief.leads_new },
  ];
  return (
    <GlassPanel className="p-6">
      <p className="text-xs font-semibold tracking-[0.3em] text-live uppercase">
        Morning brief
      </p>
      <div className="mt-5 grid grid-cols-2 gap-6 sm:grid-cols-5">
        {stats.map((stat) => (
          <div key={stat.label}>
            <p className="text-3xl font-semibold text-paper tabular-nums">{stat.value}</p>
            <p className="mt-1 text-xs tracking-widest text-muted uppercase">{stat.label}</p>
          </div>
        ))}
      </div>
    </GlassPanel>
  );
}

export async function LeadsSection() {
  await connection();
  const leads = await getLeads();
  return (
    <GlassPanel className="p-6">
      <p className="text-xs font-semibold tracking-[0.3em] text-live uppercase">Leads</p>
      <h2 className="mt-2 text-xl font-semibold text-paper">Where work comes from</h2>
      {leads === null ? (
        <p className="mt-4 text-sm text-muted">Leads are offline. Start the API on port 8000 and refresh.</p>
      ) : leads.length === 0 ? (
        <p className="mt-4 text-sm text-muted">No leads yet. Add the first company TAG should win.</p>
      ) : (
        <ul className="mt-5 divide-y divide-line">
          {leads.map((lead) => (
            <li key={lead.id} className="flex flex-wrap items-center gap-3 py-4">
              <div className="min-w-0 flex-1">
                <p className="font-medium text-paper">{lead.company_name}</p>
                <p className="mt-0.5 text-xs text-muted">
                  {[lead.contact_name, lead.contact_role, lead.industry?.replaceAll("_", " "), lead.source.replaceAll("_", " ")].filter(Boolean).join(" · ")}
                  {lead.next_action ? ` · Next: ${lead.next_action}` : ""}
                </p>
              </div>
              {lead.score !== null ? (
                <span className="rounded-full border border-line px-3 py-1 text-xs font-semibold text-paper tabular-nums">{lead.score}</span>
              ) : null}
              <span className={`text-xs font-semibold tracking-widest uppercase ${lead.status === "converted" ? "text-verified" : "text-faint"}`}>{lead.status}</span>
              <LeadActions leadId={lead.id} status={lead.status} />
            </li>
          ))}
        </ul>
      )}
      <LeadAdd />
    </GlassPanel>
  );
}


export async function BrainGraphSection() {
  await connection();
  const [agents, brain, projects, leads] = await Promise.all([
    getAgents(),
    getBrain(),
    getProjects(),
    getLeads(),
  ]);
  if (!agents && !brain && !projects && !leads) return null;
  const nodes: GraphNode[] = [
    ...(agents ?? []).filter((agent) => agent.name !== "Nishu").map((agent) => ({
      id: `agent-${agent.id}`,
      label: agent.name,
      cluster: "agents" as const,
      detail: `${agent.role} - ${agent.department}.`,
    })),
    ...(brain ?? []).map((item) => ({
      id: `brain-${item.id}`,
      label: item.title,
      cluster: "brain" as const,
      detail: item.body,
    })),
    ...(projects ?? []).map((project) => ({
      id: `project-${project.id}`,
      label: project.name,
      cluster: "projects" as const,
      detail: `Status: ${project.status.replaceAll("_", " ")}. Budget $${project.budget_spent_usd.toFixed(2)} of $${project.budget_limit_usd.toFixed(2)}.`,
    })),
    ...(leads ?? []).map((lead) => ({
      id: `lead-${lead.id}`,
      label: lead.company_name,
      cluster: "leads" as const,
      detail: `Status: ${lead.status}. Score: ${lead.score ?? "not scored"}. Next: ${lead.next_action ?? "decide next action"}.`,
    })),
  ];
  return (
    <GlassPanel className="p-6">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-live">Company Brain</p>
      <h2 className="mt-2 text-2xl font-semibold tracking-tight text-paper">Everything connected, nothing from zero</h2>
      <p className="mt-2 text-sm text-muted">
        {nodes.length} connected nodes across agents, rules, projects and leads.
      </p>
      <div className="mt-4">
        <BrainGraph nodes={nodes} />
      </div>
    </GlassPanel>
  );
}

export async function BrainSection() {
  await connection();
  const brain = await getBrain();
  if (!brain || brain.length === 0) return null;
  return (
    <GlassPanel className="p-6">
      <p className="text-xs font-semibold tracking-[0.3em] text-live uppercase">
        The Brain
      </p>
      <h2 className="mt-3 text-xl font-semibold text-paper">Company memory</h2>
      <div className="mt-5 flex flex-col gap-5">
        {brain.map((item) => (
          <div key={item.id}>
            <div className="flex flex-wrap items-baseline gap-3">
              <h3 className="font-medium text-paper">{item.title}</h3>
              <span className="text-xs tracking-widest text-faint uppercase">
                {item.visibility}
                {item.department ? ` · ${item.department}` : ""}
              </span>
            </div>
            <p className="mt-1 text-sm leading-6 text-muted">{item.body}</p>
          </div>
        ))}
      </div>
      <BrainAdd />
    </GlassPanel>
  );
}

export async function AuditSection() {
  await connection();
  const audit = await getAudit();
  if (!audit || audit.length === 0) return null;
  return (
    <GlassPanel className="p-6">
      <p className="text-xs font-semibold tracking-[0.3em] text-live uppercase">
        Audit log
      </p>
      <h2 className="mt-3 text-xl font-semibold text-paper">Everything, recorded</h2>
      <ol className="mt-5 flex flex-col gap-3">
        {audit.map((entry) => (
          <li key={entry.id} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm">
            <span className="font-medium text-paper">{entry.actor}</span>
            <span className="text-xs tracking-widest text-muted uppercase">
              {entry.action.replaceAll("_", " ")}
            </span>
            <span className="text-muted">{entry.detail}</span>
          </li>
        ))}
      </ol>
    </GlassPanel>
  );
}

export async function DecisionsSection() {
  await connection();
  const approvals = await getApprovals();
  const pending = (approvals ?? []).filter((a) => a.status === "pending");
  if (pending.length === 0) {
    return (
      <DecisionCard
        title="Example decision: approve the Sprint 1 plan"
        why="No real decisions are waiting. This labelled example shows how approvals work when Nishu queues one."
        cost="$0"
        risk="Low"
        confidence={92}
        recommendation="Nishu recommends approving — design system first, then data model."
      />
    );
  }
  return (
    <div className="flex flex-col gap-6">
      {pending.map((approval) => (
        <DecisionCard
          key={approval.id}
          approvalId={approval.id}
          title={approval.title}
          why={approval.why}
          cost={`$${approval.cost_usd.toFixed(0)}`}
          risk={approval.risk}
          confidence={approval.confidence}
          recommendation={approval.recommendation}
        />
      ))}
    </div>
  );
}



export async function BookingsSection() {
  const bookings = await getBookings();
  return (
    <GlassPanel className="p-6">
      <p className="text-xs font-semibold tracking-[0.3em] text-live uppercase">Bookings</p>
      <h2 className="mt-2 text-2xl font-semibold text-paper">Appointments, without phone chaos</h2>
      {bookings === null ? (
        <p className="mt-4 text-sm text-muted">Bookings unavailable. Is the API running and are you logged in?</p>
      ) : bookings.length === 0 ? (
        <p className="mt-4 text-sm text-muted">No bookings yet. Book the first clinic or garage appointment below.</p>
      ) : (
        <ul className="mt-5 divide-y divide-line">
          {bookings.map((booking) => (
            <li key={booking.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div>
                <p className="font-medium text-paper">{booking.customer_name} · {booking.service}</p>
                <p className="mt-1 text-sm text-muted">
                  {new Date(booking.starts_at).toLocaleString()} · {booking.duration_minutes} min · {booking.industry}
                  {booking.customer_phone ? ` · ${booking.customer_phone}` : ""}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className={booking.status === "completed" ? "text-xs font-semibold uppercase tracking-widest text-verified" : booking.status === "cancelled" ? "text-xs font-semibold uppercase tracking-widest text-risk" : "text-xs font-semibold uppercase tracking-widest text-live"}>
                  {booking.status}
                </span>
                <BookingActions bookingId={booking.id} status={booking.status} />
              </div>
            </li>
          ))}
        </ul>
      )}
      <BookingAdd />
    </GlassPanel>
  );
}
