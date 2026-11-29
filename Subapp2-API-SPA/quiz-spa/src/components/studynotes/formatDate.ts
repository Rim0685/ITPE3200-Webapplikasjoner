// Date helpers for study notes, so the list and the reading pane format dates the same way

// E.g. "18 Nov"
export function formatShortDate(value: string): string {
    return new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

// E.g. "18 Nov 2026"
export function formatLongDate(value: string): string {
    return new Date(value).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

// E.g. "29 Nov 2026, 22:30" in Norwegian time
export function formatDateTime(value: string): string {
    // The API sends UTC without a "Z", so it is added before parsing
    const date = new Date(value.endsWith("Z") ? value : `${value}Z`);

    return date.toLocaleString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Europe/Oslo"
    });
}