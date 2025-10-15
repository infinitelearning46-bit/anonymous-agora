import { useState } from 'react';
import ContentPage from './components/ContentPage';
import ChatRoom from './components/ChatRoom';
import { FileText, MessageCircle } from 'lucide-react';

function App() {
  const [currentPage, setCurrentPage] = useState<'content' | 'chat'>('content');

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white shadow-lg border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-slate-900 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">C</span>
              </div>
              <span className="text-xl font-bold text-slate-900">Community Hub</span>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setCurrentPage('content')}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-lg font-semibold transition-all ${
                  currentPage === 'content'
                    ? 'bg-slate-900 text-white shadow-lg'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <FileText size={18} />
                Content
              </button>
              <button
                onClick={() => setCurrentPage('chat')}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-lg font-semibold transition-all ${
                  currentPage === 'chat'
                    ? 'bg-slate-900 text-white shadow-lg'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <MessageCircle size={18} />
                Chat
              </button>
            </div>
          </div>
        </div>
      </nav>

      {currentPage === 'content' ? <ContentPage /> : <ChatRoom />}
    </div>
  );
}

export default App;
