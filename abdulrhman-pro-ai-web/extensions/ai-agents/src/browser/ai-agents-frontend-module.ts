/**
 * AI Agents Frontend Module
 * © 2024 Abdulrhman.pro
 */

import { ContainerModule } from '@theia/core/shared/inversify';
import { WebSocketConnectionProvider } from '@theia/core/lib/browser';
import { CommandContribution, MenuContribution } from '@theia/core/lib/common';
import { FrontendApplicationContribution, WidgetFactory } from '@theia/core/lib/browser';

import { MetaGPTService, METAGPT_SERVICE_PATH } from '../common/protocol';
import { AIAgentsService, AI_AGENTS_SERVICE_PATH } from '../common/protocol';
import { MetaGPTWidget } from './metagpt-widget';
import { AIAgentsContribution } from './ai-agents-contribution';
import { AIAgentsChatWidget } from './chat-widget';

export default new ContainerModule(bind => {
    // Bind services
    bind(MetaGPTService).toDynamicValue(ctx => {
        const connection = ctx.container.get(WebSocketConnectionProvider);
        return connection.createProxy<MetaGPTService>(METAGPT_SERVICE_PATH);
    }).inSingletonScope();

    bind(AIAgentsService).toDynamicValue(ctx => {
        const connection = ctx.container.get(WebSocketConnectionProvider);
        return connection.createProxy<AIAgentsService>(AI_AGENTS_SERVICE_PATH);
    }).inSingletonScope();

    // Bind contributions
    bind(AIAgentsContribution).toSelf().inSingletonScope();
    bind(CommandContribution).toService(AIAgentsContribution);
    bind(MenuContribution).toService(AIAgentsContribution);
    bind(FrontendApplicationContribution).toService(AIAgentsContribution);

    // Bind widgets
    bind(MetaGPTWidget).toSelf();
    bind(WidgetFactory).toDynamicValue(ctx => ({
        id: MetaGPTWidget.ID,
        createWidget: () => ctx.container.get<MetaGPTWidget>(MetaGPTWidget)
    })).inSingletonScope();

    bind(AIAgentsChatWidget).toSelf();
    bind(WidgetFactory).toDynamicValue(ctx => ({
        id: AIAgentsChatWidget.ID,
        createWidget: () => ctx.container.get<AIAgentsChatWidget>(AIAgentsChatWidget)
    })).inSingletonScope();
});
