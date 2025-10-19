#!/bin/bash
# Abdulrhman.pro AI Web Platform - Deployment Script
# Copyright (C) 2024 Abdulrhman.pro and others.
# Licensed under the MIT License.

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
PROJECT_NAME="abdulrhman-ai"
AWS_REGION="us-east-1"
AWS_ACCOUNT_ID="777319171111"
ECR_REGISTRY="${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com"

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check prerequisites
check_prerequisites() {
    print_status "Checking prerequisites..."
    
    if ! command_exists aws; then
        print_error "AWS CLI is not installed. Please install AWS CLI."
        exit 1
    fi
    
    if ! command_exists docker; then
        print_error "Docker is not installed. Please install Docker."
        exit 1
    fi
    
    if ! command_exists terraform; then
        print_error "Terraform is not installed. Please install Terraform."
        exit 1
    fi
    
    # Check AWS credentials
    if ! aws sts get-caller-identity >/dev/null 2>&1; then
        print_error "AWS credentials are not configured. Please run 'aws configure'."
        exit 1
    fi
    
    print_success "All prerequisites met!"
}

# Build and push Docker images
build_and_push_images() {
    print_status "Building and pushing Docker images..."
    
    # Login to ECR
    print_status "Logging in to Amazon ECR..."
    aws ecr get-login-password --region $AWS_REGION | docker login --username AWS --password-stdin $ECR_REGISTRY
    
    # Build Theia image
    print_status "Building Theia image..."
    docker build -t ${PROJECT_NAME}/theia -f infrastructure/docker/Dockerfile.theia .
    docker tag ${PROJECT_NAME}/theia:latest ${ECR_REGISTRY}/${PROJECT_NAME}/theia:latest
    docker tag ${PROJECT_NAME}/theia:latest ${ECR_REGISTRY}/${PROJECT_NAME}/theia:$(git rev-parse --short HEAD)
    
    print_status "Pushing Theia image..."
    docker push ${ECR_REGISTRY}/${PROJECT_NAME}/theia:latest
    docker push ${ECR_REGISTRY}/${PROJECT_NAME}/theia:$(git rev-parse --short HEAD)
    
    # Build MetaGPT image
    print_status "Building MetaGPT image..."
    docker build -t ${PROJECT_NAME}/metagpt -f infrastructure/docker/Dockerfile.metagpt extensions/ai-agents/src/python
    docker tag ${PROJECT_NAME}/metagpt:latest ${ECR_REGISTRY}/${PROJECT_NAME}/metagpt:latest
    docker tag ${PROJECT_NAME}/metagpt:latest ${ECR_REGISTRY}/${PROJECT_NAME}/metagpt:$(git rev-parse --short HEAD)
    
    print_status "Pushing MetaGPT image..."
    docker push ${ECR_REGISTRY}/${PROJECT_NAME}/metagpt:latest
    docker push ${ECR_REGISTRY}/${PROJECT_NAME}/metagpt:$(git rev-parse --short HEAD)
    
    print_success "Docker images built and pushed successfully!"
}

# Deploy infrastructure with Terraform
deploy_infrastructure() {
    print_status "Deploying infrastructure with Terraform..."
    
    cd infrastructure/terraform
    
    # Initialize Terraform
    terraform init
    
    # Plan deployment
    print_status "Planning Terraform deployment..."
    terraform plan -out=tfplan
    
    # Apply deployment
    print_status "Applying Terraform deployment..."
    terraform apply -auto-approve tfplan
    
    cd ../..
    
    print_success "Infrastructure deployed successfully!"
}

# Update ECS services
update_ecs_services() {
    print_status "Updating ECS services..."
    
    # Update Theia service
    print_status "Updating Theia service..."
    aws ecs update-service \
        --cluster ${PROJECT_NAME}-cluster \
        --service ${PROJECT_NAME}-theia-service \
        --force-new-deployment \
        --region $AWS_REGION
    
    # Update MetaGPT service
    print_status "Updating MetaGPT service..."
    aws ecs update-service \
        --cluster ${PROJECT_NAME}-cluster \
        --service ${PROJECT_NAME}-metagpt-service \
        --force-new-deployment \
        --region $AWS_REGION
    
    # Wait for services to stabilize
    print_status "Waiting for services to stabilize..."
    aws ecs wait services-stable \
        --cluster ${PROJECT_NAME}-cluster \
        --services ${PROJECT_NAME}-theia-service \
        --region $AWS_REGION
    
    aws ecs wait services-stable \
        --cluster ${PROJECT_NAME}-cluster \
        --services ${PROJECT_NAME}-metagpt-service \
        --region $AWS_REGION
    
    print_success "ECS services updated successfully!"
}

