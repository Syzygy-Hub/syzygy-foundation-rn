export { WebSocketError } from './WebSocketError';

/** Current state of a WebSocket connection. */
export type WebSocketConnectionState = 'disconnected' | 'connecting' | 'connected';

/** An incoming message: a `string` for text frames, a `Uint8Array` for binary frames. */
export type WebSocketMessage = string | Uint8Array;

export type MessageHandler = (message: WebSocketMessage) => void;

export type StateChangeHandler = (state: WebSocketConnectionState) => void;

/** WebSocket contract. */
export interface WebSocketProvider {
  readonly connectionState: WebSocketConnectionState;

  /** Opens a connection to `url`. Resolves once connected; rejects on failure or after dispose. */
  connect(url: string): Promise<void>;

  /** Sends a text message. Rejects when not connected. */
  sendText(message: string): Promise<void>;

  /** Sends binary data. Rejects when not connected. */
  sendBinary(data: ArrayBuffer | Uint8Array): Promise<void>;

  /**
   * Subscribes to incoming text and binary messages. Returns an unsubscribe function.
   * Handlers stay registered across `disconnect()` and are released only by `dispose()`.
   */
  onMessage(handler: MessageHandler): () => void;

  /** Subscribes to connection-state changes. Returns an unsubscribe function. */
  onStateChange(handler: StateChangeHandler): () => void;

  /**
   * Closes the connection and cancels any pending reconnection.
   * Implementations must not reconnect after this call.
   */
  disconnect(): void;

  /**
   * Disconnects and releases every resource, including handlers. A later
   * `connect()` or send rejects. Calling it again does nothing.
   */
  dispose(): void;
}
