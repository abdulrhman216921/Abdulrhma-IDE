# Contributing to Abdulrhman.pro AI

Thank you for your interest in contributing to Abdulrhman.pro AI! 

شكراً لاهتمامك بالمساهمة في Abdulrhman.pro AI!

## 🤝 How to Contribute / كيفية المساهمة

### Reporting Bugs / الإبلاغ عن الأخطاء

1. Check if the bug has already been reported in [Issues](https://github.com/abdulrhman-pro/abdulrhman-pro-ai/issues)
2. If not, create a new issue with:
   - Clear title and description
   - Steps to reproduce
   - Expected vs actual behavior
   - Screenshots (if applicable)
   - Your environment details

### Suggesting Features / اقتراح الميزات

1. Check [Issues](https://github.com/abdulrhman-pro/abdulrhman-pro-ai/issues) to see if it's already proposed
2. Create a new issue with:
   - Clear description of the feature
   - Use cases and benefits
   - Possible implementation approach

### Pull Requests

1. Fork the repository
2. Create a new branch: `git checkout -b feature/your-feature-name`
3. Make your changes
4. Write or update tests
5. Ensure all tests pass: `yarn test`
6. Lint your code: `yarn lint`
7. Commit your changes: `git commit -m "Add: your feature description"`
8. Push to your fork: `git push origin feature/your-feature-name`
9. Open a Pull Request

### Commit Message Guidelines

Use conventional commits:

- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation changes
- `style:` Code style changes (formatting, etc.)
- `refactor:` Code refactoring
- `test:` Adding or updating tests
- `chore:` Maintenance tasks

Example: `feat: add MetaGPT progress tracking`

## 🏗️ Development Setup

```bash
# Clone your fork
git clone https://github.com/YOUR_USERNAME/abdulrhman-pro-ai.git
cd abdulrhman-pro-ai-web

# Install dependencies
yarn install

# Setup environment
cp .env.example .env
# Edit .env with your credentials

# Start development
yarn start:dev
```

## 📝 Code Style

- Use TypeScript for all new code
- Follow existing code patterns
- Add JSDoc comments for public APIs
- Write meaningful variable and function names
- Keep functions small and focused

## ✅ Testing

- Write tests for new features
- Update tests when modifying existing code
- Ensure all tests pass before submitting PR

## 📄 License

By contributing, you agree that your contributions will be licensed under the MIT License.

## 🙏 Thank You!

Your contributions make Abdulrhman.pro AI better for everyone!

© 2024 Abdulrhman.pro
