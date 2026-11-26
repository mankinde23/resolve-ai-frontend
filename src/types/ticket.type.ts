import type {TriageAction, TicketSeverity} from './prediction.types';

export interface ResolutionStep {
  title: string;
  description: string;
  risk: string;
  requires_approval: boolean;
}

export interface ResolutionEvidence {
  source_id: string;
  title: string;
  excerpt: string;
  similarity: number;
}

export interface AiResolution {
  request_id: string;
  predicted_category: string;
  confidence: number | null;
  severity: TicketSeverity;
  priority: 'normal' | 'high';
  action: TriageAction;
  requires_human_review: boolean;
  classifier_model_version: string;
  recommendation: {
    summary: string;
    probable_causes: string[];
    troubleshooting_steps: ResolutionStep[];
    missing_information: string[];
    escalation_recommended: boolean;
    escalation_reason: string;
  };
  evidence: ResolutionEvidence[];
  grounded: boolean;
  workflow_version: string;
  model_name: string;
  embedding_model: string;
  retrieval_count: number;
  latency_ms: number;
}

export interface AiExecution {
  id: string;
  ticketId: string | null;
  requestId: string | null;
  workflowName: string;
  workflowVersion: string;
  modelProvider: string;
  modelName: string;
  modelVersion: string | null;
  status: string;
  inputHash: string;
  output: AiResolution | null;
  latencyMs: number | null;
  errorCode: string | null;
  createdAt: string;
  completedAt: string | null;
}

export interface Ticket {
  id: string;
  text: string;
  predictedCategory: string;
  modelVersion: string;
  confidence: number | null;
  action: TriageAction;
  priority: 'normal' | 'high';
  requiresHumanReview: boolean;
  reason: string;
  severity: TicketSeverity;
  severityReason: string;
  needsMoreInformation: boolean;
  createdAt: string;

  // Present on the ticket creation response.
  aiResolution?: AiResolution | null;
  resolutionStatus?: 'completed' | 'unavailable';

  // Present on ticket detail and list responses.
  aiExecutions?: AiExecution[];
}

export interface CreateTicketRequest {
  text: string;
}

export interface TicketListResponse {
  data: {
    items: Ticket[];
    pagination: {
      limit: number;
      offset: number;
      total: number;
      hasMore: boolean;
    };
  };
}

export interface TicketResponse {
  data: Ticket;
}
