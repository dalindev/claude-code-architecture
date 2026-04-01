export type Lang = 'en' | 'zh'
export const languages: Lang[] = ['en', 'zh']
export const defaultLang: Lang = 'en'

type Content = {
  meta: { title: string; description: string }
  nav: { title: string; lang: string; sections: string[] }
  hero: {
    badge: string
    title: string
    subtitle: string
    stats: { label: string; value: string }[]
    cta: string
  }
  sections: {
    id: string
    title: string
    intro: string
    subsections: {
      title: string
      content: string
      code?: string
      callout?: { title: string; body: string }
      table?: { headers: string[]; rows: string[][] }
      bullets?: string[]
    }[]
  }[]
  footer: { text: string }
}

export const content: Record<Lang, Content> = {
  en: {
    meta: {
      title: 'Claude Code Architecture Deep Dive',
      description: 'World-class design decisions behind Anthropic\'s AI coding agent — 1,904 files of TypeScript brilliance',
    },
    nav: {
      title: 'Claude Code',
      lang: '中文',
      sections: ['Overview', 'Sub-Agents', 'Context', 'Tools', 'Memory', 'Coordinator', 'Extensibility', 'Cross-Cutting', 'Summary'],
    },
    hero: {
      badge: 'ARCHITECTURE DEEP DIVE',
      title: 'Claude Code',
      subtitle: 'World-class design decisions behind Anthropic\'s AI coding agent',
      stats: [
        { label: 'Source Files', value: '1,904' },
        { label: 'Subsystems', value: '7' },
        { label: 'Cache Savings', value: '10.2%' },
        { label: 'Language', value: 'TypeScript' },
      ],
      cta: 'Explore Architecture',
    },
    sections: [
      {
        id: 'overview',
        title: '1. Executive Overview',
        intro: 'Claude Code is not a thin wrapper around an LLM API. It is a full runtime environment with its own process model, memory system, permission framework, and multi-agent orchestration layer — all designed around one principle: maximize prompt cache hit rates while maintaining safety and isolation.',
        subsections: [
          {
            title: 'The Core Principle',
            content: 'Every design decision in Claude Code optimizes for one meta-goal: maximize prompt cache hit rates while maintaining safety and isolation. From fork-based context sharing to cache-stable tool ordering, the codebase is a masterclass in making LLM API calls as efficient as possible.',
            callout: { title: 'Key Insight', body: 'Claude Code is a complete runtime environment — process model, memory system, permission framework, and multi-agent orchestration — all optimized for prompt cache efficiency.' },
            table: {
              headers: ['Subsystem', 'Key Innovation', 'Impact'],
              rows: [
                ['Sub-Agent Architecture', 'AsyncLocalStorage isolation', 'Concurrent agents without interference'],
                ['Context Management', 'Three-tier compaction + restore', 'Never loses working context'],
                ['Tool System', 'Deferred loading via ToolSearch', 'Smaller prompts, on-demand discovery'],
                ['Memory System', 'Background Dream consolidation', 'Long-term learning, zero blocking'],
                ['Coordinator Mode', 'Fork-based cache sharing', '10%+ token savings'],
                ['Permission System', 'Speculative classifier racing', 'Faster approvals, same safety'],
                ['Cost Tracking', 'Recursive advisor attribution', 'Accurate nested billing'],
              ],
            },
          },
        ],
      },
      {
        id: 'subagents',
        title: '2. Sub-Agent Task System',
        intro: 'Claude Code\'s most impressive achievement is its polymorphic task system. Unlike other AI agents that spawn separate OS processes, Claude Code runs multiple concurrent agents within a single Node.js process, achieving isolation through AsyncLocalStorage.',
        subsections: [
          {
            title: 'Task Type Taxonomy',
            content: 'Every background operation is modeled as a Task with a unified interface. Five task types, each with a single-character ID prefix for efficient disk storage:',
            table: {
              headers: ['Task Type', 'Prefix', 'Purpose'],
              rows: [
                ['local_agent', 'a', 'Background sub-agent execution (workhorse)'],
                ['local_bash', 's', 'Long-running shell commands'],
                ['in_process_teammate', 't', 'Swarm coordination agents'],
                ['dream', 'd', 'Memory consolidation (invisible)'],
                ['remote_agent', 'r', 'Remote CCR environment'],
              ],
            },
          },
          {
            title: 'AsyncLocalStorage: The Isolation Breakthrough',
            content: 'When multiple agents run concurrently, they can\'t share global AppState without corruption. AsyncLocalStorage gives each async execution chain its own isolated context — automatically, through the call chain.',
            code: `// agentContext.ts — Each agent gets isolated context
const agentContextStorage = new AsyncLocalStorage<AgentContext>()

export function runWithAgentContext<T>(
  context: AgentContext, fn: () => T
): T {
  return agentContextStorage.run(context, fn)
}`,
            callout: { title: 'Why This Matters', body: 'Without AsyncLocalStorage, each concurrent agent would need its own subprocess (expensive) or parameter-drilling through every function call (fragile). This gives each agent its own agentId, telemetry scope — automatically.' },
          },
          {
            title: 'Fork Sub-Agents: Cache Optimization',
            content: 'The most brilliant optimization: fork-based context sharing. When children inherit the parent\'s full context, all produce byte-identical prefixes — maximizing API cache hits. This single change saved ~10.2% of fleet cache_creation tokens.',
            code: `// All fork children produce byte-identical prefixes:
// [...history, assistant(all_tool_uses), user(placeholder_results..., directive)]
// Only the final text block differs per child,
// MAXIMIZING CACHE HITS because they inherit the parent's prompt cache.

export function buildForkedMessages(
  directive: string,
  assistantMessage: AssistantMessage
): MessageType[]`,
          },
          {
            title: 'DreamTask & Swarm Coordination',
            content: 'The "Dream" concept — a background agent that consolidates session memories into long-term storage, completely invisible to the user. For swarm scenarios, teammates run in-process with careful memory management — a whale session with 292 agents reached 36.8 GB RSS, leading to the 50-message UI cap.',
            code: `// Performance fix: cap messages to avoid RSS bloat
// (whale session: 292 agents → 36.8GB)
messages?: Message[]  // UI mirror, capped at 50`,
          },
        ],
      },
      {
        id: 'context',
        title: '3. Context Window Management',
        intro: 'Managing bounded context windows for unbounded conversations is one of the hardest problems in agent design. Claude Code never crashes, never silently loses information, and maximizes useful context at every turn.',
        subsections: [
          {
            title: 'Three-Tier Token Budget',
            content: 'The system reserves output tokens upfront and tracks three warning thresholds. This prevents hitting prompt-too-long errors by triggering compaction at ~87% of effective capacity.',
            table: {
              headers: ['Level', 'Trigger', 'Action'],
              rows: [
                ['Warning', '20,000 tokens remaining', 'Yellow status indicator'],
                ['Error', 'Auto-compact threshold', 'Automatic conversation compaction'],
                ['Blocking', '3,000 tokens remaining', 'Forces manual /compact command'],
              ],
            },
            code: `export function getAutoCompactThreshold(model: string): number {
  const effectiveContextWindow = getEffectiveContextWindowSize(model)
  return effectiveContextWindow - AUTOCOMPACT_BUFFER_TOKENS  // 13,000
}`,
          },
          {
            title: 'Post-Compact Context Restoration',
            content: 'The most ingenious part: after summarization, Claude Code re-injects the most recently relevant context to prevent the "compaction cliff" — where the model suddenly loses access to files it was just reading.',
            table: {
              headers: ['Restored Content', 'Budget', 'Per-Item Cap'],
              rows: [
                ['Recently read files', '25,000 tokens', '5,000 tokens each (max 5)'],
                ['Active skills', '25,000 tokens', '5,000 tokens each (~5)'],
                ['Total restoration', '50,000 tokens', '—'],
              ],
            },
          },
          {
            title: 'Diminishing Returns Detection',
            content: 'After 3+ continuations, if delta-tokens drop below 500, the system stops automatically — preventing infinite loops on tiny output increments.',
            code: `const isDiminishing =
  tracker.continuationCount >= 3 &&
  deltaSinceLastCheck < DIMINISHING_THRESHOLD &&  // 500 tokens
  tracker.lastDeltaTokens < DIMINISHING_THRESHOLD`,
          },
        ],
      },
      {
        id: 'tools',
        title: '4. Tool System Architecture',
        intro: 'Far more than a simple function registry — a layered architecture with deferred loading, permission racing, cache-aware assembly, and fail-closed defaults.',
        subsections: [
          {
            title: 'Tool Base Abstraction',
            content: 'Every tool implements a rich interface with metadata methods that enable smart decisions without execution. buildTool() defaults isConcurrencySafe to false and isReadOnly to false — fail-closed by design.',
            code: `export type Tool<Input, Output, P> = {
  call(args, context, canUseTool, parentMessage, onProgress)
  isConcurrencySafe(input): boolean      // Safe for parallel?
  isReadOnly(input): boolean              // Modifies anything?
  isDestructive?(input): boolean          // Can cause data loss?
  shouldDefer?: boolean                   // Lazy-load via ToolSearch?
  backfillObservableInput?(input)         // Backfill without cache bust
}`,
            callout: { title: 'Fail-Closed by Default', body: 'Every new tool is assumed unsafe and write-capable until explicitly marked otherwise — preventing accidental parallel execution of destructive operations.' },
          },
          {
            title: 'Deferred Loading via ToolSearch',
            content: 'Tools marked shouldDefer: true aren\'t in the initial prompt. They\'re discovered on-demand through ToolSearch with weighted keyword scoring. This keeps prompts lean (fewer tokens, better cache hits) while still providing access to 40+ tools.',
            table: {
              headers: ['Match Type', 'Score', 'Example'],
              rows: [
                ['Exact name part', '10–12 pts', '"GitHub" → mcp__github__issues'],
                ['Substring match', '5–6 pts', '"git" → mcp__github__issues'],
                ['searchHint match', '4 pts', 'Curated capability phrases'],
                ['Description word', '2 pts', 'Word-boundary matches'],
              ],
            },
          },
          {
            title: 'Cache-Stable Tool Assembly',
            content: 'Tool ordering affects prompt cache keys. Built-in and MCP tools are sorted separately then concatenated — adding a new MCP server doesn\'t invalidate built-in tool cache.',
            code: `// Sort separately for cache stability
const byName = (a, b) => a.name.localeCompare(b.name)
return uniqBy(
  [...builtInTools].sort(byName)
    .concat(allowedMcpTools.sort(byName)),
  'name',
)`,
          },
          {
            title: 'FileEditTool & BashTool',
            content: 'FileEditTool implements atomic read-modify-write with staleness detection, quote normalization, and line ending preservation. BashTool uses AST parsing, compound splitting (capped at 50 subcommands), bare shell detection, and a speculative ML classifier that races against the permission dialog with a 2-second timeout.',
            bullets: [
              'Staleness detection: timestamp + content hash comparison before every edit',
              'Quote normalization: curly quotes in files vs. straight quotes from model',
              'AST parsing: commands parsed into abstract syntax tree for structural analysis',
              'Speculative classifier: ML-based command classifier races permission dialog (2s timeout)',
            ],
          },
        ],
      },
      {
        id: 'memory',
        title: '5. Memory & Learning Systems',
        intro: 'Claude Code doesn\'t just respond to the current conversation — it learns across sessions through a sophisticated multi-layered memory system that runs entirely in the background.',
        subsections: [
          {
            title: 'Session Memory Extraction',
            content: 'A post-sampling hook evaluates whether to extract memories using a dual-threshold system to avoid interrupting multi-step tool orchestrations.',
            code: `return (hasMetTokenThreshold && hasMetToolCallThreshold) ||
       (hasMetTokenThreshold && !hasToolCallsInLastTurn)`,
            bullets: [
              'Token threshold: conversation must grow minimum tokens since last extraction',
              'Tool-call threshold: enough tool calls occurred, OR model is idle',
              'Runs as forked agent with restricted tool access (Read/Edit/Write to memory files only)',
              'sequential() wrapper ensures one extraction at a time — prevents API storms',
            ],
          },
          {
            title: 'Memory Taxonomy',
            content: 'Stored content is constrained to four categories, explicitly excluding anything derivable from the codebase:',
            table: {
              headers: ['Category', 'Stored', 'Excluded'],
              rows: [
                ['User', 'Roles, preferences, style', 'Anything in git history'],
                ['Feedback', 'Corrections, likes/dislikes', 'Code patterns in source'],
                ['Project', 'Deadlines, decisions, external context', 'Architecture (derivable)'],
                ['Reference', 'Doc links, runbooks, dashboards', 'File structures (from ls)'],
              ],
            },
          },
          {
            title: 'Auto-Dream: Background Consolidation',
            content: 'Consolidates scattered session memories into organized topic files with a three-tier gate system. The lock file\'s mtime doubles as the timestamp — eliminating the need for a database while enabling cheap gate checks.',
            bullets: [
              'Time gate: lock file mtime — hours since last consolidation ≥ threshold (default 24h)',
              'Scan throttle: avoids re-scanning if time gate just passed (backoff)',
              'Session gate: sessions touched since last consolidation ≥ 5',
              'On failure, mtime is rolled back so the gate passes again next attempt',
            ],
          },
          {
            title: 'Magic Docs',
            content: 'Files starting with # MAGIC DOC: [title] are auto-tracked and updated by a background forked agent after each idle turn. The agent gets Edit-only permission scoped to that specific file — zero side effects.',
          },
        ],
      },
      {
        id: 'coordinator',
        title: '6. Coordinator Mode',
        intro: 'Coordinator mode transforms Claude Code from a single-agent tool into a multi-agent orchestration engine — directing parallel workers while synthesizing findings.',
        subsections: [
          {
            title: 'Four-Phase Workflow',
            content: 'The coordinator operates across four phases with sophisticated parallelism decisions:',
            table: {
              headers: ['Phase', 'Description', 'Parallelism'],
              rows: [
                ['Research', 'Workers investigate codebase in parallel', 'High — fan out across files'],
                ['Synthesis', 'Coordinator reads findings, crafts specs', 'Single — coordinator only'],
                ['Implementation', 'Workers make targeted changes per spec', 'Medium — per-file/module'],
                ['Verification', 'Workers test with fresh context', 'High — independent suites'],
              ],
            },
            callout: { title: 'Design Philosophy', body: '"Parallelism is your superpower. Workers are async. Launch independent workers concurrently — don\'t serialize work that can run simultaneously." — Coordinator system prompt' },
          },
          {
            title: 'Continue vs. Spawn Decision',
            content: 'The coordinator makes nuanced decisions: Continue when existing context overlaps with next task. Spawn fresh when context would hurt (verification needs fresh eyes, wrong-approach context pollutes retry).',
            bullets: [
              'Continue: worker\'s context overlaps with next task (research → editing same files)',
              'Spawn fresh: context would hurt (verification needs fresh eyes, bad approach pollutes)',
            ],
          },
          {
            title: 'Agent Summarization',
            content: 'Every 30 seconds, the system forks the sub-agent\'s transcript to generate a 3–5 word present-tense summary for UI display ("Reading tokenBudget.ts", "Fixing null check"). Zero interference with actual work.',
          },
        ],
      },
      {
        id: 'extensibility',
        title: '7. Hooks, Plugins & Extensibility',
        intro: 'Designed for both internal rapid iteration and external plugin ecosystems.',
        subsections: [
          {
            title: 'Hook System',
            content: 'Hooks intercept tool execution at multiple points without changing the core query loop:',
            bullets: [
              'Post-sampling hooks: run after model sampling with full conversation context',
              'Async hook registry: long-running shell command hooks, 15-second timeout',
              'Skill hooks: from SKILL.md frontmatter configuration',
              'Plugin hooks: from plugin configuration files',
              'HTTP hooks: external webhook integration',
            ],
          },
          {
            title: 'Plugin Architecture',
            content: 'Supports built-in, marketplace, and local plugins with scope-based precedence (local > project > user). Background installation runs without blocking startup — new installs auto-refresh, updates only notify.',
          },
          {
            title: 'Plan Mode & Ultraplan',
            content: 'Plan mode separates exploration (read-only) from execution (write), with an approval gate. Ultraplan extends this with multi-agent planning using Opus 4.6 for 30-minute exploration, then teleports the approved plan back to local CLI.',
          },
        ],
      },
      {
        id: 'crosscutting',
        title: '8. Cross-Cutting Concerns',
        intro: 'Systems that span the entire architecture.',
        subsections: [
          {
            title: 'Cost Tracking',
            content: 'Recursive attribution across the agent tree. When a tool uses its own model ("advisor"), the cost recursively adds to the session total with per-model breakdowns.',
            code: `// Recursively add advisor usage
for (const advisorUsage of getAdvisorUsage(usage)) {
  const advisorCost = calculateUSDCost(
    advisorUsage.model, advisorUsage
  )
  totalCost += addToTotalSessionCost(
    advisorCost, advisorUsage, advisorUsage.model
  )
}`,
          },
          {
            title: 'State Management',
            content: 'Custom store pattern with subscriber notifications and strategic immutability. Most of AppState is DeepImmutable, but tasks and MCP connections are excluded (they contain function types like abort controllers).',
            code: `export function createStore<T>(initialState: T): Store<T> {
  let state = initialState
  const listeners = new Set<Listener>()
  return {
    getState: () => state,
    setState: (updater) => {
      const next = updater(state)
      if (Object.is(next, state)) return  // No-op optimization
      state = next
      for (const listener of listeners) listener()
    },
  }
}`,
          },
          {
            title: 'QueryEngine: Streaming Async Generators',
            content: 'Uses async generators to stream results while the query loop runs. Each submitMessage() call is a new turn mutating conversation state while config stays fixed — clean separation of immutable config from mutable session state.',
          },
        ],
      },
      {
        id: 'summary',
        title: '9. What Makes It World-Class',
        intro: 'A consistent set of design principles emerges across 1,904 files and seven major subsystems.',
        subsections: [
          {
            title: 'The Patterns',
            content: 'Every design decision optimizes for one meta-goal: maximize prompt cache hit rates while maintaining safety and isolation.',
            table: {
              headers: ['Pattern', 'Location', 'Why Brilliant'],
              rows: [
                ['AsyncLocalStorage isolation', 'Task system', 'Concurrent agents without subprocess cost'],
                ['Fork-based cache sharing', 'Sub-agents, memory', 'Byte-identical prefixes maximize cache hits'],
                ['Fail-closed defaults', 'Tool system', 'New tools assumed unsafe until proven otherwise'],
                ['Deferred tool loading', 'ToolSearch', 'Smaller prompts, better cache, on-demand'],
                ['Three-tier compaction', 'Context mgmt', 'Warn → auto-compact → block, never crash'],
                ['Post-compact restoration', 'Context mgmt', 'Re-inject 50K tokens after summary'],
                ['Lock file as timestamp', 'Auto-Dream', 'Eliminates database for gate checks'],
                ['Speculative classifier', 'Permissions', '2s timeout race skips dialog when safe'],
                ['Recursive cost attribution', 'Cost tracking', 'Accurate billing across nested agents'],
                ['Cache-stable tool ordering', 'Tool assembly', 'MCP changes don\'t invalidate built-in cache'],
                ['Diminishing returns detection', 'Token budget', 'Stops loops when output plateaus'],
                ['Disk-backed transcripts', 'Task system', 'Agents resume after restart, survive /clear'],
              ],
            },
          },
        ],
      },
    ],
    footer: { text: 'Source code study · April 2026' },
  },
  zh: {
    meta: {
      title: 'Claude Code 架构深度解析',
      description: 'Anthropic AI 编程智能体背后的世界级设计决策 — 1,904 个 TypeScript 文件的工程巧思',
    },
    nav: {
      title: 'Claude Code',
      lang: 'EN',
      sections: ['概览', '子智能体', '上下文', '工具', '记忆', '协调器', '可扩展性', '横切关注', '总结'],
    },
    hero: {
      badge: '架构深度解析',
      title: 'Claude Code',
      subtitle: 'Anthropic AI 编程智能体背后的世界级设计决策',
      stats: [
        { label: '源文件', value: '1,904' },
        { label: '子系统', value: '7' },
        { label: '缓存节省', value: '10.2%' },
        { label: '语言', value: 'TypeScript' },
      ],
      cta: '探索架构',
    },
    sections: [
      {
        id: 'overview',
        title: '1. 执行摘要',
        intro: 'Claude Code 不是 LLM API 的简单封装。它是一个完整的运行时环境，拥有自己的进程模型、记忆系统、权限框架和多智能体编排层 —— 所有这些都围绕一个原则设计：最大化 prompt 缓存命中率，同时确保安全性和隔离性。',
        subsections: [
          {
            title: '核心原则',
            content: 'Claude Code 的每一个设计决策都为一个元目标优化：最大化 prompt 缓存命中率，同时确保安全性和隔离性。从基于 Fork 的上下文共享到缓存稳定的工具排序，这个代码库是让 LLM API 调用尽可能高效的典范。',
            callout: { title: '核心洞察', body: 'Claude Code 是完整的运行时环境 —— 进程模型、记忆系统、权限框架和多智能体编排 —— 全部为 prompt 缓存效率优化。' },
            table: {
              headers: ['子系统', '核心创新', '影响'],
              rows: [
                ['子智能体架构', 'AsyncLocalStorage 隔离', '并发智能体互不干扰'],
                ['上下文管理', '三级压缩+后恢复', '永不丢失工作上下文'],
                ['工具系统', 'ToolSearch 延迟加载', '更小 prompt，按需发现'],
                ['记忆系统', '后台 Dream 整合', '长期学习零阻塞'],
                ['协调器模式', 'Fork 缓存共享', '节省 10%+ token'],
                ['权限系统', '推测性分类器竞赛', '更快审批同等安全'],
                ['成本追踪', '递归顾问归因', '精确嵌套计费'],
              ],
            },
          },
        ],
      },
      {
        id: 'subagents',
        title: '2. 子智能体任务系统',
        intro: 'Claude Code 最令人印象深刻的成就是其多态任务系统。与其他 AI 智能体生成独立进程不同，Claude Code 在单个 Node.js 进程中运行多个并发智能体，通过 AsyncLocalStorage 实现隔离。',
        subsections: [
          {
            title: '任务类型分类',
            content: '每个后台操作都建模为统一接口的 Task。五种任务类型，每种有单字符 ID 前缀：',
            table: {
              headers: ['任务类型', '前缀', '用途'],
              rows: [
                ['local_agent', 'a', '后台子智能体执行（核心引擎）'],
                ['local_bash', 's', '长时间 Shell 命令'],
                ['in_process_teammate', 't', 'Swarm 协调智能体'],
                ['dream', 'd', '记忆整合（不可见）'],
                ['remote_agent', 'r', '远程 CCR 环境'],
              ],
            },
          },
          {
            title: 'AsyncLocalStorage：隔离性突破',
            content: '多个智能体并发运行时无法共享全局 AppState。AsyncLocalStorage 让每个异步执行链自动获得隔离上下文。',
            code: `// agentContext.ts — 每个智能体获得隔离上下文
const agentContextStorage = new AsyncLocalStorage<AgentContext>()

export function runWithAgentContext<T>(
  context: AgentContext, fn: () => T
): T {
  return agentContextStorage.run(context, fn)
}`,
            callout: { title: '为什么重要', body: '无需子进程（昂贵）或参数传递（脆弱）。每个智能体自动拥有 agentId、遥测作用域 —— 通过异步调用链继承。' },
          },
          {
            title: 'Fork 子智能体：缓存优化',
            content: '最精妙的优化：基于 Fork 的上下文共享。子智能体继承完整上下文，生成字节级相同前缀 —— 最大化 API 缓存命中。此优化节省了约 10.2% 的 cache_creation token。',
            code: `// 所有 fork 子智能体生成字节级相同前缀：
// [...history, assistant(all_tool_uses), user(placeholder_results..., directive)]
// 只有最后文本块不同，最大化缓存命中。

export function buildForkedMessages(
  directive: string,
  assistantMessage: AssistantMessage
): MessageType[]`,
          },
          {
            title: 'DreamTask 与 Swarm 协调',
            content: '"Dream" 概念 —— 后台智能体将会话记忆整合到长期存储，对用户不可见。Swarm 场景中，292 个并发智能体导致 36.8 GB RSS，促成了 50 条消息 UI 上限的修复。',
            code: `// 性能修复：限制消息避免 RSS 膨胀
// (极端会话: 292 智能体 → 36.8GB)
messages?: Message[]  // UI 镜像，上限 50`,
          },
        ],
      },
      {
        id: 'context',
        title: '3. 上下文窗口管理',
        intro: '为无界对话管理有界上下文窗口是最难的问题之一。Claude Code 永不崩溃、永不丢失信息，每轮最大化有用上下文。',
        subsections: [
          {
            title: '三级 Token 预算',
            content: '预先保留输出 token，跟踪三个警告阈值，在约 87% 有效容量时触发压缩。',
            table: {
              headers: ['级别', '触发', '操作'],
              rows: [
                ['警告', '剩余 20,000 token', '黄色状态指示'],
                ['错误', '自动压缩阈值', '自动对话压缩'],
                ['阻塞', '剩余 3,000 token', '强制 /compact'],
              ],
            },
            code: `export function getAutoCompactThreshold(model: string): number {
  const effectiveContextWindow = getEffectiveContextWindowSize(model)
  return effectiveContextWindow - AUTOCOMPACT_BUFFER_TOKENS  // 13,000
}`,
          },
          {
            title: '压缩后上下文恢复',
            content: '最巧妙的设计：摘要后重新注入最近相关上下文，防止"压缩悬崖"。',
            table: {
              headers: ['恢复内容', '预算', '单项上限'],
              rows: [
                ['最近读取文件', '25,000 token', '每个 5,000（最多5个）'],
                ['活跃技能', '25,000 token', '每个 5,000（约5个）'],
                ['总恢复预算', '50,000 token', '—'],
              ],
            },
          },
          {
            title: '边际收益递减检测',
            content: '3 次以上继续后，增量 token < 500 则自动停止，防止无限循环。',
            code: `const isDiminishing =
  tracker.continuationCount >= 3 &&
  deltaSinceLastCheck < DIMINISHING_THRESHOLD &&  // 500 tokens
  tracker.lastDeltaTokens < DIMINISHING_THRESHOLD`,
          },
        ],
      },
      {
        id: 'tools',
        title: '4. 工具系统架构',
        intro: '远不止函数注册表 —— 分层架构：延迟加载、权限竞赛、缓存感知组装、失败关闭默认值。',
        subsections: [
          {
            title: '工具基础抽象',
            content: '丰富接口 + 元数据方法，无需执行即可智能决策。buildTool() 默认不安全 —— 失败关闭设计。',
            code: `export type Tool<Input, Output, P> = {
  call(args, context, canUseTool, parentMessage, onProgress)
  isConcurrencySafe(input): boolean      // 可并行？
  isReadOnly(input): boolean              // 有修改？
  isDestructive?(input): boolean          // 可能丢数据？
  shouldDefer?: boolean                   // ToolSearch 延迟加载？
  backfillObservableInput?(input)         // 回填不破缓存
}`,
            callout: { title: '失败关闭', body: '每个新工具默认不安全和可写，直到明确标记 —— 防止破坏性操作意外并行。' },
          },
          {
            title: 'ToolSearch 延迟加载',
            content: 'shouldDefer: true 的工具不在初始 prompt 中，通过加权评分按需发现。保持 prompt 精简，同时提供 40+ 工具访问。',
            table: {
              headers: ['匹配类型', '分数', '示例'],
              rows: [
                ['精确名称部分', '10–12 分', '"GitHub" → mcp__github__issues'],
                ['子字符串', '5–6 分', '"git" → mcp__github__issues'],
                ['searchHint', '4 分', '策划能力短语'],
                ['描述词', '2 分', '词边界匹配'],
              ],
            },
          },
          {
            title: '缓存稳定工具组装',
            content: '内置工具和 MCP 工具分别排序再连接，新 MCP 服务器不会使内置缓存失效。',
            code: `// 分别排序保持缓存稳定
const byName = (a, b) => a.name.localeCompare(b.name)
return uniqBy(
  [...builtInTools].sort(byName)
    .concat(allowedMcpTools.sort(byName)),
  'name',
)`,
          },
          {
            title: 'FileEditTool 与 BashTool',
            content: 'FileEditTool 实现原子读-改-写；BashTool 使用 AST 解析和推测性 ML 分类器（2 秒超时竞赛权限对话框）。',
            bullets: [
              '过时检测：编辑前比较时间戳 + 内容哈希',
              '引号规范化：保留文件原始排版风格',
              'AST 解析：命令解析为语法树结构分析',
              '推测性分类器：ML 命令分类器竞赛权限对话框（2秒超时）',
            ],
          },
        ],
      },
      {
        id: 'memory',
        title: '5. 记忆与学习系统',
        intro: 'Claude Code 跨会话学习，通过多层后台记忆系统。',
        subsections: [
          {
            title: '会话记忆提取',
            content: '后采样钩子用双阈值系统评估是否提取记忆，避免中断多步编排。',
            code: `return (hasMetTokenThreshold && hasMetToolCallThreshold) ||
       (hasMetTokenThreshold && !hasToolCallsInLastTurn)`,
            bullets: [
              'Token 阈值：对话增长最小 token 数',
              '工具调用阈值：够多调用或模型空闲',
              'Fork 智能体运行，仅限记忆文件访问',
              'sequential() 确保一次一个提取',
            ],
          },
          {
            title: '记忆分类',
            content: '四类存储，排除可从代码派生的内容：',
            table: {
              headers: ['类别', '存储', '排除'],
              rows: [
                ['用户', '角色、偏好、风格', 'git 历史内容'],
                ['反馈', '纠正、喜恶', '源码模式'],
                ['项目', '截止、决策、外部上下文', '架构（可派生）'],
                ['参考', '文档链接、手册', '文件结构（ls 可得）'],
              ],
            },
          },
          {
            title: 'Auto-Dream：后台整合',
            content: '三级门控整合会话记忆。锁文件 mtime 兼作时间戳 —— 无需数据库。',
            bullets: [
              '时间门控：锁文件 mtime ≥ 24 小时',
              '扫描节流：时间门控刚过时避免重扫',
              '会话门控：触及会话数 ≥ 5',
              '失败时回滚 mtime，下次重试',
            ],
          },
          {
            title: 'Magic Docs',
            content: '# MAGIC DOC: [标题] 文件自动追踪，空闲时后台更新。仅该文件 Edit 权限，零副作用。',
          },
        ],
      },
      {
        id: 'coordinator',
        title: '6. 协调器模式',
        intro: '从单智能体到多智能体编排引擎 —— 引导并行工作者，综合发现。',
        subsections: [
          {
            title: '四阶段工作流',
            content: '协调器跨四个阶段运行，精细的并行决策：',
            table: {
              headers: ['阶段', '描述', '并行度'],
              rows: [
                ['研究', '工作者并行调查代码库', '高 — 跨文件扩散'],
                ['综合', '协调器读取发现制定规格', '单一 — 仅协调器'],
                ['实施', '工作者按规格定向修改', '中等 — 按文件/模块'],
                ['验证', '工作者用新视角测试', '高 — 独立套件'],
              ],
            },
            callout: { title: '设计哲学', body: '"并行是你的超能力。工作者是异步的。尽可能同时启动独立工作者 —— 不要串行化可并行的工作。" —— 协调器系统提示词' },
          },
          {
            title: '继续 vs. 新建',
            content: '精细决策：上下文重叠时继续，上下文有害时新建（验证需新视角）。',
            bullets: [
              '继续：工作者上下文与下一任务重叠',
              '新建：现有上下文会干扰（验证需新视角，错误方法污染重试）',
            ],
          },
          {
            title: '智能体摘要',
            content: '每 30 秒 fork 会话记录生成 3-5 词摘要用于 UI（"读取 tokenBudget.ts"、"修复空值检查"）。零干扰。',
          },
        ],
      },
      {
        id: 'extensibility',
        title: '7. 钩子、插件与可扩展性',
        intro: '为内部快速迭代和外部插件生态双重设计。',
        subsections: [
          {
            title: '钩子系统',
            content: '多点拦截工具执行，不改核心循环：',
            bullets: [
              '后采样钩子：完整对话上下文',
              '异步钩子注册表：Shell 命令钩子，15 秒超时',
              '技能钩子：SKILL.md 元数据',
              '插件钩子：插件配置文件',
              'HTTP 钩子：外部 webhook',
            ],
          },
          {
            title: '插件架构',
            content: '内置、市场、本地插件，作用域优先级（local > project > user）。后台安装不阻塞启动。',
          },
          {
            title: '计划模式与 Ultraplan',
            content: '探索（只读）与执行（可写）分离，审批门控。Ultraplan 用 Opus 4.6 运行 30 分钟多智能体规划，批准后传回本地执行。',
          },
        ],
      },
      {
        id: 'crosscutting',
        title: '8. 横切关注点',
        intro: '贯穿整个架构的系统。',
        subsections: [
          {
            title: '成本追踪',
            content: '智能体树递归归因。顾问成本递归累加到会话总额。',
            code: `// 递归添加顾问用量
for (const advisorUsage of getAdvisorUsage(usage)) {
  const advisorCost = calculateUSDCost(
    advisorUsage.model, advisorUsage
  )
  totalCost += addToTotalSessionCost(
    advisorCost, advisorUsage, advisorUsage.model
  )
}`,
          },
          {
            title: '状态管理',
            content: '自定义 store + 策略性不可变。AppState 大部分 DeepImmutable，tasks 和 MCP 除外（含函数类型）。',
            code: `export function createStore<T>(initialState: T): Store<T> {
  let state = initialState
  const listeners = new Set<Listener>()
  return {
    getState: () => state,
    setState: (updater) => {
      const next = updater(state)
      if (Object.is(next, state)) return  // 无变化优化
      state = next
      for (const listener of listeners) listener()
    },
  }
}`,
          },
          {
            title: 'QueryEngine：流式异步生成器',
            content: '异步生成器流式返回结果。submitMessage() 突变对话状态，配置不变 —— 不可变配置与可变会话的清晰分离。',
          },
        ],
      },
      {
        id: 'summary',
        title: '9. 为何世界级',
        intro: '1,904 个文件，七大子系统，一套一致的设计原则。',
        subsections: [
          {
            title: '核心模式',
            content: '每个设计决策都为一个元目标：最大化 prompt 缓存命中率，同时确保安全和隔离。',
            table: {
              headers: ['模式', '位置', '为何精妙'],
              rows: [
                ['AsyncLocalStorage 隔离', '任务系统', '无子进程开销的并发智能体'],
                ['Fork 缓存共享', '子智能体、记忆', '字节相同前缀最大化缓存'],
                ['失败关闭默认值', '工具系统', '新工具默认不安全'],
                ['延迟工具加载', 'ToolSearch', '更小 prompt，按需发现'],
                ['三级压缩', '上下文管理', '警告→自动→阻塞，不崩溃'],
                ['压缩后恢复', '上下文管理', '摘要后注入 50K 上下文'],
                ['锁文件时间戳', 'Auto-Dream', '无需数据库门控检查'],
                ['推测性分类器', '权限系统', '2秒竞赛跳过对话框'],
                ['递归成本归因', '成本追踪', '嵌套智能体精确计费'],
                ['缓存稳定排序', '工具组装', 'MCP 变更不破内置缓存'],
                ['递减检测', 'Token 预算', '输出停滞时止循环'],
                ['磁盘会话记录', '任务系统', '重启恢复，存活 /clear'],
              ],
            },
          },
        ],
      },
    ],
    footer: { text: '源码研究 · 2026年4月' },
  },
}
