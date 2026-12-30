import { HttpErrorResponse } from '@angular/common/http';

/** The address of our own API. The code of the API is in the "api" folder. */
export const API_BASE = 'http://localhost:3000/api';

/** The links at the top of the website. */
export const API_DATA_LINK = API_BASE + '/products';
export const SWAGGER_LINK = 'http://localhost:3000/swagger';

/** Shows the message that the API sent. If there is none, it shows the fallback text. */
export function apiErrorMessage(error: HttpErrorResponse, fallback: string): string {
  if (error.status === 0) {
    return 'Cannot reach the API. Start the project with "npm start" and keep the terminal open.';
  }
  if (error.error && typeof error.error.message === 'string') {
    return error.error.message + ' (error ' + error.status + ')';
  }
  return fallback + ' (error ' + error.status + ')';
}
