import { createNetworkRequest, networkRequestsEqual } from '../contracts/network/NetworkRequest';
import { createNetworkResponse, networkResponsesEqual } from '../contracts/network/NetworkResponse';
import { createPage, pagesEqual } from '../primitives/pagination/Page';

const bytes = (...values: number[]): Uint8Array => new Uint8Array(values);

describe('deep equality', () => {
  it('compares request headers and body', () => {
    const request = (body: number, header: string): ReturnType<typeof createNetworkRequest> =>
      createNetworkRequest({
        url: 'u',
        method: 'POST',
        headers: { h: header },
        body: bytes(body),
      });
    expect(networkRequestsEqual(request(1, 'a'), request(1, 'a'))).toBe(true);
    expect(networkRequestsEqual(request(1, 'a'), request(2, 'a'))).toBe(false);
    expect(networkRequestsEqual(request(1, 'a'), request(1, 'b'))).toBe(false);
  });

  it('compares response data and headers', () => {
    const response = (data: number): ReturnType<typeof createNetworkResponse> =>
      createNetworkResponse({ statusCode: 200, data: bytes(data), headers: {} });
    expect(networkResponsesEqual(response(1), response(1))).toBe(true);
    expect(networkResponsesEqual(response(1), response(2))).toBe(false);
  });

  it('compares page items', () => {
    const page = (id: number): ReturnType<typeof createPage<{ id: number }>> =>
      createPage({ items: [{ id }], totalCount: 1, pageNumber: 1, pageSize: 10 });
    expect(pagesEqual(page(1), page(1))).toBe(true);
    expect(pagesEqual(page(1), page(2))).toBe(false);
  });
});

describe('deep equality of non-plain items', () => {
  const page = (item: unknown): ReturnType<typeof createPage<unknown>> =>
    createPage({ items: [item], totalCount: 1, pageNumber: 1, pageSize: 10 });

  it('compares dates, maps and sets by content', () => {
    expect(pagesEqual(page(new Date(1)), page(new Date(2)))).toBe(false);
    expect(pagesEqual(page(new Map([['a', 1]])), page(new Map([['a', 2]])))).toBe(false);
    expect(pagesEqual(page(new Set([1])), page(new Set([1])))).toBe(true);
  });
});
