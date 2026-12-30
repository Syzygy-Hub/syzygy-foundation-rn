[![React Native](https://img.shields.io/badge/React%20Native-TypeScript-7F77DD?style=flat)](https://reactnative.dev/) [![TypeScript](https://img.shields.io/badge/TypeScript-5.0-1D9E75?logo=typescript&logoColor=white&style=flat)](https://typescriptlang.org) [![CI](https://img.shields.io/github/actions/workflow/status/Syzygy-Hub/syzygy-foundation-rn/ci.yml?label=ci&style=flat)](https://github.com/Syzygy-Hub/syzygy-foundation-rn/actions/workflows/ci.yml) [![Version](https://img.shields.io/badge/version-3.5.7-D85A30?style=flat)](https://github.com/Syzygy-Hub/syzygy-foundation-rn/releases) [![License](https://img.shields.io/badge/License-MIT-green?style=flat)](LICENSE)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/Syzygy-Hub/.github/main/brand/assets/banners/syzygy-banner-dark-1200.png">
  <img src="https://raw.githubusercontent.com/Syzygy-Hub/.github/main/brand/assets/banners/syzygy-banner-light-1200.png" alt="Syzygy" width="600">
</picture>

# syzygy-foundation-rn

The root layer of the Syzygy ecosystem — providing SharedTypes, base protocols, and shared contracts that every peer layer builds on.

## About

syzygy-foundation-rn is the base layer every other Syzygy React Native library depends on. It defines the interfaces that Services implements, the value types that UI and Core consume, and the error types the whole stack shares. Foundation has no network calls, no persistence and no business logic; its few behaviours are small utilities such as ID generation, value equality, the system clock and storage codecs. Swap any implementation in Services or Core by conforming to these contracts; Foundation never needs to change.

### Role in the Syzygy Ecosystem

`syzygy-foundation-rn` is the root layer — the only dependency shared by all peer layers. It depends on nothing. Every peer layer (UI, Core, Services, AI) depends on Foundation and nothing else.

Full ecosystem architecture: [ecosystem-fragment.md](https://github.com/Syzygy-Hub/.github/blob/main/docs/ecosystem-fragment.md)

### Shared Contracts

Foundation defines the shared contracts that all peer layers consume. These contracts are the abstraction layer that allows UI, Core, Services and AI to each depend on Foundation without depending on each other.

- **`NetworkClientProtocol`** — abstracts HTTP networking so any peer layer can make network requests without depending on a concrete implementation. `syzygy-services-rn` provides `FetchNetworkClient`.
- **`AuthProvider`** — abstracts authentication and token management. `syzygy-services-rn` provides `JWTAuthProvider`.
- **`StorageProvider`** — abstracts local persistence. `syzygy-services-rn` provides `SecureStorageProvider`.
- **`WebSocketProvider`** — abstracts WebSocket connections. `syzygy-services-rn` provides `NativeWebSocketProvider`.
- **`ConnectivityProvider`** — abstracts the online/offline state. `syzygy-services-rn` implements it.
- **`LoggerProtocol`** — abstracts logging so all peer layers can log without depending on a specific logging framework.

## Platforms

| Platform | Min Version | Package Manager | Status |
|---|---|---|---|
| React Native | 0.71+ | npm | ✅ Supported |

## Requirements

- React Native 0.71+
- TypeScript 5.0+
- Node.js 22.13+

## Installation

```bash
npm install syzygy-foundation-rn@^3.5.7
```

```typescript
// Runtime
import { SyzygyID, type NetworkClientProtocol } from 'syzygy-foundation-rn';

// Test support (test files only)
import { MockNetworkClient } from 'syzygy-foundation-rn/testing';
```

The testing module ships in the same package, so there is nothing extra to install.

## Architecture

SyzygyFoundation exposes two entry points:

- **index.ts** — runtime exports. Import in your app and library source files.
- **testing.ts** — test support exports. Import in test files only.

**Depends on:** nothing

**Used by:** syzygy-ui-rn, syzygy-core-rn, syzygy-services-rn, syzygy-ai-rn

For the full ecosystem architecture see [syzygy-ecosystem.md](https://github.com/Syzygy-Hub/.github/blob/main/engineering/architecture/syzygy-ecosystem.md).

## API

### Primitives

- `LoadState<T>` — screen state: `loading`, `loaded`, `empty` or `failed`; a refresh or failure keeps the last value
- `areLoadStatesEqual(a, b)` — whether two states have the same case and content; `failed` states compare the error `code`, `message` and previous value
- `appendPage` — joins the next `Page<T>` onto a `LoadState<Page<T>>`; a repeated, old or skipped page number leaves it unchanged
- `DateFormatting` / `SyzygyDateStyle` — date formatting contract (`short`, `medium`, `time`, `relative`); Foundation ships no implementation
- `SyzygyID<T>` — phantom-typed identifier preventing accidental ID mixing
- `Page<T>` / `PaginationRequest` — paginated data structures
- `SyzygyTimestamp` / `SyzygyDuration` / `TimeProvider` / `SystemTimeProvider` — cross-platform time primitives
- `ValidationResult` / `ValidationRule` — validation contract and result type

### Contracts

- `NetworkClientProtocol` — `execute(request): Promise<NetworkResponse>`, `dispose(): void`
- `NetworkRequest` / `NetworkResponse` — networking value types
- `StorageProvider` / `StorageKey` / `StorageCodec` / `stringStorageCodec` / `SyzygyStorageError` — async, type-safe storage contract
- `AuthProvider` — `subscribe`, `authenticate`, `refresh`, `signOut`, `canUseBiometric(): boolean`, `authenticateWithBiometric(reason: string): Promise<boolean>`, `refreshToken(): Promise<boolean>`
- `AuthToken` / `AuthState` — authentication value types
- `AnalyticsProvider` / `AnalyticsEvent` / `AnalyticsValue` — analytics contract
- `WebSocketProvider` / `WebSocketMessage` / `WebSocketConnectionState` / `WebSocketError` — WebSocket contract
- `LoggerProtocol` / `LogLevel` / `LogEntry` — logging contract
- `ConnectivityProvider` — `state`, `isConnected`, `subscribe`, `dispose(): void`
- `ConnectivityState` — connectivity state type

### Shared Types

- `SyzygyEnvironment` — debug / staging / production
- `SyzygyConfiguration` — app configuration contract
- `SyzygyBuildInfo` — consumer-injected build metadata
- `SyzygyVersion` — semantic version with comparison support

### Errors

- `SyzygyError` — base error interface
- `SyzygyErrorCode` — typed, extensible error codes
- `isRetryable(errorOrCode)` — true for `timeout`, `server_error`, `server_error_500` to `server_error_599` and `network_unavailable`
- `SyzygyErrorSeverity` — error severity levels
- `SyzygyFoundationError` — a `SyzygyError` with a `kind` and optional `underlyingError`

| `kind` | `code` | `severity` |
|---|---|---|
| `network` | `network_unavailable` | Error |
| `authentication` | `unauthenticated` | Error |
| `not_found` | `not_found` | Error |
| `timeout` | `timeout` | Error |
| `cancelled` | `cancelled` | Info |
| `unknown` | `unknown` | Error |

### Testing Support

Import from `syzygy-foundation-rn/testing` in test files only.

- `MockLogger`, `MockConnectivityProvider`, `MockAuthProvider`, `MockStorageProvider`, `MockNetworkClient`, `MockWebSocketProvider`
- `SpyAnalyticsProvider`
- `Fixtures`, `FixedTimeProvider`

## Usage

### Implementing a contract

```typescript
import {
  createNetworkResponse,
  type NetworkClientProtocol,
  type NetworkRequest,
  type NetworkResponse,
} from 'syzygy-foundation-rn';

class FetchNetworkClient implements NetworkClientProtocol {
  private readonly controller = new AbortController();

  async execute(request: NetworkRequest): Promise<NetworkResponse> {
    const res = await fetch(request.url, {
      method: request.method,
      headers: request.headers,
      body: request.body?.slice(),
      signal: this.controller.signal,
    });
    const headers: Record<string, string> = {};
    res.headers.forEach((value, key) => {
      headers[key] = value;
    });
    const data = new Uint8Array(await res.arrayBuffer());
    return createNetworkResponse({ statusCode: res.status, data, headers });
  }

  dispose(): void {
    this.controller.abort();
  }
}
```

### Identifiers

```typescript
import { SyzygyID } from 'syzygy-foundation-rn';

type User = { id: SyzygyID<'User'>; name: string };

const user: User = { id: SyzygyID.generate<'User'>(), name: 'Ada' };
```

`generate()` returns a lowercase UUID v4 from `crypto.randomUUID`, else `crypto.getRandomValues`, else `Math.random`. React Native has no global `crypto` by default, and the `Math.random` fallback is **not secure**: don't use such IDs as secrets. Polyfill `crypto.getRandomValues` or inject a generator:

```typescript
import { SyzygyID } from 'syzygy-foundation-rn';

declare function secureUUID(): string; // your secure UUID source

SyzygyID.setGenerator(secureUUID);
```

### Storage

Every call is asynchronous and may reject. The key carries the codec (JSON by default; `stringStorageCodec` stores a string as is). `get` resolves to the stored value, else the key's default, else `undefined`; a value that cannot be decoded rejects with code `decoding_failed`.

```typescript
import { createStorageKey, type StorageCodec, type StorageProvider } from 'syzygy-foundation-rn';

const launchCount = createStorageKey('launch-count', 0);

const dateCodec: StorageCodec<Date> = {
  encode: (date) => date.toISOString(),
  decode: (raw) => new Date(raw),
};
const lastSeen = createStorageKey('last-seen', undefined, dateCodec);

async function recordLaunch(storage: StorageProvider): Promise<void> {
  const count = (await storage.get(launchCount)) ?? 0;
  await storage.set(count + 1, launchCount);
  await storage.set(new Date(), lastSeen);
}
```

Implementations persist strings, using `encodeStorageValue(key, value)` and `decodeStorageValue(key, raw)` so failures are reported the same way everywhere.

### Analytics

Event properties and identify traits share one value type, `AnalyticsValue`: string, number, boolean, list or object.

```typescript
import { createAnalyticsEvent, type AnalyticsProvider } from 'syzygy-foundation-rn';

function onPurchase(analytics: AnalyticsProvider): void {
  analytics.identify('user-1', { plan: 'pro', seats: 3 });
  analytics.track(createAnalyticsEvent('purchase', { total: 9.5, items: [{ sku: 'a1' }] }));
}
```

### Observing auth state

Read `state` for the current value and `subscribe` for changes. `refresh()` is the canonical refresh and resolves to the new token; `refreshToken()` is its `boolean` convenience.

```typescript
import { AuthState, type AuthProvider } from 'syzygy-foundation-rn';

function observe(auth: AuthProvider): () => void {
  console.log(AuthState.isAuthenticated(auth.state));
  return auth.subscribe((state) => console.log(state.kind)); // call the result to stop
}
```

### WebSockets

`disconnect()` never triggers a reconnect; `dispose()` releases everything and a later `connect()` rejects.

```typescript
import type { WebSocketProvider } from 'syzygy-foundation-rn';

async function chat(socket: WebSocketProvider): Promise<void> {
  const stopMessages = socket.onMessage((message) => {
    console.log(typeof message === 'string' ? message : message.byteLength);
  });
  const stopState = socket.onStateChange((state) => console.log(state));

  await socket.connect('wss://example.com/socket');
  await socket.sendText('hello');
  await socket.sendBinary(new Uint8Array([1, 2, 3]));

  stopMessages();
  stopState();
  socket.disconnect();
}
```

### Using test support

```typescript
import { createNetworkRequest, createNetworkResponse } from 'syzygy-foundation-rn';
import { MockNetworkClient } from 'syzygy-foundation-rn/testing';

it('returns response from queue', async () => {
  const client = new MockNetworkClient();
  client.responses.push(
    createNetworkResponse({ statusCode: 200, data: new Uint8Array(), headers: {} }),
  );
  const result = await client.execute(
    createNetworkRequest({ url: 'https://example.com', method: 'GET', headers: {} }),
  );
  expect(result.statusCode).toBe(200);
});
```

## Platform Notes

- Async pattern: `Promise`
- `SyzygyError` extends `Error`
- `ConnectivityProvider`: a contract only; `syzygy-services-rn` ships `ReportedConnectivityProvider` and `PollingConnectivityProvider`, no native detector
- `SyzygyBuildInfo`: consumer-injected — populate at app startup

## Contributing

Contributions are welcome. Please follow the [Syzygy engineering standards](https://github.com/Syzygy-Hub/.github/tree/main/engineering/standards) when submitting pull requests.

### Local Development

| Script | Description |
|--------|-------------|
| `npm run build` | Compile TypeScript to `dist/` |
| `npm run clean` | Remove compiled output |
| `npm run lint` | Run ESLint |
| `npm run lint:fix` | Auto-fix lint violations |
| `npm run typecheck` | Type-check without emitting output |
| `npm run test` | Run Jest tests |

> `prepare` and `prebuild` are lifecycle hooks that run automatically — no need to call them directly.

## Releases

Releases follow the Syzygy tag-push release flow:

1. Create a `release/X.X.X` branch
2. Bump the version in `syzygy.yml`, `package.json`, `package-lock.json`, `SyzygyVersion.current`, the README badge and install line, and `CHANGELOG.md`
3. Open a PR to `main` and wait for CI to pass
4. Merge the PR
5. Push the tag: `git tag X.X.X` and `git push origin X.X.X`
6. The tag push triggers the org-level release workflow which validates `syzygy.yml` matches the tag, extracts the CHANGELOG entry, publishes to npm, and creates the GitHub Release

For the full release standard see the [Syzygy-Hub/.github release standard](https://github.com/Syzygy-Hub/.github/blob/main/engineering/standards/release-standard.md).

### Upgrading from 3.0.0

3.5.0 contains breaking changes to storage, analytics and errors. See the migration list in [CHANGELOG.md](CHANGELOG.md).

## License

MIT — see [LICENSE](LICENSE). Copyright (c) 2026 [Ayush Kumar Sethi](https://github.com/aks5686).
