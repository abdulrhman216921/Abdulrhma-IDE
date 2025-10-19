/**
 * Protocol definitions for AI Agents Extension
 * © 2024 Abdulrhman.pro
 */

export const AI_AGENTS_SERVICE_PATH = '/services/ai-agents';
export const METAGPT_SERVICE_PATH = '/services/metagpt';

export interface ProjectRequirements {
    description: string;
    features: string[];
    techStack?: string[];
    constraints?: string[];
}

export interface AgentUpdate {
    stage: string;
    agent: string;
    output: string;
    files?: FileUpdate[];
    progress: number;
}

export interface FileUpdate {
    path: string;
    content: string;
    type: 'create' | 'update' | 'delete';
}

export interface MetaGPTSession {
    sessionId: string;
    userId: string;
    status: 'active' | 'completed' | 'failed';
    createdAt: Date;
}

export const MetaGPTService = Symbol('MetaGPTService');

export interface MetaGPTService {
    createSession(userId: string): Promise<MetaGPTSession>;
    runProject(sessionId: string, requirements: ProjectRequirements): Promise<void>;
    getProgress(sessionId: string): Promise<AgentUpdate>;
    cancelProject(sessionId: string): Promise<void>;
}

export interface AIAgent {
    id: string;
    name: string;
    type: 'code-engineer' | 'debugger' | 'project-manager' | 'code-analyzer' | 'ui-designer' | 'metagpt';
    status: 'idle' | 'working' | 'error';
    capabilities: string[];
}

export const AIAgentsService = Symbol('AIAgentsService');

export interface AIAgentsService {
    getAvailableAgents(): Promise<AIAgent[]>;
    executeAgent(agentId: string, task: any): Promise<any>;
    getAgentStatus(agentId: string): Promise<string>;
}
