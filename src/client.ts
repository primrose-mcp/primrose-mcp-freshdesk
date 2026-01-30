/**
 * Freshdesk API Client
 *
 * Comprehensive API client for Freshdesk API v2.
 * Reference: https://developers.freshdesk.com/api/
 *
 * MULTI-TENANT: This client receives credentials per-request via TenantCredentials,
 * allowing a single server to serve multiple tenants with different API keys.
 */

import type { TenantCredentials } from './types/env.js';
import type {
  FreshdeskTicket,
  FreshdeskContact,
  FreshdeskCompany,
  FreshdeskAgent,
  FreshdeskGroup,
  FreshdeskRole,
  FreshdeskTimeEntry,
  FreshdeskProduct,
  FreshdeskBusinessHour,
  FreshdeskSLAPolicy,
  FreshdeskEmailConfig,
  FreshdeskCannedResponseFolder,
  FreshdeskCannedResponse,
  FreshdeskSatisfactionRating,
  FreshdeskSurvey,
  FreshdeskSolutionCategory,
  FreshdeskSolutionFolder,
  FreshdeskSolutionArticle,
  FreshdeskForumCategory,
  FreshdeskForum,
  FreshdeskTopic,
  FreshdeskTopicComment,
  FreshdeskTicketField,
  FreshdeskConversation,
  TicketCreateInput,
  TicketUpdateInput,
  ReplyInput,
  NoteInput,
  ContactCreateInput,
  ContactUpdateInput,
  CompanyCreateInput,
  CompanyUpdateInput,
  GroupCreateInput,
  GroupUpdateInput,
  AgentUpdateInput,
  TimeEntryCreateInput,
  TimeEntryUpdateInput,
  ProductCreateInput,
  ProductUpdateInput,
  CannedResponseFolderCreateInput,
  CannedResponseCreateInput,
  SolutionCategoryCreateInput,
  SolutionFolderCreateInput,
  SolutionArticleCreateInput,
  PaginationParams,
} from './types/freshdesk.js';
import { AuthenticationError, FreshdeskApiError, RateLimitError } from './utils/errors.js';

// =============================================================================
// Freshdesk Client Interface
// =============================================================================

export interface FreshdeskClient {
  // Connection
  testConnection(): Promise<{ connected: boolean; message: string }>;

  // Tickets
  listTickets(params?: PaginationParams & { filter?: string; orderBy?: string; orderType?: 'asc' | 'desc'; updatedSince?: string }): Promise<FreshdeskTicket[]>;
  getTicket(id: number, include?: string): Promise<FreshdeskTicket>;
  createTicket(input: TicketCreateInput): Promise<FreshdeskTicket>;
  updateTicket(id: number, input: TicketUpdateInput): Promise<FreshdeskTicket>;
  deleteTicket(id: number): Promise<void>;
  restoreTicket(id: number): Promise<void>;
  searchTickets(query: string, page?: number): Promise<{ results: FreshdeskTicket[]; total: number }>;

  // Conversations
  listConversations(ticketId: number, params?: PaginationParams): Promise<FreshdeskConversation[]>;
  replyToTicket(ticketId: number, input: ReplyInput): Promise<FreshdeskConversation>;
  addNoteToTicket(ticketId: number, input: NoteInput): Promise<FreshdeskConversation>;
  updateConversation(conversationId: number, body: string): Promise<FreshdeskConversation>;
  deleteConversation(conversationId: number): Promise<void>;

  // Contacts
  listContacts(params?: PaginationParams & { email?: string; phone?: string; mobile?: string; companyId?: number; state?: string; updatedSince?: string }): Promise<FreshdeskContact[]>;
  getContact(id: number): Promise<FreshdeskContact>;
  createContact(input: ContactCreateInput): Promise<FreshdeskContact>;
  updateContact(id: number, input: ContactUpdateInput): Promise<FreshdeskContact>;
  deleteContact(id: number): Promise<void>;
  restoreContact(id: number): Promise<void>;
  hardDeleteContact(id: number): Promise<void>;
  makeAgent(id: number): Promise<FreshdeskAgent>;
  searchContacts(query: string, page?: number): Promise<{ results: FreshdeskContact[]; total: number }>;
  mergeContacts(primaryId: number, secondaryIds: number[]): Promise<void>;

