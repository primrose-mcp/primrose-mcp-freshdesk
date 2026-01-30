/**
 * Freshdesk MCP Server - Main Entry Point
 *
 * This file sets up the MCP server using Cloudflare's Agents SDK.
 * It provides comprehensive access to Freshdesk API v2 endpoints.
 *
 * MULTI-TENANT ARCHITECTURE:
 * Tenant credentials (API key, domain) are parsed from request headers,
 * allowing a single server deployment to serve multiple customers.
 *
 * Required Headers:
 * - X-Freshdesk-API-Key: API key for Freshdesk authentication
 * - X-Freshdesk-Domain: Freshdesk subdomain (e.g., "mycompany" for mycompany.freshdesk.com)
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { McpAgent } from 'agents/mcp';
import { createFreshdeskClient } from './client.js';
import {
  registerTicketTools,
  registerContactTools,
  registerCompanyTools,
  registerAgentTools,
  registerTimeEntryTools,
  registerProductTools,
  registerCannedResponseTools,
  registerSolutionTools,
  registerDiscussionTools,
  registerSurveyTools,
} from './tools/index.js';
import {
  type Env,
  type TenantCredentials,
  parseTenantCredentials,
  validateCredentials,
} from './types/env.js';

// =============================================================================
// MCP Server Configuration
// =============================================================================

const SERVER_NAME = 'primrose-mcp-freshdesk';
const SERVER_VERSION = '1.0.0';

// =============================================================================
// MCP Agent (Stateful - uses Durable Objects)
// =============================================================================

/**
 * McpAgent provides stateful MCP sessions backed by Durable Objects.
 *
 * NOTE: For multi-tenant deployments, use the stateless mode instead.
 * The stateful McpAgent is better suited for single-tenant deployments.
 */
export class FreshdeskMcpAgent extends McpAgent<Env> {
  server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
  });

  async init() {
    throw new Error(
      'Stateful mode (McpAgent) is not supported for multi-tenant deployments. ' +
        'Use the stateless /mcp endpoint with X-Freshdesk-API-Key and X-Freshdesk-Domain headers instead.'
    );
  }
}

// =============================================================================
// Stateless MCP Server (Recommended - no Durable Objects needed)
// =============================================================================

/**
 * Creates a stateless MCP server instance with tenant-specific credentials.
 *
 * MULTI-TENANT: Each request provides credentials via headers, allowing
 * a single server deployment to serve multiple tenants.
 *
 * @param credentials - Tenant credentials parsed from request headers
 */
