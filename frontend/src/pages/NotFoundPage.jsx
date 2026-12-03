import { Link } from 'react-router-dom';
import Logo from '../assets/Logo';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-6 text-center">
      <Logo className="mb-6" />
      <div className="card-surface p-8 max-w-md w-full space-y-4">
        <span className="inline-block px-3 py-1 rounded-full bg-indigo-50 text-[#635BFF] text-xs font-semibold">
          404 Not Found
        </span>
        <h1 className="text-2xl font-bold text-[#172033]">Page not found</h1>
        <p className="text-sm text-[#64748B]">
          The page you are looking for does not exist or has been moved.
        </p>
        <Link
          to="/"
          className="inline-flex items-center justify-center h-10 px-5 rounded-lg bg-[#635BFF] hover:bg-[#5249F5] text-white text-sm font-medium"
        >
          Return Home
        </Link>
      </div>
    </div>
  );
}
