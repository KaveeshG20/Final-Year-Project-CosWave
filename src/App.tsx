import { useLocation } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import Toast from './components/ui/Toast';
import Chatbot from './components/ui/Chatbot';
import AppRouter from './router/AppRouter';

function App() {
  const { pathname } = useLocation();
  const isAdmin = pathname.startsWith('/admin');

  return (
    <div className="min-h-screen bg-bg text-text font-sans">
      {!isAdmin && <Navbar />}
      <AppRouter />
      {!isAdmin && <Footer />}
      <Toast />
      <Chatbot />
    </div>
  );
}

export default App;