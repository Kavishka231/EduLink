// ThreadViewPage.jsx
import React, { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { ArrowLeftIcon, SendIcon, PaperclipIcon, Loader2, HeartIcon } from 'lucide-react'
import { fetchThread, createReply, likeThread, likeReply } from '../../services/forumService'
import api from '../../services/apiClient'

const ThreadViewPage = () => {
  const { moduleId, threadId } = useParams()
  const navigate = useNavigate()
  const [replyContent, setReplyContent] = useState('')
  const [loading, setLoading] = useState(true)
  const [posting, setPosting] = useState(false)
  const [error, setError] = useState(null)
  const [thread, setThread] = useState(null)
  const [replies, setReplies] = useState([])
  const [likingPost, setLikingPost] = useState(false)
  const [likingReplyIds, setLikingReplyIds] = useState({})
  const [editing, setEditing] = useState(false)
  const [editTitle, setEditTitle] = useState('')
  const [editContent, setEditContent] = useState('')
  const [savingEdit, setSavingEdit] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const run = async () => {
      try {
        setLoading(true)
        setError(null)
        const data = await fetchThread(threadId)
  setThread(data.post)
  setEditTitle(data.post.title)
  setEditContent(data.post.content)
        setReplies(data.replies || [])
      } catch (e) {
        console.error('Failed to load thread', e)
        if (e.response?.status === 404) setError('Thread not found')
        else if (e.response?.status === 403) setError('Thread hidden or removed')
        else setError('Failed to load thread')
      } finally {
        setLoading(false)
      }
    }
    if (threadId) run()
  }, [threadId])

  const module = { id: moduleId, name: moduleId || 'Module' }

  const refreshThread = async () => {
    const data = await fetchThread(threadId)
    setThread(data.post)
    setReplies(data.replies || [])
  }

  // Handle reply submission
  const handleSubmitReply = async (e) => {
    e.preventDefault()
    if (!replyContent.trim()) return
    try {
      setPosting(true)
  await createReply(threadId, { content: replyContent.trim() })
  await refreshThread()
      setReplyContent('')
    } catch (err) {
      console.error('Failed to post reply', err)
      alert('Failed to post reply')
    } finally {
      setPosting(false)
    }
  }

  if (loading) {
    return <div className='container mx-auto px-4 py-8 text-center text-gray-600'>Loading thread...</div>
  }

  if (error) {
    return <div className='container mx-auto px-4 py-8 text-center'>
      <p className='text-red-600 mb-4'>{error}</p>
      <button onClick={() => navigate('/forum')} className='text-indigo-600 hover:text-indigo-800 underline'>Back to Forum</button>
    </div>
  }

  const toggleLikePost = async () => {
    if (!thread || likingPost || thread.liked) return
    setLikingPost(true)
    const optimistic = { ...thread, likeCount: (thread.likeCount || 0) + 1 }
    optimistic.liked = true
    setThread(optimistic)
    try {
      const res = await likeThread(thread._id)
      setThread(t => ({ ...t, likeCount: res.likeCount, liked: true }))
    } catch (e) {
      // rollback
      setThread(t => ({ ...t, likeCount: (t.likeCount || 1) - 1, liked: false }))
    } finally {
      setLikingPost(false)
    }
  }

  const likeAReply = async (replyId) => {
    if (likingReplyIds[replyId]) return
    setLikingReplyIds(s => ({ ...s, [replyId]: true }))
    setReplies(rs => rs.map(r => r._id === replyId ? { ...r, likeCount: (r.likeCount || 0) + 1 } : r))
    try {
      const res = await likeReply(replyId)
      setReplies(rs => rs.map(r => r._id === replyId ? { ...r, likeCount: res.likeCount } : r))
    } catch (e) {
      setReplies(rs => rs.map(r => r._id === replyId ? { ...r, likeCount: Math.max(0, (r.likeCount || 1) - 1) } : r))
    } finally {
      setLikingReplyIds(s => ({ ...s, [replyId]: false }))
    }
  }

  const startEdit = () => {
    if (!thread) return
    setEditTitle(thread.title)
    setEditContent(thread.content)
    setEditing(true)
  }

  const cancelEdit = () => {
    setEditing(false)
  }

  const saveEdit = async () => {
    if (!editTitle.trim() || !editContent.trim()) return
    try {
      setSavingEdit(true)
      const { data } = await api.put(`/forum/${thread._id}`, { title: editTitle.trim(), content: editContent.trim() })
      setThread(data)
      setEditing(false)
    } catch (e) {
      alert('Failed to save changes')
    } finally {
      setSavingEdit(false)
    }
  }

  const deleteThread = async () => {
    if (!window.confirm('Delete this thread? This cannot be undone.')) return
    try {
      setDeleting(true)
      await api.delete(`/forum/${thread._id}`)
      navigate('/forum')
    } catch (e) {
      alert('Failed to delete thread')
    } finally {
      setDeleting(false)
    }
  }

  if (!thread) return null

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <Link
            to="/forum"
            className="flex items-center gap-2 text-indigo-600 hover:text-indigo-800 mb-2"
          >
            <ArrowLeftIcon className="w-4 h-4" />
            Back to Forum
          </Link>
          {!editing && (
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
              {thread.title}
            </h1>
          )}
          {editing && (
            <input
              className="w-full text-2xl md:text-3xl font-bold text-gray-800 border rounded px-3 py-2 mb-2"
              value={editTitle}
              onChange={e=>setEditTitle(e.target.value)}
            />
          )}
          <p className="text-gray-600">
            In <span className="font-medium">{module.name}</span>
          </p>
        </div>
        {/* Report feature placeholder (disabled while auth off) */}
      </div>

      {/* Thread Content */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden mb-6">
        {/* Original Post */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-start mb-4">
            <div className="flex items-center gap-3">
              <div className="bg-indigo-100 text-indigo-700 w-10 h-10 rounded-full flex items-center justify-center font-semibold">
                {(thread.posterName || 'A').charAt(0)}
              </div>
              <div>
                <div className="font-semibold">{thread.posterName || 'Anonymous'}</div>
                <div className="text-sm text-gray-500">{new Date(thread.createdAt).toLocaleString()}</div>
              </div>
            </div>
            <div className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-medium">
              Original Post
            </div>
          </div>
          {!editing && (
            <div className="prose max-w-none mb-4">
              {(thread.content || '').split('\n').map((p,i)=>(<p key={i} className='mb-4'>{p}</p>))}
            </div>
          )}
          {editing && (
            <textarea
              className="w-full border rounded px-3 py-2 mb-4"
              rows={8}
              value={editContent}
              onChange={e=>setEditContent(e.target.value)}
            />
          )}
          {Array.isArray(thread.attachments) && thread.attachments.length > 0 && (
            <div className="flex flex-wrap gap-3 mb-4">
              {thread.attachments.map((att, idx) => (
                <a key={idx} href={att.url} target="_blank" rel="noreferrer" className="block border rounded hover:shadow">
                  <img src={att.url} alt={att.originalName} className="w-32 h-32 object-cover rounded" />
                </a>
              ))}
            </div>
          )}
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button onClick={toggleLikePost} disabled={likingPost || thread.liked} className="flex items-center gap-1 text-sm text-gray-600 hover:text-red-600 transition disabled:opacity-50">
              <HeartIcon className={`w-5 h-5 ${likingPost ? 'animate-pulse' : ''}`} />
              <span>{thread.likeCount || 0} { (thread.likeCount||0) === 1 ? 'Like' : 'Likes'}{thread.liked && ' • Liked'}</span>
            </button>
            {!editing && (
              <button onClick={startEdit} className="text-xs px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded">Edit</button>
            )}
            {editing && (
              <>
                <button onClick={saveEdit} disabled={savingEdit} className="text-xs px-3 py-1 bg-green-600 text-white rounded disabled:opacity-50">{savingEdit ? 'Saving...' : 'Save'}</button>
                <button onClick={cancelEdit} disabled={savingEdit} className="text-xs px-3 py-1 bg-gray-200 rounded">Cancel</button>
              </>
            )}
            <button onClick={deleteThread} disabled={deleting} className="text-xs px-3 py-1 bg-red-600 text-white rounded disabled:opacity-50">{deleting ? 'Deleting...' : 'Delete'}</button>
          </div>
        </div>

        {/* Replies */}
        <div className="divide-y divide-gray-100">
          {replies.map((reply) => (
            <div key={reply._id} className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                      'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {(reply.author || reply.created_by || 'R').toString().charAt(0)}
                  </div>
                  <div>
                    <div className="font-semibold flex items-center gap-2">{reply.author || 'Anonymous'}</div>
                    <div className="text-sm text-gray-500">{new Date(reply.createdAt).toLocaleString()}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => likeAReply(reply._id)} disabled={!!likingReplyIds[reply._id]} className="flex items-center gap-1 text-xs text-gray-500 hover:text-red-600 disabled:opacity-50">
                    <HeartIcon className="w-4 h-4" /> {reply.likeCount || 0}
                  </button>
                </div>
              </div>
              <div className="prose max-w-none">
                {(reply.content || '').split('\n').map((p,i)=>(<p key={i} className='mb-4'>{p}</p>))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Reply Form */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Post a Reply</h2>
        <form onSubmit={handleSubmitReply}>
          <textarea
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 mb-4"
            rows="4"
            placeholder="Write your reply here..."
            value={replyContent}
            onChange={(e) => setReplyContent(e.target.value)}
            required
          />
          <div className="flex justify-between items-center">
            <button
              type="button"
              className="flex items-center gap-2 text-gray-600 hover:text-indigo-600"
            >
              <PaperclipIcon className="w-5 h-5" />
              Attach File
            </button>
            <button
              type="submit"
              className="bg-indigo-600 text-white px-6 py-2 rounded-lg flex items-center gap-2 hover:bg-indigo-700 disabled:opacity-50"
              disabled={!replyContent.trim() || posting}
            >
              {posting && <Loader2 className='w-4 h-4 animate-spin' />}
              <SendIcon className="w-5 h-5" />
              Post Reply
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ThreadViewPage;
