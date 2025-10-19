/**
 * MetaGPT Widget - UI Component
 * © 2024 Abdulrhman.pro
 */

import * as React from '@theia/core/shared/react';
import { injectable, inject, postConstruct } from '@theia/core/shared/inversify';
import { ReactWidget } from '@theia/core/lib/browser/widgets/react-widget';
import { MessageService } from '@theia/core';
import { MetaGPTService, ProjectRequirements, AgentUpdate } from '../common/protocol';

@injectable()
export class MetaGPTWidget extends ReactWidget {
    static readonly ID = 'abdulrhman-metagpt-widget';

    @inject(MetaGPTService)
    protected readonly metagptService!: MetaGPTService;

    @inject(MessageService)
    protected readonly messageService!: MessageService;

    protected sessionId: string | null = null;
    protected requirements: string = '';
    protected updates: AgentUpdate[] = [];
    protected isRunning: boolean = false;

    @postConstruct()
    protected init(): void {
        this.id = MetaGPTWidget.ID;
        this.title.label = 'MetaGPT';
        this.title.caption = 'MetaGPT - AI Software Company';
        this.title.iconClass = 'fa fa-robot';
        this.title.closable = true;
        this.update();
    }

    protected render(): React.ReactNode {
        return (
            <div style={styles.container}>
                <div style={styles.header}>
                    <h2 style={styles.title}>🤖 MetaGPT - AI Software Company</h2>
                    <p style={styles.subtitle}>Powered by Abdulrhman.pro AI</p>
                </div>

                <div style={styles.inputSection}>
                    <label style={styles.label}>Project Requirements (العربية/English):</label>
                    <textarea
                        style={styles.textarea}
                        placeholder="Describe your project... أو اكتب بالعربية&#10;Example: Build a todo app with React and Node.js"
                        value={this.requirements}
                        onChange={(e) => this.handleRequirementsChange(e.target.value)}
                        disabled={this.isRunning}
                        rows={6}
                    />
                    <button
                        style={this.isRunning ? styles.buttonDisabled : styles.button}
                        onClick={() => this.startProject()}
                        disabled={this.isRunning || !this.requirements.trim()}
                    >
                        {this.isRunning ? '⏳ Running...' : '🚀 Start Project'}
                    </button>
                </div>

                <div style={styles.updatesSection}>
                    <h3 style={styles.updatesTitle}>Progress Updates:</h3>
                    <div style={styles.updatesList}>
                        {this.updates.length === 0 ? (
                            <p style={styles.emptyState}>No updates yet. Start a project to see progress.</p>
                        ) : (
                            this.updates.map((update, idx) => (
                                <div key={idx} style={styles.updateCard}>
                                    <div style={styles.updateHeader}>
                                        <span style={styles.agent}>{update.agent}</span>
                                        <span style={styles.stage}>{update.stage}</span>
                                    </div>
                                    <p style={styles.updateOutput}>{update.output}</p>
                                    <div style={styles.progressBar}>
                                        <div style={{ ...styles.progressFill, width: `${update.progress}%` }} />
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        );
    }

    protected handleRequirementsChange(value: string): void {
        this.requirements = value;
        this.update();
    }

    protected async startProject(): Promise<void> {
        if (!this.requirements.trim()) {
            this.messageService.warn('Please enter project requirements');
            return;
        }

        try {
            this.isRunning = true;
            this.updates = [];
            this.update();

            // Create session
            const session = await this.metagptService.createSession('user-123'); // TODO: Get real user ID
            this.sessionId = session.sessionId;

            this.messageService.info('🚀 MetaGPT started! Watch the progress below...');

            // Start project
            const projectReqs: ProjectRequirements = {
                description: this.requirements,
                features: this.requirements.split('\n').filter(l => l.trim())
            };

            await this.metagptService.runProject(session.sessionId, projectReqs);

            // Poll for updates (in production, use WebSocket)
            this.pollUpdates();

        } catch (error) {
            this.messageService.error(`Error: ${error}`);
            this.isRunning = false;
            this.update();
        }
    }

    protected async pollUpdates(): Promise<void> {
        if (!this.sessionId) return;

        const interval = setInterval(async () => {
            try {
                const update = await this.metagptService.getProgress(this.sessionId!);
                this.updates.push(update);
                this.update();

                if (update.progress >= 100) {
                    clearInterval(interval);
                    this.isRunning = false;
                    this.messageService.info('✅ Project completed!');
                    this.update();
                }
            } catch (error) {
                clearInterval(interval);
                this.isRunning = false;
                this.update();
            }
        }, 2000);
    }
}

const styles = {
    container: {
        padding: '20px',
        height: '100%',
        overflow: 'auto',
        backgroundColor: 'var(--theia-editor-background)',
        color: 'var(--theia-foreground)'
    },
    header: {
        marginBottom: '20px',
        borderBottom: '2px solid var(--theia-activityBar-border)',
        paddingBottom: '10px'
    },
    title: {
        margin: 0,
        fontSize: '24px',
        color: 'var(--theia-foreground)'
    },
    subtitle: {
        margin: '5px 0 0 0',
        fontSize: '14px',
        color: 'var(--theia-descriptionForeground)'
    },
    inputSection: {
        marginBottom: '20px'
    },
    label: {
        display: 'block',
        marginBottom: '8px',
        fontWeight: 'bold',
        fontSize: '14px'
    },
    textarea: {
        width: '100%',
        padding: '10px',
        marginBottom: '10px',
        backgroundColor: 'var(--theia-input-background)',
        color: 'var(--theia-input-foreground)',
        border: '1px solid var(--theia-input-border)',
        borderRadius: '4px',
        fontSize: '14px',
        fontFamily: 'monospace',
        resize: 'vertical'
    },
    button: {
        padding: '10px 20px',
        backgroundColor: '#007acc',
        color: 'white',
        border: 'none',
        borderRadius: '4px',
        cursor: 'pointer',
        fontSize: '14px',
        fontWeight: 'bold'
    },
    buttonDisabled: {
        padding: '10px 20px',
        backgroundColor: '#666',
        color: '#ccc',
        border: 'none',
        borderRadius: '4px',
        cursor: 'not-allowed',
        fontSize: '14px',
        fontWeight: 'bold'
    },
    updatesSection: {
        marginTop: '20px'
    },
    updatesTitle: {
        fontSize: '18px',
        marginBottom: '10px'
    },
    updatesList: {
        maxHeight: '400px',
        overflow: 'auto'
    },
    emptyState: {
        textAlign: 'center' as const,
        color: 'var(--theia-descriptionForeground)',
        padding: '40px',
        fontStyle: 'italic'
    },
    updateCard: {
        backgroundColor: 'var(--theia-sideBar-background)',
        border: '1px solid var(--theia-panel-border)',
        borderRadius: '6px',
        padding: '15px',
        marginBottom: '10px'
    },
    updateHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        marginBottom: '8px'
    },
    agent: {
        fontWeight: 'bold',
        color: '#4ec9b0'
    },
    stage: {
        fontSize: '12px',
        color: 'var(--theia-descriptionForeground)',
        backgroundColor: 'var(--theia-badge-background)',
        padding: '2px 8px',
        borderRadius: '10px'
    },
    updateOutput: {
        margin: '10px 0',
        fontSize: '13px',
        lineHeight: '1.5'
    },
    progressBar: {
        height: '6px',
        backgroundColor: 'var(--theia-progressBar-background)',
        borderRadius: '3px',
        overflow: 'hidden'
    },
    progressFill: {
        height: '100%',
        backgroundColor: '#4ec9b0',
        transition: 'width 0.3s ease'
    }
};
