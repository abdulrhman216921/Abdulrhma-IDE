/*
 * Copyright (C) 2024 Abdulrhman.pro and others.
 *
 * Licensed under the MIT License. See License.txt in the project root for license information.
 */

import { injectable } from 'inversify';
import { S3Client, PutObjectCommand, ListObjectsV2Command } from '@aws-sdk/client-s3';
import { LambdaClient, InvokeCommand } from '@aws-sdk/client-lambda';
import { BedrockRuntimeClient, InvokeModelCommand } from '@aws-sdk/client-bedrock-runtime';
import { PollyClient, SynthesizeSpeechCommand } from '@aws-sdk/client-polly';
import {
    AWSServicesService,
    S3UploadResult,
    S3Object,
    LambdaResponse,
    BedrockResponse,
    AmazonQResponse
} from '../common/cloud-services-protocol';

@injectable()
export class AWSServicesImpl implements AWSServicesService {

    private s3Client: S3Client;
    private lambdaClient: LambdaClient;
    private bedrockClient: BedrockRuntimeClient;
    private pollyClient: PollyClient;
    private region: string = 'us-east-1';

    constructor() {
        this.initializeServices();
    }

    private initializeServices(): void {
        const config = {
            region: this.region,
            credentials: {
                accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
                secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || ''
            }
        };

        this.s3Client = new S3Client(config);
        this.lambdaClient = new LambdaClient(config);
        this.bedrockClient = new BedrockRuntimeClient(config);
        this.pollyClient = new PollyClient(config);

        console.log('✅ AWS Services initialized successfully');
    }

    async configureCredentials(
        accessKeyId: string, 
        secretAccessKey: string, 
        region: string
    ): Promise<void> {
        this.region = region;
        
        const config = {
            region: region,
            credentials: {
                accessKeyId: accessKeyId,
                secretAccessKey: secretAccessKey
            }
        };

        this.s3Client = new S3Client(config);
        this.lambdaClient = new LambdaClient(config);
        this.bedrockClient = new BedrockRuntimeClient(config);
        this.pollyClient = new PollyClient(config);

        console.log('✅ AWS credentials configured successfully');
    }

    async uploadToS3(file: File, bucket: string, key: string): Promise<S3UploadResult> {
        try {
            const arrayBuffer = await file.arrayBuffer();
            const buffer = Buffer.from(arrayBuffer);

            const command = new PutObjectCommand({
                Bucket: bucket,
                Key: key,
                Body: buffer,
                ContentType: file.type,
                Metadata: {
                    'original-name': file.name,
                    'upload-time': new Date().toISOString()
                }
            });

            const response = await this.s3Client.send(command);

            return {
                bucket: bucket,
                key: key,
                etag: response.ETag || '',
                location: `https://${bucket}.s3.${this.region}.amazonaws.com/${key}`,
                size: buffer.length
            };
        } catch (error) {
            console.error('❌ Failed to upload to S3:', error);
            throw error;
        }
    }

    async listS3Objects(bucket: string, prefix?: string): Promise<S3Object[]> {
        try {
            const command = new ListObjectsV2Command({
                Bucket: bucket,
                Prefix: prefix,
                MaxKeys: 1000
            });

            const response = await this.s3Client.send(command);

            return (response.Contents || []).map(obj => ({
                key: obj.Key || '',
                size: obj.Size || 0,
                lastModified: obj.LastModified || new Date(),
                etag: obj.ETag || '',
                storageClass: obj.StorageClass || 'STANDARD'
            }));
        } catch (error) {
            console.error('❌ Failed to list S3 objects:', error);
            throw error;
        }
    }

    async invokeLambda(functionName: string, payload: any): Promise<LambdaResponse> {
        try {
            const command = new InvokeCommand({
                FunctionName: functionName,
                Payload: JSON.stringify(payload),
                InvocationType: 'RequestResponse'
            });

            const response = await this.lambdaClient.send(command);

            let responsePayload = {};
            if (response.Payload) {
                const payloadString = Buffer.from(response.Payload).toString();
                responsePayload = JSON.parse(payloadString);
            }

            return {
                statusCode: response.StatusCode || 200,
                payload: responsePayload,
                executedVersion: response.ExecutedVersion || '$LATEST',
                logResult: response.LogResult
            };
        } catch (error) {
            console.error('❌ Failed to invoke Lambda function:', error);
            throw error;
        }
    }

