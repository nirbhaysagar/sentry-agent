# 🛠️ Building Sentry - Development Guide

This guide will help you set up the development environment and understand how to build Sentry, the open-source developer security agent.

## 📋 Project Overview

Sentry is a security agent that helps developers catch security mistakes before they ship. It provides:

- **Secret Scanning**: Detects leaked API keys, tokens, JWTs, and .env values
- **Dependency Auditing**: Finds vulnerabilities in npm and pip packages  
- **Configuration Scanning**: Uses Semgrep rules to find unsafe code patterns
- **Container Security**: Catches Dockerfile misconfigurations using Trivy
- **Automated PR Bot**: Posts security findings as GitHub PR comments
- **CLI Tool**: Run scans locally before committing code

## 🏗️ Architecture Overview

Sentry wraps existing, battle-tested security tools using Node.js's `child_process`, parses their JSON output, and presents findings in a clean format through:

1. **CLI Interface**: Command-line tool for local scanning
2. **GitHub Action**: Automated scanning on pull requests
3. **Core Scanners**: Integration with Semgrep, Trivy, npm audit, pip-audit

## 🛠️ Tech Stack

### Core Technologies
- **Runtime**: Node.js
- **Language**: TypeScript
- **CLI Framework**: commander.js
- **GitHub Integration**: @actions/github & octokit
- **CLI Styling**: chalk

### Security Tools (Wrapped)
- **Semgrep**: Static analysis for code patterns
- **Trivy**: Container vulnerability scanning
- **npm audit**: Node.js dependency auditing
- **pip-audit**: Python dependency auditing

## 🚀 Development Environment Setup

### Prerequisites

1. **Node.js**: Version 18+ (recommended: latest LTS)
2. **npm**: Comes with Node.js
3. **Git**: For version control
4. **Security Tools**: Semgrep and Trivy (installed automatically or via package managers)

### Installation Steps

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/sentry.git
   cd sentry
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Install security tools** (if not auto-installed)
   ```bash
   # Install Semgrep
   npm install -g semgrep
   
   # Install Trivy
   # On macOS with Homebrew:
   brew install trivy
   
   # On Ubuntu/Debian:
   sudo apt-get update
   sudo apt-get install wget apt-transport-https gnupg lsb-release
   wget -qO - https://aquasecurity.github.io/trivy-repo/deb/public.key | sudo apt-key add -
   echo "deb https://aquasecurity.github.io/trivy-repo/deb $(lsb_release -sc) main" | sudo tee -a /etc/apt/sources.list.d/trivy.list
   sudo apt-get update
   sudo apt-get install trivy
   ```

4. **Build the project**
   ```bash
   npm run build
   ```

5. **Run tests**
   ```bash
   npm test
   ```

## 📁 Project Structure

```
sentry/
├── src/                    # Source code
│   ├── cli/               # CLI implementation
│   ├── scanners/          # Security scanner wrappers
│   │   ├── semgrep.ts     # Semgrep integration
│   │   ├── trivy.ts       # Trivy integration
│   │   ├── npm-audit.ts   # npm audit integration
│   │   └── pip-audit.ts   # pip audit integration
│   ├── github/            # GitHub Action logic
│   ├── utils/             # Utility functions
│   └── types/             # TypeScript type definitions
├── .github/
│   └── workflows/         # GitHub Actions
├── tests/                 # Test files
├── docs/                  # Documentation
├── package.json
├── tsconfig.json
└── README.md
```

## 🔧 Development Workflow

### Running the CLI Locally

1. **Development mode** (with hot reload)
   ```bash
   npm run dev
   ```

2. **Scan a local directory**
   ```bash
   npx sentry-agent scan ./your-project-directory
   ```

3. **Run specific scanners**
   ```bash
   npx sentry-agent scan --scanner semgrep ./project
   npx sentry-agent scan --scanner trivy ./project
   ```

### Testing GitHub Actions

1. **Create a test workflow** in `.github/workflows/test-sentry.yml`:
   ```yaml
   name: Test Sentry Action
   on: [push, pull_request]
   
   jobs:
     test:
       runs-on: ubuntu-latest
       steps:
         - uses: actions/checkout@v4
         - name: Test Sentry
           uses: ./action.yml
           with:
             github-token: ${{ secrets.GITHUB_TOKEN }}
   ```

2. **Test locally** using act (optional)
   ```bash
   npm install -g @nektos/act
   act -j test
   ```

## 🔍 Core Scanner Integration

### How Scanners Work

Each scanner is wrapped in a TypeScript class that:

1. **Executes** the security tool via `child_process`
2. **Parses** JSON output from the tool
3. **Normalizes** findings into a common format
4. **Returns** structured results

### Example Scanner Structure

```typescript
// src/scanners/semgrep.ts
export class SemgrepScanner {
  async scan(directory: string): Promise<ScanResult[]> {
    const command = `semgrep --config=auto --json ${directory}`;
    const output = await execAsync(command);
    const results = JSON.parse(output);
    return this.normalizeResults(results);
  }
  
  private normalizeResults(raw: any): ScanResult[] {
    // Convert Semgrep format to Sentry format
  }
}
```

## 🧪 Testing

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### Test Structure

- **Unit tests**: Test individual scanner classes
- **Integration tests**: Test CLI commands end-to-end
- **GitHub Action tests**: Test action behavior

## 📦 Building for Production

### CLI Package

```bash
# Build TypeScript
npm run build

# Package for npm
npm run package

# Test the package
npm run test:package
```

### GitHub Action

```bash
# Build action
npm run build:action

# Package action
npm run package:action
```

## 🚀 Deployment

### Publishing to npm

1. **Update version** in `package.json`
2. **Build the project**: `npm run build`
3. **Run tests**: `npm test`
4. **Publish**: `npm publish`

### GitHub Action Release

1. **Create release** on GitHub
2. **Action is automatically packaged** and available for use
3. **Update action.yml** with new version

## 🐛 Debugging

### Common Issues

1. **Scanner not found**: Ensure Semgrep/Trivy are installed and in PATH
2. **Permission errors**: Check file permissions for scanned directories
3. **Memory issues**: Large repositories may need increased Node.js memory limit

### Debug Mode

```bash
# Enable debug logging
DEBUG=sentry:* npx sentry-agent scan ./project

# Verbose output
npx sentry-agent scan --verbose ./project
```

## 🤝 Contributing

### Development Guidelines

1. **Follow TypeScript best practices**
2. **Write tests** for new features
3. **Update documentation** for API changes
4. **Use conventional commits** for commit messages

### Pull Request Process

1. **Fork** the repository
2. **Create feature branch**: `git checkout -b feature/amazing-feature`
3. **Make changes** and add tests
4. **Commit changes**: `git commit -m 'Add amazing feature'`
5. **Push to branch**: `git push origin feature/amazing-feature`
6. **Open Pull Request**

## 📚 Additional Resources

- [Semgrep Documentation](https://semgrep.dev/docs/)
- [Trivy Documentation](https://aquasecurity.github.io/trivy/)
- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Commander.js Documentation](https://github.com/tj/commander.js)

## 🆘 Getting Help

- **Issues**: Report bugs and request features on GitHub Issues
- **Discussions**: Join community discussions on GitHub Discussions
- **Documentation**: Check the `/docs` folder for detailed guides

---

Happy coding! 🛡️ Remember: Security is everyone's responsibility, and Sentry makes it easier.
