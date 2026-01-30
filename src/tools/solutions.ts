/**
 * Freshdesk Solutions (Knowledge Base) Tools
 *
 * MCP tools for knowledge base management including categories, folders, and articles.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { FreshdeskClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all solutions/knowledge base-related tools
 */
export function registerSolutionTools(server: McpServer, client: FreshdeskClient): void {
  // ===========================================================================
  // List Solution Categories
  // ===========================================================================
  server.tool(
    'freshdesk_list_solution_categories',
    `List all solution (knowledge base) categories.

Args:
  - format: Response format (json, markdown)

Returns:
  List of solution categories.`,
    {
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ format }) => {
      try {
        const categories = await client.listSolutionCategories();
        return formatResponse(categories, format, 'solution_categories');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Solution Category
  // ===========================================================================
  server.tool(
    'freshdesk_get_solution_category',
    `Get a single solution category by ID.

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
        const category = await client.getSolutionCategory(id);
        return formatResponse(category, format, 'solution_category');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Solution Category
  // ===========================================================================
  server.tool(
    'freshdesk_create_solution_category',
    `Create a new solution category.

Args:
  - name: Category name (required)
  - description: Category description
  - visible_in_portals: Array of portal IDs

Returns:
  The created category.`,
    {
      name: z.string().describe('Category name'),
      description: z.string().optional(),
      visible_in_portals: z.array(z.number().int()).optional(),
    },
    async (input) => {
      try {
        const category = await client.createSolutionCategory(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Category created', category }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Solution Category
  // ===========================================================================
  server.tool(
    'freshdesk_update_solution_category',
    `Update an existing solution category.

Args:
  - id: Category ID (required)
  - name: New name
  - description: New description

Returns:
  The updated category.`,
    {
      id: z.number().int().describe('Category ID'),
      name: z.string().optional(),
      description: z.string().optional(),
    },
    async ({ id, ...input }) => {
      try {
        const category = await client.updateSolutionCategory(id, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Category updated', category }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Solution Category
  // ===========================================================================
  server.tool(
    'freshdesk_delete_solution_category',
    `Delete a solution category.

Args:
  - id: Category ID (required)

Returns:
  Confirmation of deletion.`,
    {
      id: z.number().int().describe('Category ID'),
    },
    async ({ id }) => {
      try {
        await client.deleteSolutionCategory(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Category ${id} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Solution Folders
  // ===========================================================================
  server.tool(
    'freshdesk_list_solution_folders',
    `List all folders in a solution category.

Args:
  - category_id: Category ID (required)
  - format: Response format (json, markdown)

Returns:
  List of folders in the category.`,
    {
      category_id: z.number().int().describe('Category ID'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ category_id, format }) => {
      try {
        const folders = await client.listSolutionFolders(category_id);
        return formatResponse(folders, format, 'solution_folders');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Solution Folder
  // ===========================================================================
  server.tool(
    'freshdesk_get_solution_folder',
    `Get a single solution folder by ID.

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
        const folder = await client.getSolutionFolder(id);
        return formatResponse(folder, format, 'solution_folder');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Solution Folder
  // ===========================================================================
  server.tool(
    'freshdesk_create_solution_folder',
    `Create a new solution folder in a category.

Args:
  - category_id: Category ID (required)
  - name: Folder name (required)
  - description: Folder description
  - visibility: Visibility level (1=All users, 2=Logged in users, 3=Agents only)

Returns:
  The created folder.`,
    {
      category_id: z.number().int().describe('Category ID'),
      name: z.string().describe('Folder name'),
      description: z.string().optional(),
      visibility: z.number().int().min(1).max(3).optional().describe('1=All, 2=Logged in, 3=Agents'),
    },
    async ({ category_id, ...input }) => {
      try {
        const folder = await client.createSolutionFolder(category_id, input);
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
  // Update Solution Folder
  // ===========================================================================
  server.tool(
    'freshdesk_update_solution_folder',
    `Update an existing solution folder.

Args:
  - id: Folder ID (required)
  - name: New name
  - description: New description
  - visibility: New visibility level

Returns:
  The updated folder.`,
    {
      id: z.number().int().describe('Folder ID'),
      name: z.string().optional(),
      description: z.string().optional(),
      visibility: z.number().int().min(1).max(3).optional(),
    },
    async ({ id, ...input }) => {
      try {
        const folder = await client.updateSolutionFolder(id, input);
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
  // Delete Solution Folder
  // ===========================================================================
  server.tool(
    'freshdesk_delete_solution_folder',
    `Delete a solution folder.

Args:
  - id: Folder ID (required)

Returns:
  Confirmation of deletion.`,
    {
      id: z.number().int().describe('Folder ID'),
    },
    async ({ id }) => {
      try {
        await client.deleteSolutionFolder(id);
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
  // List Solution Articles
  // ===========================================================================
  server.tool(
    'freshdesk_list_solution_articles',
    `List all articles in a solution folder.

Args:
  - folder_id: Folder ID (required)
  - format: Response format (json, markdown)

Returns:
  List of articles in the folder.`,
    {
      folder_id: z.number().int().describe('Folder ID'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ folder_id, format }) => {
      try {
        const articles = await client.listSolutionArticles(folder_id);
        return formatResponse(articles, format, 'solution_articles');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Solution Article
  // ===========================================================================
  server.tool(
    'freshdesk_get_solution_article',
    `Get a single solution article by ID.

Args:
  - id: The article ID (required)
  - format: Response format (json, markdown)

Returns:
  Article details including content.`,
    {
      id: z.number().int().describe('Article ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ id, format }) => {
      try {
        const article = await client.getSolutionArticle(id);
        return formatResponse(article, format, 'solution_article');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Solution Article
  // ===========================================================================
  server.tool(
    'freshdesk_create_solution_article',
    `Create a new solution article in a folder.

Args:
  - folder_id: Folder ID (required)
  - title: Article title (required)
  - description: Article content in HTML (required)
  - status: Article status (1=Draft, 2=Published)
  - tags: Array of tags

Returns:
  The created article.`,
    {
      folder_id: z.number().int().describe('Folder ID'),
      title: z.string().describe('Article title'),
      description: z.string().describe('Article content (HTML)'),
      status: z.number().int().min(1).max(2).optional().describe('1=Draft, 2=Published'),
      tags: z.array(z.string()).optional(),
    },
    async ({ folder_id, ...input }) => {
      try {
        const article = await client.createSolutionArticle(folder_id, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Article created', article }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Solution Article
  // ===========================================================================
  server.tool(
    'freshdesk_update_solution_article',
    `Update an existing solution article.

Args:
  - id: Article ID (required)
  - title: New title
  - description: New content (HTML)
  - status: New status (1=Draft, 2=Published)
  - tags: New tags array

Returns:
  The updated article.`,
    {
      id: z.number().int().describe('Article ID'),
      title: z.string().optional(),
      description: z.string().optional(),
      status: z.number().int().min(1).max(2).optional(),
      tags: z.array(z.string()).optional(),
    },
    async ({ id, ...input }) => {
      try {
        const article = await client.updateSolutionArticle(id, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Article updated', article }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Solution Article
  // ===========================================================================
  server.tool(
    'freshdesk_delete_solution_article',
    `Delete a solution article.

Args:
  - id: Article ID (required)

Returns:
  Confirmation of deletion.`,
    {
      id: z.number().int().describe('Article ID'),
    },
    async ({ id }) => {
      try {
        await client.deleteSolutionArticle(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Article ${id} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Search Solutions
  // ===========================================================================
  server.tool(
    'freshdesk_search_solutions',
    `Search for solution articles by keyword.

Args:
  - term: Search term (required)
  - format: Response format (json, markdown)

Returns:
  Matching articles.`,
    {
      term: z.string().describe('Search term'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ term, format }) => {
      try {
        const articles = await client.searchSolutions(term);
        return formatResponse(articles, format, 'solution_articles');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
