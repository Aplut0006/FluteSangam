import React, { useState, useEffect, useRef } from 'react';
import type { QueryDocumentSnapshot, DocumentData } from 'firebase/firestore';
import { UserProfile } from '../types';
import { getUsersPage, getTotalMembersCount } from '../lib/db';
import { 
  Search, 
  Users, 
  Award, 
  MapPin, 
  Music, 
  MessageSquare, 
  UserCheck, 
  Filter,
  X,
  Lock,
  Loader2
} from 'lucide-react';

interface MembersViewProps {
  currentUser?: UserProfile | null;
  onUserProfileClick: (userId: string) => void;
  onStartChat?: (targetUser: { uid: string; displayName: string; username?: string; photoURL?: string }) => void;
  onOpenAuth?: () => void;
}

export default function MembersView({ 
  currentUser, 
  onUserProfileClick, 
  onStartChat, 
  onOpenAuth 
}: MembersViewProps) {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [totalMembersCount, setTotalMembersCount] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(Boolean(currentUser?.uid));
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const lastDocRef = useRef<QueryDocumentSnapshot<DocumentData> | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLevel, setSelectedLevel] = useState<string>('All');
  const [selectedScale, setSelectedScale] = useState<string>('All');

  useEffect(() => {
    document.title = 'Community Members | FluteSangam';
    let metaRobots = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
    let created = false;
    if (!metaRobots) {
      metaRobots = document.createElement('meta');
      metaRobots.setAttribute('name', 'robots');
      document.head.appendChild(metaRobots);
      created = true;
    }
    const previousRobots = metaRobots.getAttribute('content');
    metaRobots.setAttribute('content', 'noindex, follow');

    return () => {
      if (metaRobots) {
        if (created) {
          metaRobots.remove();
        } else if (previousRobots) {
          metaRobots.setAttribute('content', previousRobots);
        } else {
          metaRobots.setAttribute('content', 'index, follow, max-image-preview:large');
        }
      }
    };
  }, []);

  const PAGE_SIZE = 21;

  useEffect(() => {
    const uid = currentUser?.uid;
    if (!uid) {
      setUsers([]);
      setTotalMembersCount(null);
      setIsLoading(false);
      setHasMore(false);
      lastDocRef.current = null;
      return;
    }
    let active = true;
    setIsLoading(true);
    setUsers([]);
    setHasMore(false);
    lastDocRef.current = null;

    Promise.all([
      getUsersPage(PAGE_SIZE, null),
      getTotalMembersCount(),
    ]).then(([pageResult, count]) => {
      if (!active) return;
      setUsers(pageResult.users);
      lastDocRef.current = pageResult.lastDoc;
      setHasMore(pageResult.hasMore);
      if (count !== null) {
        setTotalMembersCount(count);
      }
      setIsLoading(false);
    });

    return () => {
      active = false;
    };
  }, [currentUser?.uid]);

  const handleLoadMore = async () => {
    if (isLoadingMore || !hasMore || !lastDocRef.current) return;
    setIsLoadingMore(true);
    const { users: nextUsers, lastDoc, hasMore: moreAvailable } = await getUsersPage(PAGE_SIZE, lastDocRef.current);
    setUsers((prev) => {
      const existingIds = new Set(prev.map((u) => u.uid));
      const uniqueNext = nextUsers.filter((u) => !existingIds.has(u.uid));
      return [...prev, ...uniqueNext];
    });
    lastDocRef.current = lastDoc;
    setHasMore(moreAvailable);
    setIsLoadingMore(false);
  };

  if (!currentUser) {
    return (
      <div className="max-w-2xl mx-auto py-12 px-4 text-center">
        <div className="bg-white rounded-3xl border border-bamboo-200/80 p-8 sm:p-12 shadow-sm space-y-6">
          <div className="w-16 h-16 bg-amber-50 text-amber-800 rounded-full flex items-center justify-center mx-auto border border-amber-200 shadow-3xs">
            <Lock className="w-8 h-8 text-amber-700" />
          </div>
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] uppercase font-bold tracking-widest bg-amber-100/70 text-amber-900 px-3 py-1 rounded-full border border-amber-300/60">
              <Users className="w-3.5 h-3.5 text-amber-700" />
              <span>Sadhaka Community Directory</span>
            </span>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-bamboo-950">
              FluteSangam Community Members
            </h1>
            <p className="text-xs sm:text-sm text-gray-600 max-w-md mx-auto leading-relaxed">
              Please sign in or create a free account to view the community directory, explore flutist profiles, and connect with fellow learners and contributors worldwide.
            </p>
          </div>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={onOpenAuth}
              className="w-full sm:w-auto px-6 py-3 bg-bamboo-800 hover:bg-bamboo-900 text-white font-bold rounded-xl text-xs sm:text-sm transition shadow-sm cursor-pointer flex items-center justify-center gap-2"
            >
              <UserCheck className="w-4 h-4" />
              <span>Sign In / Create Account</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Filter users based on search, level, and scale
  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      user.displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (user.location && user.location.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (user.bio && user.bio.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesLevel = selectedLevel === 'All' || user.level === selectedLevel;
    const matchesScale = selectedScale === 'All' || (user.bansuriType && user.bansuriType.includes(selectedScale));

    return matchesSearch && matchesLevel && matchesScale;
  });

  const getLevelBadgeClass = (level: string) => {
    switch (level) {
      case 'Guru':
        return 'bg-amber-100 text-amber-800 border-amber-300/80';
      case 'Advanced':
        return 'bg-rose-100 text-rose-800 border-rose-300/80';
      case 'Intermediate':
        return 'bg-sky-100 text-sky-800 border-sky-300/80';
      default:
        return 'bg-bamboo-100 text-bamboo-800 border-bamboo-300/80';
    }
  };

  const handleChatClick = (e: React.MouseEvent, user: UserProfile) => {
    e.stopPropagation();
    if (!currentUser) {
      if (onOpenAuth) onOpenAuth();
      return;
    }
    if (onStartChat) {
      onStartChat({
        uid: user.uid,
        displayName: user.displayName,
        username: user.username,
        photoURL: user.photoURL
      });
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto px-1 sm:px-4 py-2">
      {/* Banner / Header */}
      <div className="bg-gradient-to-r from-bamboo-900 via-bamboo-800 to-amber-900 text-white rounded-3xl p-6 sm:p-8 shadow-md relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 opacity-10 bg-[radial-gradient(circle,_var(--tw-gradient-stops))] from-amber-200 via-bamboo-400 to-transparent pointer-events-none" />
        
        <div className="relative z-10 space-y-2 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 text-[11px] uppercase font-bold tracking-widest bg-amber-400/20 text-amber-200 px-3 py-1 rounded-full border border-amber-300/30">
            <Users className="w-3.5 h-3.5 text-amber-300" />
            <span>Community Flutists &amp; Sadhakas</span>
          </span>
          <h1 className="text-2xl sm:text-3xl font-display font-bold">
            Explore &amp; Connect with Bansuri Artists
          </h1>
          <p className="text-xs sm:text-sm text-bamboo-100/90 leading-relaxed">
            Discover classical exponents, contributors, and fellow learners across the globe. Share scales, request ragas, or start a direct conversation!
          </p>
        </div>
      </div>


      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-bamboo-200/80 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          
          {/* Search Box */}
          <div className="relative flex-1 flex items-center bg-bamboo-50/50 px-3.5 py-2.5 min-h-[44px] rounded-xl border border-bamboo-300 focus-within:ring-2 focus-within:ring-bamboo-600 focus-within:border-transparent transition">
            <label htmlFor="members-search-input" className="sr-only">
              Search by name, @username, location, or bio
            </label>
            <Search className="w-4 h-4 text-bamboo-800 shrink-0 mr-2.5 pointer-events-none" />
            <input
              id="members-search-input"
              type="text"
              placeholder="Search by name, @username, location, or bio..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent text-xs sm:text-sm text-gray-900 focus:outline-none placeholder-gray-500 w-full"
              aria-label="Search members by name, username, location, or bio"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="text-xs text-gray-500 hover:text-gray-800 p-2 font-bold cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
                aria-label="Clear member search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Scale / Key Select */}
          <div className="flex items-center gap-2">
            <label htmlFor="members-scale-select" className="text-xs font-bold text-bamboo-950 shrink-0 flex items-center gap-1 cursor-pointer">
              <Music className="w-3.5 h-3.5 text-amber-600" />
              <span>Flute Scale:</span>
            </label>
            <select
              id="members-scale-select"
              value={selectedScale}
              onChange={(e) => setSelectedScale(e.target.value)}
              className="bg-bamboo-50/70 border border-bamboo-300 text-bamboo-950 text-xs font-bold rounded-xl px-3 py-2.5 min-h-[44px] focus:outline-none focus:ring-2 focus:ring-bamboo-600 cursor-pointer"
              aria-label="Filter members by Flute Scale"
            >
              <option value="All">All Scales / Keys</option>
              <option value="E Bass">E Bass</option>
              <option value="C Natural">C Natural</option>
              <option value="A Natural">A Natural</option>
              <option value="G Bass">G Bass</option>
              <option value="D Natural">D Natural</option>
              <option value="G Medium">G Medium</option>
            </select>
          </div>
        </div>

        {/* Level Filter Pills */}
        <div className="flex items-center justify-between flex-wrap gap-2 pt-2 border-t border-bamboo-100">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-bold text-gray-500 mr-1 flex items-center gap-1">
              <Filter className="w-3 h-3 text-bamboo-700" />
              <span>Level:</span>
            </span>
            {['All', 'Guru', 'Advanced', 'Intermediate', 'Beginner'].map((level) => (
              <button
                key={level}
                onClick={() => setSelectedLevel(level)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer border ${
                  selectedLevel === level
                    ? 'bg-bamboo-800 text-white border-bamboo-800 shadow-3xs'
                    : 'bg-bamboo-50/60 text-bamboo-900 border-bamboo-200/60 hover:bg-bamboo-100/70'
                }`}
              >
                {level === 'All' ? 'All Levels' : level}
              </button>
            ))}
          </div>

          <div className="text-xs font-semibold text-bamboo-800 bg-bamboo-50 px-3 py-1 rounded-full border border-bamboo-200/80">
            {isLoading ? (
              <span className="inline-flex items-center gap-1.5">
                <Loader2 className="w-3 h-3 animate-spin" />
                Loading...
              </span>
            ) : (
              <>
                Total Members: <strong>{totalMembersCount ?? users.length}</strong>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Members Grid */}
      {isLoading ? (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-col items-center justify-center py-16 sm:py-20 bg-white rounded-3xl border border-bamboo-200/80 p-8 space-y-3"
        >
          <Loader2 className="w-9 h-9 text-bamboo-700 animate-spin" />
          <p className="text-sm font-bold text-bamboo-900 font-display">Loading community members...</p>
          <p className="text-xs text-gray-500">Fetching the flutists directory</p>
        </div>
      ) : filteredUsers.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-bamboo-200 p-8 space-y-3">
          <div className="w-12 h-12 bg-bamboo-50 text-bamboo-700 rounded-full flex items-center justify-center mx-auto">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-gray-800 font-display">No Community Members Found</h3>
          <p className="text-xs text-gray-500 max-w-sm mx-auto">
            No member matched your search query or selected level/scale filter. Try adjusting your search parameters!
          </p>
          <button 
            onClick={() => {
              setSearchQuery('');
              setSelectedLevel('All');
              setSelectedScale('All');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-bamboo-800 text-white rounded-xl text-xs font-bold hover:bg-bamboo-900 transition cursor-pointer shadow-3xs"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {filteredUsers.map(user => {
            const isSelf = currentUser?.uid === user.uid;
            
            return (
              <div
                key={user.uid}
                onClick={() => onUserProfileClick(user.uid)}
                className="bg-white border border-bamboo-200/70 rounded-3xl p-5 shadow-2xs hover:shadow-md transition-all duration-200 cursor-pointer flex flex-col justify-between group relative overflow-hidden"
              >
                {/* Top Header info */}
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative shrink-0">
                        <img
                          src={user.photoURL || "https://api.dicebear.com/7.x/adventurer/svg?seed=Felix"}
                          alt={user.displayName}
                          referrerPolicy="no-referrer"
                          className="w-12 h-12 rounded-full object-cover border-2 border-bamboo-200 group-hover:border-bamboo-500 transition"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h3 className="font-bold text-sm text-bamboo-950 truncate group-hover:text-bamboo-800 transition">
                            {user.displayName}
                          </h3>
                          {isSelf && (
                            <span className="text-[10px] bg-bamboo-100 text-bamboo-800 px-1.5 py-0.5 rounded font-extrabold uppercase">
                              You
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-gray-500 font-mono truncate">@{user.username}</p>
                      </div>
                    </div>

                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border shrink-0 ${getLevelBadgeClass(user.level || 'Beginner')}`}>
                      {user.level || 'Beginner'}
                    </span>
                  </div>

                  {/* Bio */}
                  <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed min-h-[2.25rem]">
                    {user.bio || "Bansuri Sadhaka & Indian classical music enthusiast."}
                  </p>

                  {/* Tags / Details */}
                  <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-semibold text-gray-600">
                    {user.bansuriType && (
                      <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-900 border border-amber-200/80 px-2.5 py-1 rounded-lg">
                        <Music className="w-3 h-3 text-amber-700" />
                        <span>Key: {user.bansuriType}</span>
                      </span>
                    )}

                    {user.location && (
                      <span className="inline-flex items-center gap-1 bg-gray-50 text-gray-700 border border-gray-200/70 px-2.5 py-1 rounded-lg">
                        <MapPin className="w-3 h-3 text-gray-500" />
                        <span className="truncate max-w-[120px]">{user.location}</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Footer Buttons */}
                <div className="pt-4 mt-4 border-t border-bamboo-100/80 flex items-center justify-between gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onUserProfileClick(user.uid);
                    }}
                    className="flex-1 px-3 py-2 bg-bamboo-50 hover:bg-bamboo-100 text-bamboo-900 border border-bamboo-200/80 rounded-xl text-xs font-bold transition cursor-pointer text-center"
                  >
                    View Profile
                  </button>

                  {!isSelf && onStartChat && (
                    <button
                      onClick={(e) => handleChatClick(e, user)}
                      className="px-3 py-2 bg-bamboo-800 hover:bg-bamboo-900 text-white rounded-xl text-xs font-bold transition cursor-pointer flex items-center gap-1.5 shadow-3xs"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Chat</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Load More Pagination Button */}
      {!isLoading && hasMore && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={handleLoadMore}
            disabled={isLoadingMore}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white hover:bg-bamboo-50 border border-bamboo-300 text-bamboo-900 text-xs sm:text-sm font-bold shadow-xs transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed min-h-[44px]"
          >
            {isLoadingMore ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-bamboo-700" />
                <span>Loading more members...</span>
              </>
            ) : (
              <span>Load More Members</span>
            )}
          </button>
        </div>
      )}

      {/* Native Banner Ad */}
    </div>
  );
}
