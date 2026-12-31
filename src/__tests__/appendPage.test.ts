import { appendPage, createPage, LoadState, SyzygyFoundationError, type Page } from '../index';

const page = (pageNumber: number, items: string[], totalCount = 6, pageSize = 2): Page<string> =>
  createPage({ items, totalCount, pageNumber, pageSize });

const first = page(1, ['a', 'b']);
const second = page(2, ['c', 'd']);
const error = new SyzygyFoundationError('network');

describe('appendPage', () => {
  it('holds next when there is no current value', () => {
    for (const current of [
      LoadState.loading<Page<string>>(),
      LoadState.empty<Page<string>>(),
      LoadState.failed<Page<string>>(error),
    ]) {
      expect(appendPage(current, second)).toEqual(LoadState.loaded(second));
    }
  });

  it('replaces the value with page 1', () => {
    const current = LoadState.loaded(page(2, ['x', 'y']));
    expect(appendPage(current, first)).toEqual(LoadState.loaded(first));
  });

  it('appends the following page, taking the position and total from next', () => {
    const next = page(2, ['c', 'd'], 9, 3);
    for (const current of [
      LoadState.loaded(first),
      LoadState.loading(first),
      LoadState.failed(error, first),
    ]) {
      const result = appendPage(current, next);
      expect(result.status).toBe('loaded');
      expect(result.value?.items).toEqual(['a', 'b', 'c', 'd']);
      expect(result.value?.pageNumber).toBe(2);
      expect(result.value?.pageSize).toBe(3);
      expect(result.value?.totalCount).toBe(9);
    }
  });

  it.each([2, 1.5, 4])('leaves the value as it was for page %p', (pageNumber) => {
    const current = LoadState.loading(second);
    const result = appendPage(current, page(pageNumber, ['z']));
    expect(result).toEqual(LoadState.loaded(second));
  });

  it('ignores an old page', () => {
    const current = LoadState.loaded(page(3, ['e', 'f']));
    expect(appendPage(current, second)).toEqual(current);
  });

  it('is empty when the resulting page has no items', () => {
    expect(appendPage(LoadState.loading<Page<string>>(), page(1, [], 0))).toEqual(LoadState.empty());
    expect(appendPage(LoadState.loaded(first), page(1, [], 0))).toEqual(LoadState.empty());
  });
});
