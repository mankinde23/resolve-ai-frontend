import {Link, useParams} from 'react-router-dom';
import {useTicket} from '@/hooks/useTickets';
import type {AiExecution, AiResolution} from '@/types/ticket.type';

function formatDate(value: string) {
  return new Date(value).toLocaleString();
}

function formatDuration(value: number | null | undefined) {
  if (value == null) return 'Not available';

  if (value < 1000) return `${value} ms`;

  return `${(value / 1000).toFixed(1)} seconds`;
}

function getLatestExecution(executions: AiExecution[] = []) {
  return [...executions].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )[0];
}

export default function TicketDetailPage() {
  const {id = ''} = useParams();
  const ticketQuery = useTicket(id);

  if (ticketQuery.isPending) {
    return (
      <main className="mx-auto max-w-4xl p-6">Loading ticket...</main>
    );
  }

  if (ticketQuery.isError) {
    return (
      <main className="mx-auto max-w-4xl space-y-4 p-6">
        <p role="alert" className="text-destructive">
          Ticket not found or could not be loaded.
        </p>

        <Link to="/" className="underline">
          Back to Resolve AI
        </Link>
      </main>
    );
  }

  const ticket = ticketQuery.data.data;
  const execution = getLatestExecution(ticket.aiExecutions);

  // The detail endpoint stores the full RAG response in AiExecution.output.
  // The creation endpoint may also return aiResolution directly.
  const resolution: AiResolution | null =
    ticket.aiResolution ?? execution?.output ?? null;

  const resolutionStatus =
    execution?.status ??
    ticket.resolutionStatus ??
    (resolution ? 'completed' : 'unavailable');

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-10">
      <Link to="/" className="text-sm underline underline-offset-4">
        Back to Resolve AI
      </Link>

      <header className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-widest text-primary">
          Resolve AI
        </p>

        <h1 className="text-3xl font-bold">
          {ticket.predictedCategory} ticket
        </h1>

        <p className="text-sm text-muted-foreground">
          Created {formatDate(ticket.createdAt)}
        </p>

        <p className="break-all text-xs text-muted-foreground">
          Ticket ID: {ticket.id}
        </p>
      </header>

      {/* Original ticket */}
      <section className="space-y-3 rounded-lg border p-5">
        <h2 className="font-semibold">Original support ticket</h2>

        <p className="whitespace-pre-wrap break-words text-sm leading-7">
          {ticket.text}
        </p>
      </section>

      {/* Classification and deterministic triage */}
      <section className="space-y-5 rounded-lg border p-5">
        <div>
          <h2 className="text-lg font-semibold">
            Classification and triage
          </h2>

          <p className="text-sm text-muted-foreground">
            Machine-learning prediction and deterministic triage
            assessment.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-sm text-muted-foreground">Category</p>
            <p className="font-semibold">{ticket.predictedCategory}</p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">Severity</p>
            <p className="font-semibold capitalize">{ticket.severity}</p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">Priority</p>
            <p className="font-semibold capitalize">{ticket.priority}</p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">Confidence</p>
            <p className="font-semibold">
              {ticket.confidence == null
                ? 'Not provided'
                : `${(ticket.confidence * 100).toFixed(1)}%`}
            </p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">Triage action</p>
            <p className="font-semibold capitalize">
              {ticket.action.replace(/_/g, ' ')}
            </p>
          </div>

          <div>
            <p className="text-sm text-muted-foreground">Human review</p>
            <p className="font-semibold">
              {ticket.requiresHumanReview ? 'Required' : 'Not flagged'}
            </p>
          </div>
        </div>

        <div className="rounded-md bg-muted p-4">
          <p className="font-medium">Triage reason</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {ticket.reason}
          </p>
        </div>

        <div>
          <p className="text-sm text-muted-foreground">Severity reason</p>
          <p className="text-sm">{ticket.severityReason}</p>
        </div>

        <p className="text-sm">
          {ticket.needsMoreInformation
            ? 'Additional information is required.'
            : 'No additional information flagged by deterministic triage.'}
        </p>

        <div className="border-t pt-3 text-xs text-muted-foreground">
          Classifier model: {ticket.modelVersion}
        </div>
      </section>

      {/* AI resolution execution status */}
      <section className="space-y-3 rounded-lg border p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">AI resolution</h2>

          <span
            className={`rounded-md border px-3 py-1 text-xs font-semibold capitalize ${
              resolutionStatus === 'completed'
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700'
                : resolutionStatus === 'running'
                  ? 'border-amber-500/40 bg-amber-500/10 text-amber-700'
                  : 'border-destructive/40 bg-destructive/10 text-destructive'
            }`}
          >
            {resolutionStatus}
          </span>
        </div>

        {!resolution ? (
          <div className="rounded-md bg-muted p-4">
            <p className="font-medium">AI resolution is not available.</p>

            <p className="mt-1 text-sm text-muted-foreground">
              The ticket was saved and classified, but the Gemini
              resolution workflow did not produce a completed
              recommendation.
            </p>

            {execution?.errorCode && (
              <p className="mt-2 text-xs text-muted-foreground">
                Execution error: {execution.errorCode}
              </p>
            )}
          </div>
        ) : (
          <ResolutionContent resolution={resolution} />
        )}

        {execution && (
          <div className="grid gap-3 border-t pt-4 text-sm sm:grid-cols-2">
            <div>
              <p className="text-muted-foreground">Provider</p>
              <p className="font-medium">{execution.modelProvider}</p>
            </div>

            <div>
              <p className="text-muted-foreground">Execution model</p>
              <p className="font-medium">{execution.modelName}</p>
            </div>

            <div>
              <p className="text-muted-foreground">Workflow</p>
              <p className="font-medium">{execution.workflowVersion}</p>
            </div>

            <div>
              <p className="text-muted-foreground">Execution latency</p>
              <p className="font-medium">
                {formatDuration(execution.latencyMs)}
              </p>
            </div>

            <div>
              <p className="text-muted-foreground">Started</p>
              <p className="font-medium">
                {formatDate(execution.createdAt)}
              </p>
            </div>

            <div>
              <p className="text-muted-foreground">Completed</p>
              <p className="font-medium">
                {execution.completedAt
                  ? formatDate(execution.completedAt)
                  : 'Not completed'}
              </p>
            </div>
          </div>
        )}

        {resolution && (
          <div className="border-t pt-3 text-xs text-muted-foreground">
            Resolution latency: {formatDuration(resolution.latency_ms)}
          </div>
        )}
      </section>

      <footer className="border-t pt-4 text-xs text-muted-foreground">
        Resolve AI provides recommendations. Troubleshooting actions are
        not executed automatically. Follow your organisation's approval and
        incident-response procedures.
      </footer>
    </main>
  );
}

