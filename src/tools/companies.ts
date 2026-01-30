/**
 * Freshdesk Company Tools
 *
 * MCP tools for company management including CRUD operations and search.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { FreshdeskClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all company-related tools
 */
export function registerCompanyTools(server: McpServer, client: FreshdeskClient): void {
  // ===========================================================================
  // List Companies
  // ===========================================================================
  server.tool(
    'freshdesk_list_companies',
    `List companies from Freshdesk with pagination.

Args:
  - page: Page number for pagination (default: 1)
  - per_page: Number of companies per page (1-100, default: 30)
  - format: Response format (json, markdown)

Returns:
  List of companies with their details.`,
    {
      page: z.number().int().min(1).default(1).describe('Page number'),
      per_page: z.number().int().min(1).max(100).default(30).describe('Companies per page'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ page, per_page, format }) => {
      try {
        const companies = await client.listCompanies({ page, per_page });
        return formatResponse(companies, format, 'companies');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Company
  // ===========================================================================
  server.tool(
    'freshdesk_get_company',
    `Get a single company by ID.

Args:
  - id: The company ID (required)
  - format: Response format (json, markdown)

Returns:
  Complete company details.`,
    {
      id: z.number().int().describe('Company ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ id, format }) => {
      try {
        const company = await client.getCompany(id);
        return formatResponse(company, format, 'company');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Company
  // ===========================================================================
  server.tool(
    'freshdesk_create_company',
    `Create a new company.

Args:
  - name: Company name (required)
  - domains: Array of company domains
  - description: Description
  - note: Note
  - health_score: Health score
  - account_tier: Account tier
  - renewal_date: Renewal date
  - industry: Industry

Returns:
  The created company.`,
    {
      name: z.string().describe('Company name'),
      domains: z.array(z.string()).optional().describe('Company domains'),
      description: z.string().optional(),
      note: z.string().optional(),
      health_score: z.string().optional(),
      account_tier: z.string().optional(),
      renewal_date: z.string().optional(),
      industry: z.string().optional(),
    },
    async (input) => {
      try {
        const company = await client.createCompany(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Company created', company }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Company
  // ===========================================================================
  server.tool(
    'freshdesk_update_company',
    `Update an existing company.

Args:
  - id: Company ID (required)
  - name: New name
  - domains: New domains array
  - description: New description
  - note: New note
  - health_score: New health score
  - account_tier: New account tier
  - renewal_date: New renewal date
  - industry: New industry

Returns:
  The updated company.`,
    {
      id: z.number().int().describe('Company ID'),
      name: z.string().optional(),
      domains: z.array(z.string()).optional(),
      description: z.string().optional(),
      note: z.string().optional(),
      health_score: z.string().optional(),
      account_tier: z.string().optional(),
      renewal_date: z.string().optional(),
      industry: z.string().optional(),
    },
    async ({ id, ...input }) => {
      try {
        const company = await client.updateCompany(id, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Company updated', company }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Company
  // ===========================================================================
  server.tool(
    'freshdesk_delete_company',
    `Delete a company.

Args:
  - id: Company ID (required)

Returns:
  Confirmation of deletion.`,
    {
      id: z.number().int().describe('Company ID'),
    },
    async ({ id }) => {
      try {
        await client.deleteCompany(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Company ${id} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Search Companies
  // ===========================================================================
  server.tool(
    'freshdesk_search_companies',
    `Search for companies using Freshdesk's search query syntax.

Args:
  - query: Search query (e.g., "name:'Acme'", "domain:'acme.com'")
  - page: Page number (1-10)
  - format: Response format (json, markdown)

Returns:
  Matching companies and total count.`,
    {
      query: z.string().describe('Search query'),
      page: z.number().int().min(1).max(10).default(1),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ query, page, format }) => {
      try {
        const result = await client.searchCompanies(query, page);
        return formatResponse(result, format, 'companies');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