  // Companies
  listCompanies(params?: PaginationParams): Promise<FreshdeskCompany[]>;
  getCompany(id: number): Promise<FreshdeskCompany>;
  createCompany(input: CompanyCreateInput): Promise<FreshdeskCompany>;
  updateCompany(id: number, input: CompanyUpdateInput): Promise<FreshdeskCompany>;
  deleteCompany(id: number): Promise<void>;
  searchCompanies(query: string, page?: number): Promise<{ results: FreshdeskCompany[]; total: number }>;

  // Agents
  listAgents(params?: PaginationParams & { email?: string; state?: string }): Promise<FreshdeskAgent[]>;
  getAgent(id: number): Promise<FreshdeskAgent>;
  getCurrentAgent(): Promise<FreshdeskAgent>;
  updateAgent(id: number, input: AgentUpdateInput): Promise<FreshdeskAgent>;
  deleteAgent(id: number): Promise<void>;

  // Groups
  listGroups(params?: PaginationParams): Promise<FreshdeskGroup[]>;
  getGroup(id: number): Promise<FreshdeskGroup>;
  createGroup(input: GroupCreateInput): Promise<FreshdeskGroup>;
  updateGroup(id: number, input: GroupUpdateInput): Promise<FreshdeskGroup>;
  deleteGroup(id: number): Promise<void>;

  // Roles
  listRoles(): Promise<FreshdeskRole[]>;
  getRole(id: number): Promise<FreshdeskRole>;

  // Time Entries
  listTimeEntries(params?: PaginationParams & { billable?: boolean; agentId?: number; executedAfter?: string; executedBefore?: string }): Promise<FreshdeskTimeEntry[]>;
  listTicketTimeEntries(ticketId: number): Promise<FreshdeskTimeEntry[]>;
  getTimeEntry(id: number): Promise<FreshdeskTimeEntry>;
  createTimeEntry(ticketId: number, input: TimeEntryCreateInput): Promise<FreshdeskTimeEntry>;
  updateTimeEntry(id: number, input: TimeEntryUpdateInput): Promise<FreshdeskTimeEntry>;
  deleteTimeEntry(id: number): Promise<void>;
  toggleTimer(id: number): Promise<FreshdeskTimeEntry>;

  // Products
  listProducts(): Promise<FreshdeskProduct[]>;
  getProduct(id: number): Promise<FreshdeskProduct>;
  createProduct(input: ProductCreateInput): Promise<FreshdeskProduct>;
  updateProduct(id: number, input: ProductUpdateInput): Promise<FreshdeskProduct>;
  deleteProduct(id: number): Promise<void>;

  // Business Hours
  listBusinessHours(): Promise<FreshdeskBusinessHour[]>;
  getBusinessHour(id: number): Promise<FreshdeskBusinessHour>;

  // SLA Policies
  listSLAPolicies(): Promise<FreshdeskSLAPolicy[]>;
  getSLAPolicy(id: number): Promise<FreshdeskSLAPolicy>;

  // Email Configs
  listEmailConfigs(): Promise<FreshdeskEmailConfig[]>;
  getEmailConfig(id: number): Promise<FreshdeskEmailConfig>;

  // Canned Responses
  listCannedResponseFolders(): Promise<FreshdeskCannedResponseFolder[]>;
  getCannedResponseFolder(id: number): Promise<FreshdeskCannedResponseFolder>;
  createCannedResponseFolder(input: CannedResponseFolderCreateInput): Promise<FreshdeskCannedResponseFolder>;
  updateCannedResponseFolder(id: number, name: string): Promise<FreshdeskCannedResponseFolder>;
  deleteCannedResponseFolder(id: number): Promise<void>;
  listCannedResponses(folderId: number): Promise<FreshdeskCannedResponse[]>;
  getCannedResponse(id: number): Promise<FreshdeskCannedResponse>;
  createCannedResponse(folderId: number, input: CannedResponseCreateInput): Promise<FreshdeskCannedResponse>;
  updateCannedResponse(id: number, input: Partial<CannedResponseCreateInput>): Promise<FreshdeskCannedResponse>;
  deleteCannedResponse(id: number): Promise<void>;

  // Satisfaction Ratings / Surveys
  listSurveys(): Promise<FreshdeskSurvey[]>;
  getSurvey(id: number): Promise<FreshdeskSurvey>;
  listSatisfactionRatings(params?: PaginationParams & { createdSince?: string }): Promise<FreshdeskSatisfactionRating[]>;
  getTicketSatisfactionRatings(ticketId: number): Promise<FreshdeskSatisfactionRating[]>;

