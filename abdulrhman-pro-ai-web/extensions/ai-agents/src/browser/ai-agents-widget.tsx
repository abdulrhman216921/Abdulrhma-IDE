/*
 * Copyright (C) 2024 Abdulrhman.pro and others.
 *
 * Licensed under the MIT License. See License.txt in the project root for license information.
 */

import * as React from 'react';
import { injectable, inject, postConstruct } from 'inversify';
import { ReactWidget, Message, MessageService } from '@theia/core/lib/browser';
import { AIAgentsManager } from './ai-agents-manager';
import { MetaGPTWebClient } from './metagpt-web-client';
import { VoiceAssistant } from './voice-assistant';
import { AIAgent, AgentType, DEFAULT_AI_AGENTS } from '../common/ai-agents-protocol';

interface AIAgentsWidgetState {
    agents: AIAgent[];
    selectedAgent: AIAgent | null;
    chatMessages: ChatMessage[];
    inputMessage: string;
    isConnected: boolean;
    isProcessing: boolean;
    currentLanguage: 'ar' | 'en';
    isVoiceEnabled: boolean;
    projectProgress: number;
    currentStage: string;
}

interface ChatMessage {
    id: string;
    type: 'user' | 'agent' | 'system';
    content: string;
    timestamp: number;
    agent?: string;
    data?: any;
}

@injectable()
export class AIAgentsWidget extends ReactWidget {

    static readonly ID = 'ai-agents-widget';
    static readonly LABEL = 'AI Agents';

    @inject(AIAgentsManager)
    protected agentsManager: AIAgentsManager;

    @inject(MetaGPTWebClient)
    protected metaGPTClient: MetaGPTWebClient;

    @inject(VoiceAssistant)
    protected voiceAssistant: VoiceAssistant;

    @inject(MessageService)
    protected messageService: MessageService;

    private state: AIAgentsWidgetState = {
        agents: DEFAULT_AI_AGENTS,
        selectedAgent: null,
        chatMessages: [],
        inputMessage: '',
        isConnected: false,
        isProcessing: false,
        currentLanguage: 'ar',
        isVoiceEnabled: false,
        projectProgress: 0,
        currentStage: ''
    };

    @postConstruct()
    protected init(): void {
        this.id = AIAgentsWidget.ID;
        this.title.label = 'وكلاء الذكاء الاصطناعي';
        this.title.caption = 'Abdulrhman.pro AI Agents';
        this.title.closable = true;
        this.title.iconClass = 'fa fa-robot';

        this.setupEventListeners();
        this.initializeServices();
    }

    private setupEventListeners(): void {
        // MetaGPT connection status
        this.metaGPTClient.onConnectionChange(connected => {
            this.setState({ isConnected: connected });
        });

        // MetaGPT updates
        this.metaGPTClient.onUpdate(update => {
            if (update.type === 'project_update') {
                const projectUpdate = update.data;
                this.handleProjectUpdate(projectUpdate);
            }
        });

        // Voice assistant events
        this.voiceAssistant.onResult(result => {
            this.handleVoiceInput(result);
        });
    }

    private async initializeServices(): Promise<void> {
        try {
            await this.metaGPTClient.initialize();
            await this.voiceAssistant.initialize();
            this.setState({ isVoiceEnabled: this.voiceAssistant.isSupported });
        } catch (error) {
            console.error('Failed to initialize services:', error);
        }
    }

    private setState(newState: Partial<AIAgentsWidgetState>): void {
        this.state = { ...this.state, ...newState };
        this.update();
    }

    private addChatMessage(message: Omit<ChatMessage, 'id' | 'timestamp'>): void {
        const chatMessage: ChatMessage = {
            ...message,
            id: Date.now().toString(),
            timestamp: Date.now()
        };

        this.setState({
            chatMessages: [...this.state.chatMessages, chatMessage]
        });
    }

    private handleProjectUpdate(update: any): void {
        this.setState({
            projectProgress: update.progress || 0,
            currentStage: update.stage || ''
        });

        this.addChatMessage({
            type: 'agent',
            content: update.output,
            agent: update.agent
        });
    }

    private handleVoiceInput(text: string): void {
        this.setState({ inputMessage: text });
        this.handleSendMessage();
    }

    private handleAgentSelect = (agent: AIAgent): void => {
        this.setState({ selectedAgent: agent });
        
        const welcomeMessage = this.state.currentLanguage === 'ar' 
            ? `مرحباً! أنا ${agent.nameAr}. كيف يمكنني مساعدتك؟`
            : `Hello! I'm ${agent.name}. How can I help you?`;

        this.addChatMessage({
            type: 'agent',
            content: welcomeMessage,
            agent: agent.name
        });
    };

