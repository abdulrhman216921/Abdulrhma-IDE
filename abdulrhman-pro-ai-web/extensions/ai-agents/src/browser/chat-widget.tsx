/**
 * AI Agents Chat Widget
 * © 2024 Abdulrhman.pro
 */

import * as React from '@theia/core/shared/react';
import { injectable, inject, postConstruct } from '@theia/core/shared/inversify';
import { ReactWidget } from '@theia/core/lib/browser/widgets/react-widget';
import { MessageService } from '@theia/core';
import { AIAgentsService } from '../common/protocol';

interface ChatMessage {
    id: string;
    sender: 'user' | 'agent';
    agentName?: string;
    content: string;
    timestamp: Date;
}

@injectable()
export class AIAgentsChatWidget extends ReactWidget {
    static readonly ID = 'abdulrhman-ai-chat-widget';

    @inject(AIAgentsService)
    protected readonly aiAgentsService!: AIAgentsService;

    @inject(MessageService)
    protected readonly messageService!: MessageService;

    protected messages: ChatMessage[] = [];
    protected inputValue: string = '';

    @postConstruct()
    protected init(): void {
        this.id = AIAgentsChatWidget.ID;
        this.title.label = 'AI Chat';
        this.title.caption = 'Chat with AI Agents';
        this.title.iconClass = 'fa fa-comments';
        this.title.closable = true;
        
        // Welcome message
        this.messages.push({
            id: '0',
            sender: 'agent',
            agentName: 'Abdulrhman.pro AI',
            content: 'مرحباً! Welcome to Abdulrhman.pro AI! How can I help you today? 🤖',
            timestamp: new Date()
        });
        
        this.update();
    }

    protected render(): React.ReactNode {
        return (
            <div style={styles.container}>
                <div style={styles.messagesContainer}>
                    {this.messages.map(msg => this.renderMessage(msg))}
                </div>
                <div style={styles.inputContainer}>
                    <input
                        type="text"
                        style={styles.input}
                        placeholder="Type your message... اكتب رسالتك..."
                        value={this.inputValue}
                        onChange={(e) => this.handleInputChange(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && this.sendMessage()}
                    />
                    <button style={styles.sendButton} onClick={() => this.sendMessage()}>
                        ➤
                    </button>
                </div>
            </div>
        );
    }

    protected renderMessage(msg: ChatMessage): React.ReactNode {
        const isUser = msg.sender === 'user';
        return (
            <div key={msg.id} style={isUser ? styles.userMessage : styles.agentMessage}>
                {!isUser && <div style={styles.agentName}>{msg.agentName || 'AI Agent'}</div>}
                <div style={styles.messageContent}>{msg.content}</div>
                <div style={styles.timestamp}>
                    {msg.timestamp.toLocaleTimeString()}
                </div>
            </div>
        );
    }

    protected handleInputChange(value: string): void {
        this.inputValue = value;
        this.update();
    }

    protected async sendMessage(): Promise<void> {
        if (!this.inputValue.trim()) return;

        // Add user message
        const userMsg: ChatMessage = {
            id: Date.now().toString(),
            sender: 'user',
            content: this.inputValue,
            timestamp: new Date()
        };
        this.messages.push(userMsg);
        
        const userInput = this.inputValue;
        this.inputValue = '';
        this.update();

        // Simulate AI response
        setTimeout(() => {
            const agentMsg: ChatMessage = {
                id: (Date.now() + 1).toString(),
                sender: 'agent',
                agentName: 'Code Engineer',
                content: `I received your message: "${userInput}". How can I assist you with this?`,
                timestamp: new Date()
            };
            this.messages.push(agentMsg);
            this.update();
        }, 1000);
    }
}

const styles = {
    container: {
        display: 'flex',
        flexDirection: 'column' as const,
        height: '100%',
        backgroundColor: 'var(--theia-editor-background)'
    },
    messagesContainer: {
        flex: 1,
        overflowY: 'auto' as const,
        padding: '20px'
    },
    userMessage: {
        marginBottom: '15px',
        textAlign: 'right' as const
    },
    agentMessage: {
        marginBottom: '15px',
        textAlign: 'left' as const
    },
    agentName: {
        fontSize: '12px',
        color: '#4ec9b0',
        fontWeight: 'bold',
        marginBottom: '5px'
    },
    messageContent: {
        display: 'inline-block',
        padding: '10px 15px',
        borderRadius: '10px',
        backgroundColor: 'var(--theia-sideBar-background)',
        maxWidth: '70%',
        wordWrap: 'break-word' as const
    },
    timestamp: {
        fontSize: '10px',
        color: 'var(--theia-descriptionForeground)',
        marginTop: '5px'
    },
    inputContainer: {
        display: 'flex',
        padding: '15px',
        borderTop: '1px solid var(--theia-panel-border)',
        backgroundColor: 'var(--theia-sideBar-background)'
    },
    input: {
        flex: 1,
        padding: '10px',
        backgroundColor: 'var(--theia-input-background)',
        color: 'var(--theia-input-foreground)',
        border: '1px solid var(--theia-input-border)',
        borderRadius: '20px',
        fontSize: '14px',
        outline: 'none'
    },
    sendButton: {
        marginLeft: '10px',
        padding: '10px 20px',
        backgroundColor: '#007acc',
        color: 'white',
        border: 'none',
        borderRadius: '20px',
        cursor: 'pointer',
        fontSize: '16px'
    }
};
