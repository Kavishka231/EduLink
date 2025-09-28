import React from 'react'
import { Link } from 'react-router-dom'
import { MessageCircleIcon, UserIcon, ClockIcon } from 'lucide-react'

const ThreadCard = ({
  id,
  moduleId,
  title,
  author,
  replies,
  lastReplyDate,
  isSticky = false,
  likeCount = 0,
  tags = [],
  attachmentCount = 0
}) => {
  const safeModuleId = moduleId || 'general'
  return (
    <Link
      to={`/forum/${safeModuleId}/${id}`}
      className={`block bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow p-4 border-l-4 ${
        isSticky ? 'border-yellow-400' : 'border-transparent'
      }`}
    >
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-semibold text-lg text-gray-800 mb-2">
            {isSticky && (
              <span className="inline-block bg-yellow-100 text-yellow-800 text-xs px-2 py-0.5 rounded mr-2">
                Pinned
              </span>
            )}
            {title}
          </h3>
          <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500">
            <div className="flex items-center gap-1">
              <UserIcon className="w-4 h-4" />
              <span>{author}</span>
            </div>
            <div className="flex items-center gap-1">
              <MessageCircleIcon className="w-4 h-4" />
              <span>
                {replies} {replies === 1 ? 'reply' : 'replies'}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <span>❤️ {likeCount}</span>
            </div>
            {attachmentCount > 0 && (
              <div className="flex items-center gap-1">
                <span>📎 {attachmentCount}</span>
              </div>
            )}
            {tags.slice(0,3).map(t => (
              <span key={t} className="px-2 py-0.5 bg-gray-100 rounded text-xs text-gray-600">{t}</span>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-1 text-sm text-gray-500">
          <ClockIcon className="w-4 h-4" />
          <span>{lastReplyDate}</span>
        </div>
      </div>
    </Link>
  )
}

export default ThreadCard