    private handleSendMessage = async (): Promise<void> => {
        const message = this.state.inputMessage.trim();
        if (!message || this.state.isProcessing) return;

        this.setState({ inputMessage: '', isProcessing: true });

        // Add user message
        this.addChatMessage({
            type: 'user',
            content: message
        });

        try {
            const selectedAgent = this.state.selectedAgent;
            
            if (selectedAgent?.type === AgentType.META_GPT) {
                // Handle MetaGPT project creation
                await this.metaGPTClient.createProject(message);
                
                this.addChatMessage({
                    type: 'system',
                    content: this.state.currentLanguage === 'ar' 
                        ? '🚀 بدء إنشاء المشروع باستخدام MetaGPT...'
                        : '🚀 Starting project creation with MetaGPT...'
                });
            } else {
                // Handle other agents (mock responses for now)
                await this.handleOtherAgents(selectedAgent, message);
            }
        } catch (error) {
            console.error('Error processing message:', error);
            this.addChatMessage({
                type: 'system',
                content: this.state.currentLanguage === 'ar' 
                    ? '❌ حدث خطأ في معالجة الرسالة'
                    : '❌ Error processing message'
            });
        } finally {
            this.setState({ isProcessing: false });
        }
    };

    private async handleOtherAgents(agent: AIAgent | null, message: string): Promise<void> {
        if (!agent) return;

        // Simulate processing delay
        await new Promise(resolve => setTimeout(resolve, 1000));

        let response = '';
        
        switch (agent.type) {
            case AgentType.CODE_ENGINEER:
                response = this.state.currentLanguage === 'ar' 
                    ? `سأقوم بكتابة الكود المطلوب: ${message}`
                    : `I'll write the code for: ${message}`;
                break;
            case AgentType.DEBUGGER:
                response = this.state.currentLanguage === 'ar' 
                    ? `سأقوم بتحليل الأخطاء في: ${message}`
                    : `I'll debug the issues in: ${message}`;
                break;
            case AgentType.PROJECT_MANAGER:
                response = this.state.currentLanguage === 'ar' 
                    ? `سأقوم بتنظيم المشروع: ${message}`
                    : `I'll organize the project: ${message}`;
                break;
            case AgentType.CODE_ANALYZER:
                response = this.state.currentLanguage === 'ar' 
                    ? `سأقوم بتحليل جودة الكود: ${message}`
                    : `I'll analyze the code quality: ${message}`;
                break;
            case AgentType.UI_DESIGNER:
                response = this.state.currentLanguage === 'ar' 
                    ? `سأقوم بتصميم الواجهة: ${message}`
                    : `I'll design the UI for: ${message}`;
                break;
            default:
                response = this.state.currentLanguage === 'ar' 
                    ? 'أعمل على طلبك...'
                    : 'Working on your request...';
        }

        this.addChatMessage({
            type: 'agent',
            content: response,
            agent: agent.name
        });
    }

    private toggleLanguage = (): void => {
        const newLang = this.state.currentLanguage === 'ar' ? 'en' : 'ar';
        this.setState({ currentLanguage: newLang });
    };

    private startVoiceInput = (): void => {
        if (this.voiceAssistant.isSupported) {
            this.voiceAssistant.startListening();
        }
    };

    protected render(): React.ReactNode {
        return (
            <div className="ai-agents-container" dir={this.state.currentLanguage === 'ar' ? 'rtl' : 'ltr'}>
                {this.renderHeader()}
                {this.renderAgentsList()}
                {this.renderChat()}
                {this.renderInput()}
                {this.renderProgress()}
            </div>
        );
    }

    private renderHeader(): React.ReactNode {
        return (
            <div className="ai-agents-header">
                <div className="header-title">
                    <h3>{this.state.currentLanguage === 'ar' ? 'وكلاء الذكاء الاصطناعي' : 'AI Agents'}</h3>
                    <span className="connection-status">
                        <i className={`fa fa-circle ${this.state.isConnected ? 'connected' : 'disconnected'}`}></i>
                        {this.state.isConnected 
                            ? (this.state.currentLanguage === 'ar' ? 'متصل' : 'Connected')
                            : (this.state.currentLanguage === 'ar' ? 'غير متصل' : 'Disconnected')
                        }
                    </span>
                </div>
                <div className="header-controls">
                    <button 
                        className="btn btn-sm"
                        onClick={this.toggleLanguage}
                        title={this.state.currentLanguage === 'ar' ? 'Switch to English' : 'التبديل للعربية'}
                    >
                        {this.state.currentLanguage === 'ar' ? 'EN' : 'عر'}
                    </button>
                </div>
            </div>
        );
    }

