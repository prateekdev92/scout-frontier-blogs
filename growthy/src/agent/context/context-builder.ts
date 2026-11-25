export function buildResearchContext(request: string) { return { request: request.trim(), defaultHours: 24, defaultLimit: 5, evidencePolicy: 'Fetched source metadata and excerpts only' }; }
