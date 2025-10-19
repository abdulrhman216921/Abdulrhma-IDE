/**
 * AI Agents Backend Module
 * © 2024 Abdulrhman.pro
 */

import { ContainerModule } from '@theia/core/shared/inversify';
import { ConnectionHandler, JsonRpcConnectionHandler } from '@theia/core';
import { MetaGPTService, METAGPT_SERVICE_PATH } from '../common/protocol';
import { AIAgentsService, AI_AGENTS_SERVICE_PATH } from '../common/protocol';
import { MetaGPTServiceImpl } from './metagpt-service-impl';
import { AIAgentsServiceImpl } from './ai-agents-service-impl';

export default new ContainerModule(bind => {
    // Bind MetaGPT Service
    bind(MetaGPTService).to(MetaGPTServiceImpl).inSingletonScope();
    bind(ConnectionHandler).toDynamicValue(ctx =>
        new JsonRpcConnectionHandler(METAGPT_SERVICE_PATH, () =>
            ctx.container.get(MetaGPTService)
        )
    ).inSingletonScope();

    // Bind AI Agents Service
    bind(AIAgentsService).to(AIAgentsServiceImpl).inSingletonScope();
    bind(ConnectionHandler).toDynamicValue(ctx =>
        new JsonRpcConnectionHandler(AI_AGENTS_SERVICE_PATH, () =>
            ctx.container.get(AIAgentsService)
        )
    ).inSingletonScope();
});
