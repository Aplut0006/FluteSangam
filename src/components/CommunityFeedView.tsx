import React from 'react';
import { 
  Users, 
  Plus, 
  Search, 
  Filter, 
  Music, 
  ChevronDown, 
  ChevronRight, 
  Flame, 
  MessageSquare,
  ShieldCheck,
  Radio,
  Sliders,
  BookOpen,
  ArrowRight
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Post, UserProfile, AppView } from '../types';
import PostCard from './PostCard';
import RagaGuide from './RagaGuide';
import { VIEW_URLS } from '../routes';

interface CommunityFeedViewProps {
  posts: Post[];
  loading: boolean;
  currentUser: UserProfile | null;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  activeCategory: string;
  setActiveCategory: (cat: string) => void;
  activeRagaFilter: string | null;
  setActiveRagaFilter: (raga: string | null) => void;
  visiblePostsCount: number;
  setVisiblePostsCount: React.Dispatch<React.SetStateAction<number>>;
  onOpenAuth: () => void;
  onOpenCreatePost: () => void;
  onOpenShare: (post: Post) => void;
  onStartChat: (targetUser: { uid: string; displayName: string; username?: string; photoURL?: string }) => void;
  onPostClick: (post: Post, focusComment?: boolean) => void;
  onUserProfileClick: (userId: string) => void;
  onEditPost: (post: Post) => void;
  onDeletePost?: (postId: string) => void;
  onOpenImage: (imageUrl: string) => void;
  onPostUpdated?: (updatedPost: Post) => void;
  onViewChange: (view: AppView) => void;
  onSelectRagaDiscussion?: (ragaName: string) => void;
  hasMorePosts?: boolean;
  loadingMorePosts?: boolean;
  onLoadMorePosts?: () => void;
}