  // Solutions (Knowledge Base)
  listSolutionCategories(): Promise<FreshdeskSolutionCategory[]>;
  getSolutionCategory(id: number): Promise<FreshdeskSolutionCategory>;
  createSolutionCategory(input: SolutionCategoryCreateInput): Promise<FreshdeskSolutionCategory>;
  updateSolutionCategory(id: number, input: Partial<SolutionCategoryCreateInput>): Promise<FreshdeskSolutionCategory>;
  deleteSolutionCategory(id: number): Promise<void>;
  listSolutionFolders(categoryId: number): Promise<FreshdeskSolutionFolder[]>;
  getSolutionFolder(id: number): Promise<FreshdeskSolutionFolder>;
  createSolutionFolder(categoryId: number, input: SolutionFolderCreateInput): Promise<FreshdeskSolutionFolder>;
  updateSolutionFolder(id: number, input: Partial<SolutionFolderCreateInput>): Promise<FreshdeskSolutionFolder>;
  deleteSolutionFolder(id: number): Promise<void>;
  listSolutionArticles(folderId: number): Promise<FreshdeskSolutionArticle[]>;
  getSolutionArticle(id: number): Promise<FreshdeskSolutionArticle>;
  createSolutionArticle(folderId: number, input: SolutionArticleCreateInput): Promise<FreshdeskSolutionArticle>;
  updateSolutionArticle(id: number, input: Partial<SolutionArticleCreateInput>): Promise<FreshdeskSolutionArticle>;
  deleteSolutionArticle(id: number): Promise<void>;
  searchSolutions(term: string): Promise<FreshdeskSolutionArticle[]>;

  // Discussions (Forums)
  listForumCategories(): Promise<FreshdeskForumCategory[]>;
  getForumCategory(id: number): Promise<FreshdeskForumCategory>;
  listForums(categoryId: number): Promise<FreshdeskForum[]>;
  getForum(id: number): Promise<FreshdeskForum>;
  listTopics(forumId: number, params?: PaginationParams): Promise<FreshdeskTopic[]>;
  getTopic(id: number): Promise<FreshdeskTopic>;
  listTopicComments(topicId: number, params?: PaginationParams): Promise<FreshdeskTopicComment[]>;

  // Ticket Fields
  listTicketFields(): Promise<FreshdeskTicketField[]>;
  getTicketField(id: number): Promise<FreshdeskTicketField>;
}

// =============================================================================
// Freshdesk Client Implementation
// =============================================================================

class FreshdeskClientImpl implements FreshdeskClient {
  private credentials: TenantCredentials;

  constructor(credentials: TenantCredentials) {
    this.credentials = credentials;
  }

  // ===========================================================================
  // HTTP Request Helper
  // ===========================================================================

  private getBaseUrl(): string {
    return `https://${this.credentials.domain}.freshdesk.com/api/v2`;
  }