# Deploy frontend to S3 and CloudFront
deploy_frontend() {
    print_status "Deploying frontend..."
    
    # Build frontend
    cd frontend-website
    npm ci
    npm run build
    
    # Deploy to S3
    print_status "Uploading to S3..."
    aws s3 sync dist/ s3://${PROJECT_NAME}-frontend-bucket --delete --region $AWS_REGION
    
    # Invalidate CloudFront cache
    print_status "Invalidating CloudFront cache..."
    DISTRIBUTION_ID=$(aws cloudfront list-distributions --query "DistributionList.Items[?Comment=='${PROJECT_NAME} Frontend'].Id" --output text --region $AWS_REGION)
    if [ -n "$DISTRIBUTION_ID" ]; then
        aws cloudfront create-invalidation --distribution-id $DISTRIBUTION_ID --paths "/*" --region $AWS_REGION
    fi
    
    cd ..
    
    print_success "Frontend deployed successfully!"
}

# Health check
health_check() {
    print_status "Performing health check..."
    
    # Get ALB DNS name
    ALB_DNS=$(aws elbv2 describe-load-balancers --names ${PROJECT_NAME}-alb --query "LoadBalancers[0].DNSName" --output text --region $AWS_REGION)
    
    if [ "$ALB_DNS" != "None" ] && [ -n "$ALB_DNS" ]; then
        print_status "Checking application health..."
        
        # Check Theia health
        if curl -f -s "https://$ALB_DNS/health" >/dev/null; then
            print_success "Theia service is healthy"
        else
            print_warning "Theia service health check failed"
        fi
        
        # Check MetaGPT health
        if curl -f -s "https://$ALB_DNS/api/metagpt/health" >/dev/null; then
            print_success "MetaGPT service is healthy"
        else
            print_warning "MetaGPT service health check failed"
        fi
    else
        print_warning "Could not retrieve ALB DNS name for health check"
    fi
}

# Main deployment function
main() {
    echo "🚀 Deploying Abdulrhman.pro AI Web Platform to AWS..."
    echo ""
    
    # Parse command line arguments
    SKIP_BUILD=false
    SKIP_INFRASTRUCTURE=false
    SKIP_SERVICES=false
    SKIP_FRONTEND=false
    
    while [[ $# -gt 0 ]]; do
        case $1 in
            --skip-build)
                SKIP_BUILD=true
                shift
                ;;
            --skip-infrastructure)
                SKIP_INFRASTRUCTURE=true
                shift
                ;;
            --skip-services)
                SKIP_SERVICES=true
                shift
                ;;
            --skip-frontend)
                SKIP_FRONTEND=true
                shift
                ;;
            --help)
                echo "Usage: $0 [OPTIONS]"
                echo ""
                echo "Options:"
                echo "  --skip-build          Skip building and pushing Docker images"
                echo "  --skip-infrastructure Skip Terraform infrastructure deployment"
                echo "  --skip-services       Skip ECS services update"
                echo "  --skip-frontend       Skip frontend deployment"
                echo "  --help               Show this help message"
                exit 0
                ;;
            *)
                print_error "Unknown option: $1"
                exit 1
                ;;
        esac
    done
    
    # Check prerequisites
    check_prerequisites
    
    # Build and push images
    if [ "$SKIP_BUILD" = false ]; then
        build_and_push_images
    else
        print_warning "Skipping Docker build and push"
    fi
    
    # Deploy infrastructure
    if [ "$SKIP_INFRASTRUCTURE" = false ]; then
        deploy_infrastructure
    else
        print_warning "Skipping infrastructure deployment"
    fi
    
    # Update ECS services
    if [ "$SKIP_SERVICES" = false ]; then
        update_ecs_services
    else
        print_warning "Skipping ECS services update"
    fi
    
    # Deploy frontend
    if [ "$SKIP_FRONTEND" = false ]; then
        deploy_frontend
    else
        print_warning "Skipping frontend deployment"
    fi
    
    # Health check
    health_check
    
    echo ""
    print_success "🎉 Deployment completed successfully!"
    echo ""
    echo "Application URLs:"
    echo "  🌐 Main Platform: https://app.abdulrhman.pro"
    echo "  📊 Dashboard: https://abdulrhman.pro"
    echo "  📖 Documentation: https://docs.abdulrhman.pro"
    echo ""
    print_status "For monitoring and logs, check AWS CloudWatch console."
}

# Run main function
main "$@"