import api from './apiClient';

// Transform backend resource into the shape UI expects
function mapResource(r) {
  return {
    id: r._id,
    title: r.title,
  module: r.module?.name || r.moduleName || 'Unknown Module',
    type: r.resourceType,
    size: formatFileSize(r.fileInfo?.fileSize),
  uploadedBy: r.uploaded_by?.name || r.uploaderName || 'Unknown',
    uploadDate: r.createdAt ? new Date(r.createdAt).toISOString().slice(0,10) : '',
    description: r.description,
    downloads: r.downloadCount || 0,
    views: r.viewCount || 0,
    tags: r.tags || [],
    fileFormat: inferFileFormat(r.fileInfo?.originalName || r.fileInfo?.fileName),
    originalName: r.fileInfo?.originalName,
    apiRaw: r
  };
}

function formatFileSize(bytes) {
  if (!bytes && bytes !== 0) return '—';
  if (bytes < 1024) return bytes + ' B';
  const kb = bytes / 1024;
  if (kb < 1024) return kb.toFixed(1) + ' KB';
  return (kb / 1024).toFixed(1) + ' MB';
}

function inferFileFormat(name) {
  if (!name) return 'File';
  const ext = name.split('.').pop().toLowerCase();
  switch(ext) {
    case 'pdf': return 'PDF';
    case 'doc':
    case 'docx': return 'Word';
    case 'ppt':
    case 'pptx': return 'PowerPoint';
    default: return ext.toUpperCase();
  }
}

export async function fetchResources({ page = 1, limit = 9, search, module, resourceType } = {}) {
  const params = { page, limit };
  if (search) params.search = search; // backend expects 'search'
  if (module) params.module = module;
  if (resourceType && resourceType !== 'All Types') params.resourceType = resourceType;

  const { data } = await api.get('/resources', { params });
  return {
    resources: (data.resources || []).map(mapResource),
    totalPages: data.totalPages || 1,
    currentPage: data.currentPage || page,
    totalResources: data.totalResources || 0,
  };
}

export async function getResource(id) {
  const { data } = await api.get(`/resources/${id}`);
  return mapResource(data);
}

// Unified download helper returning original filename and triggering browser download
export async function downloadResource(id, suggestedName, originalName) {
  const res = await api.get(`/resources/${id}/download`, { responseType: 'blob' });
  const contentType = res.headers?.['content-type'] || res.headers?.get?.('content-type');
  // Base filename priority: originalName > suggestedName > fallback
  let filename = originalName || suggestedName || `resource-${id}`;
  const dispo = res.headers?.['content-disposition'] || res.headers?.get?.('content-disposition');
  if (dispo && dispo.includes('filename=')) {
    const match = dispo.match(/filename="?([^";]+)"?/i);
    if (match && match[1]) filename = match[1];
  }
  // If filename has no extension but we have a content-type, try to append one (basic mapping)
  if (!/\.[a-zA-Z0-9]{2,8}$/.test(filename) && contentType) {
    const map = {
      'application/pdf': 'pdf',
      'application/msword': 'doc',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
      'application/vnd.ms-powerpoint': 'ppt',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'pptx',
      'text/plain': 'txt'
    };
    const ext = map[contentType];
    if (ext) filename = `${filename}.${ext}`;
  }
  const blob = new Blob([res.data]);
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => window.URL.revokeObjectURL(url), 2000);
}
