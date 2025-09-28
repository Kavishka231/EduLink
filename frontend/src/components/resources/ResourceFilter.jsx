import React, { useState } from 'react'
import { SearchIcon, FilterIcon } from 'lucide-react'

const ResourceFilter = ({ onSearch, onFilterChange }) => {
  const [searchQuery, setSearchQuery] = useState('')
  const [filters, setFilters] = useState({
    module: '',
    type: '',
    dateRange: '',
  })

  const modules = [
    'All Modules',
    'Computer Science 101',
    'Data Structures',
    'Web Development',
    'Database Systems',
    'Artificial Intelligence',
  ]

  const resourceTypes = ['All Types', 'Notes', 'Past Papers', 'Summaries']

  const dateRanges = [
    'Any Time',
    'Last Week',
    'Last Month',
    'Last 3 Months',
    'Last Year',
  ]

  const handleSearch = () => {
    onSearch(searchQuery)
  }

  const handleFilterChange = (field, value) => {
    const newFilters = {
      ...filters,
      [field]: value,
    }
    setFilters(newFilters)
    onFilterChange(newFilters)
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-4 mb-6">
      <div className="mb-4">
        <div className="relative">
          <input
            type="text"
            placeholder="Search by title, module, or type..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
          <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <button
            onClick={handleSearch}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-indigo-600 hover:text-indigo-800"
          >
            Search
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4 items-center">
        <div className="flex items-center gap-2">
          <FilterIcon className="w-5 h-5 text-gray-500" />
          <span className="text-gray-700 font-medium">Filters:</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full">
          <select
            className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            value={filters.module}
            onChange={(e) => handleFilterChange('module', e.target.value)}
          >
            {modules.map((module) => (
              <option key={module} value={module}>
                {module}
              </option>
            ))}
          </select>

          <select
            className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            value={filters.type}
            onChange={(e) => handleFilterChange('type', e.target.value)}
          >
            {resourceTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>

          <select
            className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            value={filters.dateRange}
            onChange={(e) => handleFilterChange('dateRange', e.target.value)}
          >
            {dateRanges.map((range) => (
              <option key={range} value={range}>
                {range}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  )
}

export default ResourceFilter