  private getAuthHeaders(): Record<string, string> {
    const credentials = btoa(`${this.credentials.apiKey}:X`);
    return {
      'Authorization': `Basic ${credentials}`,
      'Content-Type': 'application/json',
    };
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.getBaseUrl()}${endpoint}`;

    const response = await fetch(url, {
      ...options,
      headers: {
        ...this.getAuthHeaders(),
        ...(options.headers || {}),
      },
    });

    // Handle rate limiting
    if (response.status === 429) {
      const retryAfter = response.headers.get('Retry-After');
      throw new RateLimitError('Rate limit exceeded', retryAfter ? parseInt(retryAfter, 10) : 60);
    }

    // Handle authentication errors
    if (response.status === 401) {
      throw new AuthenticationError('Invalid API key or domain');
    }

    // Handle other errors
    if (!response.ok) {
      const errorBody = await response.text();
      let message = `API error: ${response.status}`;
      try {
        const errorJson = JSON.parse(errorBody);
        if (errorJson.description) {
          message = errorJson.description;
        } else if (errorJson.errors) {
          message = JSON.stringify(errorJson.errors);
        } else if (errorJson.message) {
          message = errorJson.message;
        }
      } catch {
        // Use default message
      }
      throw new FreshdeskApiError(message, response.status);
    }

    // Handle 204 No Content
    if (response.status === 204) {
      return undefined as T;
    }

    return response.json() as Promise<T>;
  }

  // ===========================================================================
  // Connection
  // ===========================================================================

  async testConnection(): Promise<{ connected: boolean; message: string }> {
    try {
      await this.request<FreshdeskAgent[]>('/agents?per_page=1');
      return { connected: true, message: 'Successfully connected to Freshdesk' };
    } catch (error) {
      return {
        connected: false,
        message: error instanceof Error ? error.message : 'Connection failed',
      };
    }
  }

  // ===========================================================================
  // Tickets
  // ===========================================================================

  async listTickets(params?: PaginationParams & { filter?: string; orderBy?: string; orderType?: 'asc' | 'desc'; updatedSince?: string }): Promise<FreshdeskTicket[]> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.set('page', String(params.page));
    if (params?.per_page) queryParams.set('per_page', String(params.per_page));
    if (params?.filter) queryParams.set('filter', params.filter);
    if (params?.orderBy) queryParams.set('order_by', params.orderBy);
    if (params?.orderType) queryParams.set('order_type', params.orderType);
    if (params?.updatedSince) queryParams.set('updated_since', params.updatedSince);

    const query = queryParams.toString();
    return this.request<FreshdeskTicket[]>(`/tickets${query ? `?${query}` : ''}`);
  }

  async getTicket(id: number, include?: string): Promise<FreshdeskTicket> {
    const query = include ? `?include=${include}` : '';
    return this.request<FreshdeskTicket>(`/tickets/${id}${query}`);
  }

  async createTicket(input: TicketCreateInput): Promise<FreshdeskTicket> {
    return this.request<FreshdeskTicket>('/tickets', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  async updateTicket(id: number, input: TicketUpdateInput): Promise<FreshdeskTicket> {
    return this.request<FreshdeskTicket>(`/tickets/${id}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
  }

  async deleteTicket(id: number): Promise<void> {
    return this.request<void>(`/tickets/${id}`, { method: 'DELETE' });
  }

  async restoreTicket(id: number): Promise<void> {
    return this.request<void>(`/tickets/${id}/restore`, { method: 'PUT' });
  }

  async searchTickets(query: string, page?: number): Promise<{ results: FreshdeskTicket[]; total: number }> {
    const encodedQuery = encodeURIComponent(`"${query}"`);
    const pageParam = page ? `&page=${page}` : '';
    return this.request<{ results: FreshdeskTicket[]; total: number }>(`/search/tickets?query=${encodedQuery}${pageParam}`);
  }

  // ===========================================================================
  // Conversations
  // ===========================================================================

  async listConversations(ticketId: number, params?: PaginationParams): Promise<FreshdeskConversation[]> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.set('page', String(params.page));
    if (params?.per_page) queryParams.set('per_page', String(params.per_page));
    const query = queryParams.toString();
    return this.request<FreshdeskConversation[]>(`/tickets/${ticketId}/conversations${query ? `?${query}` : ''}`);
  }

  async replyToTicket(ticketId: number, input: ReplyInput): Promise<FreshdeskConversation> {
    return this.request<FreshdeskConversation>(`/tickets/${ticketId}/reply`, {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  async addNoteToTicket(ticketId: number, input: NoteInput): Promise<FreshdeskConversation> {
    return this.request<FreshdeskConversation>(`/tickets/${ticketId}/notes`, {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  async updateConversation(conversationId: number, body: string): Promise<FreshdeskConversation> {
    return this.request<FreshdeskConversation>(`/conversations/${conversationId}`, {
      method: 'PUT',
      body: JSON.stringify({ body }),
    });
  }

  async deleteConversation(conversationId: number): Promise<void> {
    return this.request<void>(`/conversations/${conversationId}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Contacts
  // ===========================================================================

  async listContacts(params?: PaginationParams & { email?: string; phone?: string; mobile?: string; companyId?: number; state?: string; updatedSince?: string }): Promise<FreshdeskContact[]> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.set('page', String(params.page));
    if (params?.per_page) queryParams.set('per_page', String(params.per_page));
    if (params?.email) queryParams.set('email', params.email);
    if (params?.phone) queryParams.set('phone', params.phone);
    if (params?.mobile) queryParams.set('mobile', params.mobile);
    if (params?.companyId) queryParams.set('company_id', String(params.companyId));
    if (params?.state) queryParams.set('state', params.state);
    if (params?.updatedSince) queryParams.set('updated_since', params.updatedSince);

    const query = queryParams.toString();
    return this.request<FreshdeskContact[]>(`/contacts${query ? `?${query}` : ''}`);
  }

  async getContact(id: number): Promise<FreshdeskContact> {
    return this.request<FreshdeskContact>(`/contacts/${id}`);
  }

  async createContact(input: ContactCreateInput): Promise<FreshdeskContact> {
    return this.request<FreshdeskContact>('/contacts', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  async updateContact(id: number, input: ContactUpdateInput): Promise<FreshdeskContact> {
    return this.request<FreshdeskContact>(`/contacts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
  }

  async deleteContact(id: number): Promise<void> {
    return this.request<void>(`/contacts/${id}`, { method: 'DELETE' });
  }

  async restoreContact(id: number): Promise<void> {
    return this.request<void>(`/contacts/${id}/restore`, { method: 'PUT' });
  }

  async hardDeleteContact(id: number): Promise<void> {
    return this.request<void>(`/contacts/${id}/hard_delete?force=true`, { method: 'DELETE' });
  }

  async makeAgent(id: number): Promise<FreshdeskAgent> {
    return this.request<FreshdeskAgent>(`/contacts/${id}/make_agent`, { method: 'PUT' });
  }

  async searchContacts(query: string, page?: number): Promise<{ results: FreshdeskContact[]; total: number }> {
    const encodedQuery = encodeURIComponent(`"${query}"`);
    const pageParam = page ? `&page=${page}` : '';
    return this.request<{ results: FreshdeskContact[]; total: number }>(`/search/contacts?query=${encodedQuery}${pageParam}`);
  }

  async mergeContacts(primaryId: number, secondaryIds: number[]): Promise<void> {
    return this.request<void>(`/contacts/${primaryId}/merge`, {
      method: 'PUT',
      body: JSON.stringify({ secondary_contact_ids: secondaryIds }),
    });
  }

  // ===========================================================================
  // Companies
  // ===========================================================================

  async listCompanies(params?: PaginationParams): Promise<FreshdeskCompany[]> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.set('page', String(params.page));
    if (params?.per_page) queryParams.set('per_page', String(params.per_page));
    const query = queryParams.toString();
    return this.request<FreshdeskCompany[]>(`/companies${query ? `?${query}` : ''}`);
  }

  async getCompany(id: number): Promise<FreshdeskCompany> {
    return this.request<FreshdeskCompany>(`/companies/${id}`);
  }

  async createCompany(input: CompanyCreateInput): Promise<FreshdeskCompany> {
    return this.request<FreshdeskCompany>('/companies', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  async updateCompany(id: number, input: CompanyUpdateInput): Promise<FreshdeskCompany> {
    return this.request<FreshdeskCompany>(`/companies/${id}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
  }

  async deleteCompany(id: number): Promise<void> {
    return this.request<void>(`/companies/${id}`, { method: 'DELETE' });
  }

  async searchCompanies(query: string, page?: number): Promise<{ results: FreshdeskCompany[]; total: number }> {
    const encodedQuery = encodeURIComponent(`"${query}"`);
    const pageParam = page ? `&page=${page}` : '';
    return this.request<{ results: FreshdeskCompany[]; total: number }>(`/search/companies?query=${encodedQuery}${pageParam}`);
  }

  // ===========================================================================
  // Agents
  // ===========================================================================

  async listAgents(params?: PaginationParams & { email?: string; state?: string }): Promise<FreshdeskAgent[]> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.set('page', String(params.page));
    if (params?.per_page) queryParams.set('per_page', String(params.per_page));
    if (params?.email) queryParams.set('email', params.email);
    if (params?.state) queryParams.set('state', params.state);
    const query = queryParams.toString();
    return this.request<FreshdeskAgent[]>(`/agents${query ? `?${query}` : ''}`);
  }

  async getAgent(id: number): Promise<FreshdeskAgent> {
    return this.request<FreshdeskAgent>(`/agents/${id}`);
  }

  async getCurrentAgent(): Promise<FreshdeskAgent> {
    return this.request<FreshdeskAgent>('/agents/me');
  }

  async updateAgent(id: number, input: AgentUpdateInput): Promise<FreshdeskAgent> {
    return this.request<FreshdeskAgent>(`/agents/${id}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
  }

  async deleteAgent(id: number): Promise<void> {
    return this.request<void>(`/agents/${id}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Groups
  // ===========================================================================

  async listGroups(params?: PaginationParams): Promise<FreshdeskGroup[]> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.set('page', String(params.page));
    if (params?.per_page) queryParams.set('per_page', String(params.per_page));
    const query = queryParams.toString();
    return this.request<FreshdeskGroup[]>(`/groups${query ? `?${query}` : ''}`);
  }

  async getGroup(id: number): Promise<FreshdeskGroup> {
    return this.request<FreshdeskGroup>(`/groups/${id}`);
  }

  async createGroup(input: GroupCreateInput): Promise<FreshdeskGroup> {
    return this.request<FreshdeskGroup>('/groups', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  async updateGroup(id: number, input: GroupUpdateInput): Promise<FreshdeskGroup> {
    return this.request<FreshdeskGroup>(`/groups/${id}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
  }

  async deleteGroup(id: number): Promise<void> {
    return this.request<void>(`/groups/${id}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Roles
  // ===========================================================================

  async listRoles(): Promise<FreshdeskRole[]> {
    return this.request<FreshdeskRole[]>('/roles');
  }

  async getRole(id: number): Promise<FreshdeskRole> {
    return this.request<FreshdeskRole>(`/roles/${id}`);
  }

  // ===========================================================================
  // Time Entries
  // ===========================================================================

  async listTimeEntries(params?: PaginationParams & { billable?: boolean; agentId?: number; executedAfter?: string; executedBefore?: string }): Promise<FreshdeskTimeEntry[]> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.set('page', String(params.page));
    if (params?.per_page) queryParams.set('per_page', String(params.per_page));
    if (params?.billable !== undefined) queryParams.set('billable', String(params.billable));
    if (params?.agentId) queryParams.set('agent_id', String(params.agentId));
    if (params?.executedAfter) queryParams.set('executed_after', params.executedAfter);
    if (params?.executedBefore) queryParams.set('executed_before', params.executedBefore);
    const query = queryParams.toString();
    return this.request<FreshdeskTimeEntry[]>(`/time_entries${query ? `?${query}` : ''}`);
  }

  async listTicketTimeEntries(ticketId: number): Promise<FreshdeskTimeEntry[]> {
    return this.request<FreshdeskTimeEntry[]>(`/tickets/${ticketId}/time_entries`);
  }

  async getTimeEntry(id: number): Promise<FreshdeskTimeEntry> {
    return this.request<FreshdeskTimeEntry>(`/time_entries/${id}`);
  }

  async createTimeEntry(ticketId: number, input: TimeEntryCreateInput): Promise<FreshdeskTimeEntry> {
    return this.request<FreshdeskTimeEntry>(`/tickets/${ticketId}/time_entries`, {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  async updateTimeEntry(id: number, input: TimeEntryUpdateInput): Promise<FreshdeskTimeEntry> {
    return this.request<FreshdeskTimeEntry>(`/time_entries/${id}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
  }

  async deleteTimeEntry(id: number): Promise<void> {
    return this.request<void>(`/time_entries/${id}`, { method: 'DELETE' });
  }

  async toggleTimer(id: number): Promise<FreshdeskTimeEntry> {
    return this.request<FreshdeskTimeEntry>(`/time_entries/${id}/toggle_timer`, { method: 'PUT' });
  }

  // ===========================================================================
  // Products
  // ===========================================================================

  async listProducts(): Promise<FreshdeskProduct[]> {
    return this.request<FreshdeskProduct[]>('/products');
  }

  async getProduct(id: number): Promise<FreshdeskProduct> {
    return this.request<FreshdeskProduct>(`/products/${id}`);
  }

  async createProduct(input: ProductCreateInput): Promise<FreshdeskProduct> {
    return this.request<FreshdeskProduct>('/products', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  async updateProduct(id: number, input: ProductUpdateInput): Promise<FreshdeskProduct> {
    return this.request<FreshdeskProduct>(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
  }

  async deleteProduct(id: number): Promise<void> {
    return this.request<void>(`/products/${id}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Business Hours
  // ===========================================================================

  async listBusinessHours(): Promise<FreshdeskBusinessHour[]> {
    return this.request<FreshdeskBusinessHour[]>('/business_hours');
  }

  async getBusinessHour(id: number): Promise<FreshdeskBusinessHour> {
    return this.request<FreshdeskBusinessHour>(`/business_hours/${id}`);
  }

  // ===========================================================================
  // SLA Policies
  // ===========================================================================

  async listSLAPolicies(): Promise<FreshdeskSLAPolicy[]> {
    return this.request<FreshdeskSLAPolicy[]>('/sla_policies');
  }

  async getSLAPolicy(id: number): Promise<FreshdeskSLAPolicy> {
    return this.request<FreshdeskSLAPolicy>(`/sla_policies/${id}`);
  }

  // ===========================================================================
  // Email Configs
  // ===========================================================================

  async listEmailConfigs(): Promise<FreshdeskEmailConfig[]> {
    return this.request<FreshdeskEmailConfig[]>('/email_configs');
  }

  async getEmailConfig(id: number): Promise<FreshdeskEmailConfig> {
    return this.request<FreshdeskEmailConfig>(`/email_configs/${id}`);
  }

  // ===========================================================================
  // Canned Responses
  // ===========================================================================

  async listCannedResponseFolders(): Promise<FreshdeskCannedResponseFolder[]> {
    return this.request<FreshdeskCannedResponseFolder[]>('/canned_response_folders');
  }

  async getCannedResponseFolder(id: number): Promise<FreshdeskCannedResponseFolder> {
    return this.request<FreshdeskCannedResponseFolder>(`/canned_response_folders/${id}`);
  }

  async createCannedResponseFolder(input: CannedResponseFolderCreateInput): Promise<FreshdeskCannedResponseFolder> {
    return this.request<FreshdeskCannedResponseFolder>('/canned_response_folders', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  async updateCannedResponseFolder(id: number, name: string): Promise<FreshdeskCannedResponseFolder> {
    return this.request<FreshdeskCannedResponseFolder>(`/canned_response_folders/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ name }),
    });
  }

  async deleteCannedResponseFolder(id: number): Promise<void> {
    return this.request<void>(`/canned_response_folders/${id}`, { method: 'DELETE' });
  }

  async listCannedResponses(folderId: number): Promise<FreshdeskCannedResponse[]> {
    return this.request<FreshdeskCannedResponse[]>(`/canned_response_folders/${folderId}/responses`);
  }

  async getCannedResponse(id: number): Promise<FreshdeskCannedResponse> {
    return this.request<FreshdeskCannedResponse>(`/canned_responses/${id}`);
  }

  async createCannedResponse(folderId: number, input: CannedResponseCreateInput): Promise<FreshdeskCannedResponse> {
    return this.request<FreshdeskCannedResponse>(`/canned_response_folders/${folderId}/responses`, {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  async updateCannedResponse(id: number, input: Partial<CannedResponseCreateInput>): Promise<FreshdeskCannedResponse> {
    return this.request<FreshdeskCannedResponse>(`/canned_responses/${id}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
  }

  async deleteCannedResponse(id: number): Promise<void> {
    return this.request<void>(`/canned_responses/${id}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Satisfaction Ratings / Surveys
  // ===========================================================================

  async listSurveys(): Promise<FreshdeskSurvey[]> {
    return this.request<FreshdeskSurvey[]>('/surveys');
  }

  async getSurvey(id: number): Promise<FreshdeskSurvey> {
    return this.request<FreshdeskSurvey>(`/surveys/${id}`);
  }

  async listSatisfactionRatings(params?: PaginationParams & { createdSince?: string }): Promise<FreshdeskSatisfactionRating[]> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.set('page', String(params.page));
    if (params?.per_page) queryParams.set('per_page', String(params.per_page));
    if (params?.createdSince) queryParams.set('created_since', params.createdSince);
    const query = queryParams.toString();
    return this.request<FreshdeskSatisfactionRating[]>(`/surveys/satisfaction_ratings${query ? `?${query}` : ''}`);
  }

  async getTicketSatisfactionRatings(ticketId: number): Promise<FreshdeskSatisfactionRating[]> {
    return this.request<FreshdeskSatisfactionRating[]>(`/tickets/${ticketId}/satisfaction_ratings`);
  }

  // ===========================================================================
  // Solutions (Knowledge Base)
  // ===========================================================================

  async listSolutionCategories(): Promise<FreshdeskSolutionCategory[]> {
    return this.request<FreshdeskSolutionCategory[]>('/solutions/categories');
  }

  async getSolutionCategory(id: number): Promise<FreshdeskSolutionCategory> {
    return this.request<FreshdeskSolutionCategory>(`/solutions/categories/${id}`);
  }

  async createSolutionCategory(input: SolutionCategoryCreateInput): Promise<FreshdeskSolutionCategory> {
    return this.request<FreshdeskSolutionCategory>('/solutions/categories', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  async updateSolutionCategory(id: number, input: Partial<SolutionCategoryCreateInput>): Promise<FreshdeskSolutionCategory> {
    return this.request<FreshdeskSolutionCategory>(`/solutions/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
  }

  async deleteSolutionCategory(id: number): Promise<void> {
    return this.request<void>(`/solutions/categories/${id}`, { method: 'DELETE' });
  }

  async listSolutionFolders(categoryId: number): Promise<FreshdeskSolutionFolder[]> {
    return this.request<FreshdeskSolutionFolder[]>(`/solutions/categories/${categoryId}/folders`);
  }

  async getSolutionFolder(id: number): Promise<FreshdeskSolutionFolder> {
    return this.request<FreshdeskSolutionFolder>(`/solutions/folders/${id}`);
  }

  async createSolutionFolder(categoryId: number, input: SolutionFolderCreateInput): Promise<FreshdeskSolutionFolder> {
    return this.request<FreshdeskSolutionFolder>(`/solutions/categories/${categoryId}/folders`, {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  async updateSolutionFolder(id: number, input: Partial<SolutionFolderCreateInput>): Promise<FreshdeskSolutionFolder> {
    return this.request<FreshdeskSolutionFolder>(`/solutions/folders/${id}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
  }

  async deleteSolutionFolder(id: number): Promise<void> {
    return this.request<void>(`/solutions/folders/${id}`, { method: 'DELETE' });
  }

  async listSolutionArticles(folderId: number): Promise<FreshdeskSolutionArticle[]> {
    return this.request<FreshdeskSolutionArticle[]>(`/solutions/folders/${folderId}/articles`);
  }

  async getSolutionArticle(id: number): Promise<FreshdeskSolutionArticle> {
    return this.request<FreshdeskSolutionArticle>(`/solutions/articles/${id}`);
  }

  async createSolutionArticle(folderId: number, input: SolutionArticleCreateInput): Promise<FreshdeskSolutionArticle> {
    return this.request<FreshdeskSolutionArticle>(`/solutions/folders/${folderId}/articles`, {
      method: 'POST',
      body: JSON.stringify(input),
    });
  }

  async updateSolutionArticle(id: number, input: Partial<SolutionArticleCreateInput>): Promise<FreshdeskSolutionArticle> {
    return this.request<FreshdeskSolutionArticle>(`/solutions/articles/${id}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
  }

  async deleteSolutionArticle(id: number): Promise<void> {
    return this.request<void>(`/solutions/articles/${id}`, { method: 'DELETE' });
  }

  async searchSolutions(term: string): Promise<FreshdeskSolutionArticle[]> {
    const encodedTerm = encodeURIComponent(term);
    return this.request<FreshdeskSolutionArticle[]>(`/search/solutions?term=${encodedTerm}`);
  }

  // ===========================================================================
  // Discussions (Forums)
  // ===========================================================================

  async listForumCategories(): Promise<FreshdeskForumCategory[]> {
    return this.request<FreshdeskForumCategory[]>('/discussions/categories');
  }

  async getForumCategory(id: number): Promise<FreshdeskForumCategory> {
    return this.request<FreshdeskForumCategory>(`/discussions/categories/${id}`);
  }

  async listForums(categoryId: number): Promise<FreshdeskForum[]> {
    return this.request<FreshdeskForum[]>(`/discussions/categories/${categoryId}/forums`);
  }

  async getForum(id: number): Promise<FreshdeskForum> {
    return this.request<FreshdeskForum>(`/discussions/forums/${id}`);
  }

  async listTopics(forumId: number, params?: PaginationParams): Promise<FreshdeskTopic[]> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.set('page', String(params.page));
    if (params?.per_page) queryParams.set('per_page', String(params.per_page));
    const query = queryParams.toString();
    return this.request<FreshdeskTopic[]>(`/discussions/forums/${forumId}/topics${query ? `?${query}` : ''}`);
  }

  async getTopic(id: number): Promise<FreshdeskTopic> {
    return this.request<FreshdeskTopic>(`/discussions/topics/${id}`);
  }

  async listTopicComments(topicId: number, params?: PaginationParams): Promise<FreshdeskTopicComment[]> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.set('page', String(params.page));
    if (params?.per_page) queryParams.set('per_page', String(params.per_page));
    const query = queryParams.toString();
    return this.request<FreshdeskTopicComment[]>(`/discussions/topics/${topicId}/comments${query ? `?${query}` : ''}`);
  }

  // ===========================================================================
  // Ticket Fields
  // ===========================================================================

  async listTicketFields(): Promise<FreshdeskTicketField[]> {
    return this.request<FreshdeskTicketField[]>('/ticket_fields');
  }

  async getTicketField(id: number): Promise<FreshdeskTicketField> {
    return this.request<FreshdeskTicketField>(`/ticket_fields/${id}`);
  }
}

// =============================================================================
// Factory Function
// =============================================================================

/**
 * Create a Freshdesk client instance with tenant-specific credentials.
 *
 * @param credentials - Tenant credentials parsed from request headers
 */
export function createFreshdeskClient(credentials: TenantCredentials): FreshdeskClient {
  return new FreshdeskClientImpl(credentials);
}
