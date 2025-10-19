/*
 * Copyright (C) 2024 Abdulrhman.pro and others.
 *
 * Licensed under the MIT License. See License.txt in the project root for license information.
 */

export const GoogleServicesPath = '/services/google';
export const AWSServicesPath = '/services/aws';

// Google Services
export interface GoogleServicesService {
    /**
     * Authenticate with Google OAuth
     */
    authenticate(): Promise<GoogleAuthResult>;

    /**
     * Upload file to Google Drive
     */
    uploadToDrive(file: File, folderId?: string): Promise<GoogleDriveFile>;

    /**
     * List Google Drive files
     */
    listDriveFiles(folderId?: string): Promise<GoogleDriveFile[]>;

    /**
     * Translate text using Google Translate
     */
    translateText(text: string, targetLanguage: string, sourceLanguage?: string): Promise<TranslationResult>;

    /**
     * Convert text to speech using Google TTS
     */
    textToSpeech(text: string, languageCode: string, voiceName?: string): Promise<AudioBuffer>;

    /**
     * Convert speech to text using Google STT
     */
    speechToText(audioData: ArrayBuffer, languageCode: string): Promise<SpeechRecognitionResult>;

    /**
     * Generate content using Gemini AI
     */
    generateWithGemini(prompt: string, model?: string): Promise<GeminiResponse>;
}

// AWS Services
export interface AWSServicesService {
    /**
     * Configure AWS credentials
     */
    configureCredentials(accessKeyId: string, secretAccessKey: string, region: string): Promise<void>;

    /**
     * Upload file to S3
     */
    uploadToS3(file: File, bucket: string, key: string): Promise<S3UploadResult>;

    /**
     * List S3 objects
     */
    listS3Objects(bucket: string, prefix?: string): Promise<S3Object[]>;

    /**
     * Invoke Lambda function
     */
    invokeLambda(functionName: string, payload: any): Promise<LambdaResponse>;

    /**
     * Generate content using Amazon Bedrock
     */
    generateWithBedrock(prompt: string, modelId: string): Promise<BedrockResponse>;

    /**
     * Convert text to speech using Amazon Polly
     */
    synthesizeSpeech(text: string, voiceId: string, languageCode?: string): Promise<AudioBuffer>;

    /**
     * Query Amazon Q for development assistance
     */
    queryAmazonQ(question: string, context?: string): Promise<AmazonQResponse>;
}

// Google Types
export interface GoogleAuthResult {
    accessToken: string;
    refreshToken?: string;
    expiresIn: number;
    user: {
        id: string;
        email: string;
        name: string;
        picture?: string;
    };
}

export interface GoogleDriveFile {
    id: string;
    name: string;
    mimeType: string;
    size?: number;
    createdTime: string;
    modifiedTime: string;
    webViewLink?: string;
    downloadUrl?: string;
}

export interface TranslationResult {
    translatedText: string;
    sourceLanguage: string;
    targetLanguage: string;
    confidence?: number;
}

export interface SpeechRecognitionResult {
    transcript: string;
    confidence: number;
    alternatives?: Array<{
        transcript: string;
        confidence: number;
    }>;
}

export interface GeminiResponse {
    text: string;
    model: string;
    usage: {
        promptTokens: number;
        completionTokens: number;
        totalTokens: number;
    };
    finishReason: string;
}

// AWS Types
export interface S3UploadResult {
    bucket: string;
    key: string;
    etag: string;
    location: string;
    size: number;
}

export interface S3Object {
    key: string;
    size: number;
    lastModified: Date;
    etag: string;
    storageClass: string;
}

export interface LambdaResponse {
    statusCode: number;
    payload: any;
    executedVersion: string;
    logResult?: string;
}

export interface BedrockResponse {
    text: string;
    modelId: string;
    usage: {
        inputTokens: number;
        outputTokens: number;
    };
    finishReason: string;
}

export interface AmazonQResponse {
    answer: string;
    sources?: Array<{
        title: string;
        url?: string;
        snippet: string;
    }>;
    confidence: number;
}

// Service Status
export interface CloudServiceStatus {
    service: 'google' | 'aws';
    status: 'connected' | 'disconnected' | 'error';
    lastCheck: number;
    error?: string;
}

// Configuration
export interface GoogleServicesConfig {
    clientId: string;
    clientSecret: string;
    redirectUri: string;
    scopes: string[];
}

export interface AWSServicesConfig {
    accessKeyId: string;
    secretAccessKey: string;
    region: string;
    accountId: string;
}

// Default configurations
export const DEFAULT_GOOGLE_SCOPES = [
    'https://www.googleapis.com/auth/drive',
    'https://www.googleapis.com/auth/drive.file',
    'https://www.googleapis.com/auth/cloud-translation',
    'https://www.googleapis.com/auth/cloud-platform'
];

export const DEFAULT_AWS_REGION = 'us-east-1';

export const SUPPORTED_LANGUAGES = {
    ar: 'Arabic (العربية)',
    en: 'English',
    es: 'Spanish (Español)',
    fr: 'French (Français)',
    de: 'German (Deutsch)',
    it: 'Italian (Italiano)',
    ja: 'Japanese (日本語)',
    ko: 'Korean (한국어)',
    zh: 'Chinese (中文)',
    pt: 'Portuguese (Português)',
    ru: 'Russian (Русский)',
    hi: 'Hindi (हिन्दी)'
};

export const GOOGLE_TTS_VOICES = {
    'ar-XA': ['ar-XA-Wavenet-A', 'ar-XA-Wavenet-B', 'ar-XA-Wavenet-C'],
    'en-US': ['en-US-Wavenet-A', 'en-US-Wavenet-B', 'en-US-Wavenet-C', 'en-US-Wavenet-D'],
    'en-GB': ['en-GB-Wavenet-A', 'en-GB-Wavenet-B', 'en-GB-Wavenet-C', 'en-GB-Wavenet-D']
};

export const AMAZON_POLLY_VOICES = {
    'ar': ['Zeina'],
    'en-US': ['Joanna', 'Matthew', 'Amy', 'Brian', 'Emma', 'Justin', 'Kendra', 'Kimberly', 'Salli'],
    'en-GB': ['Amy', 'Brian', 'Emma']
};

export const BEDROCK_MODELS = {
    'anthropic.claude-v2': 'Claude v2',
    'anthropic.claude-instant-v1': 'Claude Instant',
    'amazon.titan-text-express-v1': 'Titan Text Express',
    'ai21.j2-ultra-v1': 'Jurassic-2 Ultra',
    'cohere.command-text-v14': 'Command Text'
};