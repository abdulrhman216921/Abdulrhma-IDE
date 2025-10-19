/**
 * AI Agents Contribution
 * © 2024 Abdulrhman.pro
 */

import { injectable, inject } from '@theia/core/shared/inversify';
import { Command, CommandContribution, CommandRegistry, MenuContribution, MenuModelRegistry } from '@theia/core/lib/common';
import { CommonMenus, FrontendApplicationContribution } from '@theia/core/lib/browser';
import { WidgetManager } from '@theia/core/lib/browser';
import { MessageService } from '@theia/core';

import { MetaGPTWidget } from './metagpt-widget';
import { AIAgentsChatWidget } from './chat-widget';

export namespace AIAgentsCommands {
    export const OPEN_METAGPT: Command = {
        id: 'ai-agents.open-metagpt',
        label: 'MetaGPT: Open MetaGPT Panel',
        iconClass: 'fa fa-robot'
    };

    export const OPEN_CHAT: Command = {
        id: 'ai-agents.open-chat',
        label: 'AI Chat: Open AI Chat',
        iconClass: 'fa fa-comments'
    };

    export const CREATE_PROJECT: Command = {
        id: 'ai-agents.create-project',
        label: 'MetaGPT: Create New Project',
        iconClass: 'fa fa-plus'
    };
}

@injectable()
export class AIAgentsContribution implements CommandContribution, MenuContribution, FrontendApplicationContribution {

    @inject(WidgetManager)
    protected readonly widgetManager!: WidgetManager;

    @inject(MessageService)
    protected readonly messageService!: MessageService;

    registerCommands(commands: CommandRegistry): void {
        commands.registerCommand(AIAgentsCommands.OPEN_METAGPT, {
            execute: () => this.openMetaGPT()
        });

        commands.registerCommand(AIAgentsCommands.OPEN_CHAT, {
            execute: () => this.openChat()
        });

        commands.registerCommand(AIAgentsCommands.CREATE_PROJECT, {
            execute: () => this.createProject()
        });
    }

    registerMenus(menus: MenuModelRegistry): void {
        menus.registerMenuAction(CommonMenus.VIEW, {
            commandId: AIAgentsCommands.OPEN_METAGPT.id,
            label: 'MetaGPT Panel',
            order: '1'
        });

        menus.registerMenuAction(CommonMenus.VIEW, {
            commandId: AIAgentsCommands.OPEN_CHAT.id,
            label: 'AI Chat',
            order: '2'
        });
    }

    async onStart(): Promise<void> {
        this.messageService.info('🤖 Abdulrhman.pro AI Agents Extension Activated');
    }

    protected async openMetaGPT(): Promise<void> {
        const widget = await this.widgetManager.getOrCreateWidget(MetaGPTWidget.ID);
        widget.title.label = 'MetaGPT';
        widget.title.iconClass = 'fa fa-robot';
        widget.title.closable = true;
        
        if (!widget.isAttached) {
            await this.widgetManager.openWidget(MetaGPTWidget.ID, {
                area: 'right',
                mode: 'split-right'
            });
        }
    }

    protected async openChat(): Promise<void> {
        const widget = await this.widgetManager.getOrCreateWidget(AIAgentsChatWidget.ID);
        widget.title.label = 'AI Chat';
        widget.title.iconClass = 'fa fa-comments';
        widget.title.closable = true;
        
        if (!widget.isAttached) {
            await this.widgetManager.openWidget(AIAgentsChatWidget.ID, {
                area: 'bottom',
                mode: 'split-bottom'
            });
        }
    }

    protected async createProject(): Promise<void> {
        this.messageService.info('Opening MetaGPT Project Creator...');
        await this.openMetaGPT();
    }
}
