# 🌐 Abdulrhman.pro AI Web Platform

<div align="center">

![Abdulrhman.pro AI](https://img.shields.io/badge/Abdulrhman.pro-AI%20Platform-1a73e8?style=for-the-badge&logo=data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjQiIGhlaWdodD0iMjQiIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTEyIDJMMTMuMDkgOC4yNkwyMCA5TDEzLjA5IDE1Ljc0TDEyIDIyTDEwLjkxIDE1Ljc0TDQgOUwxMC45MSA4LjI2TDEyIDJaIiBmaWxsPSJ3aGl0ZSIvPgo8L3N2Zz4K)
![License](https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge)
![Version](https://img.shields.io/badge/Version-1.0.0-blue.svg?style=for-the-badge)

**منصة التطوير المدعومة بالذكاء الاصطناعي**  
*AI-Powered Development Platform*

[🌐 الموقع الرسمي](https://abdulrhman.pro) • [🚀 المنصة](https://app.abdulrhman.pro) • [📖 الوثائق](https://docs.abdulrhman.pro) • [💬 المجتمع](https://community.abdulrhman.pro)

</div>

---

## 📋 نظرة عامة | Overview

**Abdulrhman.pro AI** هي منصة تطوير ويب مفتوحة المصدر مبنية على Eclipse Theia تجمع بين محرر أكواد احترافي ونظام وكلاء ذكاء اصطناعي متقدم، مع تكامل كامل مع خدمات Google و Amazon AWS.

**Abdulrhman.pro AI** is an open-source web development platform built on Eclipse Theia that combines a professional code editor with an advanced AI agents system, featuring full integration with Google and Amazon AWS services.

### ✨ الميزات الرئيسية | Key Features

- 🤖 **نظام الوكلاء الذكية** - 6 وكلاء متخصصين بما في ذلك MetaGPT
- 🌐 **محرر ويب احترافي** - مبني على Eclipse Theia و Monaco Editor  
- ☁️ **تكامل سحابي** - Google Cloud Services و AWS
- 🗣️ **مساعد صوتي** - Web Speech API للتحكم الصوتي
- 🤝 **تعاون فوري** - Real-time collaboration مع Yjs
- 🌍 **دعم العربية** - واجهة ثنائية اللغة (عربي/إنجليزي)
- 📱 **تطبيق ويب تقدمي** - PWA مع إشعارات وتثبيت
- 🚀 **نشر تلقائي** - CI/CD مع GitHub Actions و AWS

---

## 🏗️ البنية التقنية | Architecture

### 🎯 القاعدة الأساسية | Core Foundation
- **Eclipse Theia** - IDE framework للويب
- **Monaco Editor** - محرر الأكواد المتقدم
- **Node.js + TypeScript** - Backend services
- **React + TypeScript** - Frontend components
- **Python FastAPI** - MetaGPT microservice

### 🧠 نظام الوكلاء الذكية | AI Agents System

| الوكيل | Agent | الوصف | Description |
|--------|-------|--------|-------------|
| 🏢 MetaGPT | MetaGPT Company | شركة تطوير افتراضية متعددة الأدوار | Multi-role virtual software company |
| 💻 مهندس الأكواد | Code Engineer | كتابة وتحسين الأكواد | Code writing and optimization |
| 🐛 مصحح الأخطاء | Debugger Agent | تحليل وإصلاح الأخطاء | Error analysis and fixing |
| 📊 مدير المشاريع | Project Manager | تنظيم وإدارة المشاريع | Project organization and management |
| 🔍 محلل الكود | Code Analyzer | تحليل الأداء والجودة | Performance and quality analysis |
| 🎨 مصمم الواجهات | UI/UX Designer | تصميم الواجهات | Interface design |

### ☁️ التكامل السحابي | Cloud Integration

#### Google Services
- **Google Drive** - تخزين ومشاركة الملفات
- **Google Translate** - ترجمة فورية
- **Google Speech APIs** - التحكم الصوتي
- **Gemini AI** - الذكاء الاصطناعي

#### Amazon AWS Services  
- **Amazon S3** - تخزين الملفات
- **AWS Lambda** - تنفيذ الوظائف
- **Amazon Bedrock** - نماذج الذكاء الاصطناعي
- **Amazon Polly** - تحويل النص لصوت
- **Amazon Q** - مساعد المطورين

---

## 🚀 التثبيت والتشغيل | Installation & Setup

### متطلبات النظام | System Requirements

```bash
Node.js >= 18.0.0
Python >= 3.10
Docker >= 20.10
AWS CLI >= 2.0
Terraform >= 1.0
```

### 1️⃣ استنساخ المشروع | Clone Repository

```bash
git clone https://github.com/abdulrhman-pro/abdulrhman-pro-ai-web.git
cd abdulrhman-pro-ai-web
```

### 2️⃣ تثبيت التبعيات | Install Dependencies

```bash
# Install Node.js dependencies
npm install

# Install Python dependencies for MetaGPT service
cd extensions/ai-agents/src/python
pip install -r requirements.txt
cd ../../../..
```

### 3️⃣ إعداد المتغيرات البيئية | Environment Variables

```bash
# Copy environment template
cp .env.example .env

# Edit environment variables
nano .env
```

```env
# Database
DATABASE_URL=postgresql://abdulrhman:password@localhost:5432/abdulrhman_ai
REDIS_URL=redis://localhost:6379

# AI Services
OPENAI_API_KEY=your_openai_key
GEMINI_API_KEY=your_gemini_key
ANTHROPIC_API_KEY=your_anthropic_key

# Google Cloud
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_PROJECT_ID=your_google_project_id

# AWS
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
AWS_REGION=us-east-1
```

### 4️⃣ تشغيل التطوير المحلي | Development Setup

```bash
# Start development environment with Docker
docker-compose -f docker-compose.dev.yml up

# Or run services individually
npm run start:dev
```

### 5️⃣ الوصول للتطبيق | Access Application

- **المنصة الرئيسية**: http://localhost:3000
- **خدمة MetaGPT**: http://localhost:8000  
- **قاعدة البيانات**: http://localhost:5050 (pgAdmin)
- **Redis**: http://localhost:8081 (Redis Commander)

---

## 🐳 النشر باستخدام Docker | Docker Deployment

### تطوير محلي | Local Development

```bash
# Start development environment
docker-compose -f docker-compose.dev.yml up -d

# View logs
docker-compose -f docker-compose.dev.yml logs -f

# Stop services
docker-compose -f docker-compose.dev.yml down
```

### بيئة الإنتاج | Production Environment

```bash
# Build and start production
docker-compose up -d

# Scale services
docker-compose up -d --scale theia-backend=3 --scale metagpt-service=2

# Monitor services
docker-compose ps
docker-compose logs -f
```

---

## ☁️ النشر على AWS | AWS Deployment

### 1️⃣ إعداد Terraform | Terraform Setup

```bash
cd infrastructure/terraform

# Initialize Terraform
terraform init

# Plan deployment
terraform plan -var-file="production.tfvars"

# Apply infrastructure
terraform apply -var-file="production.tfvars"
```

### 2️⃣ بناء ورفع الصور | Build & Push Images

```bash
# Configure AWS CLI
aws configure

# Login to ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin 777319171111.dkr.ecr.us-east-1.amazonaws.com

# Build and push images
docker build -t abdulrhman-ai/theia -f infrastructure/docker/Dockerfile.theia .
docker tag abdulrhman-ai/theia:latest 777319171111.dkr.ecr.us-east-1.amazonaws.com/abdulrhman-ai/theia:latest
docker push 777319171111.dkr.ecr.us-east-1.amazonaws.com/abdulrhman-ai/theia:latest

docker build -t abdulrhman-ai/metagpt -f infrastructure/docker/Dockerfile.metagpt extensions/ai-agents/src/python
docker tag abdulrhman-ai/metagpt:latest 777319171111.dkr.ecr.us-east-1.amazonaws.com/abdulrhman-ai/metagpt:latest
docker push 777319171111.dkr.ecr.us-east-1.amazonaws.com/abdulrhman-ai/metagpt:latest
```

### 3️⃣ CI/CD التلقائي | Automated CI/CD

يتم النشر تلقائياً عند الدفع إلى `main` branch باستخدام GitHub Actions.

Automatic deployment occurs when pushing to `main` branch using GitHub Actions.

---

## 🔧 التطوير | Development

### بنية المشروع | Project Structure

```
abdulrhman-pro-ai-web/
├── packages/                    # Core Theia packages
│   ├── theia-app/              # Main Theia application
│   └── abdulrhman-core/        # Core services
├── extensions/                  # Custom extensions
│   ├── ai-agents/              # AI agents system + MetaGPT
│   ├── cloud-services/         # Google & AWS integration
│   ├── collaboration/          # Real-time collaboration
│   ├── arabic-support/         # Arabic language support
│   └── abdulrhman-theme/       # Custom theme
├── infrastructure/             # Infrastructure as Code
│   ├── docker/                 # Docker configurations
│   ├── terraform/              # AWS infrastructure
│   └── kubernetes/             # K8s manifests (optional)
├── frontend-website/           # Landing page & dashboard
└── docs/                       # Documentation
```

### إضافة وكيل ذكي جديد | Adding New AI Agent

```typescript
// 1. Define agent in protocol
export interface NewAgent extends AIAgent {
    specialCapability: string;
}

// 2. Implement agent service
@injectable()
export class NewAgentService implements AgentService {
    async processMessage(message: string): Promise<AgentResponse> {
        // Implementation
    }
}

// 3. Register in module
bind(NewAgentService).toSelf().inSingletonScope();
```

### إضافة خدمة سحابية | Adding Cloud Service

```typescript
// 1. Define service interface
export interface NewCloudService {
    authenticate(): Promise<AuthResult>;
    performAction(data: any): Promise<ActionResult>;
}

// 2. Implement service
@injectable()
export class NewCloudServiceImpl implements NewCloudService {
    // Implementation
}

// 3. Add to cloud services module
```

---

## 🧪 الاختبار | Testing

```bash
# Run all tests
npm test

# Run specific test suite
npm test -- --testNamePattern="AI Agents"

# Run with coverage
npm run test:coverage

# E2E tests
npm run test:e2e
```

---

## 📊 المراقبة | Monitoring

### Metrics & Logging

- **CloudWatch** - AWS monitoring
- **Prometheus** - Metrics collection  
- **Grafana** - Dashboards
- **ELK Stack** - Log aggregation (optional)

### Health Checks

```bash
# Application health
curl https://app.abdulrhman.pro/health

# MetaGPT service health  
curl https://app.abdulrhman.pro/api/metagpt/health

# Database connection
curl https://app.abdulrhman.pro/api/db/health
```

---

## 🔒 الأمان | Security

### Authentication & Authorization
- **OAuth 2.0** - Google & GitHub authentication
- **JWT Tokens** - Session management
- **RBAC** - Role-based access control

### Security Measures
- **HTTPS** - SSL/TLS encryption
- **CORS** - Cross-origin protection
- **Rate Limiting** - API protection
- **Input Validation** - XSS/Injection prevention
- **AWS WAF** - Web application firewall

---

## 🌍 التدويل | Internationalization

### Supported Languages
- 🇸🇦 **العربية** (Arabic) - Default
- 🇺🇸 **English** - Secondary
- 🇫🇷 **Français** - Coming soon
- 🇪🇸 **Español** - Coming soon

### Adding New Language

```bash
# 1. Create translation file
cp extensions/arabic-support/data/translations/ar.json extensions/arabic-support/data/translations/fr.json

# 2. Translate content
# Edit fr.json with French translations

# 3. Register language
# Add to supported languages in configuration
```

---

## 📱 Progressive Web App

### PWA Features
- ✅ **Offline Support** - Service Workers
- ✅ **App Installation** - Add to Home Screen
- ✅ **Push Notifications** - Real-time alerts
- ✅ **Background Sync** - Offline actions sync
- ✅ **Responsive Design** - Mobile-first approach

### Installing as App

1. **Desktop**: Click install button in address bar
2. **Mobile**: Use "Add to Home Screen" option
3. **iOS**: Share menu → "Add to Home Screen"

---

## 🤝 المساهمة | Contributing

نرحب بمساهماتكم! يرجى قراءة [دليل المساهمة](CONTRIBUTING.md) للتفاصيل.

We welcome contributions! Please read our [Contributing Guide](CONTRIBUTING.md) for details.

### Development Workflow

1. **Fork** the repository
2. **Create** feature branch: `git checkout -b feature/amazing-feature`
3. **Commit** changes: `git commit -m 'Add amazing feature'`
4. **Push** to branch: `git push origin feature/amazing-feature`
5. **Open** Pull Request

### Code Style

```bash
# Format code
npm run format

# Lint code
npm run lint

# Type check
npm run type-check
```

---

## 📄 الترخيص | License

هذا المشروع مرخص تحت رخصة MIT - راجع ملف [LICENSE](LICENSE) للتفاصيل.

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 الشكر والتقدير | Acknowledgments

- **Eclipse Theia** - Amazing IDE framework
- **MetaGPT** - Multi-agent programming framework
- **Monaco Editor** - Excellent code editor
- **Google Cloud** - AI and cloud services
- **Amazon AWS** - Cloud infrastructure
- **Open Source Community** - Continuous inspiration

---

## 📞 الدعم والتواصل | Support & Contact

### 🌐 الروابط الرسمية | Official Links
- **الموقع الرسمي**: https://abdulrhman.pro
- **المنصة**: https://app.abdulrhman.pro
- **الوثائق**: https://docs.abdulrhman.pro
- **المجتمع**: https://community.abdulrhman.pro

### 📧 التواصل | Contact
- **البريد الإلكتروني**: support@abdulrhman.pro
- **تويتر**: [@AbdulrhmanPro](https://twitter.com/AbdulrhmanPro)
- **لينكد إن**: [Abdulrhman.pro](https://linkedin.com/company/abdulrhman-pro)

### 🐛 الإبلاغ عن المشاكل | Bug Reports
- **GitHub Issues**: [Report Bug](https://github.com/abdulrhman-pro/abdulrhman-pro-ai-web/issues/new?template=bug_report.md)
- **Feature Requests**: [Request Feature](https://github.com/abdulrhman-pro/abdulrhman-pro-ai-web/issues/new?template=feature_request.md)

---

## 🗺️ خارطة الطريق | Roadmap

### الإصدار 1.1 | Version 1.1 (Q1 2025)
- [ ] تطبيق موبايل (iOS/Android)
- [ ] دعم لغات إضافية (فرنسي، إسباني)
- [ ] وكلاء ذكية جديدة
- [ ] تحسينات الأداء

### الإصدار 1.5 | Version 1.5 (Q2 2025)  
- [ ] سوق القوالب الجاهزة
- [ ] تكامل مع منصات أخرى
- [ ] API عامة للمطورين
- [ ] ميزات Enterprise

### الإصدار 2.0 | Version 2.0 (Q3 2025)
- [ ] White-label للمؤسسات
- [ ] On-premise deployment
- [ ] Advanced AI capabilities
- [ ] Machine learning workflows

---

<div align="center">

**صُنع بـ ❤️ في المملكة العربية السعودية**  
**Made with ❤️ in Saudi Arabia**

© 2024 Abdulrhman.pro - جميع الحقوق محفوظة | All Rights Reserved

[![GitHub stars](https://img.shields.io/github/stars/abdulrhman-pro/abdulrhman-pro-ai-web?style=social)](https://github.com/abdulrhman-pro/abdulrhman-pro-ai-web/stargazers)
[![GitHub forks](https://img.shields.io/github/forks/abdulrhman-pro/abdulrhman-pro-ai-web?style=social)](https://github.com/abdulrhman-pro/abdulrhman-pro-ai-web/network/members)
[![GitHub issues](https://img.shields.io/github/issues/abdulrhman-pro/abdulrhman-pro-ai-web)](https://github.com/abdulrhman-pro/abdulrhman-pro-ai-web/issues)

</div>