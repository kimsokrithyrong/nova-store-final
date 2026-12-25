import { HttpErrorResponse } from '@angular/common/http';

/** DummyJSON is a free fake API for practice projects. Every service uses this address. */
export const API_BASE = 'https://dummyjson.com';

/** The link at the top of the website. It opens the data that the API sends. */
export const API_DATA_LINK = API_BASE + '/products/category/laptops';

export function apiErrorMessage(error: HttpErrorResponse, fallback: string): string {
  if (error.status === 0) {
    return 'Cannot reach the API. Check your internet connection.';
  }
  if (error.status === 503) {
    return 'The API server is not available right now. Please try again later.';
  }
  if (error.status === 401) {
    return 'Please log in first (401 Unauthorized).';
  }
  if (error.status === 403) {
    return 'Your account does not have permission to do this (403 Forbidden).';
  }
  return fallback + ' (error ' + error.status + ')';
}
