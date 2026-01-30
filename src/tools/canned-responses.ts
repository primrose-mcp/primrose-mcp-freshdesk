/**
 * Freshdesk Canned Response Tools
 *
 * MCP tools for canned response management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { FreshdeskClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all canned response-related tools
 */
export function registerCannedResponseTools(server: McpServer, client: FreshdeskClient): void {
  // ===========================================================================
  // List Canned Response Folders
  // ===========================================================================
  server.tool(
    'freshdesk_list_canned_response_folders',
    `List all canned response folders.

Args:
  - format: Response format (json, markdown)

Returns:
  List of canned response folders.`,
    {
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ format }) => {
      try {
        const folders = await client.listCannedResponseFolders();
        return formatResponse(folders, format, 'canned_response_folders');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Canned Response Folder
  // ===========================================================================
  server.tool(
    'freshdesk_get_canned_response_folder',
    `Get a single canned response folder by ID.

Args:
  - id: The folder ID (required)
  - format: Response format (json, markdown)

Returns:
  Folder details.`,
    {
      id: z.number().int().describe('Folder ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ id, format }) => {
      try {
        const folder = await client.getCannedResponseFolder(id);
        return formatResponse(folder, format, 'canned_response_folder');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Canned Response Folder
  // ===========================================================================
  server.tool(
    'freshdesk_create_canned_response_folder',
    `Create a new canned response folder.

Args:
  - name: Folder name (required)

Returns:
  The created folder.`,
    {
      name: z.string().describe('Folder name'),
    },
    async ({ name }) => {
      try {
        const folder = await client.createCannedResponseFolder({ name });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Folder created', folder }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Canned Response Folder
  // ===========================================================================
  server.tool(
    'freshdesk_update_canned_response_folder',
    `Update a canned response folder.

Args:
  - id: Folder ID (required)
  - name: New name (required)

Returns:
  The updated folder.`,
    {
      id: z.number().int().describe('Folder ID'),
      name: z.string().describe('New folder name'),
    },
    async ({ id, name }) => {
      try {
        const folder = await client.updateCannedResponseFolder(id, name);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Folder updated', folder }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Canned Response Folder
  // ===========================================================================
  server.tool(
    'freshdesk_delete_canned_response_folder',
    `Delete a canned response folder.

Args:
  - id: Folder ID (required)

Returns:
  Confirmation of deletion.`,
    {
      id: z.number().int().describe('Folder ID'),
    },
    async ({ id }) => {
      try {
        await client.deleteCannedResponseFolder(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Folder ${id} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Canned Responses
  // ===========================================================================
  server.tool(
    'freshdesk_list_canned_responses',
    `List all canned responses in a folder.

Args:
  - folder_id: Folder ID (required)
  - format: Response format (json, markdown)

Returns:
  List of canned responses in the folder.`,
    {
      folder_id: z.number().int().describe('Folder ID'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ folder_id, format }) => {
      try {
        const responses = await client.listCannedResponses(folder_id);
        return formatResponse(responses, format, 'canned_responses');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Canned Response
  // ===========================================================================
  server.tool(
    'freshdesk_get_canned_response',
    `Get a single canned response by ID.

Args:
  - id: The canned response ID (required)
  - format: Response format (json, markdown)

Returns:
  Canned response details including content.`,
    {
      id: z.number().int().describe('Canned response ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ id, format }) => {
      try {
        const response = await client.getCannedResponse(id);
        return formatResponse(response, format, 'canned_response');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Canned Response
  // ===========================================================================
  server.tool(
    'freshdesk_create_canned_response',
    `Create a new canned response in a folder.

Args:
  - folder_id: Folder ID (required)
  - title: Response title (required)
  - content: Response content (required)
  - content_html: HTML content (optional)

Returns:
  The created canned response.`,
    {
      folder_id: z.number().int().describe('Folder ID'),
      title: z.string().describe('Response title'),
      content: z.string().describe('Response content'),
      content_html: z.string().optional().describe('HTML content'),
    },
    async ({ folder_id, ...input }) => {
      try {
        const response = await client.createCannedResponse(folder_id, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Canned response created', response }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Canned Response
  // ===========================================================================
  server.tool(
    'freshdesk_update_canned_response',
    `Update an existing canned response.

Args:
  - id: Canned response ID (required)
  - title: New title
  - content: New content
  - content_html: New HTML content

Returns:
  The updated canned response.`,
    {
      id: z.number().int().describe('Canned response ID'),
      title: z.string().optional(),
      content: z.string().optional(),
      content_html: z.string().optional(),
    },
    async ({ id, ...input }) => {
      try {
        const response = await client.updateCannedResponse(id, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Canned response updated', response }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Canned Response
  // ===========================================================================
  server.tool(
    'freshdesk_delete_canned_response',
    `Delete a canned response.

Args:
  - id: Canned response ID (required)

Returns:
  Confirmation of deletion.`,
    {
      id: z.number().int().describe('Canned response ID'),
    },
    async ({ id }) => {
      try {
        await client.deleteCannedResponse(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Canned response ${id} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
