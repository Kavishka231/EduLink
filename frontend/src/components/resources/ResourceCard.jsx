import React from 'react'
import { Link } from 'react-router-dom'
import { FileIcon, DownloadIcon, FileTextIcon } from 'lucide-react'
import { downloadResource } from '../../services/resourceService'

const ResourceCard = ({
  id,
  title,
  module,
  type,
  size,
  uploadedBy,
  uploadDate,
  originalName
}) => {
  const getTypeIcon = () => {
    switch (type) {
      case 'notes':
        return <FileTextIcon className="w-5 h-5" />
      case 'past_paper':
        return <FileIcon className="w-5 h-5" />
      case 'summary':
        return <FileTextIcon className="w-5 h-5" />
      default:
        return <FileIcon className="w-5 h-5" />
    }
  }

  const getTypeColor = () => {
    switch (type) {
      case 'notes':
        return 'bg-blue-100 text-blue-700'
      case 'past_paper':
        return 'bg-green-100 text-green-700'
      case 'summary':
        return 'bg-purple-100 text-purple-700'
      default:
        return 'bg-gray-100 text-gray-700'
    }
  }

  const formatType = (type) => {
    return type.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase())
  }

  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-4 border border-gray-100">
      <div className="flex justify-between items-start mb-3">
        <h3 className="font-semibold text-lg text-gray-800">{title}</h3>
        <span className={`text-xs px-2 py-1 rounded-full ${getTypeColor()}`}>
          {formatType(type)}
        </span>
      </div>

      <div className="text-sm text-gray-500 mb-3">
        Module: <span className="font-medium">{module}</span>
      </div>

      <div className="flex justify-between items-center text-sm text-gray-500 mb-4">
        <div className="flex items-center gap-1">
          {getTypeIcon()}
          <span>{size}</span>
        </div>
        <div>Uploaded by: {uploadedBy}</div>
      </div>

      <div className="flex justify-between items-center">
        <Link
          to={`/resources/${id}`}
          className="text-indigo-600 hover:text-indigo-800 text-sm font-medium"
        >
          View Details
        </Link>
        <button
          onClick={async () => {
            try {
              await downloadResource(id, title, originalName)
            } catch (e) {
              console.error('Download failed', e)
              alert('Download failed')
            }
          }}
          className="bg-indigo-600 text-white px-3 py-1.5 rounded flex items-center gap-1 text-sm hover:bg-indigo-700"
        >
          <DownloadIcon className="w-4 h-4" />
          Download
        </button>
      </div>
    </div>
  )
}

export default ResourceCard
