# 🚀 Deployment Guide / دليل النشر

Complete guide for deploying Abdulrhman.pro AI to AWS.

دليل شامل لنشر Abdulrhman.pro AI على AWS.

---

## Prerequisites / المتطلبات الأساسية

### Required Tools / الأدوات المطلوبة

```bash
# Node.js & Yarn
node >= 18.0.0
yarn >= 1.22.0

# Docker
docker >= 20.0.0
docker-compose >= 2.0.0

# AWS CLI
aws-cli >= 2.0.0

# Terraform
terraform >= 1.0.0
```

### AWS Account Setup / إعداد حساب AWS

1. **Create AWS Account** (if you don't have one)
2. **Create IAM User** with the following permissions:
   - AmazonEC2FullAccess
   - AmazonECSFullAccess
   - AmazonRDSFullAccess
   - AmazonS3FullAccess
   - AmazonElastiCacheFullAccess
   - CloudFrontFullAccess
   - Route53FullAccess

3. **Configure AWS CLI**:
```bash
aws configure
# AWS Access Key ID: YOUR_ACCESS_KEY
# AWS Secret Access Key: YOUR_SECRET_KEY
# Default region: us-east-1
# Default output format: json
```

### SSL Certificate / شهادة SSL

Request an SSL certificate in AWS Certificate Manager for `app.abdulrhman.pro`:

```bash
aws acm request-certificate \
  --domain-name app.abdulrhman.pro \
  --validation-method DNS \
  --region us-east-1
```

---

## Step 1: Build Docker Images / بناء صور Docker

```bash
# Login to AWS ECR
aws ecr get-login-password --region us-east-1 | \
  docker login --username AWS --password-stdin 777319171111.dkr.ecr.us-east-1.amazonaws.com

# Build and tag Theia image
docker build -f infrastructure/docker/Dockerfile.theia -t abdulrhman-ai-theia:latest .
docker tag abdulrhman-ai-theia:latest 777319171111.dkr.ecr.us-east-1.amazonaws.com/abdulrhman-ai-theia:latest

# Build and tag MetaGPT image
docker build -f infrastructure/docker/Dockerfile.metagpt -t abdulrhman-ai-metagpt:latest extensions/ai-agents/python
docker tag abdulrhman-ai-metagpt:latest 777319171111.dkr.ecr.us-east-1.amazonaws.com/abdulrhman-ai-metagpt:latest

# Push to ECR
docker push 777319171111.dkr.ecr.us-east-1.amazonaws.com/abdulrhman-ai-theia:latest
docker push 777319171111.dkr.ecr.us-east-1.amazonaws.com/abdulrhman-ai-metagpt:latest
```

---

## Step 2: Deploy Infrastructure / نشر البنية التحتية

```bash
cd infrastructure/terraform

# Copy and edit variables
cp terraform.tfvars.example terraform.tfvars
# Edit terraform.tfvars with your values

# Initialize Terraform
terraform init

# Preview changes
terraform plan

# Apply infrastructure
terraform apply

# Note the outputs:
# - ALB DNS name
# - CloudFront domain
# - RDS endpoint
# - Redis endpoint
```

---

## Step 3: Create ECS Task Definitions / إنشاء تعريفات مهام ECS

Create `theia-task-definition.json`:

```json
{
  "family": "abdulrhman-ai-theia",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "2048",
  "memory": "4096",
  "containerDefinitions": [
    {
      "name": "theia",
      "image": "777319171111.dkr.ecr.us-east-1.amazonaws.com/abdulrhman-ai-theia:latest",
      "portMappings": [
        {
          "containerPort": 3000,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {
          "name": "NODE_ENV",
          "value": "production"
        },
        {
          "name": "METAGPT_SERVICE_URL",
          "value": "http://metagpt-service:8000"
        }
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/abdulrhman-ai",
          "awslogs-region": "us-east-1",
          "awslogs-stream-prefix": "theia"
        }
      }
    }
  ]
}
```

Register task definition:

```bash
aws ecs register-task-definition --cli-input-json file://theia-task-definition.json
```

---

## Step 4: Create ECS Services / إنشاء خدمات ECS

```bash
# Create Theia service
aws ecs create-service \
  --cluster abdulrhman-ai-cluster \
  --service-name abdulrhman-ai-theia-service \
  --task-definition abdulrhman-ai-theia \
  --desired-count 2 \
  --launch-type FARGATE \
  --network-configuration "awsvpcConfiguration={subnets=[subnet-xxx,subnet-yyy],securityGroups=[sg-xxx],assignPublicIp=ENABLED}" \
  --load-balancers "targetGroupArn=arn:aws:elasticloadbalancing:...,containerName=theia,containerPort=3000"

# Create MetaGPT service
aws ecs create-service \
  --cluster abdulrhman-ai-cluster \
  --service-name abdulrhman-ai-metagpt-service \
  --task-definition abdulrhman-ai-metagpt \
  --desired-count 2 \
  --launch-type FARGATE \
  --network-configuration "awsvpcConfiguration={subnets=[subnet-xxx,subnet-yyy],securityGroups=[sg-xxx],assignPublicIp=ENABLED}" \
  --load-balancers "targetGroupArn=arn:aws:elasticloadbalancing:...,containerName=metagpt,containerPort=8000"
```

---

## Step 5: Configure DNS / تكوين DNS

Add CNAME record in your DNS provider:

```
Type: CNAME
Name: app.abdulrhman.pro
Value: <CloudFront-domain-name>
TTL: 300
```

---

## Step 6: Setup CI/CD / إعداد CI/CD

Configure GitHub secrets:

```bash
# Go to: GitHub Repository → Settings → Secrets

# Add the following secrets:
AWS_ACCESS_KEY_ID=<your-access-key>
AWS_SECRET_ACCESS_KEY=<your-secret-key>
```

Now every push to `main` branch will trigger automatic deployment!

---

## Step 7: Verify Deployment / التحقق من النشر

```bash
# Check ECS services status
aws ecs describe-services \
  --cluster abdulrhman-ai-cluster \
  --services abdulrhman-ai-theia-service abdulrhman-ai-metagpt-service

# Check CloudFront distribution
aws cloudfront list-distributions

# Test the application
curl https://app.abdulrhman.pro
```

---

## Monitoring / المراقبة

### CloudWatch Logs

```bash
# View Theia logs
aws logs tail /ecs/abdulrhman-ai --follow --filter-pattern "theia"

# View MetaGPT logs
aws logs tail /ecs/abdulrhman-ai --follow --filter-pattern "metagpt"
```

### CloudWatch Metrics

Dashboard URL: https://console.aws.amazon.com/cloudwatch/

Key metrics to monitor:
- ECS CPU/Memory utilization
- ALB request count & latency
- RDS connections & CPU
- S3 bucket size
- CloudFront requests

---

## Scaling / التوسع

### Horizontal Scaling (More Tasks)

```bash
# Scale Theia service
aws ecs update-service \
  --cluster abdulrhman-ai-cluster \
  --service abdulrhman-ai-theia-service \
  --desired-count 5
```

### Vertical Scaling (Bigger Tasks)

Edit task definition with higher CPU/Memory values and update service.

### Auto Scaling

Create auto-scaling policies:

```bash
aws application-autoscaling register-scalable-target \
  --service-namespace ecs \
  --resource-id service/abdulrhman-ai-cluster/abdulrhman-ai-theia-service \
  --scalable-dimension ecs:service:DesiredCount \
  --min-capacity 2 \
  --max-capacity 10

aws application-autoscaling put-scaling-policy \
  --service-namespace ecs \
  --scalable-dimension ecs:service:DesiredCount \
  --resource-id service/abdulrhman-ai-cluster/abdulrhman-ai-theia-service \
  --policy-name cpu-scaling-policy \
  --policy-type TargetTrackingScaling \
  --target-tracking-scaling-policy-configuration file://scaling-policy.json
```

---

## Backup & Restore / النسخ الاحتياطي والاستعادة

### Database Backup

RDS automated backups are enabled by default (7 days retention).

Manual snapshot:

```bash
aws rds create-db-snapshot \
  --db-instance-identifier abdulrhman-ai-db \
  --db-snapshot-identifier abdulrhman-ai-manual-snapshot-$(date +%Y%m%d)
```

### S3 Backup

Enable versioning (already done in Terraform) and cross-region replication if needed.

---

## Troubleshooting / حل المشاكل

### Service won't start

```bash
# Check ECS events
aws ecs describe-services \
  --cluster abdulrhman-ai-cluster \
  --services abdulrhman-ai-theia-service \
  --query 'services[0].events'

# Check task logs
aws logs tail /ecs/abdulrhman-ai --follow
```

### Database connection issues

```bash
# Test RDS connectivity
aws rds describe-db-instances \
  --db-instance-identifier abdulrhman-ai-db

# Check security groups
aws ec2 describe-security-groups --group-ids sg-xxx
```

### High costs

- Review CloudWatch metrics
- Check for unused resources
- Consider Reserved Instances for long-term savings
- Enable AWS Cost Explorer

---

## Cost Estimation / تقدير التكاليف

Monthly estimate for production deployment:

| Service | Configuration | Monthly Cost (USD) |
|---------|--------------|-------------------|
| ECS Fargate | 4 tasks (2 CPU, 4GB each) | ~$120 |
| RDS PostgreSQL | db.t3.medium | ~$80 |
| ElastiCache Redis | cache.t3.micro | ~$15 |
| S3 | 100 GB + requests | ~$10 |
| CloudFront | 1 TB transfer | ~$85 |
| ALB | Standard | ~$20 |
| **Total** | | **~$330/month** |

*Prices may vary by region and usage*

---

## Security Best Practices / أفضل ممارسات الأمان

1. **Enable AWS WAF** on CloudFront
2. **Use Secrets Manager** for sensitive data
3. **Enable GuardDuty** for threat detection
4. **Regular security updates** for Docker images
5. **Enable CloudTrail** for audit logging
6. **Use VPC endpoints** for private communication
7. **Implement rate limiting** on ALB
8. **Enable encryption** at rest and in transit

---

## Support / الدعم

For deployment issues, please contact:

- **Email**: support@abdulrhman.pro
- **GitHub Issues**: https://github.com/abdulrhman-pro/abdulrhman-pro-ai/issues

---

© 2024 Abdulrhman.pro - All Rights Reserved
