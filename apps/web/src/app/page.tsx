import { DecisionCard } from "@/components/decision-card";
import { GlassPanel } from "@/components/glass-panel";
import { IntentBar } from "@/components/intent-bar";
import { PresenceOrb, type AgentState } from "@/components/presence-orb";

const team: { name: string; role: string; initials: string; state: AgentState }[] = [
  { name: "Shashi", role: "Head", initials: "SH", state: "live" },
  { name: "Nishu", role: "Chief of Staff", initials: "NI", state: "live" },
  { name: "Sales", role: "Business Development", initials: "BD", state: "idle" },
  { name: "Product", role: "Business Analyst", initials: "PA", state: "idle" },
  { name: "Architect", role: "Solution Architect", initials: "SA", state: "idle" },
  { name: "Design", role: "UI/UX Designer", initials: "UX", state: "idle" },
  { name: "Frontend", role: "Frontend Developer", initials: "FE", state: "idle" },
  { name: "Backend", role: "Backend Developer", initials: "BE", state: "idle" },
  { name: "AI/ML", role: "AI/ML Engineer", initials: "AI", state: "idle" },
  { name: "QA", role: "QA / Tester", initials: "QA", state: "verified" },
  { name: "DevOps", role: "DevOps", initials: "DO", state: "idle" },
  { name: "Security", role: "Security Reviewer", initials: "SE", state: "idle" },
];

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-10 px-6 py-14">
      <header className="text-center">
        <p className="text-xs font-semibold tracking-[0.3em] text-live uppercase">
          Karyvara by TAG
        </p>
        <h1 className="mt-3 text-5xl font-semibold tracking-tight text-paper">
          One head. Many minds.
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-muted">
          Your AI company team, under your command. Scope document in,
          approved final product out.
        </p>
      </header>

      <IntentBar />

      <GlassPanel className="p-6">
        <h2 className="text-sm font-semibold tracking-[0.18em] text-muted uppercase">
          The company
        </h2>
        <ul className="mt-5 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
          {team.map((member) => (
            <li key={member.name} className="flex items-center gap-3">
              <PresenceOrb
                initials={member.initials}
                state={member.state}
                label={member.name + ", " + member.role}
              />
              <span>
                <span className="block text-sm font-medium text-paper">
                  {member.name}
                </span>
                <span className="block text-xs text-faint">{member.role}</span>
              </span>
            </li>
          ))}
        </ul>
      </GlassPanel>

      <DecisionCard
        title="Example decision: approve the Sprint 1 plan"
        why="This is a labelled example card showing how approvals will work. Real decisions will arrive here with evidence from your agents."
        cost="$0"
        risk="Low"
        confidence={92}
        recommendation="Nishu recommends approving — design system first, then data model."
      />

      <footer className="pb-4 text-center text-xs text-faint">
        Sprint 1 in progress. Agents do not yet execute real work; every
        external action will need the Head&apos;s approval.
      </footer>
    </main>
  );
}
