/**
 * Google Cloud Services Integration
 * © 2024 Abdulrhman.pro
 */

import { injectable } from '@theia/core/shared/inversify';
import { Storage } from '@google-cloud/storage';
import { v2 as Translate } from '@google-cloud/translate';
import { TextToSpeechClient } from '@google-cloud/text-to-speech';
import { SpeechClient } from '@google-cloud/speech';

@injectable()
export class GoogleCloudService {
    
    protected storage: Storage;
    protected translate: Translate.Translate;
    protected tts: TextToSpeechClient;
    protected speech: SpeechClient;
    
    constructor() {
        // Initialize Google Cloud clients
        this.storage = new Storage({
            projectId: process.env.GOOGLE_PROJECT_ID,
            keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS
        });
        
        this.translate = new Translate.Translate({
            projectId: process.env.GOOGLE_PROJECT_ID,
            keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS
        });
        
        this.tts = new TextToSpeechClient({
            projectId: process.env.GOOGLE_PROJECT_ID,
            keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS
        });
        
        this.speech = new SpeechClient({
            projectId: process.env.GOOGLE_PROJECT_ID,
            keyFilename: process.env.GOOGLE_APPLICATION_CREDENTIALS
        });
    }

    // Cloud Storage Operations
    async uploadFile(bucketName: string, fileName: string, fileContent: Buffer): Promise<string> {
        const bucket = this.storage.bucket(bucketName);
        const file = bucket.file(fileName);
        
        await file.save(fileContent);
        
        return `gs://${bucketName}/${fileName}`;
    }

    async downloadFile(bucketName: string, fileName: string): Promise<Buffer> {
        const bucket = this.storage.bucket(bucketName);
        const file = bucket.file(fileName);
        
        const [contents] = await file.download();
        return contents;
    }

    async listFiles(bucketName: string): Promise<string[]> {
        const bucket = this.storage.bucket(bucketName);
        const [files] = await bucket.getFiles();
        
        return files.map(file => file.name);
    }

    // Translation
    async translateText(text: string, targetLanguage: string): Promise<string> {
        const [translation] = await this.translate.translate(text, targetLanguage);
        return translation;
    }

    async detectLanguage(text: string): Promise<string> {
        const [detection] = await this.translate.detect(text);
        return detection.language;
    }

    // Text-to-Speech
    async textToSpeech(text: string, languageCode: string = 'ar-SA'): Promise<Buffer> {
        const request = {
            input: { text },
            voice: {
                languageCode,
                ssmlGender: 'NEUTRAL' as const
            },
            audioConfig: {
                audioEncoding: 'MP3' as const
            }
        };

        const [response] = await this.tts.synthesizeSpeech(request);
        return response.audioContent as Buffer;
    }

    // Speech-to-Text
    async speechToText(audioContent: Buffer, languageCode: string = 'ar-SA'): Promise<string> {
        const request = {
            audio: {
                content: audioContent.toString('base64')
            },
            config: {
                encoding: 'LINEAR16' as const,
                sampleRateHertz: 16000,
                languageCode
            }
        };

        const [response] = await this.speech.recognize(request);
        const transcription = response.results
            ?.map(result => result.alternatives?.[0]?.transcript)
            .join('\n') || '';
        
        return transcription;
    }

    // Health Check
    async healthCheck(): Promise<boolean> {
        try {
            // Test storage connection
            await this.storage.getBuckets();
            return true;
        } catch (error) {
            console.error('Google Cloud health check failed:', error);
            return false;
        }
    }
}
