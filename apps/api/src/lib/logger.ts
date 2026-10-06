export type LogSeverity = 'info' | 'warn' | 'error';
export type HttpLogEntry = {
  event: 'http_request'; severity: LogSeverity; requestId: string; method: string;
  pathname: string; status: number; durationMs: number;
};
export type LifecycleLogEntry = {
  event:
    | 'database_connected' | 'database_disconnected' | 'database_connection_error' | 'database_connection_failed'
    | 'environment_invalid' | 'api_started' | 'api_start_failed' | 'api_server_error'
    | 'api_shutdown_started' | 'api_shutdown_complete' | 'api_shutdown_failed' | 'api_shutdown_timeout'
    | 'process_unhandled_rejection' | 'process_uncaught_exception';
  severity: LogSeverity;
};
export type LogEntry = HttpLogEntry | LifecycleLogEntry;
export type Logger = (entry: LogEntry) => void;
// Metadata whitelist: never include bodies, cookies, queries, headers or raw errors.
export const writeLog: Logger = (entry) => {
  console.log(JSON.stringify({ timestamp: new Date().toISOString(), service: 'pixel-api', ...entry }));
};
