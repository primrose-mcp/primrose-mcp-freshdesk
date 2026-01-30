/**
 * Response Formatting Utilities
 *
 * Helpers for formatting tool responses in JSON or Markdown.
 */

import type {
  FreshdeskTicket,
  FreshdeskContact,
  FreshdeskCompany,
  FreshdeskAgent,
  FreshdeskGroup,
  TICKET_STATUS,
  TICKET_PRIORITY,
} from '../types/freshdesk.js';
import { FreshdeskApiError, formatErrorForLogging } from './errors.js';

/**
 * MCP tool response type
 */
export interface ToolResponse {
  [key: string]: unknown;
  content: Array<{ type: 'text'; text: string }>;
  isError?: boolean;
}

export type ResponseFormat = 'json' | 'markdown';

/**
 * Format a successful response
 */
export function formatResponse(
  data: unknown,
  format: ResponseFormat,
  entityType: string
): ToolResponse {
  if (format === 'markdown') {
    return {
      content: [{ type: 'text', text: formatAsMarkdown(data, entityType) }],
    };
  }
  return {
    content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
  };
}

/**
 * Format an error response
 */
export function formatError(error: unknown): ToolResponse {
  const errorInfo = formatErrorForLogging(error);

  let message: string;
  if (error instanceof FreshdeskApiError) {
    message = `Error: ${error.message}`;
    if (error.retryable) {
      message += ' (retryable)';
    }
  } else if (error instanceof Error) {
    message = `Error: ${error.message}`;
  } else {
    message = `Error: ${String(error)}`;
  }

  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify({ error: message, details: errorInfo }, null, 2),
      },
    ],
    isError: true,
  };
}

/**
 * Format data as Markdown
 */
function formatAsMarkdown(data: unknown, entityType: string): string {
  if (Array.isArray(data)) {
    return formatArrayAsMarkdown(data, entityType);
  }

  if (typeof data === 'object' && data !== null) {
    return formatObjectAsMarkdown(data as Record<string, unknown>, entityType);
  }

  return String(data);
}

/**
 * Format an array as Markdown
 */
function formatArrayAsMarkdown(data: unknown[], entityType: string): string {
  if (data.length === 0) {
    return `## ${capitalize(entityType)}\n\n_No items found._`;
  }

  const lines: string[] = [];
  lines.push(`## ${capitalize(entityType)}`);
  lines.push('');
  lines.push(`**Total:** ${data.length}`);
  lines.push('');

  switch (entityType) {
    case 'tickets':
      lines.push(formatTicketsTable(data as FreshdeskTicket[]));
      break;
    case 'contacts':
      lines.push(formatContactsTable(data as FreshdeskContact[]));
      break;
    case 'companies':
      lines.push(formatCompaniesTable(data as FreshdeskCompany[]));
      break;
    case 'agents':
      lines.push(formatAgentsTable(data as FreshdeskAgent[]));
      break;
    case 'groups':
      lines.push(formatGroupsTable(data as FreshdeskGroup[]));
      break;
    default:
      lines.push(formatGenericTable(data));
  }

  return lines.join('\n');
}

/**
 * Format tickets as Markdown table
 */
