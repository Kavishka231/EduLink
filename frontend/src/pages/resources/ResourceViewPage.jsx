// ResourceViewPage.jsx
import React, { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeftIcon,
  DownloadIcon,
  FlagIcon,
  CalendarIcon,
  UserIcon,
} from 'lucide-react'
import { getResource } from '../../services/resourceService'
import api from '../../services/apiClient'

const ResourceViewPage = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [resource, setResource] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const run = async () => {
      try {
        setLoading(true)
        setError(null)
        const data = await getResource(id)
        setResource(data)
      } catch (e) {
        console.error(e)
        if (e.response?.status === 404) setError('Not found')
        else setError('Failed to load resource')
      } finally {
        setLoading(false)
      }
    }
    if (id) run()
  }, [id])

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-3/4 mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2 mb-6"></div>
          <div className="h-40 bg-gray-200 rounded mb-6"></div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h2 className="text-red-800 text-lg font-semibold mb-2">Error</h2>
          <p className="text-red-600">{error}</p>
          <button
            onClick={() => navigate('/resources')}
            className="mt-4 text-red-600 hover:text-red-800 font-medium"
          >
            Return to Resources
          </button>
        </div>
      </div>
    )
  }

  if (!resource) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            Resource Not Found
          </h2>
          <p className="text-gray-600 mb-4">
            The resource you're looking for doesn't exist or has been removed.
          </p>
          <Link
            to="/resources"
            className="text-indigo-600 hover:text-indigo-800 font-medium"
          >
            Browse All Resources
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <Link
        to="/resources"
        className="flex items-center gap-2 text-indigo-600 hover:text-indigo-800 mb-6"
      >
        <ArrowLeftIcon className="w-4 h-4" />
        Back to Resources
      </Link>

      <div className="bg-white rounded-lg shadow-md p-6">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">
              {resource.title}
            </h1>
            <p className="text-lg text-gray-600 mb-4">{resource.module}</p>

            {/* Tags for Type, Format, Size */}
            <div className="flex flex-wrap gap-3 mb-4">
              <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-medium">
                {resource.type}
              </span>
              <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm font-medium">
                {resource.fileFormat}
              </span>
              <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium">
                {resource.size}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3">
            <button 
              onClick={async () => {
                try {
                  const res = await api.get(`/resources/${resource.id}/download`, { responseType: 'blob' })
                  const blob = new Blob([res.data])
                  const url = window.URL.createObjectURL(blob)
                  const a = document.createElement('a')
                  a.href = url
                  a.download = resource.originalName || resource.title
                  document.body.appendChild(a)
                  a.click()
                  a.remove()
                  window.URL.revokeObjectURL(url)
                } catch (e) {
                  console.error('Download failed', e)
                  alert('Download failed')
                }
              }}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-indigo-700 transition-colors duration-200"
            >
              <DownloadIcon className="w-5 h-5" />
              Download
            </button>
            <button 
              onClick={() => {
                // Handle report - replace with actual report logic
                console.log('Reporting:', resource.id)
              }}
              className="border border-red-500 text-red-500 px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-red-50 transition-colors duration-200"
            >
              <FlagIcon className="w-5 h-5" />
              Report
            </button>
          </div>
        </div>

        {/* Metadata Section */}
        <div className="border-t border-b border-gray-200 py-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center gap-2 text-gray-600">
              <CalendarIcon className="w-5 h-5 text-gray-400" />
              <span>
                Uploaded on:{' '}
                <span className="font-medium">{resource.uploadDate}</span>
              </span>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <UserIcon className="w-5 h-5 text-gray-400" />
              <span>
                Uploaded by:{' '}
                <span className="font-medium">{resource.uploadedBy}</span>
              </span>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <DownloadIcon className="w-5 h-5 text-gray-400" />
              <span>
                Downloads:{' '}
                <span className="font-medium">{resource.downloads}</span>
              </span>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <span className="inline-flex items-center gap-1">
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.477 0 8.268 2.943 9.542 7-1.274 4.057-5.065 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                <span>Views: <span className="font-medium">{resource.views}</span></span>
              </span>
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-3">
            Description
          </h2>
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
              {resource.description}
            </p>
          </div>
        </div>

        {/* Tags Section */}
        <div>
          <h2 className="text-xl font-semibold text-gray-800 mb-3">Tags</h2>
          <div className="flex flex-wrap gap-2">
            {resource.tags && resource.tags.map((tag) => (
              <span
                key={tag}
                className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm"
              >
                {tag}
              </span>
            ))}
            {(!resource.tags || resource.tags.length === 0) && (
              <span className="text-gray-500 text-sm">No tags</span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ResourceViewPage
