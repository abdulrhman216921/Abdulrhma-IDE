/**
 * MetaGPT Service Implementation
 * Connects to MetaGPT Python Service
 * © 2024 Abdulrhman.pro
 */

import { injectable } from '@theia/core/shared/inversify';
import axios from 'axios';
import WebSocket from 'ws';
import { MetaGPTService, MetaGPTSession, ProjectRequirements, AgentUpdate } from '../common/protocol';

@injectable()
export class MetaGPTServiceImpl implements MetaGPTService {
    
    protected readonly metagptUrl = process.env.METAGPT_SERVICE_URL || 'http://localhost:8000';
    protected readonly sessions = new Map<string, WebSocket>();

    async createSession(userId: string): Promise<MetaGPTSession> {
        try {
            const response = await axios.post(`${this.metagptUrl}/api/metagpt/session/${userId}`);
            
            const session: MetaGPTSession = {
                sessionId: userId,
                userId: userId,
                status: 'active',
                createdAt: new Date()
            };

            return session;
        } catch (error) {
            console.error('Error creating MetaGPT session:', error);
            throw new Error('Failed to create MetaGPT session');
        }
    }

    async runProject(sessionId: string, requirements: ProjectRequirements): Promise<void> {
        try {
            // Connect to MetaGPT WebSocket
            const ws = new WebSocket(`${this.metagptUrl.replace('http', 'ws')}/ws/metagpt/${sessionId}`);
            
            this.sessions.set(sessionId, ws);

            ws.on('open', () => {
                console.log(`MetaGPT WebSocket connected for session ${sessionId}`);
                
                // Send project creation request
                ws.send(JSON.stringify({
                    action: 'create_project',
                    requirements: requirements.description,
                    features: requirements.features,
                    techStack: requirements.techStack || [],
                    constraints: requirements.constraints || []
                }));
            });

            ws.on('message', (data: WebSocket.Data) => {
                const update = JSON.parse(data.toString());
                console.log('MetaGPT Update:', update);
                // Store updates for retrieval via getProgress
            });

            ws.on('error', (error) => {
                console.error('MetaGPT WebSocket error:', error);
            });

            ws.on('close', () => {
                console.log(`MetaGPT WebSocket closed for session ${sessionId}`);
                this.sessions.delete(sessionId);
            });

        } catch (error) {
            console.error('Error running MetaGPT project:', error);
            throw new Error('Failed to start MetaGPT project');
        }
    }

    async getProgress(sessionId: string): Promise<AgentUpdate> {
        // In production, this would fetch from a database or cache
        // For now, return a mock update
        return {
            stage: 'Development',
            agent: 'Product Manager',
            output: 'Analyzing requirements...',
            progress: 25,
            files: []
        };
    }

    async cancelProject(sessionId: string): Promise<void> {
        const ws = this.sessions.get(sessionId);
        if (ws) {
            ws.close();
            this.sessions.delete(sessionId);
        }
    }
}
