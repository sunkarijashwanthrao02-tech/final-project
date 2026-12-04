import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ruleBasedAnswer, type AgentAction } from '@shared/engine/agent-rules';
import { newId } from '@shared/engine/ids';
import type { ChatMessage, CareerState } from '@shared/types';
import { askAgentWithAi } from '@/features/ai/ai-client';
import type { CareerActions } from '@/store/career-context';

const MIN_QUESTION_LENGTH = 3;

export interface PendingAction {
  readonly messageId: string;
  readonly actions: readonly AgentAction[];
}

const userMessage = (content: string): ChatMessage => ({
  id: newId('chat'),
  role: 'user',
  content,
  createdAt: new Date().toISOString(),
  modules: [],
  source: 'rules',
});

const assistantMessage = (
  content: string,
  modules: readonly string[],
  source: ChatMessage['source'],
): ChatMessage => ({
  id: newId('chat'),
  role: 'assistant',
  content,
  createdAt: new Date().toISOString(),
  modules,
  source,
});

/** Keeps the newest message in view whenever the thread grows or the agent thinks. */
function useScrollToEnd(
  endRef: React.RefObject<HTMLDivElement | null>,
  size: number,
  busy: boolean,
): void {
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'nearest' });
  }, [endRef, size, busy]);
}

interface TurnDeps {
  readonly state: CareerState;
  readonly actions: CareerActions;
  readonly setQuestion: (value: string) => void;
  readonly setBusy: (value: boolean) => void;
  readonly setOffline: (value: string) => void;
  readonly setPending: (value: PendingAction | null) => void;
}

function appendAssistant(
  deps: TurnDeps,
  message: ChatMessage,
  nextActions: readonly AgentAction[],
): void {
  deps.actions.appendChat(message);
  deps.setPending({ messageId: message.id, actions: nextActions });
}

function handleAiResult(
  deps: TurnDeps,
  trimmed: string,
  result: Awaited<ReturnType<typeof askAgentWithAi>>,
): void {
  if (result.status === 'ok') {
    const actionsFromAi: AgentAction[] = result.data.actions.map((action, index) => ({
      id: `ai-${index}`,
      label: action.label,
      kind: 'navigate',
      href: action.href,
    }));
    appendAssistant(
      deps,
      assistantMessage(result.data.answer, result.data.modules, 'gemini'),
      actionsFromAi,
    );
    deps.setOffline('');
    return;
  }
  const fallback = ruleBasedAnswer(deps.state, trimmed);
  appendAssistant(
    deps,
    assistantMessage(fallback.content, fallback.modules, 'rules'),
    fallback.actions,
  );
  deps.setOffline(result.reason);
}

/** One full turn: record the question, ask the AI, fall back to rules when offline. */
async function runTurn(deps: TurnDeps, text: string, busy: boolean): Promise<void> {
  const trimmed = text.trim();
  if (trimmed.length < MIN_QUESTION_LENGTH || busy) {
    return;
  }
  deps.actions.appendChat(userMessage(trimmed));
  deps.setQuestion('');
  deps.setBusy(true);
  const result = await askAgentWithAi(deps.state, trimmed);
  deps.setBusy(false);
  handleAiResult(deps, trimmed, result);
}

/** Everything the agent page needs from the chat hook. */
export interface AgentChatValue {
  question: string;
  setQuestion: (value: string) => void;
  busy: boolean;
  offline: string;
  pending: PendingAction | null;
  endRef: React.RefObject<HTMLDivElement | null>;
  send: (text: string) => Promise<void>;
  submit: (event: FormEvent) => void;
  runAction: (action: AgentAction) => void;
  lastAssistant: ChatMessage | undefined;
}

/** Chat state, sending and AI-with-rule-fallback logic for the agent page. */
export function useAgentChat(state: CareerState, actions: CareerActions): AgentChatValue {
  const [question, setQuestion] = useState('');
  const [busy, setBusy] = useState(false);
  const [offline, setOffline] = useState('');
  const [pending, setPending] = useState<PendingAction | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  useScrollToEnd(endRef, state.chat.length, busy);

  const deps: TurnDeps = { state, actions, setQuestion, setBusy, setOffline, setPending };
  const send = (text: string): Promise<void> => runTurn(deps, text, busy);

  const submit = (event: FormEvent): void => {
    event.preventDefault();
    void send(question);
  };

  const runAction = (action: AgentAction): void => {
    if (action.kind === 'add-skill' && action.skillId) {
      actions.addSkill(action.skillId);
    }
  };

  const lastAssistant = [...state.chat].reverse().find((message) => message.role === 'assistant');
  return {
    question,
    setQuestion,
    busy,
    offline,
    pending,
    endRef,
    send,
    submit,
    runAction,
    lastAssistant,
  };
}
