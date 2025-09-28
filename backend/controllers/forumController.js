import ForumPost from '../models/ForumPost.js';
import ForumReply from '../models/ForumReply.js';
import Report from '../models/Report.js';
import mongoose from 'mongoose';

function getUser(req) {
  // Auth disabled scenario: return req.user if present else null
  return req.user || null;
}

// View all forum posts for a module
export const getForumPosts = async (req, res) => {
  try {
    const { module: moduleId, search, tag } = req.query;
    const filter = { moderationStatus: 'Visible' };
    if (moduleId && mongoose.isValidObjectId(moduleId)) filter.module = moduleId;
    if (tag) filter.tags = tag;
    // Text search on title/content if search provided
    let query = ForumPost.find(filter);
    if (search) {
      query = query.find({ $text: { $search: search } });
    }
    const visitorId = (req.headers['x-visitor-id'] || '').toString();
    const posts = await query.sort({ lastActivity: -1, createdAt: -1 }).limit(200);
    res.json(posts.map(p => ({
      _id: p._id,
      title: p.title,
      posterName: p.posterName,
      module: p.module,
      isSticky: p.isSticky,
      lastActivity: p.lastActivity,
      createdAt: p.createdAt,
      likeCount: p.likeCount,
      replyCount: p.replyCount || 0,
      tags: p.tags,
      attachments: p.attachments,
      liked: visitorId && p.likedVisitors ? p.likedVisitors.includes(visitorId) : false
    })));
  } catch (err) {
    console.error('Failed to fetch forum posts:', err);
    res.status(500).json({ error: 'Failed to fetch forum posts' });
  }
};

// View forum post details by postId (include replies)
export const getForumPostById = async (req, res) => {
  try {
  const post = await ForumPost.findById(req.params.postId);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    if (post.moderationStatus === 'Hidden') return res.status(403).json({ error: 'Post hidden' });
    post.viewCount += 1;
    await post.save();
  const visitorId = (req.headers['x-visitor-id'] || '').toString();
  const replies = await ForumReply.find({ post_id: req.params.postId });
    // If stored replyCount out of sync, optionally patch (lightweight safeguard)
    if (typeof post.replyCount === 'number' && post.replyCount !== replies.length) {
      post.replyCount = replies.length;
      await post.save();
    }
  res.json({ post: { ...post.toObject(), liked: visitorId && post.likedVisitors ? post.likedVisitors.includes(visitorId) : false }, replies });
  } catch (err) {
    console.error('Failed to fetch post details:', err);
    res.status(500).json({ error: 'Failed to fetch post details' });
  }
};

// Create forum post
export const createForumPost = async (req, res) => {
  try {
    const { title, content, description, tags, module: moduleIdRaw, posterName } = req.body;
    if (!title || !(content || description)) {
      return res.status(400).json({ error: 'Title and content/description are required' });
    }
    const user = getUser(req);
    // Validate module id ONLY if it's a valid ObjectId, otherwise ignore (prevents CastError)
    let moduleId = null;
    if (moduleIdRaw && mongoose.isValidObjectId(moduleIdRaw)) {
      moduleId = moduleIdRaw;
    }
    // Pre-save diagnostics
    console.log('[CREATE_FORUM_POST_ATTEMPT]', {
      titlePreview: (title||'').slice(0,80),
      hasContent: !!(content || description),
      contentLength: (content || description || '').length,
      rawModule: moduleIdRaw,
      storedModule: moduleId,
      tagFieldType: typeof tags,
      hasFiles: !!(req.files && req.files.length),
      fileCount: req.files ? req.files.length : 0,
      contentType: req.headers['content-type']
    });
    let attachments = [];
    if (req.files && req.files.length) {
      attachments = req.files.map(f => ({
        originalName: f.originalname,
        fileName: f.filename,
        mimeType: f.mimetype,
        fileSize: f.size,
        url: `/uploads/threads/${f.filename}`
      }));
    }
    const post = new ForumPost({
      created_by: user ? user._id : null,
      posterName: posterName || (user?.name) || 'Anonymous',
      module: moduleId || null,
      title,
      content: content || description,
      tags: tags ? (Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim()).filter(Boolean)) : [],
      attachments
    });
    await post.save();
    res.status(201).json(post);
  } catch (err) {
    console.error('Failed to create forum post:', {
      message: err.message,
      name: err.name,
      stack: err.stack?.split('\n').slice(0,3).join('\n'),
      bodyKeys: Object.keys(req.body || {}),
      hasFiles: !!(req.files && req.files.length),
      contentType: req.headers['content-type']
    });
    if (err.name === 'ValidationError') {
      return res.status(400).json({ error: 'Validation failed', details: err.errors });
    }
    res.status(500).json({ error: 'Failed to create forum post', detail: err.message });
  }
};

