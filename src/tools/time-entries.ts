/**
 * Freshdesk Time Entry Tools
 *
 * MCP tools for time entry management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { FreshdeskClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all time entry-related tools
 */
export function registerTimeEntryTools(server: McpServer, client: FreshdeskClient): void {
  // ===========================================================================
  // List Time Entries
  // ===========================================================================
  server.tool(
    'freshdesk_list_time_entries',
    `List time entries from Freshdesk with pagination and filtering.

Args:
  - page: Page number (default: 1)
  - per_page: Entries per page (1-100, default: 30)
  - billable: Filter by billable status
  - agent_id: Filter by agent ID
  - executed_after: Filter entries executed after this date
  - executed_before: Filter entries executed before this date
  - format: Response format (json, markdown)

Returns:
  List of time entries.`,
    {
      page: z.number().int().min(1).default(1).describe('Page number'),
      per_page: z.number().int().min(1).max(100).default(30).describe('Entries per page'),
      billable: z.boolean().optional().describe('Filter by billable'),
      agent_id: z.number().int().optional().describe('Filter by agent ID'),
      executed_after: z.string().optional().describe('Filter after this date'),
      executed_before: z.string().optional().describe('Filter before this date'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ page, per_page, billable, agent_id, executed_after, executed_before, format }) => {
      try {
        const entries = await client.listTimeEntries({
          page,
          per_page,
          billable,
          agentId: agent_id,
          executedAfter: executed_after,
          executedBefore: executed_before,
        });
        return formatResponse(entries, format, 'time_entries');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Ticket Time Entries
  // ===========================================================================
  server.tool(
    'freshdesk_list_ticket_time_entries',
    `List time entries for a specific ticket.

Args:
  - ticket_id: Ticket ID (required)
  - format: Response format (json, markdown)

Returns:
  List of time entries on the ticket.`,
    {
      ticket_id: z.number().int().describe('Ticket ID'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ ticket_id, format }) => {
      try {
        const entries = await client.listTicketTimeEntries(ticket_id);
        return formatResponse(entries, format, 'time_entries');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Time Entry
  // ===========================================================================
  server.tool(
    'freshdesk_get_time_entry',
    `Get a single time entry by ID.

Args:
  - id: The time entry ID (required)
  - format: Response format (json, markdown)

Returns:
  Time entry details.`,
    {
      id: z.number().int().describe('Time entry ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ id, format }) => {
      try {
        const entry = await client.getTimeEntry(id);
        return formatResponse(entry, format, 'time_entry');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Time Entry
  // ===========================================================================
  server.tool(
    'freshdesk_create_time_entry',
    `Create a new time entry on a ticket.

Args:
  - ticket_id: Ticket ID (required)
  - time_spent: Time spent string (e.g., "01:30" for 1h 30m) (required)
  - agent_id: Agent ID (defaults to authenticated agent)
  - billable: Is billable
  - note: Note text
  - executed_at: When the time was spent (ISO 8601)

Returns:
  The created time entry.`,
    {
      ticket_id: z.number().int().describe('Ticket ID'),
      time_spent: z.string().describe('Time spent (e.g., "01:30")'),
      agent_id: z.number().int().optional(),
      billable: z.boolean().optional(),
      note: z.string().optional(),
      executed_at: z.string().optional(),
    },
    async ({ ticket_id, ...input }) => {
      try {
        const entry = await client.createTimeEntry(ticket_id, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Time entry created', entry }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Time Entry
  // ===========================================================================
  server.tool(
    'freshdesk_update_time_entry',
    `Update an existing time entry.

Args:
  - id: Time entry ID (required)
  - time_spent: New time spent string
  - billable: New billable status
  - note: New note
  - executed_at: New executed date

Returns:
  The updated time entry.`,
    {
      id: z.number().int().describe('Time entry ID'),
      time_spent: z.string().optional(),
      billable: z.boolean().optional(),
      note: z.string().optional(),
      executed_at: z.string().optional(),
    },
    async ({ id, ...input }) => {
      try {
        const entry = await client.updateTimeEntry(id, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Time entry updated', entry }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Time Entry
  // ===========================================================================
  server.tool(
    'freshdesk_delete_time_entry',
    `Delete a time entry.

Args:
  - id: Time entry ID (required)

Returns:
  Confirmation of deletion.`,
    {
      id: z.number().int().describe('Time entry ID'),
    },
    async ({ id }) => {
      try {
        await client.deleteTimeEntry(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Time entry ${id} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Toggle Timer
  // ===========================================================================
  server.tool(
    'freshdesk_toggle_timer',
    `Toggle the timer on a time entry (start/stop).

Args:
  - id: Time entry ID (required)

Returns:
  The updated time entry with timer status.`,
    {
      id: z.number().int().describe('Time entry ID'),
    },
    async ({ id }) => {
      try {
        const entry = await client.toggleTimer(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({
                success: true,
                message: entry.timer_running ? 'Timer started' : 'Timer stopped',
                entry,
              }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
