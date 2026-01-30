/**
 * Freshdesk API Entity Types
 *
 * Type definitions for all Freshdesk API v2 entities.
 * Reference: https://developers.freshdesk.com/api/
 */

// =============================================================================
// Tickets
// =============================================================================

export interface FreshdeskTicket {
  id: number;
  subject: string;
  description?: string;
  description_text?: string;
  status: TicketStatus;
  priority: TicketPriority;
  type?: string;
  source: TicketSource;
  requester_id: number;
  responder_id?: number;
  group_id?: number;
  product_id?: number;
  company_id?: number;
  email_config_id?: number;
  tags: string[];
  cc_emails: string[];
  fwd_emails: string[];
  reply_cc_emails: string[];
  to_emails?: string[];
  spam: boolean;
  is_escalated: boolean;
  due_by?: string;
  fr_due_by?: string;
  fr_escalated: boolean;
  custom_fields: Record<string, unknown>;
  created_at: string;
  updated_at: string;
  attachments?: FreshdeskAttachment[];
}

export type TicketStatus = number;
export type TicketPriority = number;
export type TicketSource = number;

export const TICKET_STATUS = {
  2: 'Open',
  3: 'Pending',
  4: 'Resolved',
  5: 'Closed',
  6: 'Waiting on Customer',
  7: 'Waiting on Third Party',
} as const;

export const TICKET_PRIORITY = {
  1: 'Low',
  2: 'Medium',
  3: 'High',
  4: 'Urgent',
} as const;

export const TICKET_SOURCE = {
  1: 'Email',
  2: 'Portal',
  3: 'Phone',
  7: 'Chat',
  8: 'Mobihelp',
  9: 'Feedback Widget',
  10: 'Outbound Email',
} as const;

export interface TicketCreateInput {
  subject: string;
  description: string;
  email?: string;
  requester_id?: number;
  phone?: string;
  unique_external_id?: string;
  status?: TicketStatus;
  priority?: TicketPriority;
  source?: TicketSource;
  type?: string;
  responder_id?: number;
  group_id?: number;
  product_id?: number;
  company_id?: number;
  tags?: string[];
  cc_emails?: string[];
  custom_fields?: Record<string, unknown>;
}

export interface TicketUpdateInput {
  subject?: string;
  description?: string;
  status?: TicketStatus;
  priority?: TicketPriority;
  type?: string;
  responder_id?: number;
  group_id?: number;
  product_id?: number;
  tags?: string[];
  custom_fields?: Record<string, unknown>;
}

// =============================================================================
// Conversations (Notes & Replies)
// =============================================================================

export interface FreshdeskConversation {
  id: number;
  body: string;
  body_text: string;
  incoming: boolean;
  private: boolean;
  user_id: number;
  support_email?: string;
  source: number;
  ticket_id: number;
  to_emails: string[];
  from_email?: string;
  cc_emails: string[];
  bcc_emails: string[];
  created_at: string;
  updated_at: string;
  attachments?: FreshdeskAttachment[];
}

export interface ReplyInput {
  body: string;
  from_email?: string;
  user_id?: number;
  cc_emails?: string[];
  bcc_emails?: string[];
}

export interface NoteInput {
  body: string;
  private?: boolean;
  user_id?: number;
  notify_emails?: string[];
  incoming?: boolean;
}

// =============================================================================
// Contacts
// =============================================================================

export interface FreshdeskContact {
  id: number;
  name: string;
  email?: string;
  phone?: string;
  mobile?: string;
  twitter_id?: string;
  unique_external_id?: string;
  company_id?: number;
  view_all_tickets: boolean;
  active: boolean;
  address?: string;
  description?: string;
  job_title?: string;
  language?: string;
  time_zone?: string;
  tags?: string[];
  custom_fields: Record<string, unknown>;
  created_at: string;
  updated_at: string;
  avatar?: FreshdeskAvatar;
}

export interface ContactCreateInput {
  name: string;
  email?: string;
  phone?: string;
  mobile?: string;
  twitter_id?: string;
  unique_external_id?: string;
  company_id?: number;
  view_all_tickets?: boolean;
  address?: string;
  description?: string;
  job_title?: string;
  language?: string;
  time_zone?: string;
  tags?: string[];
  custom_fields?: Record<string, unknown>;
}

export interface ContactUpdateInput {
  name?: string;
  email?: string;
  phone?: string;
  mobile?: string;
  twitter_id?: string;
  unique_external_id?: string;
  company_id?: number;
  view_all_tickets?: boolean;
  address?: string;
  description?: string;
  job_title?: string;
  language?: string;
  time_zone?: string;
  tags?: string[];
  custom_fields?: Record<string, unknown>;
}

