
import Navbar from './Navbar'
import Footer from './Footer'
import { useLocation } from 'react-router-dom'

function Layout({ children, showNavbar = true, showFooter = true }) {
  const location = useLocation()

  // Hide global navigation only on individual contest details pages.
  const isContestDetails = /^\/contests\/[^/]+\/?$/.test(location.pathname)

  return (
    <div className="ca-layout">
      {showNavbar && !isContestDetails && <Navbar />}

      <main className="ca-layout-content">
        {children}
      </main>

      {showFooter && !isContestDetails && <Footer />}
    </div>
  )
}

export default Layout
