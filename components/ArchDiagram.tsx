'use client'

import type { Lang } from '@/lib/i18n'

interface ArchDiagramProps {
  lang: Lang
}

const labels = {
  en: {
    title: 'Architecture Overview',
    subtitle: 'How the seven subsystems connect to form a unified runtime',
    user: 'User Input',
    queryEngine: 'QueryEngine',
    queryDesc: 'Message loop & compaction',
    toolSystem: 'Tool System',
    toolDesc: 'buildTool() + ToolSearch',
    agentSystem: 'Agent System',
    agentDesc: 'AsyncLocalStorage isolation',
    coordinator: 'Coordinator',
    coordDesc: 'Multi-agent dispatch',
    contextMgr: 'Context Manager',
    contextDesc: 'Three-tier compaction',
    permissions: 'Permissions',
    permDesc: 'Classifier racing',
    memory: 'Memory',
    memDesc: 'DreamTask consolidation',
    costTracker: 'Cost Tracker',
    costDesc: 'Recursive attribution',
    api: 'Anthropic API',
    apiDesc: 'Cache-optimized calls',
    forkCache: 'Prompt Cache',
    forkDesc: 'Fork prefix sharing',
  },
  zh: {
    title: '架构总览',
    subtitle: '七个子系统如何连接形成统一运行时',
    user: '用户输入',
    queryEngine: '查询引擎',
    queryDesc: '消息循环与压缩',
    toolSystem: '工具系统',
    toolDesc: 'buildTool() + ToolSearch',
    agentSystem: '智能体系统',
    agentDesc: 'AsyncLocalStorage 隔离',
    coordinator: '协调器',
    coordDesc: '多智能体调度',
    contextMgr: '上下文管理',
    contextDesc: '三级压缩',
    permissions: '权限系统',
    permDesc: '分类器竞赛',
    memory: '记忆系统',
    memDesc: 'DreamTask 整合',
    costTracker: '成本追踪',
    costDesc: '递归归因',
    api: 'Anthropic API',
    apiDesc: '缓存优化调用',
    forkCache: 'Prompt 缓存',
    forkDesc: 'Fork 前缀共享',
  },
}

function Box({ x, y, width, height, label, desc, color = 'var(--accent-primary)', glow = false }: {
  x: number; y: number; width: number; height: number
  label: string; desc: string; color?: string; glow?: boolean
}) {
  return (
    <g>
      <rect
        x={x} y={y} width={width} height={height}
        rx="8" ry="8"
        fill="var(--bg-card)"
        stroke={color}
        strokeWidth={glow ? "2" : "1"}
        opacity={glow ? 1 : 0.8}
      />
      {glow && (
        <rect
          x={x} y={y} width={width} height={height}
          rx="8" ry="8"
          fill="none"
          stroke={color}
          strokeWidth="1"
          opacity="0.3"
          filter="url(#glow)"
        />
      )}
      <text x={x + width/2} y={y + height/2 - 6} textAnchor="middle" fill="var(--text-primary)" fontSize="12" fontWeight="600" fontFamily="Inter, sans-serif">
        {label}
      </text>
      <text x={x + width/2} y={y + height/2 + 10} textAnchor="middle" fill="var(--text-tertiary)" fontSize="9" fontFamily="Inter, sans-serif">
        {desc}
      </text>
    </g>
  )
}

function Arrow({ x1, y1, x2, y2, dashed = false }: {
  x1: number; y1: number; x2: number; y2: number; dashed?: boolean
}) {
  return (
    <line
      x1={x1} y1={y1} x2={x2} y2={y2}
      stroke="var(--border-glow)"
      strokeWidth="1.5"
      strokeDasharray={dashed ? "4 4" : "none"}
      markerEnd="url(#arrowhead)"
      opacity="0.6"
    />
  )
}

