/**
 * Freshdesk Product, Business Hours, SLA, and Email Config Tools
 *
 * MCP tools for product and configuration management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { FreshdeskClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all product and configuration-related tools
 */
export function registerProductTools(server: McpServer, client: FreshdeskClient): void {
  // ===========================================================================
  // List Products
  // ===========================================================================
  server.tool(
    'freshdesk_list_products',
    `List all products from Freshdesk.

Args:
  - format: Response format (json, markdown)

Returns:
  List of products.`,
    {
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ format }) => {
      try {
        const products = await client.listProducts();
        return formatResponse(products, format, 'products');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Product
  // ===========================================================================
  server.tool(
    'freshdesk_get_product',
    `Get a single product by ID.

Args:
  - id: The product ID (required)
  - format: Response format (json, markdown)

Returns:
  Product details.`,
    {
      id: z.number().int().describe('Product ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ id, format }) => {
      try {
        const product = await client.getProduct(id);
        return formatResponse(product, format, 'product');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Product
  // ===========================================================================
  server.tool(
    'freshdesk_create_product',
    `Create a new product.

Args:
  - name: Product name (required)
  - description: Product description
  - primary_email: Primary support email

Returns:
  The created product.`,
    {
      name: z.string().describe('Product name'),
      description: z.string().optional(),
      primary_email: z.string().email().optional(),
    },
    async (input) => {
      try {
        const product = await client.createProduct(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Product created', product }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Product
  // ===========================================================================
  server.tool(
    'freshdesk_update_product',
    `Update an existing product.

Args:
  - id: Product ID (required)
  - name: New name
  - description: New description
  - primary_email: New primary email

Returns:
  The updated product.`,
    {
      id: z.number().int().describe('Product ID'),
      name: z.string().optional(),
      description: z.string().optional(),
      primary_email: z.string().email().optional(),
    },
    async ({ id, ...input }) => {
      try {
        const product = await client.updateProduct(id, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Product updated', product }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Product
  // ===========================================================================
  server.tool(
    'freshdesk_delete_product',
    `Delete a product.

Args:
  - id: Product ID (required)

Returns:
  Confirmation of deletion.`,
    {
      id: z.number().int().describe('Product ID'),
    },
    async ({ id }) => {
      try {
        await client.deleteProduct(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Product ${id} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Business Hours
  // ===========================================================================
  server.tool(
    'freshdesk_list_business_hours',
    `List all business hours configurations.

Args:
  - format: Response format (json, markdown)

Returns:
  List of business hours.`,
    {
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ format }) => {
      try {
        const hours = await client.listBusinessHours();
        return formatResponse(hours, format, 'business_hours');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Business Hour
  // ===========================================================================
  server.tool(
    'freshdesk_get_business_hour',
    `Get a single business hour configuration by ID.

Args:
  - id: The business hour ID (required)
  - format: Response format (json, markdown)

Returns:
  Business hour details including schedule.`,
    {
      id: z.number().int().describe('Business hour ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ id, format }) => {
      try {
        const hour = await client.getBusinessHour(id);
        return formatResponse(hour, format, 'business_hour');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List SLA Policies
  // ===========================================================================
  server.tool(
    'freshdesk_list_sla_policies',
    `List all SLA policies.

Args:
  - format: Response format (json, markdown)

Returns:
  List of SLA policies.`,
    {
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ format }) => {
      try {
        const policies = await client.listSLAPolicies();
        return formatResponse(policies, format, 'sla_policies');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get SLA Policy
  // ===========================================================================
  server.tool(
    'freshdesk_get_sla_policy',
    `Get a single SLA policy by ID.

Args:
  - id: The SLA policy ID (required)
  - format: Response format (json, markdown)

Returns:
  SLA policy details including targets and escalation rules.`,
    {
      id: z.number().int().describe('SLA policy ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ id, format }) => {
      try {
        const policy = await client.getSLAPolicy(id);
        return formatResponse(policy, format, 'sla_policy');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Email Configs
  // ===========================================================================
  server.tool(
    'freshdesk_list_email_configs',
    `List all email configurations.

Args:
  - format: Response format (json, markdown)

Returns:
  List of email configurations.`,
    {
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ format }) => {
      try {
        const configs = await client.listEmailConfigs();
        return formatResponse(configs, format, 'email_configs');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Email Config
  // ===========================================================================
  server.tool(
    'freshdesk_get_email_config',
    `Get a single email configuration by ID.

Args:
  - id: The email config ID (required)
  - format: Response format (json, markdown)

Returns:
  Email configuration details.`,
    {
      id: z.number().int().describe('Email config ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ id, format }) => {
      try {
        const config = await client.getEmailConfig(id);
        return formatResponse(config, format, 'email_config');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Ticket Fields
  // ===========================================================================
  server.tool(
    'freshdesk_list_ticket_fields',
    `List all ticket fields (including custom fields).

Args:
  - format: Response format (json, markdown)

Returns:
  List of ticket fields with their properties.`,
    {
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ format }) => {
      try {
        const fields = await client.listTicketFields();
        return formatResponse(fields, format, 'ticket_fields');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Ticket Field
  // ===========================================================================
  server.tool(
    'freshdesk_get_ticket_field',
    `Get a single ticket field by ID.

Args:
  - id: The ticket field ID (required)
  - format: Response format (json, markdown)

Returns:
  Ticket field details including choices if applicable.`,
    {
      id: z.number().int().describe('Ticket field ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ id, format }) => {
      try {
        const field = await client.getTicketField(id);
        return formatResponse(field, format, 'ticket_field');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
