import type { CareerState, ChatMessage } from '../../types';
import { applyAction, changeEntry } from '../action-core';
import { MAX_CHAT_MESSAGES } from '../constants';

/** Stores an agent exchange and records which modules informed the answer. */
export function appendChat(
  state: CareerState,
  message: ChatMessage,
  now: Date = new Date(),
): CareerState {
  const chat = [...state.chat, message].slice(-MAX_CHAT_MESSAGES);
  return applyAction(
    state,
    { ...state, chat },
    { title: 'Agent answered', module: 'agent' },
    [
      changeEntry(
        'agent',
        message.role === 'assistant'
          ? `Used: ${message.modules.join(', ') || 'general guidance'}`
          : 'Question sent',
        'info',
      ),
    ],
    now,
  );
}
