/*
 * Copyright (C) 2024 Abdulrhman.pro and others.
 *
 * Licensed under the MIT License. See License.txt in the project root for license information.
 */

import { ContainerModule } from 'inversify';
import { CommandContribution, MenuContribution } from '@theia/core/lib/common';
import { WebSocketConnectionProvider, FrontendApplicationContribution } from '@theia/core/lib/browser';
import { TabBarToolbarContribution } from '@theia/core/lib/browser/shell/tab-bar-toolbar';

import { AIAgentsContribution } from './ai-agents-contribution';
import { MetaGPTWebClient } from './metagpt-web-client';
import { AIAgentsService, AIAgentsServicePath, MetaGPTService, MetaGPTServicePath } from '../common/ai-agents-protocol';
import { AIAgentsWidget } from './ai-agents-widget';
import { AIAgentsManager } from './ai-agents-manager';
import { VoiceAssistant } from './voice-assistant';

export default new ContainerModule(bind => {
    // Core AI Agents services
    bind(AIAgentsManager).toSelf().inSingletonScope();
    bind(MetaGPTWebClient).toSelf().inSingletonScope();
    bind(VoiceAssistant).toSelf().inSingletonScope();

    // Contributions
    bind(AIAgentsContribution).toSelf().inSingletonScope();
    bind(CommandContribution).toService(AIAgentsContribution);
    bind(MenuContribution).toService(AIAgentsContribution);
    bind(TabBarToolbarContribution).toService(AIAgentsContribution);
    bind(FrontendApplicationContribution).toService(AIAgentsContribution);

    // Widgets
    bind(AIAgentsWidget).toSelf();

    // Service connections
    bind(AIAgentsService).toDynamicValue(ctx => {
        const connection = ctx.container.get(WebSocketConnectionProvider);
        return connection.createProxy<AIAgentsService>(AIAgentsServicePath);
    }).inSingletonScope();

    bind(MetaGPTService).toDynamicValue(ctx => {
        const connection = ctx.container.get(WebSocketConnectionProvider);
        return connection.createProxy<MetaGPTService>(MetaGPTServicePath);
    }).inSingletonScope();
});