// Update forum post
export const updateForumPost = async (req, res) => {
  try {
    const post = await ForumPost.findById(req.params.postId);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    const user = getUser(req);
    // Open edit (since auth disabled) - if later auth returns, reinstate ownership check
    const { title, content, description, tags } = req.body;
    if (title) post.title = title;
    if (content || description) post.content = content || description;
    if (tags) post.tags = Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim()).filter(Boolean);
    await post.save();
    res.json(post);
  } catch (err) {
    console.error('Failed to update forum post:', err);
    res.status(500).json({ error: 'Failed to update forum post' });
  }
};

// Delete forum post
export const deleteForumPost = async (req, res) => {
  try {
    const post = await ForumPost.findById(req.params.postId);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    await post.deleteOne();
    res.json({ message: 'Forum post deleted' });
  } catch (err) {
    console.error('Failed to delete forum post:', err);
    res.status(500).json({ error: 'Failed to delete forum post' });
  }
};

// Report forum post
export const reportForumPost = async (req, res) => {
  try {
    const { reason, reporterName } = req.body;
    if (!reason) return res.status(400).json({ error: 'Reason required' });
    const user = getUser(req);
    const report = new Report({
      post_id: req.params.postId,
      reported_by: user ? user._id : null,
      reason,
      status: 'Pending'
    });
    await report.save();
    res.status(201).json(report);
  } catch (err) {
    console.error('Failed to report forum post:', err);
    res.status(500).json({ error: 'Failed to report forum post' });
  }
};

// Moderation endpoints (approve / reject)
export const approveReport = async (req, res) => {
  try {
    const report = await Report.findById(req.params.reportId);
    if (!report) return res.status(404).json({ error: 'Report not found' });
    report.status = 'Approved';
    await report.save();
    // Hide post if exists
    if (report.post_id) {
      const post = await ForumPost.findById(report.post_id);
      if (post) { post.moderationStatus = 'Hidden'; await post.save(); }
    }
    res.json(report);
  } catch (err) {
    console.error('Failed to approve report:', err);
    res.status(500).json({ error: 'Failed to approve report' });
  }
};

export const rejectReport = async (req, res) => {
  try {
    const report = await Report.findById(req.params.reportId);
    if (!report) return res.status(404).json({ error: 'Report not found' });
    report.status = 'Rejected';
    await report.save();
    res.json(report);
  } catch (err) {
    console.error('Failed to reject report:', err);
    res.status(500).json({ error: 'Failed to reject report' });
  }
};

// Like / Unlike Post (simple increment/decrement; no per-user tracking in open mode)
export const likePost = async (req, res) => {
  try {
    const post = await ForumPost.findById(req.params.postId);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    const visitorId = (req.headers['x-visitor-id'] || '').toString().slice(0,100);
    if (!visitorId) {
      return res.status(400).json({ error: 'Missing visitor id header x-visitor-id' });
    }
    if (!post.likedVisitors) post.likedVisitors = [];
    if (!post.likedVisitors.includes(visitorId)) {
      post.likedVisitors.push(visitorId);
      post.likeCount = post.likedVisitors.length;
      await post.save();
    }
    res.json({ likeCount: post.likeCount, liked: true });
  } catch (err) {
    console.error('Failed to like post:', err);
    res.status(500).json({ error: 'Failed to like post' });
  }
};

export const unlikePost = async (req, res) => {
  try {
    const post = await ForumPost.findById(req.params.postId);
    if (!post) return res.status(404).json({ error: 'Post not found' });
    const visitorId = (req.headers['x-visitor-id'] || '').toString().slice(0,100);
    if (!visitorId) {
      return res.status(400).json({ error: 'Missing visitor id header x-visitor-id' });
    }
    if (post.likedVisitors && post.likedVisitors.includes(visitorId)) {
      post.likedVisitors = post.likedVisitors.filter(v => v !== visitorId);
      post.likeCount = post.likedVisitors.length;
      await post.save();
    }
    res.json({ likeCount: post.likeCount, liked: false });
  } catch (err) {
    console.error('Failed to unlike post:', err);
    res.status(500).json({ error: 'Failed to unlike post' });
  }
};
