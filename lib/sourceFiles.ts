export type SourceFile = {
  path: string
  category: string
  categoryZh: string
  title: string
  titleZh: string
  description: string
  descriptionZh: string
  code: string
}

export const sourceFiles: SourceFile[] = [
  {
    path: 'utils/agentContext.ts',
    category: 'Agent Isolation',
    categoryZh: '智能体隔离',
    title: 'AsyncLocalStorage Agent Context',
    titleZh: 'AsyncLocalStorage 智能体上下文',
    description: 'Each concurrent agent gets isolated context via AsyncLocalStorage — no parameter drilling, no subprocess overhead. The context flows through async call chains automatically.',
    descriptionZh: '每个并发智能体通过 AsyncLocalStorage 获得隔离上下文 — 无需参数传递，无子进程开销。上下文通过异步调用链自动流转。',
    code: `const agentContextStorage = new AsyncLocalStorage<AgentContext>()

export function getAgentContext(): AgentContext | undefined {
  return agentContextStorage.getStore()
}

export function runWithAgentContext<T>(
  context: AgentContext, fn: () => T
): T {
  return agentContextStorage.run(context, fn)
}

export type SubagentContext = {
  agentId: string
  parentSessionId?: string
  agentType: 'subagent'
  subagentName?: string
  isBuiltIn?: boolean
  invokingRequestId?: string
  invocationKind?: 'spawn' | 'resume'
  invocationEmitted?: boolean
}

export type TeammateAgentContext = {
  agentId: string
  agentName: string
  teamName: string
  agentColor?: string
  planModeRequired: boolean
  parentSessionId: string
  isTeamLead: boolean
  agentType: 'teammate'
}

export type AgentContext =
  | SubagentContext
  | TeammateAgentContext`,
  },
  {
    path: 'Task.ts',
    category: 'Task System',
    categoryZh: '任务系统',
    title: 'Task Types & Cryptographic ID Generation',
    titleZh: '任务类型与加密 ID 生成',
    description: 'Seven task types with single-character prefixes and cryptographically random IDs. Every background operation is modeled as a Task with unified lifecycle management.',
    descriptionZh: '七种任务类型，单字符前缀加密随机 ID。每个后台操作都建模为 Task，统一生命周期管理。',
    code: `export type TaskType =
  | 'local_bash'
  | 'local_agent'
  | 'remote_agent'
  | 'in_process_teammate'
  | 'local_workflow'
  | 'monitor_mcp'
  | 'dream'

export type TaskStatus =
  | 'pending' | 'running'
  | 'completed' | 'failed' | 'killed'

const TASK_ID_PREFIXES: Record<string, string> = {
  local_bash: 'b',
  local_agent: 'a',
  remote_agent: 'r',
  in_process_teammate: 't',
  local_workflow: 'w',
  monitor_mcp: 'm',
  dream: 'd',
}

const TASK_ID_ALPHABET =
  '0123456789abcdefghijklmnopqrstuvwxyz'

export function generateTaskId(type: TaskType): string {
  const prefix = TASK_ID_PREFIXES[type] ?? 'x'
  const bytes = randomBytes(8)
  let id = prefix
  for (let i = 0; i < 8; i++) {
    id += TASK_ID_ALPHABET[bytes[i]! % TASK_ID_ALPHABET.length]
  }
  return id
}`,
  },
  {
    path: 'Tool.ts',
    category: 'Tool System',
    categoryZh: '工具系统',
    title: 'Tool Interface & buildTool() Defaults',
    titleZh: 'Tool 接口与 buildTool() 默认值',
    description: 'A rich tool contract with 20+ methods covering execution, permissions, concurrency safety, and rendering. buildTool() applies fail-closed defaults — every tool is assumed unsafe until proven otherwise.',
    descriptionZh: '丰富的工具契约，20+ 方法覆盖执行、权限、并发安全和渲染。buildTool() 应用失败关闭默认值 — 每个工具默认不安全，直到证明安全。',
    code: `export type Tool<Input, Output, P> = {
  call(args, context, canUseTool,
       parentMessage, onProgress): Promise<ToolResult>
  description(input, options): Promise<string>
  readonly inputSchema: Input
  isConcurrencySafe(input): boolean
  isEnabled(): boolean
  isReadOnly(input): boolean
  isDestructive?(input): boolean
  shouldDefer?: boolean
  checkPermissions(input, context): Promise<PermissionResult>
  validateInput?(input, context): Promise<ValidationResult>
  renderToolResultMessage?(content, progress, options): ReactNode
  renderToolUseMessage(input, options): ReactNode
  backfillObservableInput?(input): Partial<Input>
}

// Fail-closed defaults: unsafe until proven otherwise
const TOOL_DEFAULTS = {
  isEnabled: () => true,
  isConcurrencySafe: () => false,   // no parallel
  isReadOnly: () => false,           // assumes writes
  isDestructive: () => false,
  checkPermissions: (input) =>
    Promise.resolve({ behavior: 'allow', updatedInput: input }),
}

export function buildTool<D>(def: D): BuiltTool<D> {
  return { ...TOOL_DEFAULTS, ...def } as BuiltTool<D>
}`,
  },
  {
    path: 'tools/AgentTool/forkSubagent.ts',
    category: 'Fork Optimization',
    categoryZh: 'Fork 优化',
    title: 'Fork Subagent — Cache-Identical Prefixes',
    titleZh: 'Fork 子智能体 — 缓存一致前缀',
    description: 'The crown jewel of optimization: forked agents inherit the full conversation and produce byte-identical message prefixes, maximizing prompt cache hits. Only the final directive differs.',
    descriptionZh: '优化王冠：fork 智能体继承完整对话并生成字节一致的消息前缀，最大化 prompt 缓存命中。仅最终指令不同。',
    code: `export function buildForkedMessages(
  directive: string,
  assistantMessage: AssistantMessage,
): MessageType[] {
  const fullAssistantMessage: AssistantMessage = {
    ...assistantMessage,
    uuid: randomUUID(),
    message: {
      ...assistantMessage.message,
      content: [...assistantMessage.message.content],
    },
  }

  const toolUseBlocks =
    assistantMessage.message.content.filter(
      (block): block is ToolUseBlock =>
        block.type === 'tool_use',
    )

  if (toolUseBlocks.length === 0) {
    return [createUserMessage({
      content: [{
        type: 'text',
        text: buildChildMessage(directive),
      }],
    })]
  }

  // Placeholder results for ALL tool_uses
  // → byte-identical prefix across all forks
  const toolResultBlocks = toolUseBlocks.map(block => ({
    type: 'tool_result' as const,
    tool_use_id: block.id,
    content: [{
      type: 'text' as const,
      text: 'Fork started — processing in background',
    }],
  }))

  return [fullAssistantMessage, createUserMessage({
    content: [
      ...toolResultBlocks,
      { type: 'text', text: buildChildMessage(directive) },
    ],
  })]
}`,
  },
  {
    path: 'services/compact/compact.ts',
    category: 'Context Management',
    categoryZh: '上下文管理',
    title: 'Conversation Compaction with Retry Logic',
    titleZh: '对话压缩与重试逻辑',
    description: 'When context overflows, Claude compacts the conversation into a summary. If even the compaction request is too long, it progressively truncates oldest rounds and retries — never crashes, never loses work.',
    descriptionZh: '上下文溢出时，压缩对话为摘要。如果压缩请求本身也太长，逐步截断最老的对话轮次并重试 — 永不崩溃，永不丢失工作。',
    code: `export async function compactConversation(
  messages: Message[],
  context: ToolUseContext,
  cacheSafeParams: CacheSafeParams,
  suppressFollowUpQuestions: boolean,
  customInstructions?: string,
  isAutoCompact: boolean = false,
): Promise<CompactionResult> {
  const preCompactTokenCount =
    tokenCountWithEstimation(messages)

  // Execute pre-compact hooks
  context.onCompactProgress?.({
    type: 'hooks_start', hookType: 'pre_compact'
  })

  const hookResult = await executePreCompactHooks({
    trigger: isAutoCompact ? 'auto' : 'manual',
    customInstructions: customInstructions ?? null,
  }, context.abortController.signal)

  // Build summary request
  const compactPrompt =
    getCompactPrompt(customInstructions)
  const summaryRequest = createUserMessage({
    content: compactPrompt,
  })

  let messagesToSummarize = messages
  let summaryResponse: AssistantMessage
  let summary: string | null
  let ptlAttempts = 0

  // Retry loop: if prompt-too-long, truncate & retry
  for (;;) {
    summaryResponse = await streamCompactSummary({
      messages: messagesToSummarize,
      summaryRequest,
      appState, context,
      preCompactTokenCount, cacheSafeParams,
    })
    summary = getAssistantMessageText(summaryResponse)
    if (!summary?.startsWith(PROMPT_TOO_LONG_ERROR))
      break

    ptlAttempts++
    const truncated = ptlAttempts <= MAX_PTL_RETRIES
      ? truncateOldestRound(messagesToSummarize)
      : null
    if (!truncated) break
    messagesToSummarize = truncated
  }
}`,
  },
  {
    path: 'tasks/DreamTask/DreamTask.ts',
    category: 'Memory System',
    categoryZh: '记忆系统',
    title: 'DreamTask — Background Memory Consolidation',
    titleZh: 'DreamTask — 后台记忆整合',
    description: 'Inspired by how the brain consolidates memories during sleep. A background agent reviews session history and writes consolidated learnings to long-term memory files — invisible to the user.',
    descriptionZh: '灵感源自大脑睡眠时整合记忆。后台智能体回顾会话历史，将整合学习写入长期记忆文件 — 对用户不可见。',
    code: `export type DreamTurn = {
  text: string
  toolUseCount: number
}

export type DreamPhase = 'starting' | 'updating'

export type DreamTaskState = TaskStateBase & {
  type: 'dream'
  phase: DreamPhase
  sessionsReviewing: number
  filesTouched: string[]
  turns: DreamTurn[]
  abortController?: AbortController
  priorMtime: number
}

export function registerDreamTask(
  setAppState: SetAppState,
  opts: {
    sessionsReviewing: number
    priorMtime: number
    abortController: AbortController
  },
): string {
  const id = generateTaskId('dream')
  const task: DreamTaskState = {
    ...createTaskStateBase(id, 'dream', 'dreaming'),
    type: 'dream',
    status: 'running',
    phase: 'starting',
    sessionsReviewing: opts.sessionsReviewing,
    filesTouched: [],
    turns: [],
    abortController: opts.abortController,
    priorMtime: opts.priorMtime,
  }
  registerTask(task, setAppState)
  return id
}

export function addDreamTurn(
  taskId: string,
  turn: DreamTurn,
  touchedPaths: string[],
  setAppState: SetAppState,
): void {
  updateTaskState<DreamTaskState>(
    taskId, setAppState, task => {
    const seen = new Set(task.filesTouched)
    const newTouched =
      touchedPaths.filter(p => !seen.has(p) && seen.add(p))
    // Skip no-op updates
    if (turn.text === '' && turn.toolUseCount === 0
        && newTouched.length === 0) return task
    return {
      ...task,
      phase: newTouched.length > 0
        ? 'updating' : task.phase,
      filesTouched: newTouched.length > 0
        ? [...task.filesTouched, ...newTouched]
        : task.filesTouched,
      turns: task.turns
        .slice(-(MAX_TURNS - 1)).concat(turn),
    }
  })
}`,
  },
  {
    path: 'coordinator/coordinatorMode.ts',
    category: 'Multi-Agent',
    categoryZh: '多智能体',
    title: 'Coordinator Mode — Worker Orchestration',
    titleZh: '协调器模式 — 工作者编排',
    description: 'A lead agent dispatches tasks to worker agents, each with a curated tool pool. Mode switches are session-aware, and the scratchpad directory enables permission-free collaboration.',
    descriptionZh: '主智能体分发任务给工作者智能体，每个拥有精选工具池。模式切换感知会话，临时目录实现免权限协作。',
    code: `export function isCoordinatorMode(): boolean {
  if (feature('COORDINATOR_MODE')) {
    return isEnvTruthy(
      process.env.CLAUDE_CODE_COORDINATOR_MODE
    )
  }
  return false
}

export function getCoordinatorUserContext(
  mcpClients: ReadonlyArray<{ name: string }>,
  scratchpadDir?: string,
): { [k: string]: string } {
  if (!isCoordinatorMode()) return {}

  const workerTools = isEnvTruthy(process.env.CLAUDE_CODE_SIMPLE)
    ? [BASH_TOOL_NAME, FILE_READ_TOOL_NAME,
       FILE_EDIT_TOOL_NAME].sort().join(', ')
    : Array.from(ASYNC_AGENT_ALLOWED_TOOLS)
        .filter(name =>
          !INTERNAL_WORKER_TOOLS.has(name))
        .sort()
        .join(', ')

  let content =
    \`Workers spawned via \${AGENT_TOOL_NAME} \` +
    \`have access to: \${workerTools}\`

  if (mcpClients.length > 0) {
    const servers =
      mcpClients.map(c => c.name).join(', ')
    content += \`\\n\\nMCP servers: \${servers}\`
  }

  if (scratchpadDir && isScratchpadGateEnabled()) {
    content +=
      \`\\n\\nScratchpad: \${scratchpadDir}\` +
      \`\\nNo permission prompts needed here.\`
  }

  return { workerToolsContext: content }
}`,
  },
  {
    path: 'utils/toolSearch.ts',
    category: 'Tool Discovery',
    categoryZh: '工具发现',
    title: 'ToolSearch — Weighted Scoring & Auto-Threshold',
    titleZh: 'ToolSearch — 加权评分与自动阈值',
    description: 'Deferred tools stay out of the initial prompt. When the model needs them, ToolSearch scores candidates by name match (10-12pts), substring (5-6pts), searchHint (4pts), and description words (2pts).',
    descriptionZh: '延迟工具不进入初始 prompt。模型需要时，ToolSearch 按名称匹配(10-12分)、子串(5-6分)、搜索提示(4分)、描述词(2分)评分。',
    code: `export async function isToolSearchEnabled(
  model: string,
  tools: Tools,
  getToolPermissionContext: () =>
    Promise<ToolPermissionContext>,
  agents: AgentDefinition[],
): Promise<boolean> {
  if (!modelSupportsToolReference(model)) return false
  if (!isToolSearchToolAvailable(tools)) return false

  const mode = getToolSearchMode()
  switch (mode) {
    case 'tst':
      return true
    case 'tst-auto': {
      const { enabled } = await checkAutoThreshold(
        tools, getToolPermissionContext, agents, model
      )
      return enabled
    }
    case 'standard':
      return false
  }
}

// Delta tracking: announce newly deferred tools
export function getDeferredToolsDelta(
  tools: Tools,
  messages: Message[],
): DeferredToolsDelta | null {
  const announced = new Set<string>()
  for (const msg of messages) {
    if (msg.type !== 'attachment') continue
    if (msg.attachment.type !== 'deferred_tools_delta')
      continue
    for (const n of msg.attachment.addedNames)
      announced.add(n)
    for (const n of msg.attachment.removedNames)
      announced.delete(n)
  }

  const deferred: Tool[] =
    tools.filter(isDeferredTool)
  const deferredNames =
    new Set(deferred.map(t => t.name))

  const added =
    deferred.filter(t => !announced.has(t.name))
  const removed: string[] = []
  for (const n of announced) {
    if (!deferredNames.has(n)) removed.push(n)
  }

  if (added.length === 0 && removed.length === 0)
    return null

  return {
    addedNames: added.map(t => t.name).sort(),
    addedLines: added.map(formatDeferredToolLine).sort(),
    removedNames: removed.sort(),
  }
}`,
  },
  {
    path: 'cost-tracker.ts',
    category: 'Cost Tracking',
    categoryZh: '成本追踪',
    title: 'Recursive Advisor Cost Attribution',
    titleZh: '递归顾问成本归因',
    description: 'Tracks costs per model with session persistence. The recursive advisor pattern ensures nested subagent costs bubble up correctly — every token is accounted for.',
    descriptionZh: '按模型追踪成本，会话持久化。递归顾问模式确保嵌套子智能体成本正确上浮 — 每个 token 都有记账。',
    code: `export function addToTotalSessionCost(
  cost: number,
  usage: Usage,
  model: string,
): number {
  const modelUsage =
    addToTotalModelUsage(cost, usage, model)
  addToTotalCostState(cost, modelUsage, model)

  const attrs = isFastModeEnabled()
    && usage.speed === 'fast'
    ? { model, speed: 'fast' }
    : { model }

  getCostCounter()?.add(cost, attrs)
  getTokenCounter()?.add(
    usage.input_tokens,
    { ...attrs, type: 'input' })
  getTokenCounter()?.add(
    usage.output_tokens,
    { ...attrs, type: 'output' })
  getTokenCounter()?.add(
    usage.cache_read_input_tokens ?? 0,
    { ...attrs, type: 'cacheRead' })
  getTokenCounter()?.add(
    usage.cache_creation_input_tokens ?? 0,
    { ...attrs, type: 'cacheCreation' })

  // Recursive: advisor costs bubble up
  let totalCost = cost
  for (const advisorUsage of getAdvisorUsage(usage)) {
    const advisorCost = calculateUSDCost(
      advisorUsage.model, advisorUsage
    )
    totalCost += addToTotalSessionCost(
      advisorCost, advisorUsage, advisorUsage.model
    )
  }
  return totalCost
}`,
  },
]
