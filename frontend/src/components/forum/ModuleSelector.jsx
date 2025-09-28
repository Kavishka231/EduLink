import React from 'react'

const ModuleSelector = ({ modules, selectedModule, onSelectModule }) => {
  return (
    <div className="bg-white rounded-lg shadow-md p-4 mb-6">
      <h2 className="text-xl font-semibold text-gray-800 mb-4">
        Discussion Modules
      </h2>
      <div className="grid gap-2">
        {modules.map((module) => (
          <button
            key={module.id}
            onClick={() => onSelectModule(module.id)}
            className={`flex justify-between items-center p-3 rounded-lg text-left transition-colors ${
              selectedModule === module.id
                ? 'bg-indigo-100 text-indigo-700'
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            <span className="font-medium">{module.name}</span>
            <span className="bg-gray-200 text-gray-700 text-sm px-2 py-0.5 rounded-full">
              {module.threadCount}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}

export default ModuleSelector
