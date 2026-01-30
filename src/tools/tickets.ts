/**
 * Freshdesk Ticket Tools
 *
 * MCP tools for ticket management including CRUD operations,
 * conversations (replies/notes), and search.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { FreshdeskClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all ticket-related tools
 */
export function registerTicketTools(server: McpServer, client: FreshdeskClient): void {
  // ===========================================================================
  // List Tickets
  // ===========================================================================
  server.tool(
    'freshdesk_list_tickets',
    `List support tickets from Freshdesk with pagination and filtering.

Args:
  - page: Page number for pagination (default: 1)
  - per_page: Number of tickets per page (1-100, default: 30)
  - filter: Predefined filter (new_and_my_open, watching, spam, deleted)
  - order_by: Field to order by (created_at, due_by, updated_at, status)
  - order_type: Sort direction (asc, desc)
  - updated_since: Return tickets updated after this date (ISO 8601)
  - format: Response format (json, markdown)

Returns:
  List of tickets with id, subject, status, priority, and timestamps.`,
    {
      page: z.number().int().min(1).default(1).describe('Page number'),
      per_page: z.number().int().min(1).max(100).default(30).describe('Tickets per page'),
      filter: z.enum(['new_and_my_open', 'watching', 'spam', 'deleted']).optional().describe('Predefined filter'),
      order_by: z.enum(['created_at', 'due_by', 'updated_at', 'status']).optional().describe('Field to order by'),
      order_type: z.enum(['asc', 'desc']).optional().describe('Sort direction'),
      updated_since: z.string().optional().describe('Return tickets updated after this ISO 8601 date'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ page, per_page, filter, order_by, order_type, updated_since, format }) => {
      try {
        const tickets = await client.listTickets({
          page,
          per_page,
          filter,
          orderBy: order_by,
          orderType: order_type,
          updatedSince: updated_since,
        });
        return formatResponse(tickets, format, 'tickets');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Ticket
  // ===========================================================================
  server.tool(
    'freshdesk_get_ticket',
    `Get a single ticket by ID with full details.

Args:
  - id: The ticket ID (required)
  - include: Comma-separated list of related objects to include (conversations, requester, company, stats)
  - format: Response format (json, markdown)

Returns:
  Complete ticket details including subject, description, status, priority, tags, and custom fields.`,
    {
      id: z.number().int().describe('Ticket ID'),
      include: z.string().optional().describe('Comma-separated: conversations,requester,company,stats'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ id, include, format }) => {
      try {
        const ticket = await client.getTicket(id, include);
        return formatResponse(ticket, format, 'ticket');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Ticket
  // ===========================================================================
  server.tool(
    'freshdesk_create_ticket',
    `Create a new support ticket.

Args:
  - subject: Ticket subject (required)
  - description: Ticket description in HTML (required)
  - email: Requester email (required if no requester_id)
  - requester_id: Requester contact ID (alternative to email)
  - status: Ticket status (2=Open, 3=Pending, 4=Resolved, 5=Closed)
  - priority: Ticket priority (1=Low, 2=Medium, 3=High, 4=Urgent)
  - type: Ticket type (e.g., Question, Incident, Problem)
  - source: Ticket source (1=Email, 2=Portal, 3=Phone, 7=Chat)
  - responder_id: Agent ID to assign
  - group_id: Group ID to assign
  - product_id: Product ID
  - tags: Array of tags
  - cc_emails: Array of CC email addresses

Returns:
  The created ticket with its ID and details.`,
    {
      subject: z.string().describe('Ticket subject'),
      description: z.string().describe('Ticket description (HTML)'),
      email: z.string().email().optional().describe('Requester email'),
      requester_id: z.number().int().optional().describe('Requester contact ID'),
      status: z.number().int().min(2).max(7).optional().describe('Status: 2=Open, 3=Pending, 4=Resolved, 5=Closed'),
      priority: z.number().int().min(1).max(4).optional().describe('Priority: 1=Low, 2=Medium, 3=High, 4=Urgent'),
      type: z.string().optional().describe('Ticket type'),
      source: z.number().int().optional().describe('Source: 1=Email, 2=Portal, 3=Phone, 7=Chat'),
      responder_id: z.number().int().optional().describe('Agent ID to assign'),
      group_id: z.number().int().optional().describe('Group ID to assign'),
      product_id: z.number().int().optional().describe('Product ID'),
      tags: z.array(z.string()).optional().describe('Array of tags'),
      cc_emails: z.array(z.string()).optional().describe('CC email addresses'),
    },
    async (input) => {
      try {
        const ticket = await client.createTicket(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Ticket created', ticket }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Ticket
  // ===========================================================================
  server.tool(
    'freshdesk_update_ticket',
    `Update an existing ticket.

Args:
  - id: Ticket ID (required)
  - subject: New subject
  - description: New description (HTML)
  - status: New status (2=Open, 3=Pending, 4=Resolved, 5=Closed)
  - priority: New priority (1=Low, 2=Medium, 3=High, 4=Urgent)
  - type: New ticket type
  - responder_id: New agent ID
  - group_id: New group ID
  - tags: New tags array

Returns:
  The updated ticket.`,
    {
      id: z.number().int().describe('Ticket ID'),
      subject: z.string().optional(),
      description: z.string().optional(),
      status: z.number().int().min(2).max(7).optional().describe('Status: 2=Open, 3=Pending, 4=Resolved, 5=Closed'),
      priority: z.number().int().min(1).max(4).optional().describe('Priority: 1=Low, 2=Medium, 3=High, 4=Urgent'),
      type: z.string().optional(),
      responder_id: z.number().int().optional(),
      group_id: z.number().int().optional(),
      product_id: z.number().int().optional(),
      tags: z.array(z.string()).optional(),
    },
    async ({ id, ...input }) => {
      try {
        const ticket = await client.updateTicket(id, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Ticket updated', ticket }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Ticket
  // ===========================================================================
  server.tool(
    'freshdesk_delete_ticket',
    `Delete a ticket (moves to trash).

Args:
  - id: Ticket ID (required)

Returns:
  Confirmation of deletion.`,
    {
      id: z.number().int().describe('Ticket ID'),
    },
    async ({ id }) => {
      try {
        await client.deleteTicket(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Ticket ${id} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Restore Ticket
  // ===========================================================================
  server.tool(
    'freshdesk_restore_ticket',
    `Restore a deleted ticket from trash.

Args:
  - id: Ticket ID (required)

Returns:
  Confirmation of restoration.`,
    {
      id: z.number().int().describe('Ticket ID'),
    },
    async ({ id }) => {
      try {
        await client.restoreTicket(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Ticket ${id} restored` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Search Tickets
  // ===========================================================================
  server.tool(
    'freshdesk_search_tickets',
    `Search for tickets using Freshdesk's search query syntax.

Args:
  - query: Search query (e.g., "priority:4", "status:2", "tag:'urgent'")
  - page: Page number (1-10, max 300 results)
  - format: Response format (json, markdown)

Returns:
  Matching tickets and total count.`,
    {
      query: z.string().describe('Search query'),
      page: z.number().int().min(1).max(10).default(1),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ query, page, format }) => {
      try {
        const result = await client.searchTickets(query, page);
        return formatResponse(result, format, 'tickets');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Reply to Ticket
  // ===========================================================================
  server.tool(
    'freshdesk_reply_to_ticket',
    `Reply to a ticket (sends email to requester).

Args:
  - ticket_id: Ticket ID (required)
  - body: Reply body in HTML (required)
  - cc_emails: CC email addresses
  - bcc_emails: BCC email addresses

Returns:
  The created conversation.`,
    {
      ticket_id: z.number().int().describe('Ticket ID'),
      body: z.string().describe('Reply body (HTML)'),
      cc_emails: z.array(z.string()).optional(),
      bcc_emails: z.array(z.string()).optional(),
    },
    async ({ ticket_id, body, cc_emails, bcc_emails }) => {
      try {
        const conversation = await client.replyToTicket(ticket_id, { body, cc_emails, bcc_emails });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Reply sent', conversation }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Add Note to Ticket
  // ===========================================================================
  server.tool(
    'freshdesk_add_note',
    `Add a note to a ticket.

Args:
  - ticket_id: Ticket ID (required)
  - body: Note body in HTML (required)
  - private: Whether note is private (default: true)
  - notify_emails: Email addresses to notify

Returns:
  The created note.`,
    {
      ticket_id: z.number().int().describe('Ticket ID'),
      body: z.string().describe('Note body (HTML)'),
      private: z.boolean().default(true).describe('Is note private?'),
      notify_emails: z.array(z.string()).optional(),
    },
    async ({ ticket_id, body, private: isPrivate, notify_emails }) => {
      try {
        const note = await client.addNoteToTicket(ticket_id, { body, private: isPrivate, notify_emails });
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Note added', note }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Conversations
  // ===========================================================================
  server.tool(
    'freshdesk_list_conversations',
    `List all conversations (notes and replies) on a ticket.

Args:
  - ticket_id: Ticket ID (required)
  - page: Page number
  - per_page: Items per page
  - format: Response format

Returns:
  List of conversations on the ticket.`,
    {
      ticket_id: z.number().int().describe('Ticket ID'),
      page: z.number().int().min(1).default(1),
      per_page: z.number().int().min(1).max(100).default(30),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ ticket_id, page, per_page, format }) => {
      try {
        const conversations = await client.listConversations(ticket_id, { page, per_page });
        return formatResponse(conversations, format, 'conversations');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Conversation
  // ===========================================================================
  server.tool(
    'freshdesk_update_conversation',
    `Update a conversation (note or reply).

Args:
  - id: Conversation ID (required)
  - body: New body content (HTML)

Returns:
  The updated conversation.`,
    {
      id: z.number().int().describe('Conversation ID'),
      body: z.string().describe('New body (HTML)'),
    },
    async ({ id, body }) => {
      try {
        const conversation = await client.updateConversation(id, body);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Conversation updated', conversation }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Conversation
  // ===========================================================================
  server.tool(
    'freshdesk_delete_conversation',
    `Delete a conversation (note or reply).

Args:
  - id: Conversation ID (required)

Returns:
  Confirmation of deletion.`,
    {
      id: z.number().int().describe('Conversation ID'),
    },
    async ({ id }) => {
      try {
        await client.deleteConversation(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Conversation ${id} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
