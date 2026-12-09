import { motion } from 'framer-motion';
import Navbar from '@/Components/Navbar';
import Footer from '@/Components/Footer';
import { pageTransition } from '@/lib/motion';

export default function ShopLayout({ children }) {
    return (
        <div className="flex min-h-screen flex-col bg-cream-50 text-espresso-900">
            <Navbar />
            <motion.main {...pageTransition} className="flex-1">
                {children}
            </motion.main>
            <Footer />
        </div>
    );
}