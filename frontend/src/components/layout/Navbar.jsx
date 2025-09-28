import React from 'react'
import { Link } from 'react-router-dom'

const Navbar = ({ isAuthenticated, userRole, toggleAuth }) => {
  return (
    <nav className="bg-gray-900 text-white p-4">
      <div className="container mx-auto flex justify-between items-center">
        <Link to="/" className="text-2xl font-bold">
          EduLink
        </Link>

        <ul className="hidden md:flex gap-6">
          <li>
            <Link to="/" className="hover:text-yellow-300">
              Home
            </Link>
          </li>
          <li>
            <Link to="/resources" className="hover:text-yellow-300">
              Resources
            </Link>
          </li>
          <li>
            <Link to="/forum" className="hover:text-yellow-300">
              Forum
            </Link>
          </li>
          <li>
            <Link to="#" className="hover:text-yellow-300">
              About
            </Link>
          </li>
          <li>
            <Link to="#" className="hover:text-yellow-300">
              Contact
            </Link>
          </li>
        </ul>

        <div className="flex items-center gap-4">
          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <span className="text-sm bg-yellow-400 text-gray-900 px-2 py-1 rounded">
                {userRole}
              </span>
              <button
                onClick={toggleAuth}
                className="text-white hover:text-yellow-300"
              >
                Logout
              </button>
            </div>
          ) : (
            <button
              onClick={toggleAuth}
              className="bg-yellow-400 text-gray-900 px-4 py-2 rounded hover:bg-yellow-300"
            >
              Login
            </button>
          )}
        </div>
      </div>
    </nav>
  )
}

export default Navbar
