import { useState, useEffect, useRef } from 'react';
import { supabase, ChatMessage } from '../lib/supabase';
import { Send, Trash2, MessageCircle } from 'lucide-react';

const generateAnonymousName = () => {
  const adjectives = ['Curious', 'Happy', 'Brave', 'Wise', 'Swift', 'Bright', 'Cool', 'Kind', 'Bold', 'Noble'];
  const nouns = ['Panda', 'Eagle', 'Tiger', 'Dolphin', 'Phoenix', 'Wolf', 'Hawk', 'Dragon', 'Lion', 'Fox'];
  const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
  const noun = nouns[Math.floor(Math.random() * nouns.length)];
  const num = Math.floor(Math.random() * 1000);
  return `${adj}${noun}${num}`;
};

export default function ChatRoom() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [anonymousName] = useState(() => generateAnonymousName());
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchMessages();
    checkAuth();

    const channel = supabase
      .channel('chat_messages')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'chat_messages'
        },
        () => {
          fetchMessages();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    setIsAdmin(!!session);
  };

  const fetchMessages = async () => {
    const { data, error } = await supabase
      .from('chat_messages')
      .select('*')
      .eq('deleted', false)
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Error fetching messages:', error);
    } else {
      setMessages(data || []);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    setLoading(true);

    const { error } = await supabase
      .from('chat_messages')
      .insert([{
        message: newMessage.trim(),
        anonymous_name: anonymousName
      }]);

    if (error) {
      console.error('Error sending message:', error);
      alert('Failed to send message. Please try again.');
    } else {
      setNewMessage('');
    }
    setLoading(false);
  };

  const handleDeleteMessage = async (id: string) => {
    const { error } = await supabase
      .from('chat_messages')
      .update({ deleted: true })
      .eq('id', id);

    if (error) {
      console.error('Error deleting message:', error);
      alert('Failed to delete message');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200" style={{ height: 'calc(100vh - 4rem)' }}>
          <div className="bg-slate-900 text-white p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-3">
                  <MessageCircle size={32} />
                  <h1 className="text-3xl font-bold">Community Chat</h1>
                </div>
                <p className="text-slate-300 mt-2">Anonymous, open conversations</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-slate-300">You are chatting as</p>
                <p className="text-lg font-semibold text-emerald-400">{anonymousName}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col" style={{ height: 'calc(100% - 120px)' }}>
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {messages.length === 0 ? (
                <div className="text-center py-20">
                  <MessageCircle size={64} className="mx-auto text-slate-300 mb-4" />
                  <p className="text-slate-500 text-lg">No messages yet. Start the conversation!</p>
                </div>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex gap-3 p-4 rounded-xl transition-all ${
                      msg.anonymous_name === anonymousName
                        ? 'bg-slate-900 text-white ml-12'
                        : 'bg-slate-100 mr-12'
                    }`}
                  >
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className={`font-semibold text-sm ${
                          msg.anonymous_name === anonymousName
                            ? 'text-emerald-400'
                            : 'text-slate-900'
                        }`}>
                          {msg.anonymous_name}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className={`text-xs ${
                            msg.anonymous_name === anonymousName
                              ? 'text-slate-400'
                              : 'text-slate-500'
                          }`}>
                            {new Date(msg.created_at).toLocaleTimeString('en-US', {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </span>
                          {isAdmin && (
                            <button
                              onClick={() => handleDeleteMessage(msg.id)}
                              className={`p-1.5 rounded-lg transition-colors ${
                                msg.anonymous_name === anonymousName
                                  ? 'hover:bg-slate-800 text-red-400'
                                  : 'hover:bg-slate-200 text-red-600'
                              }`}
                              title="Delete message"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      </div>
                      <p className={`text-sm leading-relaxed ${
                        msg.anonymous_name === anonymousName
                          ? 'text-slate-100'
                          : 'text-slate-700'
                      }`}>
                        {msg.message}
                      </p>
                    </div>
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="border-t border-slate-200 p-6 bg-slate-50">
              <form onSubmit={handleSendMessage} className="flex gap-3">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type your message..."
                  className="flex-1 px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all"
                  disabled={loading}
                />
                <button
                  type="submit"
                  disabled={loading || !newMessage.trim()}
                  className="bg-slate-900 text-white px-6 py-3 rounded-lg hover:bg-slate-800 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  <Send size={18} />
                  Send
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