    private renderAgentsList(): React.ReactNode {
        return (
            <div className="agents-list">
                <h4>{this.state.currentLanguage === 'ar' ? 'الوكلاء المتاحون' : 'Available Agents'}</h4>
                <div className="agents-grid">
                    {this.state.agents.map(agent => (
                        <div 
                            key={agent.id}
                            className={`agent-card ${this.state.selectedAgent?.id === agent.id ? 'selected' : ''}`}
                            onClick={() => this.handleAgentSelect(agent)}
                        >
                            <div className="agent-avatar">
                                <i className="fa fa-robot"></i>
                            </div>
                            <div className="agent-info">
                                <h5>{this.state.currentLanguage === 'ar' ? agent.nameAr : agent.name}</h5>
                                <p>{this.state.currentLanguage === 'ar' ? agent.descriptionAr : agent.description}</p>
                                <span className={`status ${agent.status}`}>
                                    {agent.status === 'online' 
                                        ? (this.state.currentLanguage === 'ar' ? 'متاح' : 'Online')
                                        : (this.state.currentLanguage === 'ar' ? 'مشغول' : 'Busy')
                                    }
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    private renderChat(): React.ReactNode {
        return (
            <div className="chat-container">
                <div className="chat-messages">
                    {this.state.chatMessages.map(message => (
                        <div key={message.id} className={`message ${message.type}`}>
                            <div className="message-header">
                                <span className="sender">
                                    {message.type === 'user' 
                                        ? (this.state.currentLanguage === 'ar' ? 'أنت' : 'You')
                                        : message.agent || 'System'
                                    }
                                </span>
                                <span className="timestamp">
                                    {new Date(message.timestamp).toLocaleTimeString()}
                                </span>
                            </div>
                            <div className="message-content">
                                {message.content}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    private renderInput(): React.ReactNode {
        return (
            <div className="chat-input">
                <div className="input-group">
                    <input
                        type="text"
                        value={this.state.inputMessage}
                        onChange={(e) => this.setState({ inputMessage: e.target.value })}
                        onKeyPress={(e) => e.key === 'Enter' && this.handleSendMessage()}
                        placeholder={this.state.currentLanguage === 'ar' 
                            ? 'اكتب رسالتك هنا...' 
                            : 'Type your message here...'
                        }
                        disabled={this.state.isProcessing || !this.state.selectedAgent}
                        className="form-control"
                    />
                    {this.state.isVoiceEnabled && (
                        <button
                            className="btn btn-voice"
                            onClick={this.startVoiceInput}
                            title={this.state.currentLanguage === 'ar' ? 'التحدث' : 'Voice Input'}
                        >
                            <i className="fa fa-microphone"></i>
                        </button>
                    )}
                    <button
                        className="btn btn-primary"
                        onClick={this.handleSendMessage}
                        disabled={this.state.isProcessing || !this.state.inputMessage.trim() || !this.state.selectedAgent}
                    >
                        {this.state.isProcessing 
                            ? <i className="fa fa-spinner fa-spin"></i>
                            : <i className="fa fa-paper-plane"></i>
                        }
                    </button>
                </div>
            </div>
        );
    }

    private renderProgress(): React.ReactNode {
        if (this.state.projectProgress === 0) return null;

        return (
            <div className="progress-container">
                <div className="progress-header">
                    <span>{this.state.currentLanguage === 'ar' ? 'تقدم المشروع' : 'Project Progress'}</span>
                    <span>{Math.round(this.state.projectProgress)}%</span>
                </div>
                <div className="progress-bar">
                    <div 
                        className="progress-fill" 
                        style={{ width: `${this.state.projectProgress}%` }}
                    ></div>
                </div>
                {this.state.currentStage && (
                    <div className="current-stage">
                        {this.state.currentLanguage === 'ar' ? 'المرحلة الحالية: ' : 'Current Stage: '}
                        {this.state.currentStage}
                    </div>
                )}
            </div>
        );
    }

    protected onActivateRequest(msg: Message): void {
        super.onActivateRequest(msg);
        if (this.isAttached) {
            // Focus on input when widget is activated
            const input = this.node.querySelector('input');
            if (input) {
                input.focus();
            }
        }
    }
}