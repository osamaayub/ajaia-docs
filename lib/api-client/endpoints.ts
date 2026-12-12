// Every API path the UI calls, in one place.
export const endpoints = {
  documents: "/api/documents",
  document: (id: string) => `/api/documents/${id}`,
  shares: (id: string) => `/api/documents/${id}/shares`,
  share: (id: string, userId: string) => `/api/documents/${id}/shares?userId=${encodeURIComponent(userId)}`,
  versions: (id: string) => `/api/documents/${id}/versions`,
  version: (id: string, versionId: number) => `/api/documents/${id}/versions/${versionId}`,
  restoreVersion: (id: string, versionId: number) => `/api/documents/${id}/versions/${versionId}/restore`,
  comments: (id: string) => `/api/documents/${id}/comments`,
  comment: (id: string, commentId: string) => `/api/documents/${id}/comments/${commentId}`,
  sync: (id: string) => `/api/documents/${id}/sync`,
  images: (id: string) => `/api/documents/${id}/images`,
  importInto: (id: string) => `/api/import?mode=convert&documentId=${id}`,
  importAsNew: "/api/import?mode=new",
};
