# Time-Locked Course NFTs

A decentralized educational platform that implements time-locked course content through blockchain-based NFTs on the Stacks network. Each course NFT contains metadata with unlock schedules that prevent binge consumption while maintaining transferable access rights.

## Executive Summary

This platform revolutionizes online education by creating scarcity and paced learning through blockchain technology. Course modules unlock progressively based on Stacks blockchain block height, ensuring students follow intended learning schedules. The NFT-based approach enables secondary market trading while preserving access rights and preventing early-access exploits.

## Technology Stack

- **Frontend**: Vue 3 + Vite + Stacks.js
- **Smart Contracts**: Clarity (SIP-009 NFT standard)
- **Storage**: IPFS for decentralized course content
- **Blockchain**: Stacks Network
- **CI/CD**: CircleCI
- **Package Manager**: npm/yarn

## Prerequisites

- Node.js 18+ and npm/yarn
- Clarinet CLI for Clarity development
- Git for version control
- IPFS node or Pinata account for content storage
- Stacks wallet for testing

## Development Environment Setup

### 1. Clone and Install Dependencies

```bash
git clone <repository-url>
cd time-locked-course-nfts
npm install
```

### 2. Install Clarinet

```bash
# macOS
brew install clarinet

# Windows/Linux
curl -L https://github.com/hirosystems/clarinet/releases/latest/download/clarinet-linux-x64.tar.gz | tar xz
```

### 3. Environment Configuration

```bash
cp .env.example .env
# Configure your environment variables
```

### 4. Start Development Servers

```bash
# Start Clarinet console for contract development
clarinet console

# Start Vue development server (in separate terminal)
npm run dev
```

## Project Structure

```
├── contracts/           # Clarity smart contracts
│   ├── time-locked-nft.clar
│   └── tests/
├── frontend/           # Vue 3 application
│   ├── src/
│   ├── components/
│   └── views/
├── ipfs-tools/         # IPFS upload utilities
├── scripts/            # Deployment and utility scripts
├── tests/              # Integration tests
├── .circleci/          # CI/CD configuration
└── docs/               # Documentation
```

## Core Features

- **SIP-009 Compliant NFTs**: Standard-compliant NFT implementation
- **Time-Lock Logic**: Block-height-based content unlocking
- **Gated Content System**: Frontend components for access control
- **Transfer Hooks**: Seamless access transfer with NFT ownership
- **IPFS Integration**: Decentralized content storage and retrieval

## Testing Strategy

```bash
# Run Clarity contract tests
clarinet test

# Run frontend unit tests
npm run test:unit

# Run integration tests
npm run test:integration

# Run end-to-end tests
npm run test:e2e
```

## Deployment

### Testnet Deployment

```bash
npm run deploy:testnet
```

### Mainnet Deployment

```bash
npm run deploy:mainnet
```

## Contributing

Please read our contributing guidelines before submitting pull requests. Ensure all tests pass and follow the established coding standards.

## License

MIT License - see LICENSE file for details.

## Project Goals

- Deploy 5 pilot courses as NFTs
- Achieve zero early-access security exploits
- Establish secondary market trading volume
- Demonstrate viable time-locked content model

## Support

For technical support and questions, please open an issue in the repository or contact the development team.
