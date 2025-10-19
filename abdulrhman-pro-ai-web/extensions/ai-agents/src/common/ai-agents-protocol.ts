/*
 * Copyright (C) 2024 Abdulrhman.pro and others.
 *
 * Licensed under the MIT License. See License.txt in the project root for license information.
 */

export const AIAgentsServicePath = '/services/ai-agents';
export const MetaGPTServicePath = '/services/metagpt';

export interface AIAgentsService {
    /**
     * Get all available AI agents
     */
    getAvailableAgents(): Promise<AIAgent[]>;

    /**
     * Create a new agent session
     */
    createAgentSession(agentType: AgentType, config?: AgentConfig): Promise<AgentSession>;

    /**
     * Send message to agent
     */
    sendMessage(sessionId: string, message: string): Promise<AgentResponse>;

    /**
     * Get agent session status
     */
    getSessionStatus(sessionId: string): Promise<SessionStatus>;

    /**
     * Close agent session
     */
    closeSession(sessionId: string): Promise<void>;
}

export interface MetaGPTService {
    /**
     * Create a new MetaGPT company session
     */
    createCompany(userId: string): Promise<CompanySession>;

    /**
     * Run a project with MetaGPT
     */
    runProject(userId: string, requirements: string): Promise<ProjectExecution>;

    /**
     * Get project status
     */
    getProjectStatus(userId: string, projectId: string): Promise<ProjectStatus>;

    /**
     * Stop project execution
     */
    stopProject(userId: string, projectId: string): Promise<void>;
}

export enum AgentType {
    META_GPT = 'metagpt',
    CODE_ENGINEER = 'code-engineer',
    DEBUGGER = 'debugger',
    PROJECT_MANAGER = 'project-manager',
    CODE_ANALYZER = 'code-analyzer',
    UI_DESIGNER = 'ui-designer'
}

export interface AIAgent {
    id: string;
    name: string;
    nameAr: string;
    type: AgentType;
    description: string;
    descriptionAr: string;
    capabilities: string[];
    status: 'online' | 'offline' | 'busy';
    avatar?: string;
    version: string;
}

export interface AgentConfig {
    language?: 'en' | 'ar';
    model?: string;
    temperature?: number;
    maxTokens?: number;
    customInstructions?: string;
}

export interface AgentSession {
    id: string;
    agentId: string;
    userId: string;
    status: 'active' | 'idle' | 'closed';
    createdAt: number;
    lastActivity: number;
    config: AgentConfig;
}

export interface AgentResponse {
    sessionId: string;
    agentId: string;
    message: string;
    messageAr?: string;
    type: 'text' | 'code' | 'file' | 'error' | 'success';
    data?: any;
    timestamp: number;
}

export interface SessionStatus {
    sessionId: string;
    status: 'active' | 'idle' | 'closed';
    messagesCount: number;
    lastActivity: number;
    currentTask?: string;
}

export interface CompanySession {
    id: string;
    userId: string;
    roles: CompanyRole[];
    status: 'ready' | 'working' | 'completed' | 'error';
    createdAt: number;
}

export interface CompanyRole {
    name: string;
    nameAr: string;
    type: 'product-manager' | 'architect' | 'engineer' | 'qa-engineer';
    status: 'idle' | 'working' | 'completed';
}

export interface ProjectExecution {
    id: string;
    userId: string;
    requirements: string;
    status: 'starting' | 'analysis' | 'design' | 'coding' | 'testing' | 'completed' | 'error';
    currentStage: string;
    currentAgent: string;
    progress: number;
    files: ProjectFile[];
    logs: ExecutionLog[];
    startedAt: number;
    estimatedCompletion?: number;
}

export interface ProjectStatus {
    id: string;
    status: 'starting' | 'analysis' | 'design' | 'coding' | 'testing' | 'completed' | 'error';
    progress: number;
    currentStage: string;
    currentAgent: string;
    lastUpdate: number;
}

export interface ProjectFile {
    path: string;
    content: string;
    type: 'code' | 'config' | 'documentation' | 'test';
    language?: string;
    createdBy: string;
    createdAt: number;
}

