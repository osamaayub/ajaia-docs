// Every API path the UI calls, in one place.
export const endpoints = {
  session: "/api/session",
  documents: "/api/documents",
  document: (id: string) => `/api/documents/${id}`,
  shares: (id: string) => `/api/documents/${id}/shares`,
  share: (id: string, userId: string) => `/api/documents/${id}/shares?userId=${encodeURIComponent(userId)}`,
  importAsNew: "/api/import?mode=new",
  importConvert: "/api/import?mode=convert",
};
