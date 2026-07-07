import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, ArrowLeft } from 'lucide-react';
import PageWrapper from '@/components/layout/PageWrapper';

export default function NotFoundPage() {
  return (
    <PageWrapper>
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <motion.div
            animate={{ y: [-10, 10, -10] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            className="text-[10rem] leading-none mb-6"
          >
            🗺️
          </motion.div>
          <h1 className="heading-xl gradient-text mb-4">404</h1>
          <h2 className="heading-md text-[var(--text-primary)] mb-4">Page Not Found</h2>
          <p className="text-[var(--text-secondary)] mb-8 max-w-md">
            This constituency doesn't exist in our database. Let's navigate you back to familiar territory.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/" className="btn-primary flex items-center gap-2 justify-center">
              <Home size={16} /> Go Home
            </Link>
            <button onClick={() => history.back()} className="btn-secondary flex items-center gap-2 justify-center">
              <ArrowLeft size={16} /> Go Back
            </button>
          </div>
        </motion.div>
      </div>
    </PageWrapper>
  );
}
