import React, { useState, useEffect, useCallback } from 'react'
import { SearchIcon, PlusIcon, Loader2 } from 'lucide-react'
import ModuleSelector from '../../components/forum/ModuleSelector'
import ThreadCard from '../../components/forum/ThreadCard'
import { fetchThreads, createThread } from '../../services/forumService'

const ForumPage = () => {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedModule, setSelectedModule] = useState('')
  const [tagQuery, setTagQuery] = useState('')
  const [threads, setThreads] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [showNew, setShowNew] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newContent, setNewContent] = useState('')
  const [newTags, setNewTags] = useState('')
  const [posterName, setPosterName] = useState('')
  const [newFiles, setNewFiles] = useState([])
  const [filePreviews, setFilePreviews] = useState([])
  const [creating, setCreating] = useState(false)

  // Temporary static module list (replace with real modules later)
  const modules = [
    { id: '', name: 'All Modules' },
    { id: 'mod-placeholder-1', name: 'Module A' },
    { id: 'mod-placeholder-2', name: 'Module B' }
  ]

  const load = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await fetchThreads({
        moduleId: selectedModule || undefined,
        search: searchQuery || undefined,
        tag: tagQuery || undefined
      })
      // Map backend posts to ThreadCard props. Replies count not included yet.
      const mapped = data.map(p => ({
        id: p._id,
        moduleId: p.module || '',
        title: p.title,
        author: p.posterName || 'Anonymous',
  replies: p.replyCount ?? 0,
        lastReplyDate: p.lastActivity ? new Date(p.lastActivity).toLocaleDateString() : '',
        isSticky: p.isSticky,
        likeCount: p.likeCount || 0,
        tags: p.tags || [],
        attachmentCount: Array.isArray(p.attachments) ? p.attachments.length : 0,
        liked: p.liked || false
      }))
      setThreads(mapped)
    } catch (e) {
      console.error('Failed to load threads', e)
      setError('Failed to load threads')
    } finally {
      setLoading(false)
    }
  }, [selectedModule, searchQuery, tagQuery])

  useEffect(() => { load() }, [load])

  const sortedThreads = [...threads].sort((a, b) => {
    if (a.isSticky && !b.isSticky) return -1
    if (!a.isSticky && b.isSticky) return 1
    return 0
  })

  // Handle search
  const handleSearch = (e) => { e.preventDefault(); load(); }

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!newTitle.trim() || !newContent.trim()) return
    try {
      setCreating(true)
      await createThread({
        title: newTitle.trim(),
        content: newContent.trim(),
        moduleId: selectedModule || undefined,
        tags: newTags,
        posterName: posterName.trim() || 'Anonymous',
        attachments: newFiles
      })
      setNewTitle(''); setNewContent(''); setNewTags(''); setPosterName(''); setShowNew(false); setNewFiles([]); setFilePreviews([])
      load()
    } catch (e2) {
      console.error('Failed to create thread', e2)
      alert('Failed to create thread')
    } finally {
      setCreating(false)
    }
  }

  const handleFilesChange = (e) => {
    const files = Array.from(e.target.files || []).slice(0,5)
    setNewFiles(files)
    setFilePreviews(files.map(f => ({ name: f.name, url: URL.createObjectURL(f) })))
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Discussion Forum</h1>
      <div className="grid md:grid-cols-3 gap-6">
        {/* Left Sidebar */}
        <div className="md:col-span-1">
          <ModuleSelector
            modules={modules}
            selectedModule={selectedModule}
            onSelectModule={setSelectedModule}
          />
        </div>

        {/* Main Content */}
        <div className="md:col-span-2">
          <div className="bg-white rounded-lg shadow-md p-4 mb-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-gray-800">
                {(modules.find(m=>m.id===selectedModule)?.name)||'Discussions'}
              </h2>
              <button onClick={() => setShowNew(s=>!s)} className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-indigo-700">
                <PlusIcon className="w-5 h-5" />
                {showNew ? 'Close' : 'New Thread'}
              </button>
            </div>

            {/* Search */}
            <form onSubmit={handleSearch} className="mb-4">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search threads..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <button
                  type="submit"
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-indigo-600 hover:text-indigo-800"
                >
                  Search
                </button>
              </div>
            </form>

            {/* Tag Filter */}
            <div className="mb-4 flex gap-2">
              <input
                type="text"
                placeholder="Filter by tag (optional)"
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                value={tagQuery}
                onChange={(e)=> setTagQuery(e.target.value)}
              />
              <button onClick={load} className="px-4 py-2 bg-gray-100 rounded-lg text-sm hover:bg-gray-200">Apply</button>
            </div>

            {showNew && (
              <div className="mb-6 border border-gray-200 rounded-lg p-4 bg-gray-50">
                <h3 className="font-semibold mb-3 text-gray-700">Create New Thread</h3>
                <form onSubmit={handleCreate} className="space-y-3">
                  <input
                    type="text"
                    placeholder="Title"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={newTitle}
                    onChange={e=>setNewTitle(e.target.value)}
                    required
                  />
                  <textarea
                    placeholder="Content"
                    rows={5}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={newContent}
                    onChange={e=>setNewContent(e.target.value)}
                    required
                  />
                  <input
                    type="text"
                    placeholder="Tags (comma separated)"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={newTags}
                    onChange={e=>setNewTags(e.target.value)}
                  />
                  <input
                    type="text"
                    placeholder="Your name (optional)"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={posterName}
                    onChange={e=>setPosterName(e.target.value)}
                  />
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Attachments (images up to 5)</label>
                    <input type="file" accept="image/*" multiple onChange={handleFilesChange} className="text-sm" />
                    {filePreviews.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-2">
                        {filePreviews.map(p => (
                          <div key={p.url} className="w-16 h-16 border rounded overflow-hidden">
                            <img src={p.url} alt={p.name} className="object-cover w-full h-full" />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex justify-end">
                    <button disabled={creating} type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2">
                      {creating && <Loader2 className="w-4 h-4 animate-spin"/>}
                      Post Thread
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Threads */}
            {loading && <div className="py-10 text-center text-gray-500 text-sm">Loading threads...</div>}
            {error && !loading && <div className="py-10 text-center text-red-600 text-sm">{error}</div>}
            {!loading && !error && (
              <div className="space-y-3">
                {sortedThreads.length > 0 ? (
                  sortedThreads.map((thread) => (
                    <ThreadCard
                      key={thread.id}
                      id={thread.id}
                      moduleId={thread.moduleId}
                      title={thread.title}
                      author={thread.author}
                      replies={thread.replies}
                      lastReplyDate={thread.lastReplyDate}
                      isSticky={thread.isSticky}
                      likeCount={thread.likeCount}
                      tags={thread.tags}
                      attachmentCount={thread.attachmentCount}
                    />
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <p>No threads found.</p>
                    <p className="mt-2">Be the first to start a discussion!</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ForumPage