export interface ExecutionLog {
    timestamp: number;
    level: 'info' | 'warn' | 'error' | 'debug';
    agent: string;
    stage: string;
    message: string;
    messageAr?: string;
    data?: any;
}

// Default AI Agents Configuration
export const DEFAULT_AI_AGENTS: AIAgent[] = [
    {
        id: 'metagpt-001',
        name: 'MetaGPT Company',
        nameAr: 'شركة ميتا جي بي تي',
        type: AgentType.META_GPT,
        description: 'Multi-agent software development company with Product Manager, Architect, Engineer, and QA roles',
        descriptionAr: 'شركة تطوير برمجيات متعددة الوكلاء مع أدوار مدير المنتج والمهندس المعماري والمهندس ومهندس الجودة',
        capabilities: [
            'Software Requirements Analysis',
            'System Architecture Design',
            'Code Generation',
            'Quality Assurance',
            'Project Management'
        ],
        status: 'online',
        version: '1.0.0'
    },
    {
        id: 'code-engineer-001',
        name: 'Code Engineer',
        nameAr: 'مهندس الأكواد',
        type: AgentType.CODE_ENGINEER,
        description: 'Advanced code writing and optimization agent with multi-language support',
        descriptionAr: 'وكيل متقدم لكتابة وتحسين الأكواد مع دعم متعدد اللغات',
        capabilities: [
            'Code Generation',
            'Code Optimization',
            'Refactoring',
            'Documentation',
            'Best Practices'
        ],
        status: 'online',
        version: '1.0.0'
    },
    {
        id: 'debugger-001',
        name: 'Debug Master',
        nameAr: 'خبير إصلاح الأخطاء',
        type: AgentType.DEBUGGER,
        description: 'Intelligent debugging agent that finds and fixes code issues automatically',
        descriptionAr: 'وكيل ذكي لإصلاح الأخطاء يجد ويصلح مشاكل الكود تلقائيًا',
        capabilities: [
            'Error Detection',
            'Bug Analysis',
            'Automatic Fixes',
            'Performance Issues',
            'Security Vulnerabilities'
        ],
        status: 'online',
        version: '1.0.0'
    },
    {
        id: 'project-manager-001',
        name: 'Project Manager AI',
        nameAr: 'مدير المشاريع الذكي',
        type: AgentType.PROJECT_MANAGER,
        description: 'AI project manager that organizes tasks, tracks progress, and manages resources',
        descriptionAr: 'مدير مشاريع ذكي ينظم المهام ويتتبع التقدم ويدير الموارد',
        capabilities: [
            'Task Organization',
            'Progress Tracking',
            'Resource Management',
            'Timeline Planning',
            'Team Coordination'
        ],
        status: 'online',
        version: '1.0.0'
    },
    {
        id: 'code-analyzer-001',
        name: 'Code Analyzer',
        nameAr: 'محلل الكود',
        type: AgentType.CODE_ANALYZER,
        description: 'Advanced code analysis agent for performance, security, and quality assessment',
        descriptionAr: 'وكيل تحليل كود متقدم لتقييم الأداء والأمان والجودة',
        capabilities: [
            'Performance Analysis',
            'Security Assessment',
            'Code Quality Metrics',
            'Complexity Analysis',
            'Optimization Suggestions'
        ],
        status: 'online',
        version: '1.0.0'
    },
    {
        id: 'ui-designer-001',
        name: 'UI/UX Designer AI',
        nameAr: 'مصمم الواجهات الذكي',
        type: AgentType.UI_DESIGNER,
        description: 'Intelligent UI/UX designer that creates beautiful and functional interfaces',
        descriptionAr: 'مصمم واجهات ذكي ينشئ واجهات جميلة ووظيفية',
        capabilities: [
            'UI Design',
            'UX Optimization',
            'Responsive Design',
            'Accessibility',
            'Design Systems'
        ],
        status: 'online',
        version: '1.0.0'
    }
];