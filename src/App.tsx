/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Link, useParams, useNavigate } from "react-router-dom";
import { 
  Menu, 
  X, 
  Search, 
  TrendingUp, 
  Clock, 
  ChevronLeft, 
  LayoutDashboard, 
  PlusCircle, 
  Settings, 
  Trash2, 
  Edit,
  ExternalLink,
  Eye,
  Newspaper,
  Scale,
  Lock,
  LogOut
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { format } from "date-fns";
import { ar } from "date-fns/locale";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Types ---
interface Category {
  id: number;
  name: string;
  slug: string;
}

interface Article {
  id: number;
  title: string;
  content: string;
  summary: string;
  image_url: string;
  category_id: number;
  category_name: string;
  views: number;
  created_at: string;
}

interface Settings {
  adsense_code?: string;
  site_name?: string;
}

// --- Components ---

const AdSense = ({ code }: { code?: string }) => {
  if (!code) return (
    <div className="w-full h-24 bg-zinc-100 border border-dashed border-zinc-300 flex items-center justify-center text-zinc-400 text-sm font-mono my-6">
      [مساحة إعلانية - AdSense Placeholder]
    </div>
  );
  
  return (
    <div className="my-6 flex justify-center" dangerouslySetInnerHTML={{ __html: code }} />
  );
};

const Navbar = ({ categories }: { categories: Category[] }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-zinc-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-8">
            <Link to="/" className="text-2xl font-bold text-slate-900 flex items-center gap-3">
              <div className="bg-slate-900 p-1.5 rounded-lg">
                <Scale className="w-6 h-6 text-white" />
              </div>
              <span className="tracking-tight">LexBridge</span>
            </Link>
            <div className="hidden md:flex items-center gap-6">
              {categories.map((cat) => (
                <Link 
                  key={cat.id} 
                  to={`/category/${cat.slug}`}
                  className="text-zinc-600 hover:text-slate-900 font-medium transition-colors"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button className="md:hidden p-2" onClick={() => setIsOpen(!isOpen)}>
              {isOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="md:hidden bg-white border-b border-zinc-100 px-4 py-4 space-y-2"
          >
            {categories.map((cat) => (
              <Link 
                key={cat.id} 
                to={`/category/${cat.slug}`}
                onClick={() => setIsOpen(false)}
                className="block px-4 py-2 text-zinc-600 hover:bg-slate-50 hover:text-slate-900 rounded-lg transition-colors"
              >
                {cat.name}
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const NewsCard = ({ article }: { article: Article; key?: React.Key }) => (
  <motion.div 
    whileHover={{ y: -4 }}
    className="group bg-white rounded-2xl border border-zinc-100 overflow-hidden shadow-sm hover:shadow-md transition-all"
  >
    <Link to={`/article/${article.id}`}>
      <div className="aspect-video overflow-hidden relative">
        <img 
          src={article.image_url || `https://picsum.photos/seed/${article.id}/800/450`} 
          alt={article.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          referrerPolicy="no-referrer"
        />
        <div className="absolute top-4 right-4 bg-slate-900 text-white text-xs font-bold px-3 py-1 rounded-full">
          {article.category_name}
        </div>
      </div>
      <div className="p-5">
        <div className="flex items-center gap-4 text-xs text-zinc-400 mb-3">
          <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {format(new Date(article.created_at), 'd MMMM yyyy', { locale: ar })}</span>
          <span className="flex items-center gap-1"><Eye className="w-3 h-3" /> {article.views}</span>
        </div>
        <h3 className="text-lg font-bold text-zinc-900 leading-tight mb-2 group-hover:text-slate-900 transition-colors">
          {article.title}
        </h3>
        <p className="text-zinc-500 text-sm line-clamp-2">
          {article.summary}
        </p>
      </div>
    </Link>
  </motion.div>
);

// --- Pages ---

const Home = ({ settings }: { settings: Settings }) => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/articles?limit=12")
      .then(res => res.json())
      .then(data => {
        setArticles(data);
        setLoading(false);
      });
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <header className="mb-12">
        <div className="flex items-center gap-2 text-slate-900 mb-2">
          <TrendingUp className="w-5 h-5" />
          <span className="font-bold uppercase tracking-wider text-sm">أخبار عاجلة</span>
        </div>
        <h1 className="text-4xl md:text-5xl font-black text-zinc-900 tracking-tight">
          آخر المستجدات في <span className="text-slate-900">الشارع المصري</span>
        </h1>
      </header>

      <AdSense code={settings.adsense_code} />

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="animate-pulse bg-zinc-100 rounded-2xl h-80" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {articles.map(article => (
            <NewsCard key={article.id} article={article} />
          ))}
        </div>
      )}

      {articles.length === 0 && !loading && (
        <div className="text-center py-20 bg-zinc-50 rounded-3xl border border-dashed border-zinc-200">
          <Newspaper className="w-16 h-16 text-zinc-300 mx-auto mb-4" />
          <p className="text-zinc-500 font-medium">لا توجد مقالات حالياً. ترقبوا المزيد قريباً!</p>
        </div>
      )}
    </div>
  );
};

const CategoryPage = ({ settings }: { settings: Settings }) => {
  const { slug } = useParams();
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/articles?category=${slug}`)
      .then(res => res.json())
      .then(data => {
        setArticles(data);
        setLoading(false);
      });
  }, [slug]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-zinc-900 mb-8 flex items-center gap-3">
        <div className="w-2 h-8 bg-slate-900 rounded-full" />
        قسم: {slug === 'politics' ? 'السياسة' : slug === 'economy' ? 'الاقتصاد' : slug === 'sports' ? 'الرياضة' : slug === 'entertainment' ? 'الفن' : 'التكنولوجيا'}
      </h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {articles.map(article => (
          <NewsCard key={article.id} article={article} />
        ))}
      </div>
      
      <AdSense code={settings.adsense_code} />
    </div>
  );
};

const ArticleDetail = ({ settings }: { settings: Settings }) => {
  const { id } = useParams();
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/articles/${id}`)
      .then(res => res.json())
      .then(data => {
        setArticle(data);
        setLoading(false);
      });
  }, [id]);

  if (loading) return <div className="max-w-3xl mx-auto px-4 py-20 animate-pulse space-y-4">
    <div className="h-10 bg-zinc-100 rounded w-3/4" />
    <div className="h-64 bg-zinc-100 rounded w-full" />
    <div className="h-4 bg-zinc-100 rounded w-full" />
    <div className="h-4 bg-zinc-100 rounded w-full" />
  </div>;

  if (!article) return <div className="text-center py-20">المقال غير موجود</div>;

  return (
    <article className="max-w-4xl mx-auto px-4 py-12">
      <header className="mb-8">
        <Link to={`/category/${article.category_name}`} className="text-slate-900 font-bold text-sm mb-4 block">
          {article.category_name}
        </Link>
        <h1 className="text-4xl md:text-5xl font-black text-zinc-900 leading-tight mb-6">
          {article.title}
        </h1>
        <div className="flex items-center gap-6 text-zinc-400 text-sm border-y border-zinc-100 py-4">
          <span className="flex items-center gap-2"><Clock className="w-4 h-4" /> {format(new Date(article.created_at), 'EEEE, d MMMM yyyy', { locale: ar })}</span>
          <span className="flex items-center gap-2"><Eye className="w-4 h-4" /> {article.views} مشاهدة</span>
        </div>
      </header>

      <img 
        src={article.image_url || `https://picsum.photos/seed/${article.id}/1200/600`} 
        alt={article.title}
        className="w-full aspect-video object-cover rounded-3xl mb-10 shadow-lg"
        referrerPolicy="no-referrer"
      />

      <div className="prose prose-lg prose-zinc max-w-none leading-relaxed text-zinc-700 whitespace-pre-wrap">
        {article.content}
      </div>

      <AdSense code={settings.adsense_code} />
    </article>
  );
};

const LoginPage = ({ onLogin }: { onLogin: () => void }) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password })
    });
    
    if (res.ok) {
      onLogin();
      navigate("/lex-portal");
    } else {
      setError("بيانات الدخول غير صحيحة");
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white p-8 rounded-3xl border border-zinc-100 shadow-xl"
      >
        <div className="text-center mb-8">
          <div className="bg-slate-900 w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Lock className="text-white w-6 h-6" />
          </div>
          <h1 className="text-2xl font-black text-zinc-900">تسجيل دخول المشرف</h1>
          <p className="text-zinc-500">يرجى إدخال بيانات الاعتماد للوصول للوحة التحكم</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="p-4 bg-red-50 text-red-600 text-sm rounded-xl border border-red-100 text-center">
              {error}
            </div>
          )}
          <div className="space-y-1">
            <label className="text-sm font-bold text-zinc-700">اسم المستخدم</label>
            <input 
              required
              value={username}
              onChange={e => setUsername(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-slate-900 outline-none"
            />
          </div>
          <div className="space-y-1">
            <label className="text-sm font-bold text-zinc-700">كلمة المرور</label>
            <input 
              required
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-slate-900 outline-none"
            />
          </div>
          <button 
            type="submit"
            className="w-full py-4 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-colors shadow-lg shadow-slate-900/20"
          >
            دخول
          </button>
        </form>
      </motion.div>
    </div>
  );
};

