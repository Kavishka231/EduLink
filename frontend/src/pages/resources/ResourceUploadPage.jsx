// ResourceUploadPage.jsx
import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { ArrowLeftIcon, UploadIcon, XIcon, FileIcon } from 'lucide-react'

const ResourceUploadPage = () => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    title: '',
    module: '', // module id (optional future)
    moduleName: '', // plain text module name
    resourceType: '',
    description: '',
    uploaderName: ''
  })
  const [file, setFile] = useState(null)
  const [isDragging, setIsDragging] = useState(false)
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Open upload: no authorization required

  // Static list of module names (plain text); using moduleName field since no IDs yet
  const moduleNameOptions = [
    'React.js',
    'JSX vs JS',
    'Tailwind CSS',
    'Node.js',
    'Express.js',
    'REST APIs',
    'Bcrypt & Authentication',
    'SQL / Databases',
    'Object-Oriented Concepts',
    'Design Patterns',
    'Activity & Use Case Diagrams',
    'Computer Networks',
    'Packet Tracer / Network Simulation',
    'Debugging & ESLint',
    'Version Control (Git)'
  ]

  // List of resource types
  const resourceTypes = [
    'Notes',
    'Past Paper',
    'Summary',
    'Presentation',
    'Assignment Brief',
  ]

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData({
      ...formData,
      [name]: value,
    })

    // Clear error for this field if it exists
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: '',
      })
    }
  }

  // Handle file drop
  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFile = e.dataTransfer.files[0]
      setFile(droppedFile)

      // Clear file error if it exists
      if (errors.file) {
        setErrors({
          ...errors,
          file: '',
        })
      }
    }
  }

  // Handle file selection
  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0])

      // Clear file error if it exists
      if (errors.file) {
        setErrors({
          ...errors,
          file: '',
        })
      }
    }
  }

  // Remove selected file
  const removeFile = () => {
    setFile(null)
  }

  // Validate form
  const validateForm = () => {
    const newErrors = {}
    if (!formData.title.trim()) newErrors.title = 'Title is required'
  // Module (ID) not required; optionally user may choose a moduleName instead
    if (!formData.resourceType) newErrors.resourceType = 'Resource type is required'
    if (!formData.description.trim()) newErrors.description = 'Description is required'
    if (!file) newErrors.file = 'Please upload a file'

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault()
    if (validateForm()) {
      setIsSubmitting(true)
      try {
        const fd = new FormData()
        fd.append('title', formData.title)
        fd.append('description', formData.description)
        if (formData.module) fd.append('module', formData.module)
        if (formData.moduleName) fd.append('moduleName', formData.moduleName)
        if (formData.uploaderName) fd.append('uploaderName', formData.uploaderName)
        fd.append('resourceType', mapType(formData.resourceType))
        fd.append('file', file)
        const endpoint = 'http://localhost:5000/api/resources'
        const res = await fetch(endpoint, { method: 'POST', body: fd })
        if (!res.ok) {
          let msg = `Upload failed (status ${res.status})`
          try {
            const data = await res.json()
            if (data?.error) msg += `: ${data.error}`
          } catch {}
          if (res.status === 401) {
            msg += ' (This 401 should not come from /resources; check if another request is failing.)'
          }
          throw new Error(msg)
        }
        alert('Resource uploaded successfully!')
        navigate('/resources')
      } catch (err) {
        console.error(err)
        alert(err.message || 'Upload failed. Please try again.')
      } finally {
        setIsSubmitting(false)
      }
    }
  }

  function mapType(label) {
    const map = {
      'Notes': 'notes',
      'Past Paper': 'past_paper',
      'Summary': 'summary',
      'Presentation': 'presentation',
      'Assignment Brief': 'assignment_brief'
    }
    return map[label] || label
  }

  // No access gating UI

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
        <h1 className="text-3xl font-bold text-gray-800 mb-6">
          Upload Resource
        </h1>

        <form onSubmit={handleSubmit}>
          {/* File Upload */}
          <div className="mb-6">
            <label className="block text-gray-700 font-medium mb-2">
              Resource File*
            </label>
            {!file ? (
              <div
                className={`border-2 border-dashed rounded-lg p-8 text-center ${
                  isDragging ? 'border-indigo-500 bg-indigo-50' : 'border-gray-300'
                } ${errors.file ? 'border-red-500 bg-red-50' : ''}`}
                onDragOver={(e) => {
                  e.preventDefault()
                  setIsDragging(true)
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
              >
                <UploadIcon className="w-12 h-12 mx-auto text-gray-400 mb-3" />
                <p className="text-gray-700 mb-2">
                  Drag and drop your file here, or
                </p>
                <input
                  type="file"
                  id="file-upload"
                  className="hidden"
                  onChange={handleFileChange}
                />
                <label
                  htmlFor="file-upload"
                  className="bg-indigo-600 text-white px-4 py-2 rounded-lg cursor-pointer hover:bg-indigo-700"
                >
                  Browse Files
                </label>
                <p className="text-sm text-gray-500 mt-2">
                  Supported formats: PDF, DOCX, PPTX, XLSX (Max size: 20MB)
                </p>
              </div>
            ) : (
              <div className="border rounded-lg p-4 flex items-center justify-between bg-gray-50">
                <div className="flex items-center gap-3">
                  <FileIcon className="w-8 h-8 text-indigo-600" />
                  <div>
                    <p className="font-medium text-gray-800">{file.name}</p>
                    <p className="text-sm text-gray-500">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  className="text-red-500 hover:text-red-700"
                  onClick={removeFile}
                >
                  <XIcon className="w-5 h-5" />
                </button>
              </div>
            )}
            {errors.file && (
              <p className="text-red-500 text-sm mt-1">{errors.file}</p>
            )}
          </div>

          {/* Title */}
          <div className="mb-4">
            <label htmlFor="title" className="block text-gray-700 font-medium mb-2">
              Title*
            </label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                errors.title ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="e.g. Introduction to Algorithms"
            />
            {errors.title && (
              <p className="text-red-500 text-sm mt-1">{errors.title}</p>
            )}
          </div>

          {/* Module (plain name selection) */}
          <div className="mb-4">
            <label htmlFor="moduleName" className="block text-gray-700 font-medium mb-2">
              Module / Topic (optional)
            </label>
            <select
              id="moduleName"
              name="moduleName"
              value={formData.moduleName}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 border-gray-300"
            >
              <option value="">(None)</option>
              {moduleNameOptions.map(name => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>
          </div>

          {/* Uploader Name */}
          <div className="mb-4">
            <label htmlFor="uploaderName" className="block text-gray-700 font-medium mb-2">
              Your Name (optional)
            </label>
            <input
              type="text"
              id="uploaderName"
              name="uploaderName"
              value={formData.uploaderName}
              onChange={handleChange}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 border-gray-300"
              placeholder="Anonymous"
            />
          </div>

          {/* Resource Type */}
          <div className="mb-4">
            <label
              htmlFor="resourceType"
              className="block text-gray-700 font-medium mb-2"
            >
              Resource Type*
            </label>
            <select
              id="resourceType"
              name="resourceType"
              value={formData.resourceType}
              onChange={handleChange}
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                errors.resourceType ? 'border-red-500' : 'border-gray-300'
              }`}
            >
              <option value="">Select resource type</option>
              {resourceTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            {errors.resourceType && (
              <p className="text-red-500 text-sm mt-1">{errors.resourceType}</p>
            )}
          </div>

          {/* Description */}
          <div className="mb-6">
            <label
              htmlFor="description"
              className="block text-gray-700 font-medium mb-2"
            >
              Description*
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="4"
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                errors.description ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Provide a description of the resource..."
            />
            {errors.description && (
              <p className="text-red-500 text-sm mt-1">{errors.description}</p>
            )}
          </div>

          {/* Submit Button */}
          <div className="flex justify-end">
            <button
              type="submit"
              className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-indigo-700 flex items-center gap-2 disabled:bg-indigo-300"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <svg
                    className="animate-spin h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Uploading...
                </>
              ) : (
                <>
                  <UploadIcon className="w-5 h-5" />
                  Upload Resource
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default ResourceUploadPage
