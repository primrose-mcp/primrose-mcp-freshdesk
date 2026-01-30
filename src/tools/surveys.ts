/**
 * Freshdesk Surveys & Satisfaction Ratings Tools
 *
 * MCP tools for survey and satisfaction rating management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { FreshdeskClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all survey and satisfaction rating-related tools
 */
export function registerSurveyTools(server: McpServer, client: FreshdeskClient): void {
  // ===========================================================================
  // List Surveys
  // ===========================================================================
  server.tool(
    'freshdesk_list_surveys',
    `List all surveys.

Args:
  - format: Response format (json, markdown)

Returns:
  List of surveys.`,
    {
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ format }) => {
      try {
        const surveys = await client.listSurveys();
        return formatResponse(surveys, format, 'surveys');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Survey
  // ===========================================================================
  server.tool(
    'freshdesk_get_survey',
    `Get a single survey by ID.

Args:
  - id: The survey ID (required)
  - format: Response format (json, markdown)

Returns:
  Survey details.`,
    {
      id: z.number().int().describe('Survey ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ id, format }) => {
      try {
        const survey = await client.getSurvey(id);
        return formatResponse(survey, format, 'survey');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Satisfaction Ratings
  // ===========================================================================
  server.tool(
    'freshdesk_list_satisfaction_ratings',
    `List satisfaction ratings with pagination and filtering.

Args:
  - page: Page number (default: 1)
  - per_page: Ratings per page (1-100, default: 30)
  - created_since: Filter ratings created after this date (ISO 8601)
  - format: Response format (json, markdown)

Returns:
  List of satisfaction ratings.`,
    {
      page: z.number().int().min(1).default(1).describe('Page number'),
      per_page: z.number().int().min(1).max(100).default(30).describe('Ratings per page'),
      created_since: z.string().optional().describe('Filter after this date'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ page, per_page, created_since, format }) => {
      try {
        const ratings = await client.listSatisfactionRatings({
          page,
          per_page,
          createdSince: created_since,
        });
        return formatResponse(ratings, format, 'satisfaction_ratings');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Ticket Satisfaction Ratings
  // ===========================================================================
  server.tool(
    'freshdesk_get_ticket_satisfaction_ratings',
    `Get satisfaction ratings for a specific ticket.

Args:
  - ticket_id: Ticket ID (required)
  - format: Response format (json, markdown)

Returns:
  Satisfaction ratings for the ticket.`,
    {
      ticket_id: z.number().int().describe('Ticket ID'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ ticket_id, format }) => {
      try {
        const ratings = await client.getTicketSatisfactionRatings(ticket_id);
        return formatResponse(ratings, format, 'satisfaction_ratings');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
