import type { FormEvent } from 'react';
import { ArrowRight, Bot, Loader2, Send, User } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MODULES, type ModuleKey } from '@shared/engine/modules';
import type { AgentAction } from '@shared/engine/agent-rules';
import type { ChatMessage } from '@shared/types';
import { Button } from '@/components/ui/button';
import { buttonStyles } from '@/lib/button-styles';
import { AiBadge, RuleBasedBadge } from '@/components/ui/badges';
import type { PendingAction } from './agent-chat-hook';

const SUGGESTIONS = [
  'What should I focus on this week?',
  'Which of my skill gaps matters most?',
  'How do I get internship-ready?',
  'What project should I build next?',
];

const MIN_QUESTION_LENGTH = 3;

function ModuleChips({ modules }: { modules: readonly string[] }): React.JSX.Element {
  return (
    <div className="mt-2 flex flex-wrap gap-1 border-t border-navy-100 pt-2">
      <span className="text-[0.65rem] text-navy-400">Used:</span>
      {modules.map((module) => (
        <Link
          key={module}
          to={MODULES[module as ModuleKey]?.path ?? '/dashboard'}
          className="chip bg-navy-100 text-[0.65rem] text-navy-700 hover:bg-navy-200"
        >
          {MODULES[module as ModuleKey]?.label ?? module}
        </Link>
      ))}
    </div>
  );
}

/** One chat bubble with its module citations and AI/rule provenance badge. */
export function MessageBubble({ message }: { message: ChatMessage }): React.JSX.Element {
  const isUser = message.role === 'user';
  const bubble = isUser
    ? 'bg-navy-950 text-white'
    : 'bg-white text-navy-800 shadow-card ring-1 ring-navy-100';
  return (
    <div className={isUser ? 'flex justify-end' : 'flex justify-start'}>
      <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${bubble}`}>
        <div className="mb-1 flex items-center gap-2 text-[0.65rem] font-semibold uppercase tracking-wide opacity-80">
          {isUser ? (
            <User className="h-3 w-3" aria-hidden="true" />
          ) : (
            <Bot className="h-3 w-3" aria-hidden="true" />
          )}
          {isUser ? 'You' : 'Career Agent'}
          {!isUser ? message.source === 'gemini' ? <AiBadge /> : <RuleBasedBadge /> : null}
        </div>
        <p className="whitespace-pre-wrap leading-relaxed">{message.content}</p>
        {!isUser && message.modules.length > 0 ? <ModuleChips modules={message.modules} /> : null}
      </div>
    </div>
  );
}

function EmptyConversation({ onAsk }: { onAsk: (text: string) => void }): React.JSX.Element {
  return (
    <div className="grid h-full place-items-center py-10 text-center">
      <div className="max-w-md">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-electric-500 to-violet-600 text-white">
          <Bot className="h-6 w-6" aria-hidden="true" />
        </span>
        <h2 className="mt-3 text-lg font-semibold">Ask about your journey</h2>
        <p className="mt-1 text-sm text-navy-600">
          The agent can see your goal, readiness, gaps, roadmap, projects and applications.
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => onAsk(suggestion)}
              className="rounded-full bg-white px-3 py-1.5 text-xs font-medium text-navy-700 ring-1 ring-inset ring-navy-200 hover:bg-navy-100"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Scrollable thread: history, thinking indicator and pending one-click actions. */
export function ChatThread({
  chat,
  busy,
  pending,
  lastAssistant,
  onRunAction,
  onAsk,
  endRef,
}: {
  chat: readonly ChatMessage[];
  busy: boolean;
  pending: PendingAction | null;
  lastAssistant: ChatMessage | undefined;
  onRunAction: (action: AgentAction) => void;
  onAsk: (text: string) => void;
  endRef: React.RefObject<HTMLDivElement | null>;
}): React.JSX.Element {
  const showActions = pending !== null && lastAssistant?.id === pending.messageId;
  return (
    <div className="flex-1 space-y-3 overflow-y-auto p-4 sm:p-5" aria-live="polite">
      {chat.length === 0 ? (
        <EmptyConversation onAsk={onAsk} />
      ) : (
        chat.map((message) => <MessageBubble key={message.id} message={message} />)
      )}
      {busy ? (
        <div className="flex items-center gap-2 text-xs text-navy-500" role="status">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Thinking with your
          profile…
        </div>
      ) : null}
      {showActions ? (
        <div className="pl-2">
          <p className="text-xs font-medium text-navy-500">One-click profile actions</p>
          <div className="mt-1 flex flex-wrap gap-2">
            {pending.actions.map((action) =>
              action.kind === 'add-skill' ? (
                <Button
                  key={action.id}
                  size="sm"
                  variant="secondary"
                  onClick={() => onRunAction(action)}
                >
                  {action.label}
                </Button>
              ) : (
                <Link key={action.id} to={action.href} className={buttonStyles('secondary', 'sm')}>
                  {action.label} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              ),
            )}
          </div>
        </div>
      ) : null}
      <div ref={endRef} />
    </div>
  );
}

/** Question composer with keyboard shortcuts and accessible labelling. */
export function ChatComposer({
  question,
  onChange,
  onSubmit,
  onSend,
  busy,
}: {
  question: string;
  onChange: (value: string) => void;
  onSubmit: (event: FormEvent) => void;
  onSend: () => void;
  busy: boolean;
}): React.JSX.Element {
  return (
    <form onSubmit={onSubmit} className="border-t border-navy-100 bg-white p-3">
      <label htmlFor="agent-question" className="sr-only">
        Ask the career agent
      </label>
      <div className="flex items-end gap-2">
        <textarea
          id="agent-question"
          value={question}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault();
              onSend();
            }
          }}
          rows={2}
          maxLength={600}
          placeholder="Ask about your next step, a gap or an application…"
          className="input min-h-[2.75rem] resize-none"
        />
        <Button
          type="submit"
          disabled={busy || question.trim().length < MIN_QUESTION_LENGTH}
          aria-label="Send question"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
      <p className="mt-1 text-[0.7rem] text-navy-400">
        Enter to send · Shift+Enter for a new line · never share sensitive personal data.
      </p>
    </form>
  );
}