// =============================================================================
// Companies
// =============================================================================

export interface FreshdeskCompany {
  id: number;
  name: string;
  domains: string[];
  description?: string;
  note?: string;
  health_score?: string;
  account_tier?: string;
  renewal_date?: string;
  industry?: string;
  custom_fields: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface CompanyCreateInput {
  name: string;
  domains?: string[];
  description?: string;
  note?: string;
  health_score?: string;
  account_tier?: string;
  renewal_date?: string;
  industry?: string;
  custom_fields?: Record<string, unknown>;
}

export interface CompanyUpdateInput {
  name?: string;
  domains?: string[];
  description?: string;
  note?: string;
  health_score?: string;
  account_tier?: string;
  renewal_date?: string;
  industry?: string;
  custom_fields?: Record<string, unknown>;
}

// =============================================================================
// Agents
// =============================================================================

export interface FreshdeskAgent {
  id: number;
  available: boolean;
  occasional: boolean;
  signature?: string;
  ticket_scope: number;
  group_ids: number[];
  role_ids: number[];
  skill_ids?: number[];
  type: 'support_agent' | 'field_agent' | 'collaborator';
  created_at: string;
  updated_at: string;
  available_since?: string;
  contact: {
    name: string;
    email: string;
    phone?: string;
    mobile?: string;
    job_title?: string;
    active: boolean;
  };
}

export interface AgentUpdateInput {
  occasional?: boolean;
  signature?: string;
  ticket_scope?: number;
  group_ids?: number[];
  role_ids?: number[];
  skill_ids?: number[];
}

// =============================================================================
// Groups
// =============================================================================

export interface FreshdeskGroup {
  id: number;
  name: string;
  description?: string;
  business_hour_id?: number;
  escalate_to?: number;
  unassigned_for?: string;
  agent_ids: number[];
  auto_ticket_assign: boolean;
  created_at: string;
  updated_at: string;
}

export interface GroupCreateInput {
  name: string;
  description?: string;
  business_hour_id?: number;
  escalate_to?: number;
  unassigned_for?: string;
  agent_ids?: number[];
  auto_ticket_assign?: boolean;
}

export interface GroupUpdateInput {
  name?: string;
  description?: string;
  business_hour_id?: number;
  escalate_to?: number;
  unassigned_for?: string;
  agent_ids?: number[];
  auto_ticket_assign?: boolean;
}

// =============================================================================
// Roles
// =============================================================================

export interface FreshdeskRole {
  id: number;
  name: string;
  description?: string;
  default: boolean;
  created_at: string;
  updated_at: string;
}

// =============================================================================
// Time Entries
// =============================================================================

export interface FreshdeskTimeEntry {
  id: number;
  billable: boolean;
  note?: string;
  timer_running: boolean;
  agent_id: number;
  ticket_id: number;
  time_spent: string;
  executed_at: string;
  start_time?: string;
  created_at: string;
  updated_at: string;
}

export interface TimeEntryCreateInput {
  agent_id?: number;
  billable?: boolean;
  note?: string;
  time_spent: string;
  executed_at?: string;
}

export interface TimeEntryUpdateInput {
  billable?: boolean;
  note?: string;
  time_spent?: string;
  executed_at?: string;
}

// =============================================================================
// Products
// =============================================================================

export interface FreshdeskProduct {
  id: number;
  name: string;
  description?: string;
  primary_email?: string;
  created_at: string;
  updated_at: string;
}

export interface ProductCreateInput {
  name: string;
  description?: string;
  primary_email?: string;
}

export interface ProductUpdateInput {
  name?: string;
  description?: string;
  primary_email?: string;
}

// =============================================================================
// Business Hours
// =============================================================================

export interface FreshdeskBusinessHour {
  id: number;
  name: string;
  description?: string;
  is_default: boolean;
  time_zone: string;
  business_hours: Record<string, { start: string; end: string } | null>;
  created_at: string;
  updated_at: string;
}

// =============================================================================
// SLA Policies
// =============================================================================

export interface FreshdeskSLAPolicy {
  id: number;
  name: string;
  description?: string;
  is_default: boolean;
  position: number;
  active: boolean;
  sla_target: Record<string, unknown>;
  applicable_to: Record<string, unknown>;
  escalation: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

// =============================================================================
// Email Configs
// =============================================================================

export interface FreshdeskEmailConfig {
  id: number;
  name: string;
  product_id?: number;
  to_email: string;
  reply_email: string;
  group_id?: number;
  primary_role: boolean;
  active: boolean;
  created_at: string;
  updated_at: string;
}

// =============================================================================
// Canned Responses
// =============================================================================

export interface FreshdeskCannedResponseFolder {
  id: number;
  name: string;
  personal: boolean;
  responses_count: number;
  created_at: string;
  updated_at: string;
}

export interface FreshdeskCannedResponse {
  id: number;
  title: string;
  content: string;
  content_html: string;
  folder_id: number;
  created_at: string;
  updated_at: string;
}

export interface CannedResponseFolderCreateInput {
  name: string;
}

export interface CannedResponseCreateInput {
  title: string;
  content: string;
  content_html?: string;
}

// =============================================================================
// Satisfaction Ratings / Surveys
// =============================================================================

export interface FreshdeskSatisfactionRating {
  id: number;
  survey_id: number;
  user_id: number;
  agent_id: number;
  feedback?: string;
  ratings: Record<string, unknown>;
  group_id?: number;
  ticket_id: number;
  created_at: string;
  updated_at: string;
}

export interface FreshdeskSurvey {
  id: number;
  title: string;
  active: boolean;
  created_at: string;
  updated_at: string;
}

// =============================================================================
// Solutions (Knowledge Base)
// =============================================================================

export interface FreshdeskSolutionCategory {
  id: number;
  name: string;
  description?: string;
  visible_in_portals: number[];
  position: number;
  created_at: string;
  updated_at: string;
}

export interface FreshdeskSolutionFolder {
  id: number;
  name: string;
  description?: string;
  visibility: number;
  category_id: number;
  position: number;
  created_at: string;
  updated_at: string;
}

export interface FreshdeskSolutionArticle {
  id: number;
  title: string;
  description?: string;
  description_text?: string;
  status: number;
  type: number;
  agent_id: number;
  folder_id: number;
  category_id: number;
  thumbs_up: number;
  thumbs_down: number;
  hits: number;
  tags: string[];
  seo_data?: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export const SOLUTION_ARTICLE_STATUS = {
  1: 'Draft',
  2: 'Published',
} as const;

export interface SolutionCategoryCreateInput {
  name: string;
  description?: string;
  visible_in_portals?: number[];
}

export interface SolutionFolderCreateInput {
  name: string;
  description?: string;
  visibility?: number;
}

export interface SolutionArticleCreateInput {
  title: string;
  description: string;
  status?: number;
  type?: number;
  tags?: string[];
  seo_data?: Record<string, unknown>;
}

// =============================================================================
// Discussions (Forums)
// =============================================================================

export interface FreshdeskForumCategory {
  id: number;
  name: string;
  description?: string;
  position: number;
  created_at: string;
  updated_at: string;
}

export interface FreshdeskForum {
  id: number;
  name: string;
  description?: string;
  forum_category_id: number;
  forum_type: number;
  position: number;
  topics_count: number;
  created_at: string;
  updated_at: string;
}

export interface FreshdeskTopic {
  id: number;
  title: string;
  message?: string;
  forum_id: number;
  sticky: boolean;
  locked: boolean;
  hits: number;
  posts_count: number;
  user_id: number;
  created_at: string;
  updated_at: string;
}

export interface FreshdeskTopicComment {
  id: number;
  body: string;
  body_html: string;
  topic_id: number;
  user_id: number;
  answer: boolean;
  created_at: string;
  updated_at: string;
}

// =============================================================================
// Ticket Fields
// =============================================================================

export interface FreshdeskTicketField {
  id: number;
  name: string;
  label: string;
  description?: string;
  type: string;
  position: number;
  required_for_closure: boolean;
  required_for_agents: boolean;
  required_for_customers: boolean;
  customers_can_edit: boolean;
  displayed_to_customers: boolean;
  label_for_customers?: string;
  portal_cc: boolean;
  portal_cc_to: string;
  default: boolean;
  created_at: string;
  updated_at: string;
  choices?: Record<string, string>[];
  nested_ticket_fields?: unknown[];
}

// =============================================================================
// Common Types
// =============================================================================

export interface FreshdeskAttachment {
  id: number;
  name: string;
  content_type: string;
  size: number;
  attachment_url: string;
  created_at: string;
  updated_at: string;
}

export interface FreshdeskAvatar {
  avatar_url: string;
}

export interface PaginationParams {
  page?: number;
  per_page?: number;
}

export interface SearchParams extends PaginationParams {
  query: string;
}
