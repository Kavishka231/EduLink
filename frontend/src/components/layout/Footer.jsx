import React from 'react'
import { Link } from 'react-router-dom'

const Footer = () => {
  return (
    <footer className="bg-gray-800 text-white py-12">
      <div className="container mx-auto px-4 grid md:grid-cols-4 gap-8">
        <div>
          <h3 className="text-2xl font-bold mb-4 text-yellow-300">EduLink</h3>
          <p className="text-gray-300">
            Empowering education through innovative technology and personalized
            learning experiences.
          </p>
        </div>

        <div>
          <h4 className="text-lg font-semibold mb-4">Quick Links</h4>
          <ul className="space-y-2 text-gray-300">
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
                About Us
              </Link>
            </li>
            <li>
              <Link to="#" className="hover:text-yellow-300">
                Support
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-lg font-semibold mb-4">Resources</h4>
          <ul className="space-y-2 text-gray-300">
            <li>
              <Link to="#" className="hover:text-yellow-300">
                Help Center
              </Link>
            </li>
            <li>
              <Link to="#" className="hover:text-yellow-300">
                Student Guide
              </Link>
            </li>
            <li>
              <Link to="#" className="hover:text-yellow-300">
                Teacher Portal
              </Link>
            </li>
            <li>
              <Link to="#" className="hover:text-yellow-300">
                API Docs
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-lg font-semibold mb-4">Connect</h4>
          <ul className="space-y-2 text-gray-300">
            <li>
              <Link to="#" className="hover:text-yellow-300">
                Twitter
              </Link>
            </li>
            <li>
              <Link to="#" className="hover:text-yellow-300">
                LinkedIn
              </Link>
            </li>
            <li>
              <Link to="#" className="hover:text-yellow-300">
                Facebook
              </Link>
            </li>
            <li>
              <Link to="#" className="hover:text-yellow-300">
                Instagram
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-300">
        <p>&copy; 2025 EduLink. All rights reserved.</p>
      </div>
    </footer>
  )
}

export default Footer
