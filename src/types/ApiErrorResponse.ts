export interface ApiErrorResponse {
  timestamp: Date;
  status: number;
  error: String;
  message: String;
  path: String;
}