function createStatelessServer(credentials: TenantCredentials): McpServer {
  const server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
  });

  // Create client with tenant-specific credentials
  const client = createFreshdeskClient(credentials);

  // Register all Freshdesk tools
  registerTicketTools(server, client);
  registerContactTools(server, client);
  registerCompanyTools(server, client);
  registerAgentTools(server, client);
  registerTimeEntryTools(server, client);
  registerProductTools(server, client);
  registerCannedResponseTools(server, client);
  registerSolutionTools(server, client);
  registerDiscussionTools(server, client);
  registerSurveyTools(server, client);

  // Test connection tool
  server.tool(
    'freshdesk_test_connection',
    'Test the connection to the Freshdesk API',
    {},
    async () => {
      try {
        const result = await client.testConnection();
        return {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Connection failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  return server;
}

// =============================================================================
// Worker Export
// =============================================================================

export default {
  /**
   * Main fetch handler for the Worker
   */
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    // Health check endpoint
    if (url.pathname === '/health') {
      return new Response(JSON.stringify({ status: 'ok', server: SERVER_NAME }), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // ==========================================================================
    // Stateless MCP with Streamable HTTP (Recommended for multi-tenant)
    // ==========================================================================
    if (url.pathname === '/mcp' && request.method === 'POST') {
      // Parse tenant credentials from request headers
      const credentials = parseTenantCredentials(request);

      // Validate credentials are present
      try {
        validateCredentials(credentials);
      } catch (error) {
        return new Response(
          JSON.stringify({
            error: 'Unauthorized',
            message: error instanceof Error ? error.message : 'Invalid credentials',
            required_headers: ['X-Freshdesk-API-Key', 'X-Freshdesk-Domain'],
          }),
          {
            status: 401,
            headers: { 'Content-Type': 'application/json' },
          }
        );
      }

      // Create server with tenant-specific credentials
      const server = createStatelessServer(credentials);

      // Import and use createMcpHandler for streamable HTTP
      const { createMcpHandler } = await import('agents/mcp');
      const handler = createMcpHandler(server);
      return handler(request, env, ctx);
    }

    // SSE endpoint for legacy clients
    if (url.pathname === '/sse') {
      return new Response('SSE endpoint requires Durable Objects. Enable in wrangler.jsonc.', {
        status: 501,
      });
    }

    // Default response - API information
    return new Response(
      JSON.stringify({
        name: SERVER_NAME,
        version: SERVER_VERSION,
        description: 'Freshdesk MCP Server - Multi-tenant helpdesk integration',
        endpoints: {
          mcp: '/mcp (POST) - Streamable HTTP MCP endpoint',
          health: '/health - Health check',
        },
        authentication: {
          description: 'Pass Freshdesk credentials via request headers',
          required_headers: {
            'X-Freshdesk-API-Key': 'Your Freshdesk API key',
            'X-Freshdesk-Domain': 'Your Freshdesk subdomain (e.g., "mycompany" for mycompany.freshdesk.com)',
          },
        },
        tools: {
          tickets: [
            'freshdesk_list_tickets',
            'freshdesk_get_ticket',
            'freshdesk_create_ticket',
            'freshdesk_update_ticket',
            'freshdesk_delete_ticket',
            'freshdesk_restore_ticket',
            'freshdesk_search_tickets',
            'freshdesk_reply_to_ticket',
            'freshdesk_add_note',
            'freshdesk_list_conversations',
            'freshdesk_update_conversation',
            'freshdesk_delete_conversation',
          ],
          contacts: [
            'freshdesk_list_contacts',
            'freshdesk_get_contact',
            'freshdesk_create_contact',
            'freshdesk_update_contact',
            'freshdesk_delete_contact',
            'freshdesk_restore_contact',
            'freshdesk_hard_delete_contact',
            'freshdesk_search_contacts',
            'freshdesk_merge_contacts',
            'freshdesk_make_agent',
          ],
          companies: [
            'freshdesk_list_companies',
            'freshdesk_get_company',
            'freshdesk_create_company',
            'freshdesk_update_company',
            'freshdesk_delete_company',
            'freshdesk_search_companies',
          ],
          agents: [
            'freshdesk_list_agents',
            'freshdesk_get_agent',
            'freshdesk_get_current_agent',
            'freshdesk_update_agent',
            'freshdesk_delete_agent',
          ],
          groups: [
            'freshdesk_list_groups',
            'freshdesk_get_group',
            'freshdesk_create_group',
            'freshdesk_update_group',
            'freshdesk_delete_group',
          ],
          roles: [
            'freshdesk_list_roles',
            'freshdesk_get_role',
          ],
          time_entries: [
            'freshdesk_list_time_entries',
            'freshdesk_list_ticket_time_entries',
            'freshdesk_get_time_entry',
            'freshdesk_create_time_entry',
            'freshdesk_update_time_entry',
            'freshdesk_delete_time_entry',
            'freshdesk_toggle_timer',
          ],
          products: [
            'freshdesk_list_products',
            'freshdesk_get_product',
            'freshdesk_create_product',
            'freshdesk_update_product',
            'freshdesk_delete_product',
          ],
          configuration: [
            'freshdesk_list_business_hours',
            'freshdesk_get_business_hour',
            'freshdesk_list_sla_policies',
            'freshdesk_get_sla_policy',
            'freshdesk_list_email_configs',
            'freshdesk_get_email_config',
            'freshdesk_list_ticket_fields',
            'freshdesk_get_ticket_field',
          ],
          canned_responses: [
            'freshdesk_list_canned_response_folders',
            'freshdesk_get_canned_response_folder',
            'freshdesk_create_canned_response_folder',
            'freshdesk_update_canned_response_folder',
            'freshdesk_delete_canned_response_folder',
            'freshdesk_list_canned_responses',
            'freshdesk_get_canned_response',
            'freshdesk_create_canned_response',
            'freshdesk_update_canned_response',
            'freshdesk_delete_canned_response',
          ],
          solutions: [
            'freshdesk_list_solution_categories',
            'freshdesk_get_solution_category',
            'freshdesk_create_solution_category',
            'freshdesk_update_solution_category',
            'freshdesk_delete_solution_category',
            'freshdesk_list_solution_folders',
            'freshdesk_get_solution_folder',
            'freshdesk_create_solution_folder',
            'freshdesk_update_solution_folder',
            'freshdesk_delete_solution_folder',
            'freshdesk_list_solution_articles',
            'freshdesk_get_solution_article',
            'freshdesk_create_solution_article',
            'freshdesk_update_solution_article',
            'freshdesk_delete_solution_article',
            'freshdesk_search_solutions',
          ],
          discussions: [
            'freshdesk_list_forum_categories',
            'freshdesk_get_forum_category',
            'freshdesk_list_forums',
            'freshdesk_get_forum',
            'freshdesk_list_topics',
            'freshdesk_get_topic',
            'freshdesk_list_topic_comments',
          ],
          surveys: [
            'freshdesk_list_surveys',
            'freshdesk_get_survey',
            'freshdesk_list_satisfaction_ratings',
            'freshdesk_get_ticket_satisfaction_ratings',
          ],
          connection: [
            'freshdesk_test_connection',
          ],
        },
      }),
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
  },
};
