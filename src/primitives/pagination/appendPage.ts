import { LoadState } from '../state/LoadState';
import { createPage, type Page } from './Page';

/**
 * Joins the next page onto the list on screen. Page 1 (or any page when there is
 * no value yet) replaces the list; the following page is appended; any other page
 * number (repeated, old or skipping ahead) leaves the value as it was.
 */
export function appendPage<T>(current: LoadState<Page<T>>, next: Page<T>): LoadState<Page<T>> {
  const value = current.value;
  let result: Page<T>;
  if (value === undefined || next.pageNumber === 1) {
    result = next;
  } else if (next.pageNumber === value.pageNumber + 1) {
    result = createPage({
      items: [...value.items, ...next.items],
      totalCount: next.totalCount,
      pageNumber: next.pageNumber,
      pageSize: next.pageSize,
    });
  } else {
    result = value;
  }
  return result.items.length === 0 ? LoadState.empty() : LoadState.loaded(result);
}
