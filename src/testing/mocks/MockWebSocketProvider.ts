import {
  WebSocketError,
  type MessageHandler,
  type StateChangeHandler,
  type WebSocketConnectionState,
  type WebSocketMessage,
  type WebSocketProvider,
} from '../../contracts/websocket/WebSocketProvider';

/** In-memory `WebSocketProvider` for tests. */
export class MockWebSocketProvider implements WebSocketProvider {
  /** Text and binary messages passed to `sendText` and `sendBinary`, in order. */
  readonly sentMessages: WebSocketMessage[] = [];
  /** When set, `connect()` rejects with this error. */
  connectError?: Error;

  private _state: WebSocketConnectionState = 'disconnected';
  private disposed = false;
  private readonly messageHandlers = new Set<MessageHandler>();
  private readonly stateHandlers = new Set<StateChangeHandler>();

  get connectionState(): WebSocketConnectionState {
    return this._state;
  }

  async connect(_url: string): Promise<void> {
    if (this.disposed) throw WebSocketError.disposed();
    this.setState('connecting');
    if (this.connectError) {
      this.setState('disconnected');
      throw this.connectError;
    }
    this.setState('connected');
  }

  async sendText(message: string): Promise<void> {
    this.assertConnected();
    this.sentMessages.push(message);
  }

  async sendBinary(data: ArrayBuffer | Uint8Array): Promise<void> {
    this.assertConnected();
    this.sentMessages.push(new Uint8Array(data).slice());
  }

  onMessage(handler: MessageHandler): () => void {
    this.messageHandlers.add(handler);
    return (): void => {
      this.messageHandlers.delete(handler);
    };
  }

  onStateChange(handler: StateChangeHandler): () => void {
    this.stateHandlers.add(handler);
    return (): void => {
      this.stateHandlers.delete(handler);
    };
  }

  disconnect(): void {
    this.setState('disconnected');
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.disconnect();
    this.messageHandlers.clear();
    this.stateHandlers.clear();
  }

  /** Delivers a message as if the server had sent it. */
  simulateMessage(message: WebSocketMessage): void {
    this.messageHandlers.forEach((h) => h(message));
  }

  /** Simulates the server closing the connection. */
  simulateDisconnect(): void {
    this.setState('disconnected');
  }

  private assertConnected(): void {
    if (this.disposed) throw WebSocketError.disposed();
    if (this._state !== 'connected') throw WebSocketError.notConnected();
  }

  private setState(next: WebSocketConnectionState): void {
    if (this._state === next) return;
    this._state = next;
    this.stateHandlers.forEach((h) => h(next));
  }
}
