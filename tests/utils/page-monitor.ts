import type { Page } from '@playwright/test';

export type PageIssues = {
  consoleErrors: string[];
  pageErrors: string[];
  failedRequests: string[];
  /** HTTP 429 answers from the backend's 60-per-minute limit. An environment limit, kept out of the other lists. */
  rateLimited: string[];
};

// Query strings can carry tokens, so reports only keep origin + path.
function sanitizeUrl(value: string) {
  try {
    const url = new URL(value);
    return `${url.origin}${url.pathname}`;
  } catch {
    return value.split('?')[0];
  }
}

/** Records console errors, uncaught page errors, and failed or 4xx/5xx requests. */
export function monitorPage(page: Page): PageIssues {
  const issues: PageIssues = {
    consoleErrors: [],
    pageErrors: [],
    failedRequests: [],
    rateLimited: [],
  };

  page.on('console', (message) => {
    if (message.type() !== 'error') return;
    const text = message.text();
    // The browser logs every failed response; 429s are tracked in `rateLimited`.
    if (text.includes('status of 429')) return;
    issues.consoleErrors.push(text.slice(0, 500));
  });

  page.on('pageerror', (error) => {
    issues.pageErrors.push(`${error.name}: ${error.message}`.slice(0, 500));
  });

  page.on('requestfailed', (request) => {
    const reason = request.failure()?.errorText ?? 'failed';
    // Navigations and route changes cancel in-flight requests; those are not app errors.
    if (reason.includes('ERR_ABORTED') || reason.includes('NS_BINDING_ABORTED'))
      return;
    issues.failedRequests.push(
      `${request.method()} ${sanitizeUrl(request.url())} ${reason}`,
    );
  });

  page.on('response', (response) => {
    const status = response.status();
    const entry = `${response.request().method()} ${sanitizeUrl(response.url())} ${status}`;
    if (status === 429) issues.rateLimited.push(entry);
    else if (status >= 400) issues.failedRequests.push(entry);
  });

  return issues;
}

export function hasIssues(issues: PageIssues) {
  return (
    issues.consoleErrors.length > 0 ||
    issues.pageErrors.length > 0 ||
    issues.failedRequests.length > 0 ||
    issues.rateLimited.length > 0
  );
}