// --- Admin Dashboard ---

const AdminDashboard = ({ onLogout }: { onLogout: () => void }) => {
  const [articles, setArticles] = useState<Article[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [settings, setSettings] = useState<Settings>({});
  const [isEditing, setIsEditing] = useState<Article | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    summary: "",
    content: "",
    image_url: "",
    category_id: 1
  });

  const [settingsData, setSettingsData] = useState({
    adsense_code: "",
    site_name: ""
  });

  const refreshData = () => {
    fetch("/api/articles?limit=100").then(res => {
      if (res.status === 401) navigate("/login");
      return res.json();
    }).then(setArticles);
    
    fetch("/api/categories").then(res => res.json()).then(setCategories);
    fetch("/api/settings").then(res => res.json()).then(data => {
      setSettings(data);
      setSettingsData({
        adsense_code: data.adsense_code || "",
        site_name: data.site_name || ""
      });
    });
  };

  useEffect(() => {
    refreshData();
  }, []);

  const handleLogout = async () => {
    await fetch("/api/logout", { method: "POST" });
    onLogout();
    navigate("/");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const method = isEditing ? "PUT" : "POST";
    const url = isEditing ? `/api/articles/${isEditing.id}` : "/api/articles";
    
    await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData)
    });
    
    setIsEditing(null);
    setIsAdding(false);
    setFormData({ title: "", summary: "", content: "", image_url: "", category_id: 1 });
    refreshData();
  };

  const handleSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settingsData)
    });
    setShowSettings(false);
    refreshData();
  };

  const deleteArticle = async (id: number) => {
    if (confirm("هل أنت متأكد من حذف هذا المقال؟")) {
      await fetch(`/api/articles/${id}`, { method: "DELETE" });
      refreshData();
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
        <div>
          <h1 className="text-3xl font-black text-zinc-900">لوحة التحكم</h1>
          <p className="text-zinc-500">إدارة المحتوى والإعدادات العامة للموقع</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-colors"
          >
            <LogOut className="w-4 h-4" /> خروج
          </button>
          <button 
            onClick={() => setShowSettings(true)}
            className="flex items-center gap-2 px-4 py-2 bg-zinc-100 text-zinc-700 rounded-xl hover:bg-zinc-200 transition-colors"
          >
            <Settings className="w-4 h-4" /> الإعدادات
          </button>
          <button 
            onClick={() => { setIsAdding(true); setIsEditing(null); }}
            className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition-colors shadow-lg shadow-slate-900/20"
          >
            <PlusCircle className="w-4 h-4" /> مقال جديد
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <div className="bg-white p-6 rounded-2xl border border-zinc-100 shadow-sm">
          <div className="text-zinc-400 text-sm mb-1">إجمالي المقالات</div>
          <div className="text-3xl font-black text-zinc-900">{articles.length}</div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-zinc-100 shadow-sm">
          <div className="text-zinc-400 text-sm mb-1">إجمالي المشاهدات</div>
          <div className="text-3xl font-black text-slate-900">
            {articles.reduce((acc, curr) => acc + curr.views, 0)}
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-zinc-100 shadow-sm">
          <div className="text-zinc-400 text-sm mb-1">الأقسام النشطة</div>
          <div className="text-3xl font-black text-zinc-900">{categories.length}</div>
        </div>
      </div>

      {/* Article List */}
      <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm overflow-hidden">
        <table className="w-full text-right">
          <thead className="bg-zinc-50 border-b border-zinc-100">
            <tr>
              <th className="px-6 py-4 font-bold text-zinc-900">المقال</th>
              <th className="px-6 py-4 font-bold text-zinc-900">القسم</th>
              <th className="px-6 py-4 font-bold text-zinc-900">المشاهدات</th>
              <th className="px-6 py-4 font-bold text-zinc-900">التاريخ</th>
              <th className="px-6 py-4 font-bold text-zinc-900">الإجراءات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {articles.map(article => (
              <tr key={article.id} className="hover:bg-zinc-50 transition-colors">
                <td className="px-6 py-4">
                  <div className="font-bold text-zinc-900 line-clamp-1">{article.title}</div>
                  <div className="text-xs text-zinc-400 line-clamp-1">{article.summary}</div>
                </td>
                <td className="px-6 py-4">
                  <span className="px-2 py-1 bg-slate-50 text-slate-900 text-xs rounded-md font-bold">
                    {article.category_name}
                  </span>
                </td>
                <td className="px-6 py-4 text-zinc-600">{article.views}</td>
                <td className="px-6 py-4 text-zinc-400 text-sm">
                  {format(new Date(article.created_at), 'yyyy/MM/dd')}
                </td>
                <td className="px-6 py-4">
                  <div className="flex gap-2">
                    <button 
                      onClick={() => {
                        setIsEditing(article);
                        setFormData({
                          title: article.title,
                          summary: article.summary,
                          content: article.content,
                          image_url: article.image_url,
                          category_id: article.category_id
                        });
                      }}
                      className="p-2 text-zinc-400 hover:text-slate-900 transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => deleteArticle(article.id)}
                      className="p-2 text-zinc-400 hover:text-red-600 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {(isAdding || isEditing) && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => { setIsAdding(false); setIsEditing(null); }}
              className="absolute inset-0 bg-zinc-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-zinc-100 flex justify-between items-center">
                <h2 className="text-xl font-black text-zinc-900">
                  {isEditing ? "تعديل مقال" : "إضافة مقال جديد"}
                </h2>
                <button onClick={() => { setIsAdding(false); setIsEditing(null); }} className="p-2 hover:bg-zinc-100 rounded-full">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
                <div className="space-y-1">
                  <label className="text-sm font-bold text-zinc-700">العنوان</label>
                  <input 
                    required
                    value={formData.title}
                    onChange={e => setFormData({...formData, title: e.target.value})}
                    className="w-full px-4 py-2 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-slate-900 focus:border-transparent outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-sm font-bold text-zinc-700">القسم</label>
                    <select 
                      value={formData.category_id}
                      onChange={e => setFormData({...formData, category_id: Number(e.target.value)})}
                      className="w-full px-4 py-2 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-slate-900 outline-none"
                    >
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm font-bold text-zinc-700">رابط الصورة</label>
                    <input 
                      value={formData.image_url}
                      onChange={e => setFormData({...formData, image_url: e.target.value})}
                      placeholder="https://..."
                      className="w-full px-4 py-2 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-slate-900 outline-none"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-bold text-zinc-700">ملخص قصير</label>
                  <textarea 
                    required
                    rows={2}
                    value={formData.summary}
                    onChange={e => setFormData({...formData, summary: e.target.value})}
                    className="w-full px-4 py-2 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-slate-900 outline-none resize-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-bold text-zinc-700">محتوى المقال</label>
                  <textarea 
                    required
                    rows={8}
                    value={formData.content}
                    onChange={e => setFormData({...formData, content: e.target.value})}
                    className="w-full px-4 py-2 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-slate-900 outline-none"
                  />
                </div>
                <button 
                  type="submit"
                  className="w-full py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-colors shadow-lg shadow-slate-900/20"
                >
                  {isEditing ? "حفظ التعديلات" : "نشر المقال"}
                </button>
              </form>
            </motion.div>
          </div>
        )}

        {showSettings && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowSettings(false)}
              className="absolute inset-0 bg-zinc-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-zinc-100 flex justify-between items-center">
                <h2 className="text-xl font-black text-zinc-900">إعدادات الموقع</h2>
                <button onClick={() => setShowSettings(false)} className="p-2 hover:bg-zinc-100 rounded-full">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleSettingsSubmit} className="p-6 space-y-6">
                <div className="space-y-1">
                  <label className="text-sm font-bold text-zinc-700">اسم الموقع</label>
                  <input 
                    value={settingsData.site_name}
                    onChange={e => setSettingsData({...settingsData, site_name: e.target.value})}
                    className="w-full px-4 py-2 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-slate-900 outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-bold text-zinc-700">كود AdSense</label>
                  <textarea 
                    rows={6}
                    value={settingsData.adsense_code}
                    onChange={e => setSettingsData({...settingsData, adsense_code: e.target.value})}
                    placeholder='<script async src="..."></script>'
                    className="w-full px-4 py-2 rounded-xl border border-zinc-200 focus:ring-2 focus:ring-slate-900 outline-none font-mono text-xs"
                  />
                  <p className="text-[10px] text-zinc-400">سيتم حقن هذا الكود مباشرة في أماكن الإعلانات المخصصة.</p>
                </div>
                <button 
                  type="submit"
                  className="w-full py-3 bg-zinc-900 text-white font-bold rounded-xl hover:bg-zinc-800 transition-colors"
                >
                  حفظ الإعدادات
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [settings, setSettings] = useState<Settings>({});
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.documentElement.dir = "rtl";
    document.documentElement.lang = "ar";
    
    const init = async () => {
      const [catRes, setRes, authRes] = await Promise.all([
        fetch("/api/categories"),
        fetch("/api/settings"),
        fetch("/api/check-auth")
      ]);
      
      const [cats, sets, auth] = await Promise.all([
        catRes.json(),
        setRes.json(),
        authRes.json()
      ]);
      
      setCategories(cats);
      setSettings(sets);
      setIsAuthenticated(auth.authenticated);
      setLoading(false);
    };

    init();
  }, []);

  if (loading) return null;

  return (
    <Router>
      <div className="min-h-screen bg-zinc-50 font-sans text-zinc-900 selection:bg-slate-100 selection:text-slate-900">
        <Navbar categories={categories} />
        
        <main className="pb-20">
          <Routes>
            <Route path="/" element={<Home settings={settings} />} />
            <Route path="/category/:slug" element={<CategoryPage settings={settings} />} />
            <Route path="/article/:id" element={<ArticleDetail settings={settings} />} />
            <Route path="/login" element={<LoginPage onLogin={() => setIsAuthenticated(true)} />} />
            <Route 
              path="/lex-portal" 
              element={isAuthenticated ? <AdminDashboard onLogout={() => setIsAuthenticated(false)} /> : <LoginPage onLogin={() => setIsAuthenticated(true)} />} 
            />
          </Routes>
        </main>

        <footer className="bg-white border-t border-zinc-100 py-12">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <div className="text-2xl font-bold text-slate-900 mb-2 flex items-center justify-center gap-2">
              <Scale className="w-6 h-6" />
              <span>LexBridge</span>
            </div>
            <p className="text-zinc-500 text-sm mb-1 font-medium">رابطك القانوني للعدالة</p>
            <p className="text-zinc-400 text-xs mb-8">جميع الحقوق محفوظة © {new Date().getFullYear()}</p>
            <div className="flex justify-center gap-6">
              {categories.map(cat => (
                <Link key={cat.id} to={`/category/${cat.slug}`} className="text-zinc-500 hover:text-slate-900 transition-colors text-sm">
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>
        </footer>
      </div>
    </Router>
  );
}
