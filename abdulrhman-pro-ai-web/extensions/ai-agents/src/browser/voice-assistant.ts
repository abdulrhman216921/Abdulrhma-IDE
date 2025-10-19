/*
 * Copyright (C) 2024 Abdulrhman.pro and others.
 *
 * Licensed under the MIT License. See License.txt in the project root for license information.
 */

import { injectable } from 'inversify';
import { Emitter, Event } from '@theia/core';

declare global {
    interface Window {
        SpeechRecognition: any;
        webkitSpeechRecognition: any;
        speechSynthesis: SpeechSynthesis;
    }
}

@injectable()
export class VoiceAssistant {

    private recognition: any;
    private synthesis: SpeechSynthesis;
    private isListening = false;
    private currentLanguage: 'ar' | 'en' = 'ar';

    private readonly onResultEmitter = new Emitter<string>();
    readonly onResult: Event<string> = this.onResultEmitter.event;

    private readonly onStateChangeEmitter = new Emitter<'listening' | 'stopped' | 'error'>();
    readonly onStateChange: Event<'listening' | 'stopped' | 'error'> = this.onStateChangeEmitter.event;

    get isSupported(): boolean {
        return !!(window.SpeechRecognition || window.webkitSpeechRecognition) && !!window.speechSynthesis;
    }

    get isCurrentlyListening(): boolean {
        return this.isListening;
    }

    async initialize(): Promise<void> {
        console.log('🎤 Initializing Voice Assistant...');

        if (!this.isSupported) {
            console.warn('⚠️ Speech recognition not supported in this browser');
            return;
        }

        // Initialize Speech Recognition
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        this.recognition = new SpeechRecognition();
        
        this.recognition.continuous = false;
        this.recognition.interimResults = false;
        this.recognition.maxAlternatives = 1;
        this.setLanguage(this.currentLanguage);

        // Set up event listeners
        this.recognition.onstart = () => {
            console.log('🎤 Voice recognition started');
            this.isListening = true;
            this.onStateChangeEmitter.fire('listening');
        };

        this.recognition.onresult = (event: any) => {
            const result = event.results[0][0].transcript;
            console.log('🎤 Voice input received:', result);
            this.onResultEmitter.fire(result);
        };

        this.recognition.onerror = (event: any) => {
            console.error('❌ Voice recognition error:', event.error);
            this.isListening = false;
            this.onStateChangeEmitter.fire('error');
        };

        this.recognition.onend = () => {
            console.log('🎤 Voice recognition ended');
            this.isListening = false;
            this.onStateChangeEmitter.fire('stopped');
        };

        // Initialize Speech Synthesis
        this.synthesis = window.speechSynthesis;

        console.log('✅ Voice Assistant initialized successfully');
    }

    setLanguage(language: 'ar' | 'en'): void {
        this.currentLanguage = language;
        
        if (this.recognition) {
            // Set recognition language
            this.recognition.lang = language === 'ar' ? 'ar-SA' : 'en-US';
        }
    }

    startListening(): void {
        if (!this.isSupported) {
            console.warn('⚠️ Speech recognition not supported');
            return;
        }

        if (this.isListening) {
            console.log('🎤 Already listening');
            return;
        }

        try {
            this.recognition.start();
        } catch (error) {
            console.error('❌ Failed to start voice recognition:', error);
            this.onStateChangeEmitter.fire('error');
        }
    }

    stopListening(): void {
        if (this.recognition && this.isListening) {
            this.recognition.stop();
        }
    }

    speak(text: string, language?: 'ar' | 'en'): Promise<void> {
        return new Promise((resolve, reject) => {
            if (!this.synthesis) {
                reject(new Error('Speech synthesis not supported'));
                return;
            }

            // Cancel any ongoing speech
            this.synthesis.cancel();

            const utterance = new SpeechSynthesisUtterance(text);
            
            // Set language and voice
            const lang = language || this.currentLanguage;
            utterance.lang = lang === 'ar' ? 'ar-SA' : 'en-US';
            
            // Find appropriate voice
            const voices = this.synthesis.getVoices();
            const voice = voices.find(v => 
                v.lang.startsWith(lang === 'ar' ? 'ar' : 'en')
            );
            if (voice) {
                utterance.voice = voice;
            }

            // Set speech parameters
            utterance.rate = 0.9;
            utterance.pitch = 1.0;
            utterance.volume = 0.8;

            utterance.onend = () => {
                console.log('🔊 Speech synthesis completed');
                resolve();
            };

            utterance.onerror = (event) => {
                console.error('❌ Speech synthesis error:', event);
                reject(new Error('Speech synthesis failed'));
            };

            console.log('🔊 Speaking:', text);
            this.synthesis.speak(utterance);
        });
    }

    async speakWelcome(agentName: string): Promise<void> {
        const welcomeMessage = this.currentLanguage === 'ar' 
            ? `مرحباً، أنا ${agentName}. كيف يمكنني مساعدتك؟`
            : `Hello, I'm ${agentName}. How can I help you?`;
        
        try {
            await this.speak(welcomeMessage);
        } catch (error) {
            console.error('Failed to speak welcome message:', error);
        }
    }

    async speakResponse(response: string): Promise<void> {
        try {
            await this.speak(response);
        } catch (error) {
            console.error('Failed to speak response:', error);
        }
    }

    getAvailableVoices(): SpeechSynthesisVoice[] {
        if (!this.synthesis) return [];
        return this.synthesis.getVoices();
    }

    getArabicVoices(): SpeechSynthesisVoice[] {
        return this.getAvailableVoices().filter(voice => 
            voice.lang.startsWith('ar')
        );
    }

    getEnglishVoices(): SpeechSynthesisVoice[] {
        return this.getAvailableVoices().filter(voice => 
            voice.lang.startsWith('en')
        );
    }

    dispose(): void {
        if (this.recognition) {
            this.recognition.abort();
        }
        
        if (this.synthesis) {
            this.synthesis.cancel();
        }

        this.onResultEmitter.dispose();
        this.onStateChangeEmitter.dispose();
    }
}