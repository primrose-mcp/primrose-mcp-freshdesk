/**
 * Freshdesk Discussions (Forums) Tools
 *
 * MCP tools for forum/discussion management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { FreshdeskClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all discussion/forum-related tools
 */
export function registerDiscussionTools(server: McpServer, client: FreshdeskClient): void {
  // ===========================================================================
  // List Forum Categories
  // ===========================================================================
  server.tool(
    'freshdesk_list_forum_categories',
    `List all forum categories.

Args:
  - format: Response format (json, markdown)

Returns:
  List of forum categories.`,
    {
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ format }) => {
      try {
        const categories = await client.listForumCategories();
        return formatResponse(categories, format, 'forum_categories');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Forum Category
  // ===========================================================================
  server.tool(
    'freshdesk_get_forum_category',
    `Get a single forum category by ID.

Args:
  - id: The category ID (required)
  - format: Response format (json, markdown)

Returns:
  Category details.`,
    {
      id: z.number().int().describe('Category ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ id, format }) => {
      try {
        const category = await client.getForumCategory(id);
        return formatResponse(category, format, 'forum_category');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Forums
  // ===========================================================================
  server.tool(
    'freshdesk_list_forums',
    `List all forums in a category.

Args:
  - category_id: Category ID (required)
  - format: Response format (json, markdown)

Returns:
  List of forums in the category.`,
    {
      category_id: z.number().int().describe('Category ID'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ category_id, format }) => {
      try {
        const forums = await client.listForums(category_id);
        return formatResponse(forums, format, 'forums');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Forum
  // ===========================================================================
  server.tool(
    'freshdesk_get_forum',
    `Get a single forum by ID.

Args:
  - id: The forum ID (required)
  - format: Response format (json, markdown)

Returns:
  Forum details.`,
    {
      id: z.number().int().describe('Forum ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ id, format }) => {
      try {
        const forum = await client.getForum(id);
        return formatResponse(forum, format, 'forum');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Topics
  // ===========================================================================
  server.tool(
    'freshdesk_list_topics',
    `List all topics in a forum.

Args:
  - forum_id: Forum ID (required)
  - page: Page number
  - per_page: Topics per page
  - format: Response format (json, markdown)

Returns:
  List of topics in the forum.`,
    {
      forum_id: z.number().int().describe('Forum ID'),
      page: z.number().int().min(1).default(1),
      per_page: z.number().int().min(1).max(100).default(30),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ forum_id, page, per_page, format }) => {
      try {
        const topics = await client.listTopics(forum_id, { page, per_page });
        return formatResponse(topics, format, 'topics');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Topic
  // ===========================================================================
  server.tool(
    'freshdesk_get_topic',
    `Get a single topic by ID.

Args:
  - id: The topic ID (required)
  - format: Response format (json, markdown)

Returns:
  Topic details.`,
    {
      id: z.number().int().describe('Topic ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ id, format }) => {
      try {
        const topic = await client.getTopic(id);
        return formatResponse(topic, format, 'topic');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Topic Comments
  // ===========================================================================
  server.tool(
    'freshdesk_list_topic_comments',
    `List all comments on a topic.

Args:
  - topic_id: Topic ID (required)
  - page: Page number
  - per_page: Comments per page
  - format: Response format (json, markdown)

Returns:
  List of comments on the topic.`,
    {
      topic_id: z.number().int().describe('Topic ID'),
      page: z.number().int().min(1).default(1),
      per_page: z.number().int().min(1).max(100).default(30),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ topic_id, page, per_page, format }) => {
      try {
        const comments = await client.listTopicComments(topic_id, { page, per_page });
        return formatResponse(comments, format, 'topic_comments');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
