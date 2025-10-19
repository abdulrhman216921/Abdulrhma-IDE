/*
 * Copyright (C) 2024 Abdulrhman.pro and others.
 *
 * Licensed under the MIT License. See License.txt in the project root for license information.
 */

import { injectable } from 'inversify';
import { Storage } from '@google-cloud/storage';
import { Translate } from '@google-cloud/translate/build/src/v2';
import { TextToSpeechClient } from '@google-cloud/text-to-speech';
import { SpeechClient } from '@google-cloud/speech';
import { google } from 'googleapis';
import {
    GoogleServicesService,
    GoogleAuthResult,
    GoogleDriveFile,
    TranslationResult,
    SpeechRecognitionResult,
    GeminiResponse
} from '../common/cloud-services-protocol';

@injectable()
export class GoogleServicesImpl implements GoogleServicesService {

    private storage: Storage;
    private translate: Translate;
    private ttsClient: TextToSpeechClient;
    private speechClient: SpeechClient;
    private oauth2Client: any;
    private drive: any;

    constructor() {
        this.initializeServices();
    }

    private initializeServices(): void {
        try {
            // Initialize Google Cloud services
            this.storage = new Storage({
                projectId: process.env.GOOGLE_CLOUD_PROJECT_ID,
                keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS
            });

            this.translate = new Translate({
                projectId: process.env.GOOGLE_CLOUD_PROJECT_ID,
                keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS
            });

            this.ttsClient = new TextToSpeechClient({
                keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS
            });

            this.speechClient = new SpeechClient({
                keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS
            });

            // Initialize OAuth2 client for Drive API
            this.oauth2Client = new google.auth.OAuth2(
                process.env.GOOGLE_CLIENT_ID,
                process.env.GOOGLE_CLIENT_SECRET,
                process.env.GOOGLE_REDIRECT_URI
            );

            this.drive = google.drive({ version: 'v3', auth: this.oauth2Client });

            console.log('✅ Google Services initialized successfully');
        } catch (error) {
            console.error('❌ Failed to initialize Google Services:', error);
        }
    }

    async authenticate(): Promise<GoogleAuthResult> {
        try {
            const authUrl = this.oauth2Client.generateAuthUrl({
                access_type: 'offline',
                scope: [
                    'https://www.googleapis.com/auth/drive',
                    'https://www.googleapis.com/auth/userinfo.profile',
                    'https://www.googleapis.com/auth/userinfo.email'
                ]
            });

            // This would typically involve redirecting the user to authUrl
            // and handling the callback with the authorization code
            // For now, we'll return a mock response
            return {
                accessToken: 'mock-access-token',
                expiresIn: 3600,
                user: {
                    id: 'user-123',
                    email: 'user@abdulrhman.pro',
                    name: 'Abdulrhman User'
                }
            };
        } catch (error) {
            console.error('❌ Google authentication failed:', error);
            throw error;
        }
    }

    async uploadToDrive(file: File, folderId?: string): Promise<GoogleDriveFile> {
        try {
            const fileMetadata: any = {
                name: file.name
            };

            if (folderId) {
                fileMetadata.parents = [folderId];
            }

            const media = {
                mimeType: file.type,
                body: file.stream()
            };

            const response = await this.drive.files.create({
                resource: fileMetadata,
                media: media,
                fields: 'id,name,mimeType,size,createdTime,modifiedTime,webViewLink'
            });

            return {
                id: response.data.id,
                name: response.data.name,
                mimeType: response.data.mimeType,
                size: response.data.size,
                createdTime: response.data.createdTime,
                modifiedTime: response.data.modifiedTime,
                webViewLink: response.data.webViewLink
            };
        } catch (error) {
            console.error('❌ Failed to upload to Google Drive:', error);
            throw error;
        }
    }

    async listDriveFiles(folderId?: string): Promise<GoogleDriveFile[]> {
        try {
            let query = "trashed=false";
            if (folderId) {
                query += ` and '${folderId}' in parents`;
            }

            const response = await this.drive.files.list({
                q: query,
                fields: 'files(id,name,mimeType,size,createdTime,modifiedTime,webViewLink)',
                orderBy: 'modifiedTime desc'
            });

            return response.data.files.map((file: any) => ({
                id: file.id,
                name: file.name,
                mimeType: file.mimeType,
                size: file.size,
                createdTime: file.createdTime,
                modifiedTime: file.modifiedTime,
                webViewLink: file.webViewLink
            }));
        } catch (error) {
            console.error('❌ Failed to list Google Drive files:', error);
            throw error;
        }
    }

    async translateText(
        text: string, 
        targetLanguage: string, 
        sourceLanguage?: string
    ): Promise<TranslationResult> {
        try {
            const [translation] = await this.translate.translate(text, {
                from: sourceLanguage,
                to: targetLanguage
            });

            return {
                translatedText: translation,
                sourceLanguage: sourceLanguage || 'auto',
                targetLanguage: targetLanguage
            };
        } catch (error) {
            console.error('❌ Google Translate failed:', error);
            throw error;
        }
    }

    async textToSpeech(
        text: string, 
        languageCode: string, 
        voiceName?: string
    ): Promise<AudioBuffer> {
        try {
            const request = {
                input: { text: text },
                voice: {
                    languageCode: languageCode,
                    name: voiceName,
                    ssmlGender: 'NEUTRAL' as const
                },
                audioConfig: {
                    audioEncoding: 'MP3' as const,
                    speakingRate: 1.0,
                    pitch: 0.0
                }
            };

            const [response] = await this.ttsClient.synthesizeSpeech(request);
            
            // Convert the audio content to ArrayBuffer
            const audioBuffer = response.audioContent as Buffer;
            return audioBuffer.buffer.slice(
                audioBuffer.byteOffset,
                audioBuffer.byteOffset + audioBuffer.byteLength
            );
        } catch (error) {
            console.error('❌ Google Text-to-Speech failed:', error);
            throw error;
        }
    }

    async speechToText(
        audioData: ArrayBuffer, 
        languageCode: string
    ): Promise<SpeechRecognitionResult> {
        try {
            const request = {
                audio: {
                    content: Buffer.from(audioData).toString('base64')
                },
                config: {
                    encoding: 'WEBM_OPUS' as const,
                    sampleRateHertz: 48000,
                    languageCode: languageCode,
                    alternativeLanguageCodes: ['en-US', 'ar-SA']
                }
            };

            const [response] = await this.speechClient.recognize(request);
            
            if (response.results && response.results.length > 0) {
                const result = response.results[0];
                const alternative = result.alternatives![0];
                
                return {
                    transcript: alternative.transcript!,
                    confidence: alternative.confidence || 0,
                    alternatives: result.alternatives?.slice(1).map(alt => ({
                        transcript: alt.transcript!,
                        confidence: alt.confidence || 0
                    }))
                };
            } else {
                throw new Error('No speech recognition results');
            }
        } catch (error) {
            console.error('❌ Google Speech-to-Text failed:', error);
            throw error;
        }
    }

    async generateWithGemini(prompt: string, model = 'gemini-pro'): Promise<GeminiResponse> {
        try {
            // This would use the actual Gemini API
            // For now, we'll return a mock response
            return {
                text: `Generated response for: ${prompt}`,
                model: model,
                usage: {
                    promptTokens: prompt.length / 4,
                    completionTokens: 100,
                    totalTokens: prompt.length / 4 + 100
                },
                finishReason: 'stop'
            };
        } catch (error) {
            console.error('❌ Gemini generation failed:', error);
            throw error;
        }
    }
}