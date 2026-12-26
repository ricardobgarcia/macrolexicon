// The MCP server. It has no tools yet.
import { McpServer } from '@modelcontextprotocol/server';
export const createServer = () => new McpServer({ name: 'macrolexicon', version: '0.0.0' });
