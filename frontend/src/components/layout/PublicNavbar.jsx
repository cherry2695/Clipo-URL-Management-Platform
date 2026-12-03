import { Link } from 'react-router-dom';
import Logo from '../../assets/Logo';
import { useAuth } from '../../context/AuthContext';

export default function PublicNavbar() {
  const { isAuthenticated } = useAuth();

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#E5E7EB]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="focus:outline-none">
          <Logo />
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#64748B]">
          <a href="/#features" className="hover:text-[#172033] transition-colors">
            Features
          </a>
          <a href="/#how-it-works" className="hover:text-[#172033] transition-colors">
            How It Works
          </a>
          <a href="/#analytics-preview" className="hover:text-[#172033] transition-colors">
            Analytics
          </a>
          <a href="/#faq" className="hover:text-[#172033] transition-colors">
            FAQ
          </a>
        </nav>

        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <Link
              to="/dashboard"
              className="h-10 px-4 inline-flex items-center justify-center rounded-lg bg-[#635BFF] hover:bg-[#5249F5] text-white text-sm font-medium transition-colors"
            >
              Go to Dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="h-10 px-3.5 inline-flex items-center justify-center rounded-lg text-sm font-medium text-[#172033] hover:bg-slate-100 transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="h-10 px-4 inline-flex items-center justify-center rounded-lg bg-[#635BFF] hover:bg-[#5249F5] text-white text-sm font-medium shadow-sm transition-colors"
              >
                Get Started Free
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