export const CommunityFeedView: React.FC<CommunityFeedViewProps> = ({
  posts,
  loading,
  currentUser,
  searchQuery,
  setSearchQuery,
  activeCategory,
  setActiveCategory,
  activeRagaFilter,
  setActiveRagaFilter,
  visiblePostsCount,
  setVisiblePostsCount,
  onOpenAuth,
  onOpenCreatePost,
  onOpenShare,
  onStartChat,
  onPostClick,
  onUserProfileClick,
  onEditPost,
  onDeletePost,
  onOpenImage,
  onPostUpdated,
  onViewChange,
  onSelectRagaDiscussion,
  hasMorePosts = false,
  loadingMorePosts = false,
  onLoadMorePosts
}) => {
  React.useEffect(() => {
    document.title = 'Flute Community & Practice Discussions | FluteSangam';
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', 'Connect with flute and bansuri players worldwide. Share practice recordings, ask questions, discuss flute playing and classical ragas, and receive feedback.');
    }
  }, []);

  // Filter posts based on category, raga, and search query
  const filteredPosts = posts.filter(post => {
    if (activeCategory !== 'All' && post.category !== activeCategory) {
      return false;
    }
    if (activeRagaFilter && post.raga !== activeRagaFilter) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const titleMatch = (post.title || '').toLowerCase().includes(q);
      const descMatch = (post.description || '').toLowerCase().includes(q);
      const ragaMatch = (post.raga || '').toLowerCase().includes(q);
      const authorMatch = (post.authorName || '').toLowerCase().includes(q);
      const categoryMatch = (post.category || '').toLowerCase().includes(q);
      return titleMatch || descMatch || ragaMatch || authorMatch || categoryMatch;
    }
    return true;
  });

  const categories = ['All', 'Question', 'Performance', 'Tutorial', 'Raga Discussion', 'Review'];

  return (
    <div className="space-y-6 sm:space-y-8 font-sans antialiased text-slate-800 pb-16">
      {/* 1. Breadcrumb Navigation */}
      <nav aria-label="Breadcrumb" className="text-[11px] sm:text-xs font-semibold text-bamboo-800/80 flex items-center gap-1.5 overflow-x-auto whitespace-nowrap">
        <Link 
          to="/" 
          onClick={(e) => {
            if (!e.ctrlKey && !e.metaKey) {
              e.preventDefault();
              onViewChange('home');
            }
          }}
          className="hover:text-amber-700 transition shrink-0"
        >
          Home
        </Link>
        <ChevronRight className="w-3 h-3 text-bamboo-400 shrink-0" />
        <span className="text-amber-900 font-bold truncate">Flute Community &amp; Practice Discussions</span>
      </nav>

      {/* 2. Hero Banner */}
      <header className="rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-bamboo-950 via-bamboo-900 to-amber-950 text-white relative overflow-hidden shadow-md border border-amber-900/60">
        <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-amber-400/20 text-amber-200 border border-amber-400/30">
              <Users className="w-3.5 h-3.5 text-amber-300" />
              <span>Global Flute/Bansuri Community</span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight font-display">
              Flute Community &amp; Practice Discussions
            </h1>
            <p className="text-xs sm:text-sm text-amber-100/90 leading-relaxed max-w-xl">
              Connect with flute and bansuri players worldwide. Share practice recordings, ask questions, discuss flute playing and classical ragas, and receive feedback.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={currentUser ? onOpenCreatePost : onOpenAuth}
              className="py-2.5 px-5 bg-amber-400 hover:bg-amber-300 text-bamboo-950 font-black text-xs sm:text-sm rounded-xl transition shadow-md flex items-center justify-center gap-2 uppercase tracking-wide cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Post</span>
            </button>
          </div>
        </div>
      </header>

      {/* 3. Main Grid: Posts Feed (Left) & Sidebar (Right) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: Search, Filters & Posts */}
        <div className="md:col-span-8 space-y-5" id="left-feed-container">
          
          {/* Search and Filters panel */}
          <div className="bg-white/90 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-amber-200/80 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row gap-3">
              {/* Search field */}
              <div className="flex-1 flex items-center space-x-2 bg-sand-50/80 px-3.5 py-2.5 rounded-xl border border-amber-200/60 focus-within:ring-2 focus-within:ring-amber-500 focus-within:border-transparent transition-all">
                <Search className="w-4 h-4 text-slate-400 shrink-0" />
                <input
                  type="text"
                  placeholder="Search discussions, ragas, techniques, or members..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-transparent text-xs sm:text-sm text-slate-800 focus:outline-none placeholder-slate-400"
                />
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery('')}
                    className="text-[10px] text-slate-400 hover:text-slate-600 font-bold uppercase pr-1"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Create post button */}
              <button
                onClick={currentUser ? onOpenCreatePost : onOpenAuth}
                className="hidden sm:flex py-2.5 px-4 bg-bamboo-700 hover:bg-bamboo-600 text-white text-xs font-bold rounded-xl transition items-center justify-center space-x-1.5 shadow-3xs shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>New Post</span>
              </button>
            </div>

            {/* Filtering Categories */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-amber-100">
              <div className="flex items-center space-x-1.5 overflow-x-auto scrollbar-none pb-1 sm:pb-0">
                <Filter className="w-3.5 h-3.5 text-bamboo-700 shrink-0 hidden sm:block mr-1" />
                {categories.map((cat) => {
                  const isSelected = activeCategory === cat;
                  return (
                    <button
                      key={cat}
                      onClick={() => {
                        setActiveCategory(cat);
                        setActiveRagaFilter(null);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                        isSelected 
                          ? "bg-amber-600 text-white shadow-xs" 
                          : "bg-amber-50/70 text-slate-600 hover:bg-amber-100 hover:text-amber-900 border border-amber-200/50"
                      }`}
                    >
                      {cat === 'Raga Discussion' ? 'Ragas' : cat === 'Question' ? 'Questions' : cat}
                    </button>
                  );
                })}
              </div>

              {/* Active raga badge if selected */}
              {activeRagaFilter && (
                <div className="flex items-center justify-between sm:justify-start bg-amber-100 border border-amber-300 text-amber-950 px-3 py-1 rounded-xl text-xs font-semibold shrink-0">
                  <span className="flex items-center gap-1">
                    <Music className="w-3.5 h-3.5 text-amber-700" />
                    Raga: {activeRagaFilter}
                  </span>
                  <button 
                    onClick={() => setActiveRagaFilter(null)}
                    className="ml-2 text-[10px] text-amber-800 hover:text-amber-950 font-bold uppercase cursor-pointer"
                  >
                    × Clear
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Posts List rendering */}
          <div className="space-y-4 min-h-[450px]" id="posts-feed-container">
            {loading ? (
              <div className="space-y-4" id="feed-loading-indicator">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="bg-white rounded-2xl p-5 border border-amber-200/60 shadow-2xs animate-pulse space-y-3 min-h-[180px]">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-amber-200/60 rounded-full shrink-0"></div>
                      <div className="space-y-1.5 flex-1">
                        <div className="h-3.5 bg-amber-200/60 rounded-md w-1/3"></div>
                        <div className="h-2.5 bg-amber-100/80 rounded-md w-1/4"></div>
                      </div>
                    </div>
                    <div className="space-y-2 pt-2">
                      <div className="h-3.5 bg-amber-200/50 rounded-md w-full"></div>
                      <div className="h-3.5 bg-amber-200/40 rounded-md w-4/5"></div>
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredPosts.length === 0 ? (
              <div className="bg-white rounded-2xl p-6 sm:p-8 text-center border border-amber-200/80 shadow-2xs space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto shadow-inner">
                  <MessageSquare className="w-7 h-7 text-amber-700" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-display font-bold text-slate-800 text-lg">No Matching Discussions Found</h3>
                  <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
                    Connect with fellow flute and bansuri practitioners. Share recitals, ask technical questions on lip placement, discuss classical ragas, and receive feedback from experienced players.
                  </p>
                </div>
                <button
                  onClick={currentUser ? onOpenCreatePost : onOpenAuth}
                  className="px-5 py-2.5 bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold rounded-xl transition shadow-sm cursor-pointer inline-flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Start a New Discussion</span>
                </button>
              </div>
            ) : (
              <>
                {filteredPosts.slice(0, visiblePostsCount).map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    currentUser={currentUser}
                    onOpenAuth={onOpenAuth}
                    onOpenShare={onOpenShare}
                    onStartChat={onStartChat}
                    onUserProfileClick={onUserProfileClick}
                    onPostClick={onPostClick}
                    onEditPost={onEditPost}
                    onDeletePost={onDeletePost}
                    onOpenImage={onOpenImage}
                    onPostUpdated={onPostUpdated}
                  />
                ))}

                {/* Pagination Load More */}
                {(filteredPosts.length > visiblePostsCount || hasMorePosts) && (
                  <div className="flex flex-col items-center justify-center pt-4 pb-2 text-center" id="load-more-posts-container">
                    <button
                      onClick={() => {
                        if (filteredPosts.length > visiblePostsCount) {
                          setVisiblePostsCount(prev => prev + 10);
                        } else if (onLoadMorePosts && hasMorePosts && !loadingMorePosts) {
                          onLoadMorePosts();
                        }
                      }}
                      disabled={loadingMorePosts}
                      className="px-6 py-2.5 bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white font-bold text-xs rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer group"
                      id="load-more-posts-btn"
                    >
                      <ChevronDown className="w-4 h-4 text-white group-hover:translate-y-0.5 transition-transform" />
                      <span>
                        {loadingMorePosts
                          ? 'Loading more discussions...'
                          : filteredPosts.length > visiblePostsCount
                            ? `Load More Discussions (${filteredPosts.length - visiblePostsCount} remaining)`
                            : 'Load More Discussions'}
                      </span>
                    </button>
                    <span className="text-[11px] text-slate-500 font-medium mt-2">
                      Showing {Math.min(visiblePostsCount, filteredPosts.length)}{hasMorePosts ? '+' : ` of ${filteredPosts.length}`} posts
                    </span>
                  </div>
                )}
              </>
            )}

            {/* Always-Visible Educational Community & Practice Guide Section */}
            <section className="bg-sand-50/80 rounded-2xl p-6 border border-amber-200/70 space-y-4 mt-6">
              <div className="space-y-1">
                <h2 className="font-display font-bold text-bamboo-950 text-base sm:text-lg flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-amber-700" />
                  <span>Bansuri Community Learning Pillars &amp; Discussion Guide</span>
                </h2>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Our community brings together self-taught learners, classical practitioners, and flute enthusiasts to exchange practical insights across four foundational areas of bansuri sadhana:
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                <div className="p-4 bg-white rounded-xl border border-amber-200/70 space-y-1.5">
                  <strong className="text-bamboo-900 font-bold block text-sm">1. Embouchure &amp; Tone Refinement</strong>
                  <p className="text-slate-600 leading-relaxed">
                    Learn how to calibrate your blowing angle, position the lower lip across the blowing hole (Mukharandhra), transition smoothly into the upper Taar Saptak without overblowing, and eliminate airy or whistling sounds during long-note Kharaj practice.
                  </p>
                  <Link
                    to="/learn/basics"
                    onClick={(e) => {
                      if (!e.ctrlKey && !e.metaKey) {
                        e.preventDefault();
                        onViewChange('learn_basics');
                      }
                    }}
                    className="inline-flex items-center gap-1 text-amber-800 font-bold hover:underline pt-1"
                  >
                    <span>Explore Bansuri Basics Guide</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
                <div className="p-4 bg-white rounded-xl border border-amber-200/70 space-y-1.5">
                  <strong className="text-bamboo-900 font-bold block text-sm">2. Classical Raga Bandishes &amp; Sargam</strong>
                  <p className="text-slate-600 leading-relaxed">
                    Discuss Aaroh, Avroh, Pakad, Vadi-Samvadi relationships, and slow Aalap phrasing for foundational and advanced Hindustani ragas including Yaman, Bhoopali, Bhimpalasi, Desh, Kafi, Malkauns, and Bhairav.
                  </p>
                  <Link
                    to="/learn/raagas"
                    onClick={(e) => {
                      if (!e.ctrlKey && !e.metaKey) {
                        e.preventDefault();
                        onViewChange('learn_raagas');
                      }
                    }}
                    className="inline-flex items-center gap-1 text-amber-800 font-bold hover:underline pt-1"
                  >
                    <span>Browse Classical Raaga Library</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
                <div className="p-4 bg-white rounded-xl border border-amber-200/70 space-y-1.5">
                  <strong className="text-bamboo-900 font-bold block text-sm">3. Flute Scale Selection &amp; Ergonomics</strong>
                  <p className="text-slate-600 leading-relaxed">
                    Compare C Natural Medium, G Base, and E Bass bamboo flutes, learn how to adopt the relaxed Piper&apos;s Grip for wide tone-hole stretches, and maintain seasonal bamboo humidity and tuning stability.
                  </p>
                  <Link
                    to="/learn/choose-flute"
                    onClick={(e) => {
                      if (!e.ctrlKey && !e.metaKey) {
                        e.preventDefault();
                        onViewChange('learn_choose_flute');
                      }
                    }}
                    className="inline-flex items-center gap-1 text-amber-800 font-bold hover:underline pt-1"
                  >
                    <span>Read Beginner Scale Guide</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
                <div className="p-4 bg-white rounded-xl border border-amber-200/70 space-y-1.5">
                  <strong className="text-bamboo-900 font-bold block text-sm">4. Daily Sadhana &amp; Alankar Riyaz</strong>
                  <p className="text-slate-600 leading-relaxed">
                    Structure your daily 30-minute riyaz around Tanpura drone intonation, progressive Ekgun and Dugun Alankar paltas, and delicate classical ornaments (Meend, Kan-swar, Gamak, and Khatka).
                  </p>
                  <Link
                    to="/learn/alankaras"
                    onClick={(e) => {
                      if (!e.ctrlKey && !e.metaKey) {
                        e.preventDefault();
                        onViewChange('learn_alankaras');
                      }
                    }}
                    className="inline-flex items-center gap-1 text-amber-800 font-bold hover:underline pt-1"
                  >
                    <span>Practice 60 Alankar Exercises</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </section>
          </div>
        </div>

        {/* RIGHT COLUMN: Sidebar (Raga Guide & Quick Tools) */}
        <aside className="md:col-span-4 space-y-6 block min-h-[450px]" id="right-sidebar-community">
          
          {/* Community Guidelines Card */}
          <div className="bg-gradient-to-br from-amber-50 to-sand-100 p-5 rounded-2xl border border-amber-200 shadow-2xs space-y-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-amber-700 shrink-0" />
              <h3 className="font-bold text-amber-950 text-sm">Community Guidelines</h3>
            </div>
            <ul className="text-[11px] text-slate-600 space-y-1.5 leading-relaxed">
              <li className="flex items-start gap-1.5">
                <span className="text-amber-600 font-bold">•</span>
                <span>Constructive feedback: encourage beginners and share practical embouchure / fingering tips.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="text-amber-600 font-bold">•</span>
                <span>Both classical bandishes and light / film / devotional songs are welcome.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <span className="text-amber-600 font-bold">•</span>
                <span>Mention your flute key (e.g. C Medium, E Bass) when sharing recitals or recordings.</span>
              </li>
            </ul>
          </div>

          {/* Quick Practice Tools Card */}
          <div className="bg-white p-5 rounded-2xl border border-amber-200/80 shadow-2xs space-y-3">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Radio className="w-4 h-4 text-amber-600" />
              <span>Interactive Practice Tools</span>
            </h3>
            <div className="space-y-2 text-xs">
              <Link
                to="/tuner"
                onClick={(e) => {
                  if (!e.ctrlKey && !e.metaKey) {
                    e.preventDefault();
                    onViewChange('learn_tuner');
                  }
                }}
                className="flex items-center justify-between p-2.5 rounded-xl bg-amber-50/60 hover:bg-amber-100/70 border border-amber-200/60 font-semibold text-amber-950 transition group"
              >
                <span>Online Flute Tuner (440Hz)</span>
                <ChevronRight className="w-3.5 h-3.5 text-amber-700 group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <Link
                to="/alankar-generator"
                onClick={(e) => {
                  if (!e.ctrlKey && !e.metaKey) {
                    e.preventDefault();
                    onViewChange('alankar_generator');
                  }
                }}
                className="flex items-center justify-between p-2.5 rounded-xl bg-amber-50/60 hover:bg-amber-100/70 border border-amber-200/60 font-semibold text-amber-950 transition group"
              >
                <span>Alankar Practice Generator</span>
                <ChevronRight className="w-3.5 h-3.5 text-amber-700 group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <Link
                to="/learn/fingering-chart"
                onClick={(e) => {
                  if (!e.ctrlKey && !e.metaKey) {
                    e.preventDefault();
                    onViewChange('learn_fingering_chart');
                  }
                }}
                className="flex items-center justify-between p-2.5 rounded-xl bg-amber-50/60 hover:bg-amber-100/70 border border-amber-200/60 font-semibold text-amber-950 transition group"
              >
                <span>Interactive Fingering Chart</span>
                <ChevronRight className="w-3.5 h-3.5 text-amber-700 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>
          </div>

          {/* Raga Guide component */}
          <RagaGuide 
            onSelectRagaDiscussion={(ragaName) => {
              if (onSelectRagaDiscussion) {
                onSelectRagaDiscussion(ragaName);
              } else {
                setActiveRagaFilter(ragaName);
              }
            }}
            activeRagaFilter={activeRagaFilter}
            onViewChange={onViewChange}
          />

          {/* Community Guidelines & Riyaz Practice Resources */}
          <div className="bg-white rounded-2xl border border-bamboo-200/80 p-5 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-bamboo-100 pb-3">
              <h3 className="font-display font-bold text-slate-800 text-sm">Community Guidelines &amp; Riyaz Hub</h3>
            </div>
            
            <ul className="text-xs text-gray-600 space-y-2">
              <li className="flex items-start gap-2">
                <span className="text-amber-600 font-bold">•</span>
                <span>Share your audio recordings and questions about flute tone, embouchure, or raga phrasing.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-amber-600 font-bold">•</span>
                <span>Provide constructive, encouraging feedback to fellow flute learners at all skill levels.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-amber-600 font-bold">•</span>
                <span>Keep discussions focused on bansuri learning, Hindustani classical music, sargam, and practice technique.</span>
              </li>
            </ul>

            <div className="pt-2 border-t border-bamboo-100 space-y-2">
              <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block">Recommended Practice Guides:</span>
              <div className="grid grid-cols-1 gap-1.5 text-xs font-semibold">
                <button
                  onClick={() => onViewChange?.('learn_daily_practice')}
                  className="text-left py-1.5 px-2.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-bamboo-900 transition flex items-center justify-between cursor-pointer"
                >
                  <span>Daily 30-Minute Riyaz Guide</span>
                  <ArrowRight className="w-3.5 h-3.5 text-amber-600" />
                </button>
                <button
                  onClick={() => onViewChange?.('learn_fingering_chart')}
                  className="text-left py-1.5 px-2.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-950 transition flex items-center justify-between cursor-pointer"
                >
                  <span>Interactive Fingering Chart</span>
                  <ArrowRight className="w-3.5 h-3.5 text-emerald-600" />
                </button>
                <button
                  onClick={() => onViewChange?.('note_key_converter')}
                  className="text-left py-1.5 px-2.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 transition flex items-center justify-between cursor-pointer"
                >
                  <span>Flute Note &amp; Key Converter</span>
                  <ArrowRight className="w-3.5 h-3.5 text-stone-600" />
                </button>
                <button
                  onClick={() => onViewChange?.('flute_faq')}
                  className="text-left py-1.5 px-2.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 transition flex items-center justify-between cursor-pointer"
                >
                  <span>Browse Full FAQ Knowledge Base</span>
                  <ArrowRight className="w-3.5 h-3.5 text-amber-600" />
                </button>
              </div>
            </div>
          </div>
        </aside>

      </div>
    </div>
  );
};

export default CommunityFeedView;
