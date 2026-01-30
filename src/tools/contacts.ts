/**
 * Freshdesk Contact Tools
 *
 * MCP tools for contact management including CRUD operations,
 * search, merge, and conversion to agent.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { FreshdeskClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all contact-related tools
 */
export function registerContactTools(server: McpServer, client: FreshdeskClient): void {
  // ===========================================================================
  // List Contacts
  // ===========================================================================
  server.tool(
    'freshdesk_list_contacts',
    `List contacts from Freshdesk with pagination and filtering.

Args:
  - page: Page number for pagination (default: 1)
  - per_page: Number of contacts per page (1-100, default: 30)
  - email: Filter by email address
  - phone: Filter by phone number
  - mobile: Filter by mobile number
  - company_id: Filter by company ID
  - state: Filter by state (verified, unverified, blocked, deleted)
  - updated_since: Return contacts updated after this date (ISO 8601)
  - format: Response format (json, markdown)

Returns:
  List of contacts with their details.`,
    {
      page: z.number().int().min(1).default(1).describe('Page number'),
      per_page: z.number().int().min(1).max(100).default(30).describe('Contacts per page'),
      email: z.string().optional().describe('Filter by email'),
      phone: z.string().optional().describe('Filter by phone'),
      mobile: z.string().optional().describe('Filter by mobile'),
      company_id: z.number().int().optional().describe('Filter by company ID'),
      state: z.enum(['verified', 'unverified', 'blocked', 'deleted']).optional().describe('Filter by state'),
      updated_since: z.string().optional().describe('Return contacts updated after this ISO 8601 date'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ page, per_page, email, phone, mobile, company_id, state, updated_since, format }) => {
      try {
        const contacts = await client.listContacts({
          page,
          per_page,
          email,
          phone,
          mobile,
          companyId: company_id,
          state,
          updatedSince: updated_since,
        });
        return formatResponse(contacts, format, 'contacts');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Contact
  // ===========================================================================
  server.tool(
    'freshdesk_get_contact',
    `Get a single contact by ID.

Args:
  - id: The contact ID (required)
  - format: Response format (json, markdown)

Returns:
  Complete contact details.`,
    {
      id: z.number().int().describe('Contact ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ id, format }) => {
      try {
        const contact = await client.getContact(id);
        return formatResponse(contact, format, 'contact');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Contact
  // ===========================================================================
  server.tool(
    'freshdesk_create_contact',
    `Create a new contact.

Args:
  - name: Contact name (required)
  - email: Email address
  - phone: Phone number
  - mobile: Mobile number
  - twitter_id: Twitter handle
  - unique_external_id: External ID
  - company_id: Associated company ID
  - view_all_tickets: Can view all company tickets
  - address: Address
  - description: Description
  - job_title: Job title
  - language: Language
  - time_zone: Time zone
  - tags: Array of tags

Returns:
  The created contact.`,
    {
      name: z.string().describe('Contact name'),
      email: z.string().email().optional(),
      phone: z.string().optional(),
      mobile: z.string().optional(),
      twitter_id: z.string().optional(),
      unique_external_id: z.string().optional(),
      company_id: z.number().int().optional(),
      view_all_tickets: z.boolean().optional(),
      address: z.string().optional(),
      description: z.string().optional(),
      job_title: z.string().optional(),
      language: z.string().optional(),
      time_zone: z.string().optional(),
      tags: z.array(z.string()).optional(),
    },
    async (input) => {
      try {
        const contact = await client.createContact(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Contact created', contact }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Contact
  // ===========================================================================
  server.tool(
    'freshdesk_update_contact',
    `Update an existing contact.

Args:
  - id: Contact ID (required)
  - name: New name
  - email: New email
  - phone: New phone
  - mobile: New mobile
  - company_id: New company ID
  - address: New address
  - description: New description
  - job_title: New job title
  - tags: New tags array

Returns:
  The updated contact.`,
    {
      id: z.number().int().describe('Contact ID'),
      name: z.string().optional(),
      email: z.string().email().optional(),
      phone: z.string().optional(),
      mobile: z.string().optional(),
      company_id: z.number().int().optional(),
      address: z.string().optional(),
      description: z.string().optional(),
      job_title: z.string().optional(),
      tags: z.array(z.string()).optional(),
    },
    async ({ id, ...input }) => {
      try {
        const contact = await client.updateContact(id, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Contact updated', contact }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Contact
  // ===========================================================================
  server.tool(
    'freshdesk_delete_contact',
    `Soft delete a contact (can be restored).

Args:
  - id: Contact ID (required)

Returns:
  Confirmation of deletion.`,
    {
      id: z.number().int().describe('Contact ID'),
    },
    async ({ id }) => {
      try {
        await client.deleteContact(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Contact ${id} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Restore Contact
  // ===========================================================================
  server.tool(
    'freshdesk_restore_contact',
    `Restore a soft-deleted contact.

Args:
  - id: Contact ID (required)

Returns:
  Confirmation of restoration.`,
    {
      id: z.number().int().describe('Contact ID'),
    },
    async ({ id }) => {
      try {
        await client.restoreContact(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Contact ${id} restored` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Hard Delete Contact
  // ===========================================================================
  server.tool(
    'freshdesk_hard_delete_contact',
    `Permanently delete a contact (cannot be undone).

Args:
  - id: Contact ID (required)

Returns:
  Confirmation of permanent deletion.`,
    {
      id: z.number().int().describe('Contact ID'),
    },
    async ({ id }) => {
      try {
        await client.hardDeleteContact(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Contact ${id} permanently deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Search Contacts
  // ===========================================================================
  server.tool(
    'freshdesk_search_contacts',
    `Search for contacts using Freshdesk's search query syntax.

Args:
  - query: Search query (e.g., "email:'john@example.com'", "company_id:123")
  - page: Page number (1-10)
  - format: Response format (json, markdown)

Returns:
  Matching contacts and total count.`,
    {
      query: z.string().describe('Search query'),
      page: z.number().int().min(1).max(10).default(1),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ query, page, format }) => {
      try {
        const result = await client.searchContacts(query, page);
        return formatResponse(result, format, 'contacts');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Merge Contacts
  // ===========================================================================
  server.tool(
    'freshdesk_merge_contacts',
    `Merge multiple contacts into one primary contact.

Args:
  - primary_id: ID of the primary contact to keep (required)
  - secondary_ids: Array of contact IDs to merge into primary (required)

Returns:
  Confirmation of merge.`,
    {
      primary_id: z.number().int().describe('Primary contact ID'),
      secondary_ids: z.array(z.number().int()).describe('Secondary contact IDs to merge'),
    },
    async ({ primary_id, secondary_ids }) => {
      try {
        await client.mergeContacts(primary_id, secondary_ids);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                message: `Contacts ${secondary_ids.join(', ')} merged into ${primary_id}`,
              }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Make Agent
  // ===========================================================================
  server.tool(
    'freshdesk_make_agent',
    `Convert a contact into an agent.

Args:
  - id: Contact ID (required)

Returns:
  The newly created agent.`,
    {
      id: z.number().int().describe('Contact ID'),
    },
    async ({ id }) => {
      try {
        const agent = await client.makeAgent(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Contact converted to agent', agent }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
