import { MockWebSocketProvider } from '../testing/mocks/MockWebSocketProvider';
import {
  WebSocketError,
  type WebSocketConnectionState,
  type WebSocketMessage,
} from '../contracts/websocket/WebSocketProvider';
import { SyzygyErrorCode } from '../errors/SyzygyErrorCode';

describe('MockWebSocketProvider', () => {
  let socket: MockWebSocketProvider;
  let states: WebSocketConnectionState[];
  beforeEach(() => {
    socket = new MockWebSocketProvider();
    states = [];
    socket.onStateChange((state) => states.push(state));
  });

  it('websocket.mock: state goes disconnected->connected->disconnected', async () => {
    expect(socket.connectionState).toBe('disconnected');
    await socket.connect('wss://example.com');
    expect(socket.connectionState).toBe('connected');
    socket.disconnect();
    socket.disconnect();
    expect(states).toEqual(['connecting', 'connected', 'disconnected']);
  });

  it('websocket.mock: send before connect fails', async () => {
    await expect(socket.sendText('a')).rejects.toMatchObject({
      code: SyzygyErrorCode.networkUnavailable,
    });
    await expect(socket.sendBinary(new Uint8Array(1))).rejects.toBeInstanceOf(WebSocketError);
  });

  it('records sent text and binary, copying the bytes', async () => {
    await socket.connect('wss://example.com');
    const bytes = new Uint8Array([1, 2]);
    await socket.sendText('hi');
    await socket.sendBinary(bytes);
    await socket.sendBinary(bytes.buffer);
    bytes[0] = 9;
    expect(socket.sentMessages).toEqual(['hi', new Uint8Array([1, 2]), new Uint8Array([1, 2])]);
  });

  it('delivers messages until unsubscribed', () => {
    const received: WebSocketMessage[] = [];
    const unsubscribe = socket.onMessage((message) => received.push(message));
    socket.simulateMessage('a');
    socket.simulateMessage(new Uint8Array([3]));
    unsubscribe();
    socket.simulateMessage('b');
    expect(received).toEqual(['a', new Uint8Array([3])]);
  });

  it('keeps message handlers across disconnect and releases them on dispose', async () => {
    const received: WebSocketMessage[] = [];
    socket.onMessage((message) => received.push(message));
    await socket.connect('wss://example.com');
    socket.disconnect();
    await socket.connect('wss://example.com');
    socket.simulateMessage('after reconnect');
    socket.dispose();
    socket.simulateMessage('after dispose');
    expect(received).toEqual(['after reconnect']);
  });

  it('connect fails on error and returns to disconnected', async () => {
    socket.connectError = new WebSocketError('refused');
    await expect(socket.connect('wss://example.com')).rejects.toThrow('refused');
    expect(states).toEqual(['connecting', 'disconnected']);
  });

  it('websocket.mock: connect after dispose fails', async () => {
    await socket.connect('wss://example.com');
    socket.dispose();
    socket.dispose();
    expect(socket.connectionState).toBe('disconnected');
    expect(states).toEqual(['connecting', 'connected', 'disconnected']);
    const unavailable = { code: SyzygyErrorCode.networkUnavailable };
    await expect(socket.connect('wss://example.com')).rejects.toBeInstanceOf(WebSocketError);
    await expect(socket.connect('wss://example.com')).rejects.toMatchObject(unavailable);
    await expect(socket.sendText('a')).rejects.toMatchObject(unavailable);
    expect(states).toHaveLength(3);
  });
});
