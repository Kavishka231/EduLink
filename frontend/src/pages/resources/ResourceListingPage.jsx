// ResourceListingPage.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import ResourceFilter from '../../components/resources/ResourceFilter';
import ResourceCard from '../../components/resources/ResourceCard';
import { PlusIcon } from 'lucide-react';
import { fetchResources } from '../../services/resourceService';

const ResourceListingPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({ module: '', type: '' });
  const [resources, setResources] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadResources = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const { resources: list, totalPages: tp, currentPage } = await fetchResources({
        page,
        limit: 9,
        search: searchQuery || undefined,
        module: filters.module && filters.module !== 'All Modules' ? filters.module : undefined,
        resourceType: normalizeType(filters.type),
      });
      setResources(list);
      setTotalPages(tp);
      if (currentPage !== page) setPage(currentPage);
    } catch (err) {
      console.error('Failed to load resources', err);
      setError('Failed to load resources.');
    } finally {
      setLoading(false);
    }
  }, [page, searchQuery, filters.module, filters.type]);

  useEffect(() => {
    loadResources();
  }, [loadResources]);

  function normalizeType(label) {
    if (!label || label === 'All Types') return undefined;
    const map = {
      'Notes': 'notes',
      'Past Papers': 'past_paper',
      'Summaries': 'summary'
    };
    return map[label] || label;
  }

  const handleSearch = (query) => {
    setSearchQuery(query);
    setPage(1);
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    setPage(1);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Learning Resources</h1>
        <Link
          to="/resources/upload"
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-indigo-700"
        >
          <PlusIcon className="w-5 h-5" />
          Upload Resource
        </Link>
      </div>

      {/* Filters */}
      <ResourceFilter
        onSearch={handleSearch}
        onFilterChange={handleFilterChange}
      />

      {/* Loading / Error / Empty */}
      {loading && (
        <div className="py-12 text-center text-gray-500">Loading resources...</div>
      )}
      {error && !loading && (
        <div className="py-12 text-center text-red-600 text-sm">
          {error} <button className="underline" onClick={loadResources}>Retry</button>
        </div>
      )}
      {!loading && !error && resources.length === 0 && (
        <div className="py-12 text-center text-gray-500">No resources found.</div>
      )}
      {!loading && !error && resources.length > 0 && (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {resources.map(r => <ResourceCard key={r.id} {...r} />)}
        </div>
      )}

      {/* Pagination */}
      {!loading && !error && totalPages > 1 && (
        <div className="mt-8 flex justify-center">
          <div className="flex items-center gap-2">
            <button
              disabled={page === 1}
              onClick={() => setPage(p => Math.max(1, p - 1))}
              className={`px-3 py-2 rounded border text-sm ${page === 1 ? 'opacity-40 cursor-not-allowed' : 'hover:bg-gray-50'} bg-white border-gray-300`}
            >Prev</button>
            <span className="text-sm text-gray-600">Page {page} of {totalPages}</span>
            <button
              disabled={page === totalPages}
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              className={`px-3 py-2 rounded border text-sm ${page === totalPages ? 'opacity-40 cursor-not-allowed' : 'hover:bg-gray-50'} bg-white border-gray-300`}
            >Next</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResourceListingPage;
