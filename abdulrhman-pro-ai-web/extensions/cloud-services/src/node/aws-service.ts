/**
 * AWS Services Integration
 * © 2024 Abdulrhman.pro
 */

import { injectable } from '@theia/core/shared/inversify';
import { S3Client, PutObjectCommand, GetObjectCommand, ListObjectsV2Command } from '@aws-sdk/client-s3';
import { LambdaClient, InvokeCommand } from '@aws-sdk/client-lambda';
import { BedrockRuntimeClient, InvokeModelCommand } from '@aws-sdk/client-bedrock-runtime';

@injectable()
export class AWSService {
    
    protected s3Client: S3Client;
    protected lambdaClient: LambdaClient;
    protected bedrockClient: BedrockRuntimeClient;
    protected region: string;
    protected accountId: string;

    constructor() {
        this.region = process.env.AWS_REGION || 'us-east-1';
        this.accountId = process.env.AWS_ACCOUNT_ID || '777319171111';

        const config = {
            region: this.region,
            credentials: {
                accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
                secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!
            }
        };

        this.s3Client = new S3Client(config);
        this.lambdaClient = new LambdaClient(config);
        this.bedrockClient = new BedrockRuntimeClient(config);
    }

    // S3 Operations
    async uploadToS3(bucket: string, key: string, body: Buffer): Promise<string> {
        const command = new PutObjectCommand({
            Bucket: bucket,
            Key: key,
            Body: body
        });

        await this.s3Client.send(command);
        return `s3://${bucket}/${key}`;
    }

    async downloadFromS3(bucket: string, key: string): Promise<Buffer> {
        const command = new GetObjectCommand({
            Bucket: bucket,
            Key: key
        });

        const response = await this.s3Client.send(command);
        const stream = response.Body as any;
        
        return new Promise((resolve, reject) => {
            const chunks: Buffer[] = [];
            stream.on('data', (chunk: Buffer) => chunks.push(chunk));
            stream.on('end', () => resolve(Buffer.concat(chunks)));
            stream.on('error', reject);
        });
    }

    async listS3Objects(bucket: string, prefix?: string): Promise<string[]> {
        const command = new ListObjectsV2Command({
            Bucket: bucket,
            Prefix: prefix
        });

        const response = await this.s3Client.send(command);
        return response.Contents?.map(obj => obj.Key!) || [];
    }

    // Lambda Operations
    async invokeLambda(functionName: string, payload: any): Promise<any> {
        const command = new InvokeCommand({
            FunctionName: functionName,
            Payload: JSON.stringify(payload)
        });

        const response = await this.lambdaClient.send(command);
        const result = JSON.parse(new TextDecoder().decode(response.Payload));
        
        return result;
    }

    // AWS Bedrock (Claude)
    async invokeClaudeModel(prompt: string, modelId: string = 'anthropic.claude-v2'): Promise<string> {
        const payload = {
            prompt: `\n\nHuman: ${prompt}\n\nAssistant:`,
            max_tokens_to_sample: 2000,
            temperature: 0.7,
            top_p: 1
        };

        const command = new InvokeModelCommand({
            modelId,
            body: JSON.stringify(payload),
            contentType: 'application/json',
            accept: 'application/json'
        });

        const response = await this.bedrockClient.send(command);
        const result = JSON.parse(new TextDecoder().decode(response.body));
        
        return result.completion;
    }

    // Amazon Q Integration (simulation - requires actual Q API)
    async invokeAmazonQ(query: string): Promise<string> {
        // This is a simulation - actual Amazon Q integration would use the Q API
        // For now, we use Bedrock's Claude as a substitute
        return this.invokeClaudeModel(query);
    }

    // Health Check
    async healthCheck(): Promise<boolean> {
        try {
            // Test S3 connection
            const command = new ListObjectsV2Command({
                Bucket: process.env.AWS_S3_BUCKET || 'abdulrhman-ai-workspaces',
                MaxKeys: 1
            });
            await this.s3Client.send(command);
            return true;
        } catch (error) {
            console.error('AWS health check failed:', error);
            return false;
        }
    }
}
