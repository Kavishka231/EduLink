import ForumReply from '../models/ForumReply.js';
import Report from '../models/Report.js';
import ForumPost from '../models/ForumPost.js';

function getUser(req) {
  return req.user || null;
}

// View all replies for a forum post
export const getReplies = async (req, res) => {
  try {
    const replies = await ForumReply.find({ post_id: req.params.postId });
    res.json(replies);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch replies' });
  }
};

// Create reply
export const createReply = async (req, res) => {
  try {
    const { content } = req.body;
    if (!content) return res.status(400).json({ error: 'Content required' });
    const user = getUser(req);
    const reply = new ForumReply({
      post_id: req.params.postId,
      created_by: user ? user._id : null,
      content
    });
  await reply.save();
  // Increment parent post replyCount & bump lastActivity
  await ForumPost.findByIdAndUpdate(reply.post_id, { $inc: { replyCount: 1 }, lastActivity: new Date() });
    res.status(201).json(reply);
  } catch (err) {
    console.error('Failed to create reply:', err);
    res.status(500).json({ error: 'Failed to create reply' });
  }
};

// Update reply
export const updateReply = async (req, res) => {
  try {
    const reply = await ForumReply.findById(req.params.replyId);
    if (!reply) return res.status(404).json({ error: 'Reply not found' });
    if (!req.body.content) return res.status(400).json({ error: 'Content required' });
    reply.content = req.body.content;
    await reply.save();
    res.json(reply);
  } catch (err) {
    console.error('Failed to update reply:', err);
    res.status(500).json({ error: 'Failed to update reply' });
  }
};

// Delete reply
export const deleteReply = async (req, res) => {
  try {
    const reply = await ForumReply.findById(req.params.replyId);
    if (!reply) return res.status(404).json({ error: 'Reply not found' });
    const postId = reply.post_id;
    await reply.deleteOne();
    if (postId) {
      await ForumPost.findByIdAndUpdate(postId, { $inc: { replyCount: -1 }, lastActivity: new Date() });
    }
    res.json({ message: 'Reply deleted' });
  } catch (err) {
    console.error('Failed to delete reply:', err);
    res.status(500).json({ error: 'Failed to delete reply' });
  }
};

// Report reply
export const reportReply = async (req, res) => {
  try {
    const { reason } = req.body;
    if (!reason) return res.status(400).json({ error: 'Reason required' });
    const user = getUser(req);
    const report = new Report({
      reply_id: req.params.replyId,
      reported_by: user ? user._id : null,
      reason,
      status: 'Pending'
    });
    await report.save();
    res.status(201).json(report);
  } catch (err) {
    console.error('Failed to report reply:', err);
    res.status(500).json({ error: 'Failed to report reply' });
  }
};

export const likeReply = async (req, res) => {
  try {
    const reply = await ForumReply.findById(req.params.replyId);
    if (!reply) return res.status(404).json({ error: 'Reply not found' });
    reply.likeCount += 1;
    await reply.save();
    res.json({ likeCount: reply.likeCount });
  } catch (err) {
    console.error('Failed to like reply:', err);
    res.status(500).json({ error: 'Failed to like reply' });
  }
};

export const unlikeReply = async (req, res) => {
  try {
    const reply = await ForumReply.findById(req.params.replyId);
    if (!reply) return res.status(404).json({ error: 'Reply not found' });
    if (reply.likeCount > 0) reply.likeCount -= 1;
    await reply.save();
    res.json({ likeCount: reply.likeCount });
  } catch (err) {
    console.error('Failed to unlike reply:', err);
    res.status(500).json({ error: 'Failed to unlike reply' });
  }
};
