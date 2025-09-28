import api from './apiClient';

export async function fetchThreads({ moduleId, search, tag } = {}) {
  const params = {};
  if (moduleId) params.module = moduleId;
  if (search) params.search = search;
  if (tag) params.tag = tag;
  const { data } = await api.get('/forum', { params });
  return data; // array of posts
}

export async function fetchThread(postId) {
  const { data } = await api.get(`/forum/${postId}`);
  return data; // { post, replies }
}

export async function createThread({ title, content, moduleId, tags, posterName, attachments }) {
  // Only include module if it looks like a Mongo ObjectId (24 hex chars)
  const isValidObjectId = (v) => typeof v === 'string' && /^[a-fA-F0-9]{24}$/.test(v);
  const tagArray = tags ? (Array.isArray(tags) ? tags : tags.split(',').map(t=>t.trim()).filter(Boolean)) : [];

  const hasFiles = attachments && attachments.length;
  if (hasFiles) {
    const form = new FormData();
    form.append('title', title);
    form.append('content', content);
    if (posterName) form.append('posterName', posterName);
    if (isValidObjectId(moduleId)) form.append('module', moduleId);
    if (tagArray.length) form.append('tags', tagArray.join(','));
    attachments.forEach(f => form.append('attachments', f));
    const { data } = await api.post('/forum', form, { headers: { 'Content-Type': 'multipart/form-data' } });
    return data;
  }
  // Fallback JSON (no files)
  const payload = { title, content };
  if (posterName) payload.posterName = posterName;
  if (isValidObjectId(moduleId)) payload.module = moduleId;
  if (tagArray.length) payload.tags = tagArray;
  const { data } = await api.post('/forum', payload);
  return data;
}

export async function createReply(postId, { content }) {
  const { data } = await api.post(`/replies/${postId}`, { content });
  return data;
}

export async function reportThread(postId, { reason }) {
  const { data } = await api.post(`/forum/${postId}/report`, { reason });
  return data;
}

export async function reportReply(replyId, { reason }) {
  const { data } = await api.post(`/replies/${replyId}/report`, { reason });
  return data;
}

// Likes
export async function likeThread(postId) {
  const { data } = await api.post(`/forum/${postId}/like`);
  return data; // { likeCount }
}
export async function unlikeThread(postId) {
  const { data } = await api.post(`/forum/${postId}/unlike`);
  return data;
}
export async function likeReply(replyId) {
  const { data } = await api.post(`/replies/${replyId}/like`);
  return data;
}
export async function unlikeReply(replyId) {
  const { data } = await api.post(`/replies/${replyId}/unlike`);
  return data;
}