export default function ArchDiagram({ lang }: ArchDiagramProps) {
  const t = labels[lang]

  return (
    <div style={{
      margin: '48px 0',
      padding: '32px',
      background: 'var(--bg-card)',
      border: '1px solid var(--border-primary)',
      borderRadius: 'var(--radius-lg)',
    }}>
      <div style={{ textAlign: 'center', marginBottom: '24px' }}>
        <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '8px' }}>{t.title}</h3>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-tertiary)' }}>{t.subtitle}</p>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <svg viewBox="0 0 700 420" style={{ width: '100%', maxWidth: '700px', margin: '0 auto', display: 'block' }}>
          <defs>
            <marker id="arrowhead" markerWidth="8" markerHeight="6" refX="8" refY="3" orient="auto">
              <polygon points="0 0, 8 3, 0 6" fill="var(--accent-primary)" opacity="0.6" />
            </marker>
            <filter id="glow">
              <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>

          {/* User Input */}
          <Box x={280} y={10} width={140} height={40} label={t.user} desc="" color="var(--accent-emerald)" glow />

          {/* QueryEngine - center */}
          <Box x={250} y={80} width={200} height={50} label={t.queryEngine} desc={t.queryDesc} color="var(--accent-primary)" glow />

          {/* Row 2: Tool System, Agent System, Coordinator */}
          <Box x={30} y={170} width={170} height={50} label={t.toolSystem} desc={t.toolDesc} color="var(--accent-cyan)" />
          <Box x={265} y={170} width={170} height={50} label={t.agentSystem} desc={t.agentDesc} color="var(--accent-primary)" />
          <Box x={500} y={170} width={170} height={50} label={t.coordinator} desc={t.coordDesc} color="var(--accent-amber)" />

          {/* Row 3: Context, Permissions, Memory, Cost */}
          <Box x={10} y={270} width={150} height={50} label={t.contextMgr} desc={t.contextDesc} color="var(--accent-rose)" />
          <Box x={185} y={270} width={150} height={50} label={t.permissions} desc={t.permDesc} color="var(--accent-amber)" />
          <Box x={360} y={270} width={150} height={50} label={t.memory} desc={t.memDesc} color="var(--accent-emerald)" />
          <Box x={535} y={270} width={150} height={50} label={t.costTracker} desc={t.costDesc} color="var(--accent-cyan)" />

          {/* Bottom: API + Cache */}
          <Box x={180} y={365} width={170} height={45} label={t.api} desc={t.apiDesc} color="var(--accent-primary)" glow />
          <Box x={400} y={365} width={150} height={45} label={t.forkCache} desc={t.forkDesc} color="var(--accent-emerald)" />

          {/* Arrows: User → QueryEngine */}
          <Arrow x1={350} y1={50} x2={350} y2={78} />

          {/* QueryEngine → Row 2 */}
          <Arrow x1={300} y1={130} x2={140} y2={168} />
          <Arrow x1={350} y1={130} x2={350} y2={168} />
          <Arrow x1={400} y1={130} x2={560} y2={168} />

          {/* Row 2 → Row 3 */}
          <Arrow x1={90} y1={220} x2={75} y2={268} />
          <Arrow x1={140} y1={220} x2={240} y2={268} />
          <Arrow x1={350} y1={220} x2={420} y2={268} />
          <Arrow x1={585} y1={220} x2={610} y2={268} />

          {/* Agent ↔ Coordinator */}
          <Arrow x1={435} y1={195} x2={498} y2={195} />

          {/* Row 3 → API */}
          <Arrow x1={85} y1={320} x2={220} y2={363} />
          <Arrow x1={260} y1={320} x2={260} y2={363} />
          <Arrow x1={435} y1={320} x2={350} y2={363} />
          <Arrow x1={610} y1={320} x2={350} y2={363} dashed />

          {/* API ↔ Cache */}
          <Arrow x1={350} y1={387} x2={398} y2={387} />
        </svg>
      </div>
    </div>
  )
}
