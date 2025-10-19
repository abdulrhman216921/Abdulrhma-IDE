/*
 * Copyright (C) 2024 Abdulrhman.pro and others.
 *
 * Licensed under the MIT License. See License.txt in the project root for license information.
 */

import { injectable, inject } from 'inversify';
import { MessageService, Emitter, Event } from '@theia/core';
import { WorkspaceService } from '@theia/workspace/lib/browser';
import { FileService } from '@theia/filesystem/lib/browser';
import { ProjectUpdate, CompanySession } from '../common/ai-agents-protocol';

export interface MetaGPTUpdate {
    type: 'project_update' | 'pong' | 'error';
    data: any;
}

@injectable()
export class MetaGPTWebClient {

    private ws: WebSocket | undefined;
    private userId: string = 'default-user'; // Will be replaced with actual auth
    private reconnectAttempts = 0;
    private maxReconnectAttempts = 5;

    private readonly onUpdateEmitter = new Emitter<MetaGPTUpdate>();
    readonly onUpdate: Event<MetaGPTUpdate> = this.onUpdateEmitter.event;

    private readonly onConnectionChangeEmitter = new Emitter<boolean>();
    readonly onConnectionChange: Event<boolean> = this.onConnectionChangeEmitter.event;

    @inject(MessageService)
    protected messageService: MessageService;

    @inject(WorkspaceService)
    protected workspaceService: WorkspaceService;

    @inject(FileService)
    protected fileService: FileService;

    get isConnected(): boolean {
        return this.ws?.readyState === WebSocket.OPEN;
    }

    async initialize(): Promise<void> {
        console.log('🤖 Initializing MetaGPT Web Client...');
        await this.connectToMetaGPT();
    }

    async connectToMetaGPT(): Promise<void> {
        try {
            // Use environment-specific URL
            const wsUrl = this.getWebSocketUrl();
            console.log(`🔌 Connecting to MetaGPT service: ${wsUrl}`);

            this.ws = new WebSocket(wsUrl);

            this.ws.onopen = () => {
                console.log('✅ Connected to MetaGPT service');
                this.reconnectAttempts = 0;
                this.onConnectionChangeEmitter.fire(true);
                this.messageService.info('🤖 متصل بخدمة MetaGPT');
                
                // Send ping to test connection
                this.sendMessage({ action: 'ping' });
            };

            this.ws.onmessage = (event) => {
                try {
                    const update: MetaGPTUpdate = JSON.parse(event.data);
                    this.handleMetaGPTUpdate(update);
                } catch (error) {
                    console.error('❌ Failed to parse MetaGPT message:', error);
                }
            };

            this.ws.onclose = () => {
                console.log('🔌 Disconnected from MetaGPT service');
                this.onConnectionChangeEmitter.fire(false);
                this.attemptReconnect();
            };

            this.ws.onerror = (error) => {
                console.error('❌ MetaGPT WebSocket error:', error);
                this.messageService.error('❌ خطأ في الاتصال بخدمة MetaGPT');
            };

        } catch (error) {
            console.error('❌ Failed to connect to MetaGPT:', error);
            this.messageService.error('❌ فشل الاتصال بخدمة MetaGPT');
        }
    }

    private getWebSocketUrl(): string {
        // Determine WebSocket URL based on environment
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const host = window.location.hostname;
        
        if (host === 'localhost' || host === '127.0.0.1') {
            return `ws://localhost:8000/ws/metagpt/${this.userId}`;
        } else {
            return `${protocol}//${host}/ws/metagpt/${this.userId}`;
        }
    }

    private attemptReconnect(): void {
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.reconnectAttempts++;
            const delay = Math.pow(2, this.reconnectAttempts) * 1000; // Exponential backoff
            
            console.log(`🔄 Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts}) in ${delay}ms`);
            
            setTimeout(() => {
                this.connectToMetaGPT();
            }, delay);
        } else {
            console.error('❌ Max reconnection attempts reached');
            this.messageService.error('❌ فشل إعادة الاتصال بخدمة MetaGPT');
        }
    }

    async createProject(requirements: string): Promise<void> {
        if (!this.isConnected) {
            throw new Error('Not connected to MetaGPT service');
        }

        console.log('🚀 Creating MetaGPT project:', requirements);
        this.messageService.info('🚀 بدء إنشاء مشروع جديد...');

        this.sendMessage({
            action: 'create_project',
            requirements: requirements
        });
    }

    async createCompanySession(): Promise<CompanySession> {
        // Create company session via HTTP API
        try {
            const response = await fetch(`/api/metagpt/session/${this.userId}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            const result = await response.json();
            return result.session;
        } catch (error) {
            console.error('❌ Failed to create company session:', error);
            throw error;
        }
    }

    private sendMessage(message: any): void {
        if (this.ws?.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify(message));
        } else {
            console.warn('⚠️ WebSocket not connected, message not sent:', message);
        }
    }

    private handleMetaGPTUpdate(update: MetaGPTUpdate): void {
        console.log('📨 MetaGPT Update:', update);
        
        this.onUpdateEmitter.fire(update);

        if (update.type === 'project_update') {
            const projectUpdate = update.data as ProjectUpdate;
            this.handleProjectUpdate(projectUpdate);
        } else if (update.type === 'pong') {
            console.log('🏓 Pong received from MetaGPT service');
        } else if (update.type === 'error') {
            console.error('❌ MetaGPT Error:', update.data);
            this.messageService.error(`❌ خطأ في MetaGPT: ${update.data.message || 'خطأ غير معروف'}`);
        }
    }

    private async handleProjectUpdate(update: ProjectUpdate): void {
        const { stage, agent, output, files, progress } = update;

        // Show progress message
        this.messageService.info(`${agent}: ${output} (${Math.round(progress)}%)`);

        // Create files in workspace if provided
        if (files && files.length > 0) {
            await this.createFilesInWorkspace(files);
        }

        // Handle completion
        if (stage === 'completed') {
            this.messageService.info('🎉 تم إكمال المشروع بنجاح!');
        } else if (stage === 'error') {
            this.messageService.error('❌ فشل في تنفيذ المشروع');
        }
    }

    private async createFilesInWorkspace(files: any[]): Promise<void> {
        try {
            const workspaceRoots = await this.workspaceService.roots;
            if (workspaceRoots.length === 0) {
                console.warn('⚠️ No workspace root available');
                return;
            }

            const rootUri = workspaceRoots[0].resource;

            for (const file of files) {
                try {
                    const fileUri = rootUri.resolve(file.path);
                    await this.fileService.createFile(fileUri, file.content);
                    console.log(`✅ Created file: ${file.path}`);
                } catch (error) {
                    console.error(`❌ Failed to create file ${file.path}:`, error);
                }
            }

            this.messageService.info(`✅ تم إنشاء ${files.length} ملف في المشروع`);
        } catch (error) {
            console.error('❌ Failed to create files in workspace:', error);
            this.messageService.error('❌ فشل في إنشاء الملفات');
        }
    }

    dispose(): void {
        if (this.ws) {
            this.ws.close();
            this.ws = undefined;
        }
        this.onUpdateEmitter.dispose();
        this.onConnectionChangeEmitter.dispose();
    }
}