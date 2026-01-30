# Freshdesk MCP Server

[![Primrose MCP](https://img.shields.io/badge/Primrose-MCP-blue)](https://primrose.dev/mcp/freshdesk)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

A Model Context Protocol (MCP) server for Freshdesk, enabling AI assistants to manage support tickets, contacts, agents, knowledge base, and customer support operations.

## Features

- **Tickets** - Support ticket management
- **Contacts** - Customer contact management
- **Companies** - Company and organization management
- **Agents** - Support agent management
- **Time Entries** - Time tracking on tickets
- **Products** - Product catalog management
- **Canned Responses** - Pre-defined response templates
- **Solutions** - Knowledge base articles
- **Discussions** - Community forum management
- **Surveys** - Customer satisfaction surveys

## Quick Start

The recommended way to use this MCP server is through the Primrose SDK:

```bash
npm install primrose-mcp
```

```typescript
import { PrimroseMCP } from 'primrose-mcp';

const primrose = new PrimroseMCP({
  service: 'freshdesk',
  headers: {
    'X-Freshdesk-API-Key': 'your-api-key',
    'X-Freshdesk-Domain': 'your-subdomain'
  }
});
```

## Manual Installation

If you prefer to run the MCP server directly:

```bash
# Clone the repository
git clone https://github.com/primrose-ai/primrose-mcp-freshdesk.git
cd primrose-mcp-freshdesk

# Install dependencies
npm install

# Run locally
npm run dev
```

## Configuration

### Required Headers

| Header | Description |
|--------|-------------|
| `X-Freshdesk-API-Key` | Your Freshdesk API key |
| `X-Freshdesk-Domain` | Your Freshdesk subdomain (e.g., "mycompany" for mycompany.freshdesk.com) |

## Available Tools

### Ticket Tools
- Create, update, and delete tickets
- Ticket assignment and status management
- Ticket filtering and search
- Add notes and replies

### Contact Tools
- Create and manage customer contacts
- Contact search and filtering
- Contact merging

### Company Tools
- Company creation and management
- Associate contacts with companies

### Agent Tools
- List and manage support agents
- Agent groups and roles

### Time Entry Tools
- Log time on tickets
- Time tracking reports

### Product Tools
- Product catalog management
- Associate products with tickets

### Canned Response Tools
- Create and manage response templates
- Folder organization

### Solution Tools
- Knowledge base article management
- Categories and folders
- Article publishing

### Discussion Tools
- Forum topic management
- Community engagement

### Survey Tools
- Customer satisfaction surveys
- Survey response analysis

## Development

```bash
# Install dependencies
npm install

# Run in development mode
npm run dev

# Build for production
npm run build

# Run tests
npm test

# Type checking
npm run typecheck

# Linting
npm run lint
```

## Related Resources

- [Primrose SDK Documentation](https://primrose.dev/docs)
- [Freshdesk API Documentation](https://developers.freshdesk.com/api/)
- [Freshdesk Developer Portal](https://developers.freshdesk.com/)
- [Model Context Protocol](https://modelcontextprotocol.io)

## License

MIT
