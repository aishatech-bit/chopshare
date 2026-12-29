import { useEffect, useState } from 'react';
import { Plus, Search, RefreshCw, Pencil, Trash2, X, Send, Code2, CheckCircle2, AlertCircle, LoaderCircle, ArrowRight, Sparkles, Clock3 } from 'lucide-react';

const API_URL = 'https://jsonplaceholder.typicode.com/posts';

const FEATURED_POSTS = [
  {
    title: 'Building better habits for a focused workday',
    body: 'Small routines can make a meaningful difference. Start with one protected hour for deep work, group similar tasks together, and end the day by writing down the next clear action.',
    category: 'Productivity',
  },
  {
    title: 'A practical guide to thoughtful remote collaboration',
    body: 'Good remote teams communicate with context, document decisions, and give people the time to do focused work. Simple operating agreements help everyone stay aligned without constant meetings.',
    category: 'Teamwork',
  },
  {
    title: 'What great user experiences have in common',
    body: 'The strongest products feel clear, fast, and forgiving. Every useful interaction should tell people what happened, what comes next, and how to recover when something goes wrong.',
    category: 'Design',
  },
  {
    title: 'Turning an idea into a useful first version',
    body: 'The quickest path to a useful product is to define the core problem, test the smallest valuable solution, and learn from real people before investing in features that may not matter.',
    category: 'Product',
  },
  {
    title: 'Five ways to make your writing more engaging',
    body: 'Write for a specific reader, lead with the point, use concrete examples, remove unnecessary words, and finish with a clear takeaway. Strong writing builds trust by making ideas easy to understand.',
    category: 'Writing',
  },
];

const CATEGORY_COLORS = ['sage', 'blue', 'amber', 'violet', 'rose'];

