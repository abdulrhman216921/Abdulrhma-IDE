/*
 * Copyright (C) 2024 Abdulrhman.pro and others.
 *
 * Licensed under the MIT License. See License.txt in the project root for license information.
 */

export const CollaborationServicePath = '/services/collaboration';

export interface CollaborationService {
    /**
     * Join a collaboration session
     */
    joinSession(sessionId: string, user: CollaborationUser): Promise<CollaborationSession>;

    /**
     * Leave a collaboration session
     */
    leaveSession(sessionId: string, userId: string): Promise<void>;

    /**
     * Get active sessions for a workspace
     */
    getActiveSessions(workspaceId: string): Promise<CollaborationSession[]>;

    /**
     * Send cursor position update
     */
    updateCursor(sessionId: string, cursor: CursorPosition): Promise<void>;

    /**
     * Send text selection update
     */
    updateSelection(sessionId: string, selection: TextSelection): Promise<void>;

    /**
     * Add comment to code
     */
    addComment(sessionId: string, comment: CodeComment): Promise<void>;

    /**
     * Resolve comment
     */
    resolveComment(sessionId: string, commentId: string): Promise<void>;
}

export interface CollaborationUser {
    id: string;
    name: string;
    email: string;
    avatar?: string;
    color: string;
    role: 'owner' | 'editor' | 'viewer';
}

export interface CollaborationSession {
    id: string;
    workspaceId: string;
    name: string;
    users: CollaborationUser[];
    createdAt: number;
    lastActivity: number;
    settings: SessionSettings;
}

export interface SessionSettings {
    allowAnonymous: boolean;
    maxUsers: number;
    permissions: {
        canEdit: boolean;
        canComment: boolean;
        canInvite: boolean;
    };
}

export interface CursorPosition {
    userId: string;
    fileUri: string;
    line: number;
    column: number;
    timestamp: number;
}

export interface TextSelection {
    userId: string;
    fileUri: string;
    startLine: number;
    startColumn: number;
    endLine: number;
    endColumn: number;
    timestamp: number;
}

export interface CodeComment {
    id: string;
    userId: string;
    fileUri: string;
    line: number;
    column: number;
    content: string;
    resolved: boolean;
    createdAt: number;
    updatedAt: number;
    replies: CommentReply[];
}

export interface CommentReply {
    id: string;
    userId: string;
    content: string;
    createdAt: number;
}

export interface CollaborationEvent {
    type: 'user-joined' | 'user-left' | 'cursor-update' | 'selection-update' | 'comment-added' | 'comment-resolved' | 'file-changed';
    sessionId: string;
    userId: string;
    data: any;
    timestamp: number;
}

export interface FileChange {
    fileUri: string;
    operation: 'insert' | 'delete' | 'replace';
    position: {
        line: number;
        column: number;
    };
    content: string;
    length?: number;
    userId: string;
    timestamp: number;
}

export interface UserPresence {
    userId: string;
    status: 'active' | 'idle' | 'away';
    lastSeen: number;
    currentFile?: string;
    cursor?: CursorPosition;
    selection?: TextSelection;
}

// Default user colors for collaboration
export const USER_COLORS = [
    '#FF6B6B', // Red
    '#4ECDC4', // Teal
    '#45B7D1', // Blue
    '#96CEB4', // Green
    '#FFEAA7', // Yellow
    '#DDA0DD', // Plum
    '#98D8C8', // Mint
    '#F7DC6F', // Light Yellow
    '#BB8FCE', // Light Purple
    '#85C1E9'  // Light Blue
];

export const COLLABORATION_EVENTS = {
    USER_JOINED: 'user-joined',
    USER_LEFT: 'user-left',
    CURSOR_UPDATE: 'cursor-update',
    SELECTION_UPDATE: 'selection-update',
    COMMENT_ADDED: 'comment-added',
    COMMENT_RESOLVED: 'comment-resolved',
    FILE_CHANGED: 'file-changed',
    PRESENCE_UPDATE: 'presence-update'
} as const;