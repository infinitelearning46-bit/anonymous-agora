import { useState, useEffect } from 'react';
import { supabase, Article } from '../lib/supabase';
import { Plus, Image, Music, Video, X } from 'lucide-react';

export default function ContentPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    image_url: '',
    audio_url: '',
    video_url: ''
  });

  useEffect(() => {
    fetchArticles();
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    setIsAdmin(!!session);
  };

  const fetchArticles = async () => {
    const { data, error } = await supabase
      .from('articles')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching articles:', error);
    } else {
      setArticles(data || []);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase
      .from('articles')
      .insert([{
        title: formData.title,
        content: formData.content,
        image_url: formData.image_url || null,
        audio_url: formData.audio_url || null,
        video_url: formData.video_url || null
      }]);

    if (error) {
      console.error('Error creating article:', error);
      alert('Failed to create article. Please make sure you are logged in.');
    } else {
      setFormData({ title: '', content: '', image_url: '', audio_url: '', video_url: '' });
      setShowForm(false);
      fetchArticles();
    }
    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this article?')) return;

    const { error } = await supabase
      .from('articles')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting article:', error);
      alert('Failed to delete article');
    } else {
      fetchArticles();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="flex justify-between items-center mb-12">
          <div>
            <h1 className="text-5xl font-bold text-slate-900 mb-2">Community Content</h1>
            <p className="text-slate-600 text-lg">Share articles, media, and stories with the community</p>
          </div>
          {isAdmin && (
            <button
              onClick={() => setShowForm(!showForm)}
              className="flex items-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-lg hover:bg-slate-800 transition-colors shadow-lg"
            >
              {showForm ? <X size={20} /> : <Plus size={20} />}
              {showForm ? 'Cancel' : 'New Article'}
            </button>
          )}
        </div>

        {showForm && isAdmin && (
          <div className="bg-white rounded-2xl shadow-xl p-8 mb-12 border border-slate-200">
            <h2 className="text-2xl font-bold text-slate-900 mb-6">Create New Article</h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Content</label>
                <textarea
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  rows={6}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all resize-none"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                    <Image size={16} />
                    Image URL
                  </label>
                  <input
                    type="url"
                    value={formData.image_url}
                    onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all"
                    placeholder="https://..."
                  />
                </div>

                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                    <Music size={16} />
                    Audio URL
                  </label>
                  <input
                    type="url"
                    value={formData.audio_url}
                    onChange={(e) => setFormData({ ...formData, audio_url: e.target.value })}
                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all"
                    placeholder="https://..."
                  />
                </div>

                <div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-2">
                    <Video size={16} />
                    Video URL
                  </label>
                  <input
                    type="url"
                    value={formData.video_url}
                    onChange={(e) => setFormData({ ...formData, video_url: e.target.value })}
                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-500 focus:border-transparent transition-all"
                    placeholder="https://..."
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-slate-900 text-white py-3 rounded-lg hover:bg-slate-800 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Publishing...' : 'Publish Article'}
              </button>
            </form>
          </div>
        )}

        <div className="space-y-8">
          {articles.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl shadow-lg border border-slate-200">
              <p className="text-slate-500 text-lg">No articles yet. Be the first to share!</p>
            </div>
          ) : (
            articles.map((article) => (
              <article key={article.id} className="bg-white rounded-2xl shadow-lg overflow-hidden border border-slate-200 hover:shadow-xl transition-shadow">
                <div className="p-8">
                  <div className="flex justify-between items-start mb-4">
                    <h2 className="text-3xl font-bold text-slate-900">{article.title}</h2>
                    {isAdmin && (
                      <button
                        onClick={() => handleDelete(article.id)}
                        className="text-red-600 hover:text-red-700 px-4 py-2 rounded-lg hover:bg-red-50 transition-colors"
                      >
                        Delete
                      </button>
                    )}
                  </div>

                  <p className="text-slate-600 text-sm mb-6">
                    {new Date(article.created_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>

                  {article.image_url && (
                    <div className="mb-6 rounded-xl overflow-hidden">
                      <img
                        src={article.image_url}
                        alt={article.title}
                        className="w-full h-auto object-cover"
                      />
                    </div>
                  )}

                  <div className="prose prose-slate max-w-none mb-6">
                    <p className="text-slate-700 text-lg leading-relaxed whitespace-pre-wrap">{article.content}</p>
                  </div>

                  {article.audio_url && (
                    <div className="mb-6">
                      <div className="flex items-center gap-2 mb-2">
                        <Music size={18} className="text-slate-600" />
                        <span className="text-sm font-semibold text-slate-700">Audio Content</span>
                      </div>
                      <audio controls className="w-full">
                        <source src={article.audio_url} />
                        Your browser does not support the audio element.
                      </audio>
                    </div>
                  )}

                  {article.video_url && (
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Video size={18} className="text-slate-600" />
                        <span className="text-sm font-semibold text-slate-700">Video Content</span>
                      </div>
                      <video controls className="w-full rounded-lg">
                        <source src={article.video_url} />
                        Your browser does not support the video element.
                      </video>
                    </div>
                  )}
                </div>
              </article>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
