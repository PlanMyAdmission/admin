import type { ChatClientEvents } from '@duvi/voice-client';

export type CeronicaRedirect = ChatClientEvents['redirect'];
export type CeronicaAction = ChatClientEvents['action']['action'];

export type Assistant = {
  agentId: string;
  baseUrl: string;
};