export default function App() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [viewingPost, setViewingPost] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('All stories');
  const [form, setForm] = useState({ title: '', body: '' });
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const [activeMethod, setActiveMethod] = useState('GET');

  // GET: Fetch the first five posts when the component mounts.
  const fetchPosts = async () => {
    setLoading(true); setError(''); setActiveMethod('GET');
    try {
      const response = await fetch(`${API_URL}?_limit=5`);
      if (!response.ok) throw new Error('Unable to fetch posts. Please try again.');
      const data = await response.json();
      setPosts(data.map((post, index) => ({
        ...post,
        title: FEATURED_POSTS[index]?.title || post.title,
        body: FEATURED_POSTS[index]?.body || post.body,
        category: FEATURED_POSTS[index]?.category || 'Community',
        readTime: 3 + (index % 4),
      })));
    } catch (err) { setError(err.message || 'Something went wrong.'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchPosts(); }, []);

  const openCreate = () => {
    setEditingPost(null); setForm({ title: '', body: '' }); setModalOpen(true);
  };
  const openEdit = (post) => {
    setEditingPost(post); setForm({ title: post.title, body: post.body }); setModalOpen(true);
  };
  const openArticle = (post) => setViewingPost(post);
  const editArticle = (post) => {
    setViewingPost(null);
    openEdit(post);
  };

  // POST: Send a new post to JSONPlaceholder.
  // JSONPlaceholder simulates creation and returns an ID; it does not permanently save data.
  const createPost = async () => {
    setActiveMethod('POST');
    const response = await fetch(API_URL, {
      method: 'POST', headers: { 'Content-Type': 'application/json; charset=UTF-8' },
      body: JSON.stringify({ title: form.title, body: form.body, userId: 1 })
    });
    if (!response.ok) throw new Error('Could not create post.');
    const created = await response.json();
    setPosts(current => [{
      ...created,
      id: Date.now(),
      category: 'Community',
      readTime: Math.max(2, Math.ceil(form.body.trim().split(/\s+/).length / 200)),
    }, ...current]);
    setNotice('Your post was created successfully.');
  };

  // PUT: Update a selected post.
  const updatePost = async () => {
    setActiveMethod('PUT');
    const response = await fetch(`${API_URL}/${editingPost.id}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json; charset=UTF-8' },
      body: JSON.stringify({ ...editingPost, title: form.title, body: form.body })
    });
    if (!response.ok) throw new Error('Could not update post.');
    const updated = await response.json();
    setPosts(current => current.map(post => post.id === editingPost.id ? { ...post, ...updated, title: form.title, body: form.body } : post));
    setNotice('Post updated successfully.');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.title.trim() || !form.body.trim()) return;
    setSaving(true); setNotice('');
    try {
      if (editingPost) await updatePost(); else await createPost();
      setModalOpen(false);
    } catch (err) { setError(err.message || 'Request failed.'); }
    finally { setSaving(false); }
  };

  // DELETE: Remove a post using its ID.
  const deletePost = async (post) => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;
    setActiveMethod('DELETE'); setNotice('');
    try {
      const response = await fetch(`${API_URL}/${post.id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Could not delete post.');
      setPosts(current => current.filter(item => item.id !== post.id));
      setNotice('Post deleted successfully.');
    } catch (err) { setError(err.message || 'Delete request failed.'); }
  };

  const categories = ['All stories', ...new Set(posts.map(post => post.category || 'Community'))];
  const filteredPosts = posts.filter(post =>
    `${post.title} ${post.body}`.toLowerCase().includes(query.trim().toLowerCase()) &&
    (selectedCategory === 'All stories' || (post.category || 'Community') === selectedCategory)
  );
  const connectionStatus = loading ? 'Checking connection' : error ? 'Connection issue' : 'API connected';
  const closeModal = () => { if (!saving) setModalOpen(false); };

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top"><span className="brand-mark"><Code2 size={20}/></span>post<span>hub</span></a>
        <nav className="main-nav" aria-label="Main navigation">
          <a className="active" href="#posts">Posts</a>
          <a href="#methods">API methods</a>
        </nav>
        <button className="nav-create" onClick={openCreate}><Plus size={16}/> New post</button>
      </header>
      <main id="top" className="container">
        <section className="hero">
          <div className="hero-content">
            <div className="eyebrow"><span/> The independent publishing desk</div>
            <h1>Ideas worth <em>sharing.</em></h1>
            <p className="hero-copy">A home for the notes, lessons, and bright ideas you want to put into the world.</p>
            <div className="hero-actions"><button className="primary-btn" onClick={openCreate}><Plus size={18}/> Write a story</button><button className="secondary-btn" onClick={fetchPosts} disabled={loading}><RefreshCw size={16} className={loading ? 'spin' : ''}/> Refresh feed</button></div>
            <div className="hero-note"><Sparkles size={15}/> Make something worth someone’s time.</div>
          </div>
          <aside className={`featured-card ${loading ? 'is-loading' : ''}`}>
            <div className="featured-art" aria-hidden="true">
              <span className="art-sun"/>
              <span className="art-orbit"/>
              <span className="art-word">FIELD<br/>NOTES</span>
              <span className="art-label">POSTHUB · JOURNAL</span>
            </div>
            {posts[0] ? (
              <div className="featured-copy">
                <div className="featured-eyebrow"><span>{posts[0].category || 'Community'}</span><span>EDITOR’S PICK</span></div>
                <h2>{posts[0].title}</h2>
                <button className="featured-link" onClick={() => openArticle(posts[0])}>Open featured story <ArrowRight size={15}/></button>
              </div>
            ) : (
              <div className="featured-copy">
                <div className="featured-eyebrow"><span>THE JOURNAL</span><span>{loading ? 'UPDATING' : 'READY'}</span></div>
                <h2>{loading ? 'Finding your next good read…' : 'Your next story starts here.'}</h2>
                {!loading && <button className="featured-link" onClick={openCreate}>Write the first story <ArrowRight size={15}/></button>}
              </div>
            )}
            <div className={`featured-status ${error ? 'offline' : ''}`}><span className="live-dot"/>{connectionStatus}<span className="status-divider"/> {posts.length} stories</div>
          </aside>
        </section>

        <section className="method-panel" id="methods">
          <div className="panel-heading"><div><span className="section-kicker">WORKSPACE ACTIVITY</span><h2>API methods</h2></div><span className={`api-label ${error ? 'offline' : ''}`}><span className="live-dot"/>{connectionStatus}</span></div>
          <div className="method-grid">
            {[['GET','Read','Retrieve posts from the API.'],['POST','Create','Send a new post to the API.'],['PUT','Update','Edit an existing post.'],['DELETE','Remove','Delete a post by its ID.']].map(([method, action, description]) => <div className={`method-card ${activeMethod === method ? 'selected' : ''}`} key={method}><span className={`method-pill ${method.toLowerCase()}`}>{method}</span><div><strong>{action}</strong><p>{description}</p></div></div>)}
          </div>
        </section>

        <section className="posts-section" id="posts">
          <div className="posts-heading"><div><span className="section-kicker">YOUR CONTENT</span><h2>Recent stories <span className="count">{filteredPosts.length}</span></h2><p className="results-caption">Showing {filteredPosts.length} of {posts.length} stories</p></div><div className="search-box"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search your posts..." aria-label="Search posts"/></div></div>
          <div className="category-filters" aria-label="Filter stories by category">
            {categories.map(category => (
              <button
                className={`category-filter ${selectedCategory === category ? 'active' : ''}`}
                key={category}
                onClick={() => setSelectedCategory(category)}
                aria-pressed={selectedCategory === category}
              >
                {category}
              </button>
            ))}
          </div>
          {notice && <div className="notice"><CheckCircle2 size={17}/>{notice}<button onClick={() => setNotice('')} aria-label="Dismiss"><X size={15}/></button></div>}
          {error && <div className="error-banner"><AlertCircle size={17}/>{error}<button onClick={() => setError('')} aria-label="Dismiss"><X size={15}/></button></div>}
          {loading ? (
            <div className="state-box"><LoaderCircle className="spin" size={28}/><p>Loading your stories...</p></div>
          ) : filteredPosts.length === 0 ? (
            <div className="state-box"><Search size={26}/><p>No stories found. Try another search or create a post.</p></div>
          ) : (
            <div className="post-grid">
              {filteredPosts.map((post, index) => (
                <article className="post-card" key={post.id} style={{ animationDelay: `${Math.min(index, 6) * 70}ms` }}>
                  <div className="post-card-top">
                    <span className={`category-tag ${CATEGORY_COLORS[index % CATEGORY_COLORS.length]}`}>{post.category || 'Community'}</span>
                    <span className="post-id">#{String(post.id).padStart(3, '0')}</span>
                  </div>
                  <h3>{post.title}</h3>
                  <p>{post.body}</p>
                  <div className="post-footer">
                    <span className="read-time"><Clock3 size={14}/> {post.readTime || 4} min read</span>
                    <div className="post-actions">
                      <button className="icon-btn edit" onClick={() => openEdit(post)} aria-label={`Edit ${post.title}`}><Pencil size={15}/></button>
                      <button className="icon-btn delete" onClick={() => deletePost(post)} aria-label={`Delete ${post.title}`}><Trash2 size={15}/></button>
                      <button className="read-btn" onClick={() => openArticle(post)}>Read story <ArrowRight size={14}/></button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
        <footer><div className="footer-brand">post<span>hub</span></div><p>React publishing workspace · API connected</p><a href="https://jsonplaceholder.typicode.com/" target="_blank" rel="noreferrer">API documentation ↗</a></footer>
      </main>

      {viewingPost && (
        <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setViewingPost(null); }}>
          <article className="article-modal" role="dialog" aria-modal="true" aria-labelledby="article-title">
            <div className="article-toolbar">
              <span className={`category-tag ${CATEGORY_COLORS[posts.indexOf(viewingPost) % CATEGORY_COLORS.length]}`}>{viewingPost.category || 'Community'}</span>
              <button className="close-btn" onClick={() => setViewingPost(null)} aria-label="Close story"><X size={19}/></button>
            </div>
            <h2 id="article-title">{viewingPost.title}</h2>
            <div className="article-meta"><Clock3 size={15}/>{viewingPost.readTime || 4} min read <span/> Post #{String(viewingPost.id).padStart(3, '0')}</div>
            <p className="article-body">{viewingPost.body}</p>
            <div className="article-actions">
              <button className="secondary-btn" onClick={() => editArticle(viewingPost)}><Pencil size={15}/> Edit story</button>
              <button className="primary-btn" onClick={() => setViewingPost(null)}>Done reading</button>
            </div>
          </article>
        </div>
      )}
      {modalOpen && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) closeModal(); }}><div className="modal"><div className="modal-head"><div><span className="section-kicker">{editingPost ? 'UPDATE STORY' : 'NEW STORY'}</span><h2>{editingPost ? 'Edit your post' : 'Create a post'}</h2></div><button className="close-btn" onClick={closeModal}><X size={19}/></button></div><form onSubmit={handleSubmit}><label htmlFor="title">Post title</label><input id="title" maxLength="100" required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="e.g. 7 lessons from my first product launch"/><label htmlFor="body">Post content</label><textarea id="body" required rows="5" value={form.body} onChange={e => setForm({ ...form, body: e.target.value })} placeholder="Share a useful idea, practical insight, or experience..."/><div className="modal-actions"><button type="button" className="secondary-btn" onClick={closeModal}>Cancel</button><button type="submit" className="primary-btn" disabled={saving}>{saving ? <><LoaderCircle size={16} className="spin"/> Saving...</> : <><Send size={16}/>{editingPost ? 'Save changes' : 'Publish post'}</>}</button></div></form></div></div>}
    </div>
  );
}
