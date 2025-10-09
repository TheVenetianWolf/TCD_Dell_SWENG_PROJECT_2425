interface ErrorResponse {
  errorCode: number;
  message: string;
  details?: string;
}

export default ErrorResponse;