function ResolutionContent({resolution}: {resolution: AiResolution}) {
  const recommendation = resolution.recommendation;

  return (
    <div className="space-y-6">
      {/* Summary */}
      <section className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-semibold">Resolution summary</h3>

          <span
            className={`rounded-md border px-2 py-1 text-xs ${
              resolution.grounded
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700'
                : 'border-amber-500/40 bg-amber-500/10 text-amber-700'
            }`}
          >
            {resolution.grounded ? 'Evidence grounded' : 'Not grounded'}
          </span>
        </div>

        <p className="text-sm leading-7">{recommendation.summary}</p>
      </section>

      {/* Probable causes */}
      <section className="space-y-3">
        <h3 className="font-semibold">Probable causes</h3>

        {recommendation.probable_causes.length ? (
          <ul className="list-disc space-y-2 pl-5 text-sm">
            {recommendation.probable_causes.map((cause, index) => (
              <li key={`${index}-${cause}`}>{cause}</li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">
            No probable causes were returned.
          </p>
        )}
      </section>

      {/* Troubleshooting steps */}
      <section className="space-y-3">
        <h3 className="font-semibold">Troubleshooting steps</h3>

        {recommendation.troubleshooting_steps.map((step, index) => (
          <article
            key={`${index}-${step.title}`}
            className="space-y-2 rounded-lg border p-4"
          >
            <div className="flex items-start gap-3">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold">
                {index + 1}
              </span>

              <div className="min-w-0 flex-1">
                <h4 className="font-medium">{step.title}</h4>

                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  {step.description}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pl-10 text-xs">
              <span className="rounded-md bg-muted px-2 py-1">
                Risk: {step.risk}
              </span>

              <span
                className={`rounded-md px-2 py-1 ${
                  step.requires_approval
                    ? 'bg-amber-500/10 text-amber-700'
                    : 'bg-emerald-500/10 text-emerald-700'
                }`}
              >
                {step.requires_approval
                  ? 'Approval required'
                  : 'No approval flagged'}
              </span>
            </div>
          </article>
        ))}
      </section>

      {/* Missing information */}
      <section className="space-y-3">
        <h3 className="font-semibold">Additional information needed</h3>

        {recommendation.missing_information.length ? (
          <ul className="list-disc space-y-2 pl-5 text-sm">
            {recommendation.missing_information.map((item, index) => (
              <li key={`${index}-${item}`}>{item}</li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">
            No additional information requested.
          </p>
        )}
      </section>

      {/* Escalation */}
      <section className="space-y-2 rounded-lg border p-4">
        <h3 className="font-semibold">Escalation recommendation</h3>

        <p className="text-sm font-medium">
          {recommendation.escalation_recommended
            ? 'Engineering or specialist escalation recommended'
            : 'No escalation recommended'}
        </p>

        {recommendation.escalation_reason && (
          <p className="text-sm text-muted-foreground">
            {recommendation.escalation_reason}
          </p>
        )}

        <p className="text-xs text-muted-foreground">
          This is an AI recommendation. The system's deterministic triage
          decision remains separately recorded above.
        </p>
      </section>

      {/* Retrieved evidence */}
      <section className="space-y-3">
        <div>
          <h3 className="font-semibold">Knowledge-base evidence</h3>
          <p className="text-sm text-muted-foreground">
            {resolution.retrieval_count} source(s) retrieved.
          </p>
        </div>

        {resolution.evidence.map((source, index) => (
          <article
            key={`${source.source_id}-${index}`}
            className="space-y-2 rounded-lg border p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-medium">{source.title}</h4>

              <span className="rounded-md bg-muted px-2 py-1 text-xs">
                Similarity: {(source.similarity * 100).toFixed(1)}%
              </span>
            </div>

            <p className="text-sm leading-6 text-muted-foreground">
              {source.excerpt}
            </p>

            <p className="text-xs text-muted-foreground">
              Source: {source.source_id}
            </p>
          </article>
        ))}
      </section>

      {/* Resolution metadata */}
      <section className="grid gap-3 border-t pt-4 text-xs text-muted-foreground sm:grid-cols-2">
        <p>LLM: {resolution.model_name}</p>
        <p>Embedding model: {resolution.embedding_model}</p>
        <p>Workflow: {resolution.workflow_version}</p>
        <p>Classifier: {resolution.classifier_model_version}</p>
        <p>Request ID: {resolution.request_id}</p>
      </section>
    </div>
  );
}
