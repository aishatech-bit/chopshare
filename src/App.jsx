import { useEffect, useState } from 'react';
import { Plus, Search, RefreshCw, Pencil, Trash2, X, Send, Code2, CheckCircle2, AlertCircle, LoaderCircle } from 'lucide-react';

const API_URL = 'https://jsonplaceholder.typicode.com/posts';

export default function App() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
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
      setPosts(data);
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
    setPosts(current => [{ ...created, id: Date.now() }, ...current]);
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

  const filteredPosts = posts.filter(post => `${post.title} ${post.body}`.toLowerCase().includes(query.toLowerCase()));
  const closeModal = () => { if (!saving) setModalOpen(false); };

  return (
    <div className="app-shell">
      <header className="topbar"><a className="brand" href="#top"><span className="brand-mark"><Code2 size={20}/></span>post<span>hub</span></a><div className="top-tag">REACT API PROJECT <span className="live-dot"/> LIVE DEMO</div></header>
      <main id="top" className="container">
        <section className="hero">
          <div className="eyebrow"><span/> API MANAGEMENT DASHBOARD</div>
          <h1>Manage your <em>posts.</em></h1>
          <p className="hero-copy">A simple CRUD application built with React and JSONPlaceholder. Create, read, update and delete posts in one place.</p>
          <div className="hero-actions"><button className="primary-btn" onClick={openCreate}><Plus size={18}/> Create a post</button><button className="secondary-btn" onClick={fetchPosts} disabled={loading}><RefreshCw size={16} className={loading ? 'spin' : ''}/> Refresh posts</button></div>
        </section>

        <section className="method-panel">
          <div className="panel-heading"><div><span className="section-kicker">HOW IT WORKS</span><h2>HTTP methods</h2></div><span className="api-label">JSONPLACEHOLDER API</span></div>
          <div className="method-grid">
            {[['GET','Read','Retrieve posts from the API.'],['POST','Create','Send a new post to the API.'],['PUT','Update','Edit an existing post.'],['DELETE','Remove','Delete a post by its ID.']].map(([method, action, description]) => <div className={`method-card ${activeMethod === method ? 'selected' : ''}`} key={method}><span className={`method-pill ${method.toLowerCase()}`}>{method}</span><div><strong>{action}</strong><p>{description}</p></div></div>)}
          </div>
        </section>

        <section className="posts-section">
          <div className="posts-heading"><div><span className="section-kicker">YOUR CONTENT</span><h2>Recent posts <span className="count">{posts.length}</span></h2></div><div className="search-box"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search posts..." aria-label="Search posts"/></div></div>
          {notice && <div className="notice"><CheckCircle2 size={17}/>{notice}<button onClick={() => setNotice('')} aria-label="Dismiss"><X size={15}/></button></div>}
          {error && <div className="error-banner"><AlertCircle size={17}/>{error}<button onClick={() => setError('')} aria-label="Dismiss"><X size={15}/></button></div>}
          {loading ? <div className="state-box"><LoaderCircle className="spin" size={28}/><p>Loading posts from JSONPlaceholder...</p></div> : filteredPosts.length === 0 ? <div className="state-box"><Search size={26}/><p>No posts found. Try another search or create a post.</p></div> : <div className="post-grid">{filteredPosts.map((post, index) => <article className="post-card" key={post.id}><div className="post-card-top"><span className="post-number">POST / {String(index + 1).padStart(2, '0')}</span><span className="post-id">ID: {post.id}</span></div><h3>{post.title}</h3><p>{post.body}</p><div className="post-footer"><span className="user-label">USER {post.userId || 1}</span><div className="post-actions"><button className="icon-btn edit" onClick={() => openEdit(post)} aria-label="Edit post"><Pencil size={16}/></button><button className="icon-btn delete" onClick={() => deletePost(post)} aria-label="Delete post"><Trash2 size={16}/></button></div></div></article>)}</div>}
        </section>
        <footer><div className="footer-brand">post<span>hub</span></div><p>Built with React · Vite · JSONPlaceholder</p><a href="https://jsonplaceholder.typicode.com/" target="_blank" rel="noreferrer">Explore API ↗</a></footer>
      </main>

      {modalOpen && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) closeModal(); }}><div className="modal"><div className="modal-head"><div><span className="section-kicker">{editingPost ? 'PUT REQUEST' : 'POST REQUEST'}</span><h2>{editingPost ? 'Edit post' : 'Create a post'}</h2></div><button className="close-btn" onClick={closeModal}><X size={19}/></button></div><form onSubmit={handleSubmit}><label htmlFor="title">Post title</label><input id="title" maxLength="100" required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Enter a clear title"/><label htmlFor="body">Post content</label><textarea id="body" required rows="5" value={form.body} onChange={e => setForm({ ...form, body: e.target.value })} placeholder="Write something..."/><div className="modal-actions"><button type="button" className="secondary-btn" onClick={closeModal}>Cancel</button><button type="submit" className="primary-btn" disabled={saving}>{saving ? <><LoaderCircle size={16} className="spin"/> Saving...</> : <><Send size={16}/>{editingPost ? 'Save changes' : 'Publish post'}</>}</button></div></form></div></div>}
    </div>
  );
}
