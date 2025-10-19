# 🤖 Abdulrhman.pro AI - Cloud-Native AI Development Platform

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Node Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)](https://nodejs.org/)
[![Python Version](https://img.shields.io/badge/python-3.10%2B-blue)](https://www.python.org/)

> منصة ويب مفتوحة المصدر للتطوير المدعوم بالذكاء الاصطناعي، مبنية على Eclipse Theia مع دمج MetaGPT.

**Website:** [https://abdulrhman.pro](https://abdulrhman.pro)  
**App:** [https://app.abdulrhman.pro](https://app.abdulrhman.pro)

---

## ✨ Features / المميزات

### 🎯 Core Features
- **🌐 Web-Based IDE**: Full-featured IDE running in the browser (Eclipse Theia)
- **🤖 AI Agents**: 6 specialized AI agents including MetaGPT integration
- **☁️ Cloud Integration**: Full integration with Google Cloud & AWS services
- **🌍 Bilingual**: Arabic & English interface
- **👥 Real-time Collaboration**: Work together with team members in real-time
- **📱 Progressive Web App**: Install as native app on any device

### 🤖 AI Agents

1. **MetaGPT** - AI Software Company (Main Agent)
   - Full-stack project generation
   - Multi-role collaboration (PM, Architect, Engineer, QA)
   - Live progress tracking

2. **Code Engineer** - Code writing and optimization
   - Powered by: Gemini, Amazon Q, OpenAI
   - Auto-save to cloud

3. **Debugger Agent** - Real-time error detection and fixing
   - Instant error analysis
   - Auto-fix suggestions

4. **Project Manager** - Project organization and tracking
   - Cloud project management
   - Progress dashboard

5. **Code Analyzer** - Performance and security analysis
   - Detailed reports
   - Optimization recommendations

6. **UI/UX Designer** - Interface design and generation
   - Live preview
   - Responsive design

### ☁️ Cloud Services Integration

#### Google Cloud
- Google Cloud Storage
- Google Translate API
- Google Gemini AI
- Google Drive Integration
- Google Sheets Integration

#### Amazon AWS
- Amazon S3
- Amazon Lambda
- Amazon Bedrock
- Amazon Q
- AWS CodeCommit

---

## 🚀 Quick Start / البدء السريع

### Prerequisites / المتطلبات

```bash
node >= 18.0.0
yarn >= 1.22.0
python >= 3.10
docker (optional)
```

### Installation / التثبيت

```bash
# Clone the repository
git clone https://github.com/abdulrhman-pro/abdulrhman-pro-ai.git
cd abdulrhman-pro-ai-web

# Install dependencies
yarn install

# Setup environment variables
cp .env.example .env
# Edit .env with your API keys

# Build the project
yarn build

# Start development server
yarn start:dev
```

### Using Docker / استخدام Docker

```bash
# Start all services
docker-compose -f docker-compose.dev.yml up

# Access the application
# Theia IDE: http://localhost:3000
# MetaGPT Service: http://localhost:8000
```

---

## 📁 Project Structure / هيكل المشروع

```
abdulrhman-pro-ai-web/
├── packages/
│   └── theia-app/              # Theia IDE Application
├── extensions/
│   ├── ai-agents/              # AI Agents + MetaGPT Extension
│   │   ├── src/
│   │   │   ├── browser/       # Frontend Components
│   │   │   ├── node/          # Backend Services
│   │   │   └── common/        # Shared Code
│   │   └── python/            # MetaGPT Python Service
│   ├── cloud-services/        # Google & AWS Integration
│   ├── collaboration/         # Real-time Collaboration
│   ├── ai-chat/              # AI Chat Widget
│   └── abdulrhman-theme/     # Custom Theme
├── infrastructure/
│   ├── docker/               # Docker configurations
│   ├── terraform/            # AWS Infrastructure as Code
│   └── kubernetes/           # K8s deployments
├── frontend-website/         # Landing Page + Dashboard
└── workspace/               # User workspaces

```

---

## 🎨 Screenshots / لقطات الشاشة

*(Screenshots will be added after deployment)*

---

## 🔧 Development / التطوير

### Build Commands / أوامر البناء

```bash
# Build all packages
yarn build

# Watch mode (development)
yarn watch

# Start Theia IDE
yarn start

# Start with watch mode
yarn start:watch

# Run tests
yarn test

# Lint code
yarn lint
```

### Extension Development / تطوير الإضافات

```bash
# Navigate to extension
cd extensions/ai-agents

# Build extension
yarn build

# Watch mode
yarn watch
```

---

## 🌐 Deployment / النشر

### AWS Deployment

```bash
# Setup AWS credentials
export AWS_ACCESS_KEY_ID=your_key
export AWS_SECRET_ACCESS_KEY=your_secret
export AWS_REGION=us-east-1

# Deploy infrastructure
cd infrastructure/terraform
terraform init
terraform plan
terraform apply

# Build and push Docker images
docker build -t abdulrhman-ai:latest .
docker tag abdulrhman-ai:latest 777319171111.dkr.ecr.us-east-1.amazonaws.com/abdulrhman-ai:latest
docker push 777319171111.dkr.ecr.us-east-1.amazonaws.com/abdulrhman-ai:latest

# Deploy to ECS
aws ecs update-service --cluster abdulrhman-pro-ai-cluster --service abdulrhman-ai-service --force-new-deployment
```

---

## 📖 Documentation / التوثيق

Full documentation available at: [docs.abdulrhman.pro](https://docs.abdulrhman.pro)

- [User Guide / دليل المستخدم](./docs/user-guide.md)
- [Developer Guide / دليل المطور](./docs/developer-guide.md)
- [API Reference / مرجع API](./docs/api-reference.md)
- [Architecture / البنية المعمارية](./docs/architecture.md)

---

## 🤝 Contributing / المساهمة

We welcome contributions! Please see [CONTRIBUTING.md](./CONTRIBUTING.md) for details.

نرحب بمساهماتكم! يرجى الاطلاع على [CONTRIBUTING.md](./CONTRIBUTING.md) للتفاصيل.

---

## 📝 License / الترخيص

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.

هذا المشروع مرخص بموجب ترخيص MIT - انظر ملف [LICENSE](./LICENSE) للتفاصيل.

---

## 🙏 Acknowledgments / شكر وتقدير

- Built on [Eclipse Theia](https://theia-ide.org/)
- Powered by [MetaGPT](https://github.com/geekan/MetaGPT)
- Integrated with Google Cloud & AWS

---

## 📧 Contact / التواصل

- **Website**: [https://abdulrhman.pro](https://abdulrhman.pro)
- **Email**: contact@abdulrhman.pro
- **GitHub**: [https://github.com/abdulrhman-pro](https://github.com/abdulrhman-pro)

---

## 🗺️ Roadmap / خارطة الطريق

### Version 1.0 (Current)
- [x] Eclipse Theia Integration
- [x] MetaGPT Service
- [x] 6 AI Agents
- [x] Google Cloud Integration
- [x] AWS Integration
- [ ] Landing Page
- [ ] User Authentication
- [ ] Cloud Storage

### Version 1.1 (Next 1 month)
- [ ] Mobile Apps (iOS/Android)
- [ ] Additional Languages Support
- [ ] More AI Agents
- [ ] Enhanced Collaboration Features

### Version 2.0 (6 months)
- [ ] White-label Solution
- [ ] On-premise Deployment
- [ ] Enterprise Features
- [ ] Advanced Analytics

---

© 2024 Abdulrhman.pro - All Rights Reserved  
Made with ❤️ by Abdulrhman.pro