function formatTicketsTable(tickets: FreshdeskTicket[]): string {
  const statusMap: typeof TICKET_STATUS = {
    2: 'Open',
    3: 'Pending',
    4: 'Resolved',
    5: 'Closed',
    6: 'Waiting on Customer',
    7: 'Waiting on Third Party',
  };

  const priorityMap: typeof TICKET_PRIORITY = {
    1: 'Low',
    2: 'Medium',
    3: 'High',
    4: 'Urgent',
  };

  const lines: string[] = [];
  lines.push('| ID | Subject | Status | Priority | Updated |');
  lines.push('|---|---|---|---|---|');

  for (const ticket of tickets) {
    const status = statusMap[ticket.status as keyof typeof statusMap] || ticket.status;
    const priority = priorityMap[ticket.priority as keyof typeof priorityMap] || ticket.priority;
    const subject = ticket.subject.length > 50 ? ticket.subject.substring(0, 50) + '...' : ticket.subject;
    lines.push(
      `| ${ticket.id} | ${subject} | ${status} | ${priority} | ${formatDate(ticket.updated_at)} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format contacts as Markdown table
 */
function formatContactsTable(contacts: FreshdeskContact[]): string {
  const lines: string[] = [];
  lines.push('| ID | Name | Email | Phone | Company ID |');
  lines.push('|---|---|---|---|---|');

  for (const contact of contacts) {
    lines.push(
      `| ${contact.id} | ${contact.name} | ${contact.email || '-'} | ${contact.phone || '-'} | ${contact.company_id || '-'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format companies as Markdown table
 */
function formatCompaniesTable(companies: FreshdeskCompany[]): string {
  const lines: string[] = [];
  lines.push('| ID | Name | Domains | Industry |');
  lines.push('|---|---|---|---|');

  for (const company of companies) {
    lines.push(
      `| ${company.id} | ${company.name} | ${company.domains?.join(', ') || '-'} | ${company.industry || '-'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format agents as Markdown table
 */
function formatAgentsTable(agents: FreshdeskAgent[]): string {
  const lines: string[] = [];
  lines.push('| ID | Name | Email | Active | Type |');
  lines.push('|---|---|---|---|---|');

  for (const agent of agents) {
    lines.push(
      `| ${agent.id} | ${agent.contact.name} | ${agent.contact.email} | ${agent.contact.active ? 'Yes' : 'No'} | ${agent.type} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format groups as Markdown table
 */
function formatGroupsTable(groups: FreshdeskGroup[]): string {
  const lines: string[] = [];
  lines.push('| ID | Name | Description | Agents |');
  lines.push('|---|---|---|---|');

  for (const group of groups) {
    lines.push(
      `| ${group.id} | ${group.name} | ${group.description || '-'} | ${group.agent_ids?.length || 0} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format a generic array as Markdown table
 */
function formatGenericTable(items: unknown[]): string {
  if (items.length === 0) return '_No items_';

  const first = items[0] as Record<string, unknown>;
  const keys = Object.keys(first).slice(0, 5); // Limit columns

  const lines: string[] = [];
  lines.push(`| ${keys.join(' | ')} |`);
  lines.push(`|${keys.map(() => '---').join('|')}|`);

  for (const item of items) {
    const record = item as Record<string, unknown>;
    const values = keys.map((k) => {
      const val = record[k];
      if (val === null || val === undefined) return '-';
      if (typeof val === 'object') return JSON.stringify(val).substring(0, 30);
      return String(val);
    });
    lines.push(`| ${values.join(' | ')} |`);
  }

  return lines.join('\n');
}

/**
 * Format a single object as Markdown
 */
function formatObjectAsMarkdown(data: Record<string, unknown>, entityType: string): string {
  const lines: string[] = [];
  lines.push(`## ${capitalize(entityType.replace(/s$/, ''))}`);
  lines.push('');

  for (const [key, value] of Object.entries(data)) {
    if (value === null || value === undefined) continue;

    if (typeof value === 'object') {
      lines.push(`**${formatKey(key)}:**`);
      lines.push('```json');
      lines.push(JSON.stringify(value, null, 2));
      lines.push('```');
    } else {
      lines.push(`**${formatKey(key)}:** ${value}`);
    }
  }

  return lines.join('\n');
}

/**
 * Capitalize first letter
 */
function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Format a key for display (snake_case to Title Case)
 */
function formatKey(key: string): string {
  return key
    .replace(/_/g, ' ')
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (str) => str.toUpperCase())
    .trim();
}

/**
 * Format a date string
 */
function formatDate(dateStr: string): string {
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString();
  } catch {
    return dateStr;
  }
}
