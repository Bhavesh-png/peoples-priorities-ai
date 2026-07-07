import { motion } from 'framer-motion';
import Navbar from './Navbar';
import Footer from './Footer';

interface PageWrapperProps {
  children: React.ReactNode;
  className?: string;
  noFooter?: boolean;
  noPadding?: boolean;
}

export default function PageWrapper({
  children,
  className = '',
  noFooter = false,
  noPadding = false,
}: PageWrapperProps) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <motion.main
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -16 }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        className={`flex-1 ${noPadding ? '' : 'pt-16'} ${className}`}
      >
        {children}
      </motion.main>
      {!noFooter && <Footer />}
    </div>
  );
}
