import ForumVote from '../models/ForumVote.js';

// Vote on post or reply
export const vote = async (req, res) => {
  try {
    const { vote_type } = req.body; // 'up' or 'down'
    const { postId, replyId } = req.body;
    const filter = {
      user_id: req.user._id,
      ...(postId ? { post_id: postId } : {}),
      ...(replyId ? { reply_id: replyId } : {})
    };
    let voteDoc = await ForumVote.findOne(filter);
    if (voteDoc) {
      voteDoc.vote_type = vote_type;
      await voteDoc.save();
    } else {
      voteDoc = new ForumVote({ ...filter, vote_type });
      await voteDoc.save();
    }
    res.json(voteDoc);
  } catch (err) {
    res.status(500).json({ error: 'Failed to vote' });
  }
};
