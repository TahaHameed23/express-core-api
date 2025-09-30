interface TraceContext {
    traceId: string;
    spanId: string;
    timestamp: number;
}

interface HttpClientOptions extends RequestInit {
    timeout?: number;
    retries?: number;
}

class HttpClient {
    private baseURL: string;
    private defaultHeaders: Record<string, string>;

    constructor(
        baseURL: string = "",
        defaultHeaders: Record<string, string> = {}
    ) {
        this.baseURL = baseURL;
        this.defaultHeaders = defaultHeaders;
    }

    private generateTraceContext(): TraceContext {
        return {
            traceId: crypto.randomUUID(),
            spanId: crypto.randomUUID().slice(0, 16),
            timestamp: Date.now(),
        };
    }

    private logTrace(
        method: string,
        url: string,
        context: TraceContext,
        duration?: number,
        status?: number
    ) {
        const logData = {
            method,
            url,
            traceId: context.traceId,
            spanId: context.spanId,
            timestamp: context.timestamp,
            duration,
            status,
        };

        console.log(`[HTTP ${method}]`, logData);
    }

    private async fetchWithTimeout(
        url: string,
        options: HttpClientOptions
    ): Promise<Response> {
        const { timeout = 10000, ...fetchOptions } = options;

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeout);

        try {
            const response = await fetch(url, {
                ...fetchOptions,
                signal: controller.signal,
            });
            clearTimeout(timeoutId);
            return response;
        } catch (error) {
            clearTimeout(timeoutId);
            throw error;
        }
    }
    private async delay(attempt: number): Promise<void> {
        const baseDelay = 500; // 0.5s
        const maxDelay = 5000; // cap at 5s
        const backoff = Math.min(baseDelay * Math.pow(2, attempt), maxDelay);

        // Add jitter: randomize between 50%–100% of backoff
        const jitter = backoff / 2 + Math.random() * (backoff / 2);

        return new Promise((resolve) => setTimeout(resolve, jitter));
    }
    private isRetryableError(error: any, response?: Response): boolean {
        // Network-level issues (e.g., fetch failed, connection reset)
        if (error instanceof DOMException && error.name === "AbortError") {
            // If aborted due to timeout, you may or may not want retries
            return true;
        }

        // If a response exists, decide based on HTTP status
        if (response) {
            // Retry on 5xx (server errors)
            if (response.status >= 500 && response.status < 600) {
                return true;
            }
            // Optionally retry on 429 (Too Many Requests) with backoff
            if (response.status === 429) {
                return true;
            }
            return false; // 4xx are client errors -> don't retry
        }

        // Fallback: retry unknown errors
        return true;
    }

    async request<T>(
        method: string,
        endpoint: string,
        options: HttpClientOptions = {}
    ): Promise<T> {
        const traceContext = this.generateTraceContext();
        const url = `${this.baseURL}${endpoint}`;
        const maxRetries = options.retries ?? 0; // default = no retries
        let attempt = 0;
        let lastError: any;

        while (attempt <= maxRetries) {
            const startTime = Date.now();

            const requestOptions: HttpClientOptions = {
                method,
                headers: {
                    "Content-Type": "application/json",
                    "X-Trace-ID": traceContext.traceId,
                    "X-Span-ID": traceContext.spanId,
                    ...this.defaultHeaders,
                    ...options.headers,
                },
                ...options,
            };

            this.logTrace(method, url, traceContext);

            try {
                const response = await this.fetchWithTimeout(
                    url,
                    requestOptions
                );
                const duration = Date.now() - startTime;

                this.logTrace(
                    method,
                    url,
                    traceContext,
                    duration,
                    response.status
                );

                if (!response.ok) {
                    // Retry only on server errors (5xx)
                    if (
                        this.isRetryableError(null, response) &&
                        attempt < maxRetries
                    ) {
                        attempt++;
                        await this.delay(attempt);
                        continue;
                    }
                    throw new Error(
                        `HTTP ${response.status}: ${response.statusText}`
                    );
                }

                return (await response.json()) as T;
            } catch (error) {
                const duration = Date.now() - startTime;
                this.logTrace(method, url, traceContext, duration, 0);
                lastError = error;

                // Retry only on network errors (not AbortError, unless desired)
                if (this.isRetryableError(error) && attempt < maxRetries) {
                    attempt++;
                    await this.delay(attempt);
                    continue;
                }
                throw error;
            }
        }

        throw lastError;
    }

    get<T>(endpoint: string, options?: HttpClientOptions): Promise<T> {
        return this.request<T>("GET", endpoint, options);
    }

    post<T>(
        endpoint: string,
        data?: any,
        options?: HttpClientOptions
    ): Promise<T> {
        return this.request<T>("POST", endpoint, {
            ...options,
            body: data ? JSON.stringify(data) : undefined,
        });
    }

    put<T>(
        endpoint: string,
        data?: any,
        options?: HttpClientOptions
    ): Promise<T> {
        return this.request<T>("PUT", endpoint, {
            ...options,
            body: data ? JSON.stringify(data) : undefined,
        });
    }

    delete<T>(endpoint: string, options?: HttpClientOptions): Promise<T> {
        return this.request<T>("DELETE", endpoint, options);
    }
}

export default HttpClient;

// This will retry only on retryable errors

// const client = new HttpClient("https://api.example.com");
// try {
//     const result = await client.get<MyData>("/maybe-fails", { retries: 3 });
//     console.log("Success:", result);
// } catch (err) {
//     console.error("Final failure after retries:", err);
// }
