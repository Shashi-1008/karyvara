"use client";

import { useMemo, useState } from "react";

export type GraphNode = {
  id: string;
  label: string;
  cluster: "agents" | "brain" | "projects" | "leads";
  detail: string;
};

const CLUSTERS = {
  agents: { color: "#2dd4bf", title: "AGENTS", angle: 205 },
  brain: { color: "#e8b4a0", title: "BRAIN", angle: 325 },
  projects: { color: "#a8c8ec", title: "PROJECTS", angle: 35 },
  leads: { color: "#e8d28a", title: "LEADS", angle: 145 },
} as const;

const CENTER = { x: 450, y: 275 };
const HUB_RADIUS = 118;

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function seeded(seed: number): number {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
}

function shortLabel(label: string): string {
  const clean = label.replace(/^Example: /, "");
  return clean.length > 18 ? `${clean.slice(0, 17)}...` : clean;
}

export function BrainGraph({ nodes }: { nodes: GraphNode[] }) {
  const [selected, setSelected] = useState<GraphNode | null>(null);
  const [hovered, setHovered] = useState<GraphNode | null>(null);
  const [mouse, setMouse] = useState<{ x: number; y: number } | null>(null);

  const particles = useMemo(() => {
    const colors = ["#f3e5c3", "#2dd4bf", "#e8b4a0", "#a8c8ec", "#e8d28a", "#ffffff"];
    return Array.from({ length: 260 }, (_, i) => {
      const angle = seeded(i + 1) * Math.PI * 2;
      const radius = Math.pow(seeded(i + 500), 0.55) * 72;
      return {
        id: i,
        x: round2(CENTER.x + Math.cos(angle) * radius),
        y: round2(CENTER.y + Math.sin(angle) * radius * 0.88),
        r: round2(0.7 + seeded(i + 900) * 1.7),
        color: colors[i % colors.length],
        opacity: round2(0.25 + seeded(i + 1300) * 0.75),
      };
    });
  }, []);

  const parallax = mouse
    ? { x: round2(((mouse.x - CENTER.x) / CENTER.x) * 10), y: round2(((mouse.y - CENTER.y) / CENTER.y) * 8) }
    : { x: 0, y: 0 };

  const hubs = useMemo(
    () =>
      Object.entries(CLUSTERS).map(([key, cluster]) => {
        const angle = (cluster.angle * Math.PI) / 180;
        return {
          key,
          ...cluster,
          x: round2(CENTER.x + Math.cos(angle) * HUB_RADIUS),
          y: round2(CENTER.y + Math.sin(angle) * HUB_RADIUS * 0.88),
          labelX: round2(CENTER.x + Math.cos(angle) * 405),
          labelY: round2(CENTER.y + Math.sin(angle) * 405 * 0.88),
          rotate: cluster.angle + 90,
        };
      }),
    [],
  );

  const placed = useMemo(() => {
    const byCluster = new Map<string, GraphNode[]>();
    for (const node of nodes) {
      const list = byCluster.get(node.cluster) ?? [];
      list.push(node);
      byCluster.set(node.cluster, list);
    }
    const result: Array<{
      node: GraphNode;
      x: number;
      y: number;
      parentX: number;
      parentY: number;
      color: string;
    }> = [];
    for (const [key, siblings] of byCluster.entries()) {
      const cluster = CLUSTERS[key as keyof typeof CLUSTERS];
      const hubAngle = (cluster.angle * Math.PI) / 180;
      const hubX = CENTER.x + Math.cos(hubAngle) * HUB_RADIUS;
      const hubY = CENTER.y + Math.sin(hubAngle) * HUB_RADIUS * 0.88;
      const branchCount = siblings.length > 8 ? 4 : siblings.length > 3 ? 3 : Math.max(1, siblings.length);
      const branchLast = new Map<number, { x: number; y: number }>();
      siblings.forEach((node, index) => {
        const branch = index % branchCount;
        const step = Math.floor(index / branchCount) + 1;
        const spread = branchCount === 1 ? 0 : (branch / (branchCount - 1) - 0.5) * 64;
        const angle = ((cluster.angle + spread + (seeded(index + key.length * 77) - 0.5) * 10) * Math.PI) / 180;
        const distance = HUB_RADIUS + step * 58;
        let x = CENTER.x + Math.cos(angle) * distance;
        let y = CENTER.y + Math.sin(angle) * distance * 0.88;
        if (mouse) {
          const dx = x - mouse.x;
          const dy = y - mouse.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 42 && dist < 150) {
            const force = ((150 - dist) / 150) * 14;
            x -= (dx / dist) * force;
            y -= (dy / dist) * force;
          }
        }
        x = round2(x);
        y = round2(y);
        const parent = branchLast.get(branch) ?? { x: hubX, y: hubY };
        result.push({ node, x, y, parentX: parent.x, parentY: parent.y, color: cluster.color });
        branchLast.set(branch, { x, y });
      });
    }
    return result;
  }, [nodes, mouse]);

  const active = hovered ?? selected;

  return (
    <div>
      <svg
        viewBox="0 0 900 550"
        role="img"
        aria-label="Company Brain constellation"
        className="w-full cursor-crosshair"
        onMouseMove={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          setMouse({
            x: round2(((event.clientX - rect.left) / rect.width) * 900),
            y: round2(((event.clientY - rect.top) / rect.height) * 550),
          });
        }}
        onMouseLeave={() => setMouse(null)}
      >
        <defs>
          <radialGradient id="brainNebula" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#f3e5c3" stopOpacity="0.22" />
            <stop offset="55%" stopColor="#2dd4bf" stopOpacity="0.07" />
            <stop offset="100%" stopColor="#2dd4bf" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx={CENTER.x} cy={CENTER.y} r="105" fill="url(#brainNebula)" />
        {hubs.map((hub) => (
          <line key={`hub-line-${hub.key}`} x1={CENTER.x} y1={CENTER.y} x2={hub.x} y2={hub.y} stroke="#f3e5c3" strokeOpacity="0.28" strokeDasharray="2 5" />
        ))}
        {placed.map(({ node, x, y, parentX, parentY, color }) => (
          <line key={`line-${node.id}`} x1={parentX} y1={parentY} x2={x} y2={y} stroke={active?.id === node.id ? color : "#e9e2cf"} strokeOpacity={active?.id === node.id ? 0.9 : 0.34} strokeWidth={active?.id === node.id ? 1.6 : 1} />
        ))}
        <g style={{ transform: `translate(${parallax.x}px, ${parallax.y}px)`, transition: "transform 180ms ease-out" }}>
          {particles.map((particle) => (
            <circle key={particle.id} cx={particle.x} cy={particle.y} r={particle.r} fill={particle.color} fillOpacity={particle.opacity} />
          ))}
        </g>
        <circle cx={CENTER.x} cy={CENTER.y} r="4" fill="#fff7df" />
        <text x={CENTER.x} y={CENTER.y + 96} textAnchor="middle" fill="#e9e2cf" fontSize="11" letterSpacing="3">
          NISHU · NODE ZERO
        </text>
        {hubs.map((hub) => (
          <g key={hub.key}>
            <circle cx={hub.x} cy={hub.y} r="17" fill="#101418" stroke={hub.color} strokeOpacity="0.85" />
            <circle cx={hub.x} cy={hub.y} r="4" fill={hub.color} />
            <text
              x={hub.labelX}
              y={hub.labelY}
              textAnchor="middle"
              fill="#e9e2cf"
              fillOpacity="0.82"
              fontSize="15"
              letterSpacing="5"
              transform={`rotate(${hub.rotate} ${hub.labelX} ${hub.labelY})`}
            >
              {hub.title}
            </text>
          </g>
        ))}
        {placed.map(({ node, x, y, color }) => (
          <g
            key={node.id}
            onClick={() => setSelected(node)}
            onMouseEnter={() => setHovered(node)}
            onMouseLeave={() => setHovered(null)}
            className="cursor-pointer"
          >
            <circle cx={x} cy={y} r="14" fill="transparent" />
            <circle cx={x} cy={y} style={{ transition: "cx 160ms ease-out, cy 160ms ease-out" }} r={active?.id === node.id ? 5.5 : 3.4} fill={active?.id === node.id ? color : "#f3e5c3"} stroke={active?.id === node.id ? "#ffffff" : "none"} strokeWidth="1.2" />
            {active?.id === node.id ? (
              <text x={x} y={y - 14} textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="600">
                {shortLabel(node.label)}
              </text>
            ) : null}
          </g>
        ))}
      </svg>
      <div className="mt-2 rounded-2xl border border-line bg-ink-950/50 p-4 text-sm" aria-live="polite">
        {active ? (
          <>
            <p className="font-semibold text-paper">{active.label}</p>
            <p className="mt-1 text-muted">{active.detail}</p>
          </>
        ) : (
          <p className="text-muted">Hover or select any star. Agents, rules, projects and leads branch from Nishu, the company knowledge base.</p>
        )}
      </div>
    </div>
  );
}
