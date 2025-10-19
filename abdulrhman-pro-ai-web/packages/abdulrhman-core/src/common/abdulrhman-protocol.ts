/*
 * Copyright (C) 2024 Abdulrhman.pro and others.
 *
 * Licensed under the MIT License. See License.txt in the project root for license information.
 */

export const AbdulrhmanServicePath = '/services/abdulrhman';

export interface AbdulrhmanService {
    /**
     * Initialize the Abdulrhman.pro AI platform
     */
    initialize(): Promise<void>;

    /**
     * Get platform information
     */
    getPlatformInfo(): Promise<PlatformInfo>;

    /**
     * Check service health
     */
    checkHealth(): Promise<HealthStatus>;
}

export interface PlatformInfo {
    name: string;
    version: string;
    author: string;
    website: string;
    license: string;
    features: string[];
}

export interface HealthStatus {
    status: 'healthy' | 'degraded' | 'unhealthy';
    services: ServiceHealth[];
    timestamp: number;
}

export interface ServiceHealth {
    name: string;
    status: 'online' | 'offline' | 'error';
    message?: string;
    lastCheck: number;
}

export const ABDULRHMAN_PLATFORM_INFO: PlatformInfo = {
    name: 'Abdulrhman.pro AI',
    version: '1.0.0',
    author: 'Abdulrhman.pro',
    website: 'https://abdulrhman.pro',
    license: 'MIT',
    features: [
        'MetaGPT Integration',
        'AI Agents System',
        'Google Cloud Services',
        'AWS Integration',
        'Real-time Collaboration',
        'Arabic/English UI',
        'Progressive Web App',
        'Voice Assistant'
    ]
};