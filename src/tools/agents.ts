/**
 * Freshdesk Agent & Group Tools
 *
 * MCP tools for agent and group management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { FreshdeskClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

/**
 * Register all agent and group-related tools
 */
export function registerAgentTools(server: McpServer, client: FreshdeskClient): void {
  // ===========================================================================
  // List Agents
  // ===========================================================================
  server.tool(
    'freshdesk_list_agents',
    `List agents from Freshdesk with pagination and filtering.

Args:
  - page: Page number (default: 1)
  - per_page: Agents per page (1-100, default: 30)
  - email: Filter by email
  - state: Filter by state (fulltime, occasional)
  - format: Response format (json, markdown)

Returns:
  List of agents with their details.`,
    {
      page: z.number().int().min(1).default(1).describe('Page number'),
      per_page: z.number().int().min(1).max(100).default(30).describe('Agents per page'),
      email: z.string().optional().describe('Filter by email'),
      state: z.enum(['fulltime', 'occasional']).optional().describe('Filter by state'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ page, per_page, email, state, format }) => {
      try {
        const agents = await client.listAgents({ page, per_page, email, state });
        return formatResponse(agents, format, 'agents');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Agent
  // ===========================================================================
  server.tool(
    'freshdesk_get_agent',
    `Get a single agent by ID.

Args:
  - id: The agent ID (required)
  - format: Response format (json, markdown)

Returns:
  Complete agent details.`,
    {
      id: z.number().int().describe('Agent ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ id, format }) => {
      try {
        const agent = await client.getAgent(id);
        return formatResponse(agent, format, 'agent');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Current Agent
  // ===========================================================================
  server.tool(
    'freshdesk_get_current_agent',
    `Get the currently authenticated agent.

Args:
  - format: Response format (json, markdown)

Returns:
  Details of the authenticated agent.`,
    {
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ format }) => {
      try {
        const agent = await client.getCurrentAgent();
        return formatResponse(agent, format, 'agent');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Agent
  // ===========================================================================
  server.tool(
    'freshdesk_update_agent',
    `Update an existing agent.

Args:
  - id: Agent ID (required)
  - occasional: Is occasional agent
  - signature: Email signature
  - ticket_scope: Ticket visibility scope
  - group_ids: Group IDs the agent belongs to
  - role_ids: Role IDs for the agent
  - skill_ids: Skill IDs for the agent

Returns:
  The updated agent.`,
    {
      id: z.number().int().describe('Agent ID'),
      occasional: z.boolean().optional(),
      signature: z.string().optional(),
      ticket_scope: z.number().int().optional(),
      group_ids: z.array(z.number().int()).optional(),
      role_ids: z.array(z.number().int()).optional(),
      skill_ids: z.array(z.number().int()).optional(),
    },
    async ({ id, ...input }) => {
      try {
        const agent = await client.updateAgent(id, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Agent updated', agent }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Agent
  // ===========================================================================
  server.tool(
    'freshdesk_delete_agent',
    `Delete an agent.

Args:
  - id: Agent ID (required)

Returns:
  Confirmation of deletion.`,
    {
      id: z.number().int().describe('Agent ID'),
    },
    async ({ id }) => {
      try {
        await client.deleteAgent(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Agent ${id} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Groups
  // ===========================================================================
  server.tool(
    'freshdesk_list_groups',
    `List agent groups from Freshdesk with pagination.

Args:
  - page: Page number (default: 1)
  - per_page: Groups per page (1-100, default: 30)
  - format: Response format (json, markdown)

Returns:
  List of groups with their details.`,
    {
      page: z.number().int().min(1).default(1).describe('Page number'),
      per_page: z.number().int().min(1).max(100).default(30).describe('Groups per page'),
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ page, per_page, format }) => {
      try {
        const groups = await client.listGroups({ page, per_page });
        return formatResponse(groups, format, 'groups');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Group
  // ===========================================================================
  server.tool(
    'freshdesk_get_group',
    `Get a single group by ID.

Args:
  - id: The group ID (required)
  - format: Response format (json, markdown)

Returns:
  Complete group details including agent IDs.`,
    {
      id: z.number().int().describe('Group ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ id, format }) => {
      try {
        const group = await client.getGroup(id);
        return formatResponse(group, format, 'group');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Create Group
  // ===========================================================================
  server.tool(
    'freshdesk_create_group',
    `Create a new agent group.

Args:
  - name: Group name (required)
  - description: Group description
  - business_hour_id: Business hour ID to apply
  - escalate_to: Group ID to escalate to
  - unassigned_for: Time string for unassigned escalation
  - agent_ids: Array of agent IDs to add
  - auto_ticket_assign: Enable auto ticket assignment

Returns:
  The created group.`,
    {
      name: z.string().describe('Group name'),
      description: z.string().optional(),
      business_hour_id: z.number().int().optional(),
      escalate_to: z.number().int().optional(),
      unassigned_for: z.string().optional(),
      agent_ids: z.array(z.number().int()).optional(),
      auto_ticket_assign: z.boolean().optional(),
    },
    async (input) => {
      try {
        const group = await client.createGroup(input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Group created', group }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Update Group
  // ===========================================================================
  server.tool(
    'freshdesk_update_group',
    `Update an existing group.

Args:
  - id: Group ID (required)
  - name: New name
  - description: New description
  - business_hour_id: New business hour ID
  - escalate_to: New escalation group ID
  - agent_ids: New agent IDs array
  - auto_ticket_assign: Enable/disable auto assignment

Returns:
  The updated group.`,
    {
      id: z.number().int().describe('Group ID'),
      name: z.string().optional(),
      description: z.string().optional(),
      business_hour_id: z.number().int().optional(),
      escalate_to: z.number().int().optional(),
      agent_ids: z.array(z.number().int()).optional(),
      auto_ticket_assign: z.boolean().optional(),
    },
    async ({ id, ...input }) => {
      try {
        const group = await client.updateGroup(id, input);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: 'Group updated', group }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Delete Group
  // ===========================================================================
  server.tool(
    'freshdesk_delete_group',
    `Delete a group.

Args:
  - id: Group ID (required)

Returns:
  Confirmation of deletion.`,
    {
      id: z.number().int().describe('Group ID'),
    },
    async ({ id }) => {
      try {
        await client.deleteGroup(id);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify({ success: true, message: `Group ${id} deleted` }, null, 2),
            },
          ],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // List Roles
  // ===========================================================================
  server.tool(
    'freshdesk_list_roles',
    `List all roles from Freshdesk.

Args:
  - format: Response format (json, markdown)

Returns:
  List of roles.`,
    {
      format: z.enum(['json', 'markdown']).default('json').describe('Response format'),
    },
    async ({ format }) => {
      try {
        const roles = await client.listRoles();
        return formatResponse(roles, format, 'roles');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===========================================================================
  // Get Role
  // ===========================================================================
  server.tool(
    'freshdesk_get_role',
    `Get a single role by ID.

Args:
  - id: The role ID (required)
  - format: Response format (json, markdown)

Returns:
  Role details.`,
    {
      id: z.number().int().describe('Role ID'),
      format: z.enum(['json', 'markdown']).default('json'),
    },
    async ({ id, format }) => {
      try {
        const role = await client.getRole(id);
        return formatResponse(role, format, 'role');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