    async generateWithBedrock(prompt: string, modelId: string): Promise<BedrockResponse> {
        try {
            let body: any;
            
            // Format request based on model
            if (modelId.startsWith('anthropic.claude')) {
                body = {
                    prompt: `Human: ${prompt}\n\nAssistant:`,
                    max_tokens_to_sample: 1000,
                    temperature: 0.7,
                    top_p: 0.9
                };
            } else if (modelId.startsWith('amazon.titan')) {
                body = {
                    inputText: prompt,
                    textGenerationConfig: {
                        maxTokenCount: 1000,
                        temperature: 0.7,
                        topP: 0.9
                    }
                };
            } else {
                // Default format
                body = {
                    prompt: prompt,
                    max_tokens: 1000,
                    temperature: 0.7
                };
            }

            const command = new InvokeModelCommand({
                modelId: modelId,
                body: JSON.stringify(body),
                contentType: 'application/json'
            });

            const response = await this.bedrockClient.send(command);
            
            if (!response.body) {
                throw new Error('No response body from Bedrock');
            }

            const responseBody = JSON.parse(Buffer.from(response.body).toString());
            
            // Extract text based on model response format
            let text = '';
            let inputTokens = 0;
            let outputTokens = 0;

            if (modelId.startsWith('anthropic.claude')) {
                text = responseBody.completion || '';
                inputTokens = responseBody.usage?.input_tokens || 0;
                outputTokens = responseBody.usage?.output_tokens || 0;
            } else if (modelId.startsWith('amazon.titan')) {
                text = responseBody.results?.[0]?.outputText || '';
                inputTokens = responseBody.inputTextTokenCount || 0;
                outputTokens = responseBody.results?.[0]?.tokenCount || 0;
            } else {
                text = responseBody.text || responseBody.generated_text || '';
            }

            return {
                text: text,
                modelId: modelId,
                usage: {
                    inputTokens: inputTokens,
                    outputTokens: outputTokens
                },
                finishReason: responseBody.stop_reason || 'stop'
            };
        } catch (error) {
            console.error('❌ Bedrock generation failed:', error);
            throw error;
        }
    }

    async synthesizeSpeech(
        text: string, 
        voiceId: string, 
        languageCode?: string
    ): Promise<AudioBuffer> {
        try {
            const command = new SynthesizeSpeechCommand({
                Text: text,
                VoiceId: voiceId,
                OutputFormat: 'mp3',
                SampleRate: '22050',
                TextType: 'text',
                LanguageCode: languageCode
            });

            const response = await this.pollyClient.send(command);

            if (!response.AudioStream) {
                throw new Error('No audio stream returned from Polly');
            }

            // Convert stream to ArrayBuffer
            const chunks: Uint8Array[] = [];
            const reader = response.AudioStream.getReader();
            
            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                chunks.push(value);
            }

            const totalLength = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
            const result = new Uint8Array(totalLength);
            let offset = 0;
            
            for (const chunk of chunks) {
                result.set(chunk, offset);
                offset += chunk.length;
            }

            return result.buffer;
        } catch (error) {
            console.error('❌ Amazon Polly synthesis failed:', error);
            throw error;
        }
    }

    async queryAmazonQ(question: string, context?: string): Promise<AmazonQResponse> {
        try {
            // Amazon Q integration would go here
            // For now, we'll return a mock response
            return {
                answer: `Based on your question: "${question}", here's what I found...`,
                sources: [
                    {
                        title: 'AWS Documentation',
                        url: 'https://docs.aws.amazon.com',
                        snippet: 'Relevant documentation snippet...'
                    }
                ],
                confidence: 0.85
            };
        } catch (error) {
            console.error('❌ Amazon Q query failed:', error);
            throw error;
        }
    }
}