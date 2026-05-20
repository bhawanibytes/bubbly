// what to tell someone when a request fails, by HTTP status
export function errorText(error: unknown, byStatus: Record<number, string>) {
    const { status, data } = (error ?? {}) as {
        status?: number | string;
        data?: { message?: string };
    };
    // the backend knows how long to wait, or that an email could not be sent
    if ((status === 429 || status === 503) && data?.message) {
        return data.message;
    }
    if (typeof status === "number" && byStatus[status]) return byStatus[status];
    if (status === "FETCH_ERROR") {
        return "Can’t reach the server. Wait a moment, then try again.";
    }
    return "Something went wrong on our side. Try again.";
}
