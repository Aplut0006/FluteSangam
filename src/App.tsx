import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import type { QueryDocumentSnapshot, DocumentData } from 'firebase/firestore';
import { STATIC_INITIAL_POSTS } from './data/mockPosts';
import { VIEW_URLS } from './routes';
import { UserProfile, Post, AppView } from './types';

import { lazyWithRetry } from './lib/lazyWithRetry';
import ErrorBoundary from './components/ErrorBoundary';

// Core Eagerly Loaded Layout Components
import Navbar from './components/Navbar';
import MobileBottomNav from './components/MobileBottomNav';
import FlutePracticeFaqSection from './components/FlutePracticeFaqSection';
import AboutAuthorSection from './components/AboutAuthorSection';
import ScrollToTopButton from './components/ScrollToTopButton';
import Footer from './components/Footer';
import CookieConsentBanner, { hasAdvertisingConsent } from './components/CookieConsentBanner';
import { TipModalProvider } from './components/TipModalContext';

// Lazy-Loaded Route & Secondary View Components with Retry & Error Protection
const AuthModal = lazyWithRetry(() => import('./components/AuthModal'));
const RagaGuide = lazyWithRetry(() => import('./components/RagaGuide'));
const CreatePostModal = lazyWithRetry(() => import('./components/CreatePostModal'));
const ShareModal = lazyWithRetry(() => import('./components/ShareModal'));
const ChatSection = lazyWithRetry(() => import('./components/ChatSection'));
const PostDetailView = lazyWithRetry(() => import('./components/PostDetailView'));
const UserProfileView = lazyWithRetry(() => import('./components/UserProfileView'));
const LearnDashboard = lazyWithRetry(() => import('./components/LearnDashboard'));
const LearnIntroView = lazyWithRetry(() => import('./components/LearnIntroView'));
const LearnBasicsView = lazyWithRetry(() => import('./components/LearnBasicsView'));
const LearnFingeringChartView = lazyWithRetry(() => import('./components/LearnFingeringChartView'));
const LearnChooseFluteView = lazyWithRetry(() => import('./components/LearnChooseFluteView'));
const LearnTunerView = lazyWithRetry(() => import('./components/LearnTunerView'));
const LearnAlankarasView = lazyWithRetry(() => import('./components/LearnAlankarasView'));
const DailyPracticeGuideView = lazyWithRetry(() => import('./components/DailyPracticeGuideView'));
const LearnScalesOctavesView = lazyWithRetry(() => import('./components/LearnScalesOctavesView'));
const CommonFluteMistakesView = lazyWithRetry(() => import('./components/CommonFluteMistakesView'));
const MaToPaTransitionView = lazyWithRetry(() => import('./components/MaToPaTransitionView'));
const FluteFaqView = lazyWithRetry(() => import('./components/FluteFaqView'));
const AlankarGeneratorView = lazyWithRetry(() => import('./components/AlankarGeneratorView'));
const LearnRaagasView = lazyWithRetry(() => import('./components/LearnRaagasView'));
const RagaBhoopaliView = lazyWithRetry(() => import('./components/RagaBhoopaliView'));
const RagaDurgaView = lazyWithRetry(() => import('./components/RagaDurgaView'));
const RagaYamanView = lazyWithRetry(() => import('./components/RagaYamanView'));
const RagaHamsadhwaniView = lazyWithRetry(() => import('./components/RagaHamsadhwaniView'));
const RagaBilawalView = lazyWithRetry(() => import('./components/RagaBilawalView'));
const RagaDeshView = lazyWithRetry(() => import('./components/RagaDeshView'));
const RagaKafiView = lazyWithRetry(() => import('./components/RagaKafiView'));
const RagaBageshreeView = lazyWithRetry(() => import('./components/RagaBageshreeView'));
const RagaBhimpalasiView = lazyWithRetry(() => import('./components/RagaBhimpalasiView'));
const RagaBrindavaniSarangView = lazyWithRetry(() => import('./components/RagaBrindavaniSarangView'));
const RagaKhamajView = lazyWithRetry(() => import('./components/RagaKhamajView'));
const RagaBhairavView = lazyWithRetry(() => import('./components/RagaBhairavView'));
const RagaBihagView = lazyWithRetry(() => import('./components/RagaBihagView'));
const RagaMalkaunsView = lazyWithRetry(() => import('./components/RagaMalkaunsView'));
const RagaMarwaView = lazyWithRetry(() => import('./components/RagaMarwaView'));
const RagaJogView = lazyWithRetry(() => import('./components/RagaJogView'));
const RagaTodiView = lazyWithRetry(() => import('./components/RagaTodiView'));
const RagaMultaniView = lazyWithRetry(() => import('./components/RagaMultaniView'));
const RagaPahadiView = lazyWithRetry(() => import('./components/RagaPahadiView'));
const RagaMiyanKiMalharView = lazyWithRetry(() => import('./components/RagaMiyanKiMalharView'));
const RagaTilangView = lazyWithRetry(() => import('./components/RagaTilangView'));
const RagaShivranjaniView = lazyWithRetry(() => import('./components/RagaShivranjaniView'));
const RagaJaunpuriView = lazyWithRetry(() => import('./components/RagaJaunpuriView'));
const FluteNoteKeyConverterView = lazyWithRetry(() => import('./components/FluteNoteKeyConverterView'));
const FluteNoteDetectorView = lazyWithRetry(() => import('./components/FluteNoteDetectorView'));
const Bansuri3DPlayerView = lazyWithRetry(() => import('./components/Bansuri3DPlayerView'));
const TanpuraDroneView = lazyWithRetry(() => import('./components/TanpuraDroneView'));
const MetronomeView = lazyWithRetry(() => import('./components/MetronomeView'));
const RiyazStudio = lazyWithRetry(() => import('./riyaz/RiyazStudio'));
const HowToFindSongScaleView = lazyWithRetry(() => import('./components/HowToFindSongScaleView'));
const HowToReadBansuriNotationView = lazyWithRetry(() => import('./components/HowToReadBansuriNotationView'));
const MembersView = lazyWithRetry(() => import('./components/MembersView'));
const ImageModal = lazyWithRetry(() => import('./components/ImageModal'));
const AboutUsView = lazyWithRetry(() => import('./components/AboutUsView'));
const FounderView = lazyWithRetry(() => import('./components/FounderView'));
const ContactUsView = lazyWithRetry(() => import('./components/ContactUsView'));
const FluteSangamChatbot = lazyWithRetry(() => import('./components/FluteSangamChatbot').then(m => ({ default: m.FluteSangamChatbot })));
const SongNotationsLibraryView = lazyWithRetry(() => import('./components/SongNotationsLibraryView').then(m => ({ default: m.SongNotationsLibraryView })));
const HappyBirthdayNotationView = lazyWithRetry(() => import('./components/HappyBirthdayNotationView').then(m => ({ default: m.HappyBirthdayNotationView })));
const JingleBellsNotationView = lazyWithRetry(() => import('./components/JingleBellsNotationView').then(m => ({ default: m.JingleBellsNotationView })));
const TitanicNotationView = lazyWithRetry(() => import('./components/TitanicNotationView').then(m => ({ default: m.TitanicNotationView })));
const TumHiHoNotationView = lazyWithRetry(() => import('./components/TumHiHoNotationView').then(m => ({ default: m.TumHiHoNotationView })));
const KalHoNaaHoNotationView = lazyWithRetry(() => import('./components/KalHoNaaHoNotationView').then(m => ({ default: m.KalHoNaaHoNotationView })));
const AchyutamKeshavamNotationView = lazyWithRetry(() => import('./components/AchyutamKeshavamNotationView').then(m => ({ default: m.AchyutamKeshavamNotationView })));
const RadhaKrishnaNotationView = lazyWithRetry(() => import('./components/RadhaKrishnaNotationView').then(m => ({ default: m.RadhaKrishnaNotationView })));
const JanaGanaManaNotationView = lazyWithRetry(() => import('./components/JanaGanaManaNotationView').then(m => ({ default: m.JanaGanaManaNotationView })));
const MahabharatKrishnaThemeNotationView = lazyWithRetry(() => import('./components/MahabharatKrishnaThemeNotationView').then(m => ({ default: m.MahabharatKrishnaThemeNotationView })));
const ShriKrishnaGovindHareMurariNotationView = lazyWithRetry(() => import('./components/ShriKrishnaGovindHareMurariNotationView').then(m => ({ default: m.ShriKrishnaGovindHareMurariNotationView })));
const HothonSeChhuLoTumNotationView = lazyWithRetry(() => import('./components/HothonSeChhuLoTumNotationView').then(m => ({ default: m.HothonSeChhuLoTumNotationView })));
const KrrishThemeNotationView = lazyWithRetry(() => import('./components/KrrishThemeNotationView').then(m => ({ default: m.KrrishThemeNotationView })));
const EnchantingFluteKrishnaAurKansNotationView = lazyWithRetry(() => import('./components/EnchantingFluteKrishnaAurKansNotationView').then(m => ({ default: m.EnchantingFluteKrishnaAurKansNotationView })));
const LagJaGaleNotationView = lazyWithRetry(() => import('./components/LagJaGaleNotationView').then(m => ({ default: m.LagJaGaleNotationView })));
const ChhuKarMereMannKoNotationView = lazyWithRetry(() => import('./components/ChhuKarMereMannKoNotationView').then(m => ({ default: m.ChhuKarMereMannKoNotationView })));
const TujheDekhaToNotationView = lazyWithRetry(() => import('./components/TujheDekhaToNotationView').then(m => ({ default: m.TujheDekhaToNotationView })));
const YehShaamMastaniNotationView = lazyWithRetry(() => import('./components/YehShaamMastaniNotationView').then(m => ({ default: m.YehShaamMastaniNotationView })));
const Hero1983FluteThemeNotationView = lazyWithRetry(() => import('./components/Hero1983FluteThemeNotationView').then(m => ({ default: m.Hero1983FluteThemeNotationView })));
const BombayThemeFluteNotationView = lazyWithRetry(() => import('./components/BombayThemeFluteNotationView').then(m => ({ default: m.BombayThemeFluteNotationView })));
const ZaraZaraNotationView = lazyWithRetry(() => import('./components/ZaraZaraNotationView').then(m => ({ default: m.ZaraZaraNotationView })));
const PehlaNashaNotationView = lazyWithRetry(() => import('./components/PehlaNashaNotationView').then(m => ({ default: m.PehlaNashaNotationView })));
const WeWishYouAMerryChristmasNotationView = lazyWithRetry(() => import('./components/WeWishYouAMerryChristmasNotationView').then(m => ({ default: m.WeWishYouAMerryChristmasNotationView })));
const PalPalDilKePaasNotationView = lazyWithRetry(() => import('./components/PalPalDilKePaasNotationView').then(m => ({ default: m.PalPalDilKePaasNotationView })));
const EkPyarKaNagmaHaiNotationView = lazyWithRetry(() => import('./components/EkPyarKaNagmaHaiNotationView').then(m => ({ default: m.EkPyarKaNagmaHaiNotationView })));
const KhairiyatNotationView = lazyWithRetry(() => import('./components/KhairiyatNotationView').then(m => ({ default: m.KhairiyatNotationView })));
const VandeMataramNotationView = lazyWithRetry(() => import('./components/VandeMataramNotationView').then(m => ({ default: m.VandeMataramNotationView })));
const MohMohKeDhaageNotationView = lazyWithRetry(() => import('./components/MohMohKeDhaageNotationView').then(m => ({ default: m.MohMohKeDhaageNotationView })));
const TwinkleTwinkleLittleStarNotationView = lazyWithRetry(() => import('./components/TwinkleTwinkleLittleStarNotationView').then(m => ({ default: m.TwinkleTwinkleLittleStarNotationView })));
const HedwigsThemeNotationView = lazyWithRetry(() => import('./components/HedwigsThemeNotationView').then(m => ({ default: m.HedwigsThemeNotationView })));
const KrishnaThemeOmgNotationView = lazyWithRetry(() => import('./components/KrishnaThemeOmgNotationView').then(m => ({ default: m.KrishnaThemeOmgNotationView })));
const KesariyaNotationView = lazyWithRetry(() => import('./components/KesariyaNotationView').then(m => ({ default: m.KesariyaNotationView })));
const JeeneLagaHoonNotationView = lazyWithRetry(() => import('./components/JeeneLagaHoonNotationView').then(m => ({ default: m.JeeneLagaHoonNotationView })));
const AyeMereWatanKeLogonNotationView = lazyWithRetry(() => import('./components/AyeMereWatanKeLogonNotationView').then(m => ({ default: m.AyeMereWatanKeLogonNotationView })));
const SaareJahanSeAchhaNotationView = lazyWithRetry(() => import('./components/SaareJahanSeAchhaNotationView').then(m => ({ default: m.SaareJahanSeAchhaNotationView })));
const AlankarsStoreView = lazyWithRetry(() => import('./components/AlankarsStoreView').then(m => ({ default: m.AlankarsStoreView })));
const PrivacyPolicyView = lazyWithRetry(() => import('./components/PrivacyPolicyView'));
const TermsOfServiceView = lazyWithRetry(() => import('./components/TermsOfServiceView'));
const CopyrightPolicyView = lazyWithRetry(() => import('./components/CopyrightPolicyView'));
const NotFoundView = lazyWithRetry(() => import('./components/NotFoundView'));
const CommunityFeedView = lazyWithRetry(() => import('./components/CommunityFeedView').then(m => ({ default: m.CommunityFeedView })));
import HomepageOverview from './components/HomepageOverview';

const ViewFallbackLoader = () => (
  <div className="w-full min-h-[350px] space-y-6 py-6 px-2 animate-pulse" id="view-fallback-skeleton">
    <div className="bg-white/80 rounded-3xl p-6 sm:p-8 border border-amber-200/60 shadow-xs space-y-4">
      <div className="h-8 bg-amber-200/70 rounded-xl w-2/3 max-w-sm"></div>
      <div className="h-4 bg-amber-100/80 rounded-lg w-full max-w-lg"></div>
      <div className="h-4 bg-amber-100/60 rounded-lg w-5/6 max-w-md"></div>
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <div className="h-40 bg-white/70 rounded-2xl border border-amber-100/70 p-5 space-y-3">
        <div className="h-5 bg-amber-200/60 rounded-md w-1/2"></div>
        <div className="h-3 bg-amber-100/60 rounded-md w-full"></div>
        <div className="h-3 bg-amber-100/40 rounded-md w-3/4"></div>
      </div>
      <div className="h-40 bg-white/70 rounded-2xl border border-amber-100/70 p-5 space-y-3">
        <div className="h-5 bg-amber-200/60 rounded-md w-1/2"></div>
        <div className="h-3 bg-amber-100/60 rounded-md w-full"></div>
        <div className="h-3 bg-amber-100/40 rounded-md w-3/4"></div>
      </div>
      <div className="h-40 bg-white/70 rounded-2xl border border-amber-100/70 p-5 space-y-3 hidden sm:block">
        <div className="h-5 bg-amber-200/60 rounded-md w-1/2"></div>
        <div className="h-3 bg-amber-100/60 rounded-md w-full"></div>
        <div className="h-3 bg-amber-100/40 rounded-md w-3/4"></div>
      </div>
    </div>
  </div>
);

const SidebarFallbackLoader = () => (
  <div className="bg-white/90 rounded-2xl p-5 border border-amber-200/60 shadow-2xs animate-pulse space-y-4 min-h-[420px]">
    <div className="h-5 bg-amber-200/60 rounded-md w-1/2"></div>
    <div className="h-3 bg-amber-100/80 rounded-md w-3/4"></div>
    <div className="space-y-3 pt-3">
      {[1, 2, 3, 4].map((n) => (
        <div key={n} className="h-14 bg-amber-50/80 rounded-xl border border-amber-100/80"></div>
      ))}
    </div>
  </div>
);

// Icons
import { 
  Search, Plus, HelpCircle, Compass, ChevronDown, Bot,
  BookOpen, Video, Info, ArrowUpRight, Music, Filter, CheckCircle2, MessageSquare, Bell, X, Wind, ShieldCheck, User, Users, Globe, ArrowLeft, Home
} from 'lucide-react';

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const [currentUser, setCurrentUserRaw] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem('flutesangam_user_profile');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const setCurrentUser = (user: UserProfile | null) => {
    setCurrentUserRaw(user);
    try {
      if (user) {
        // Only store non-sensitive visual UI data in localStorage
        const safeCachedProfile = {
          uid: user.uid,
          displayName: user.displayName,
          photoURL: user.photoURL,
          username: user.username,
          level: user.level,
          status: user.status,
          bio: user.bio,
          location: user.location,
          bansuriType: user.bansuriType
        };
        localStorage.setItem('flutesangam_user_profile', JSON.stringify(safeCachedProfile));
      } else {
        localStorage.removeItem('flutesangam_user_profile');
      }
    } catch (e) {
      console.warn('Error saving cached profile:', e);
    }
  };
  const [posts, setPosts] = useState<Post[]>(STATIC_INITIAL_POSTS);
  const [loading, setLoading] = useState(false);
  const [hasMorePosts, setHasMorePosts] = useState(false);
  const [loadingMorePosts, setLoadingMorePosts] = useState(false);
  const postsLastDocRef = useRef<QueryDocumentSnapshot<DocumentData> | null>(null);
  const postsFetchedAtRef = useRef<number>(0);
  
  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [activeRagaFilter, setActiveRagaFilter] = useState<string | null>(null);
  const [visiblePostsCount, setVisiblePostsCount] = useState<number>(10);

  useEffect(() => {
    setVisiblePostsCount(10);
  }, [searchQuery, activeCategory, activeRagaFilter]);
  
  // Active Tab for mobile (Feed vs Raga Sadhana vs Quick Tips vs Chats)
  // const [mobileTab, setMobileTab] = useState<'feed' | 'ragas' | 'chats' | 'tips'>('feed');

  // Modals state
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [createPostModalOpen, setCreatePostModalOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [activeSharePost, setActiveSharePost] = useState<Post | null>(null);
  const [isChatbotOpen, setIsChatbotOpen] = useState(false);
  const [chatbotActivated, setChatbotActivated] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isChatbotSuppressedForMobileNav, setIsChatbotSuppressedForMobileNav] = useState(false);

  // Suppress chatbot mounting for 400ms after mobile nav closes to prevent ghost clicks
  useEffect(() => {
    if (isMobileMenuOpen) {
      setIsChatbotSuppressedForMobileNav(true);
    } else {
      const timer = setTimeout(() => {
        setIsChatbotSuppressedForMobileNav(false);
      }, 400);
      return () => clearTimeout(timer);
    }
  }, [isMobileMenuOpen]);

  // Helper to determine initial view synchronously without flash
  const getInitialViewFromPathname = (path: string): AppView => {
    let cleanPath = (path || '').trim().split('?')[0].split('#')[0];
    if (cleanPath.length > 1 && cleanPath.endsWith('/')) {
      cleanPath = cleanPath.slice(0, -1);
    }
    if (cleanPath === '' || cleanPath === '/') return 'home';
    if (cleanPath === '/community' || cleanPath === '/feed') return 'community';
    if (cleanPath === '/privacy' || cleanPath === '/privacy-policy') return 'privacy_policy';
    if (cleanPath === '/terms' || cleanPath === '/terms-of-service') return 'terms_of_service';
    if (cleanPath === '/faq' || cleanPath.startsWith('/faq/')) return 'flute_faq';
    if (cleanPath === '/learn/how-to-read-bansuri-notation' || cleanPath === '/how-to-read-bansuri-notation') return 'how_to_read_bansuri_notation';
    if (cleanPath === '/learn/ma-to-pa-transition-on-flute') return 'learn_ma_to_pa';
    if (cleanPath === '/learn/alankaras' || cleanPath.startsWith('/learn/alankaras/')) return 'learn_alankaras';
    if (cleanPath === '/practice' || cleanPath === '/learn/daily-practice-guide' || cleanPath === '/learn/daily-practice') return 'learn_daily_practice';
    if (cleanPath === '/ragas' || cleanPath === '/learn/raagas') return 'learn_raagas';
    if (cleanPath === '/notations/hothon-se-chhu-lo-tum-flute-notes' || cleanPath === '/notations/hothon-se-chhoo-lo-tum-flute-notes') return 'notation_hothon_se_chhoo_lo_tum';
    if (cleanPath === '/notations/krrish-theme-flute-notes') return 'notation_krrish_theme';
    if (cleanPath === '/notations/enchanting-flute-krishna-aur-kans-flute-notes') return 'notation_enchanting_flute_krishna_aur_kans';
    if (cleanPath === '/notations/lag-ja-gale-flute-notes') return 'notation_lag_ja_gale';
    if (cleanPath === '/notations/chhu-kar-mere-mann-ko-flute-notes') return 'notation_chhu_kar_mere_mann_ko';
    if (cleanPath === '/notations/tujhe-dekha-to-flute-notes') return 'notation_tujhe_dekha_to';
    if (cleanPath === '/notations/yeh-shaam-mastani-flute-notes') return 'notation_yeh_shaam_mastani';
    if (cleanPath === '/notations/hero-1983-flute-theme-notes') return 'notation_hero_1983_flute_theme';
    if (cleanPath === '/notations/bombay-theme-flute-notes') return 'notation_bombay_theme';
    if (cleanPath === '/notations/zara-zara-flute-notes') return 'notation_zara_zara';
    if (cleanPath === '/notations/pehla-nasha-flute-notes') return 'notation_pehla_nasha';
    if (cleanPath === '/notations/we-wish-you-a-merry-christmas-flute-notes') return 'notation_we_wish_you_a_merry_christmas';
    if (cleanPath === '/notations/pal-pal-dil-ke-paas-flute-notes') return 'notation_pal_pal_dil_ke_paas';
    if (cleanPath === '/notations/ek-pyar-ka-nagma-hai-flute-notes') return 'notation_ek_pyar_ka_nagma_hai';
    if (cleanPath === '/notations/khairiyat-flute-notes') return 'notation_khairiyat';
    if (cleanPath === '/notations/vande-mataram-flute-notes') return 'notation_vande_mataram';
    if (cleanPath === '/notations/moh-moh-ke-dhaage-flute-notes') return 'notation_moh_moh_ke_dhaage';
    if (cleanPath === '/notations/twinkle-twinkle-little-star-flute-notes') return 'notation_twinkle_twinkle_little_star';
    if (cleanPath === '/notations/hedwigs-theme-flute-notes') return 'notation_hedwigs_theme';
    if (cleanPath === '/notations/krishna-theme-flute-notes') return 'notation_krishna_theme';
    if (cleanPath === '/notations/kesariya-flute-notes') return 'notation_kesariya';
    if (cleanPath === '/notations/jeene-laga-hoon-flute-notes') return 'notation_jeene_laga_hoon';
    if (cleanPath === '/notations/aye-mere-watan-ke-logon-flute-notes') return 'notation_aye_mere_watan_ke_logon';
    if (cleanPath === '/notations/saare-jahan-se-achha-flute-notes') return 'notation_saare_jahan_se_achha';
    if (cleanPath === '/store/100_alankars-pdf') return 'store_alankars_pdf';
    if (cleanPath.startsWith('/post/')) return 'post-detail';
    if (cleanPath.startsWith('/profile/')) return 'user-profile';
    
    // Raag aliases: /learn/raga-<name>, /raag/<name>, /raag-<name>
    let raagSlug = '';
    if (cleanPath.startsWith('/learn/raga-')) {
      raagSlug = cleanPath.replace('/learn/raga-', '');
    } else if (cleanPath.startsWith('/raag/')) {
      raagSlug = cleanPath.replace('/raag/', '');
    } else if (cleanPath.startsWith('/raag-')) {
      raagSlug = cleanPath.replace('/raag-', '');
    }
    if (raagSlug) {
      const normalizedViewKey = `raga_${raagSlug.replace(/-/g, '_')}` as AppView;
      if (VIEW_URLS[normalizedViewKey]) {
        return normalizedViewKey;
      }
    }

    if (cleanPath === '/tools/3d-flute') {
      return 'flute_3d';
    }

    const matchingView = Object.keys(VIEW_URLS).find(v => VIEW_URLS[v as AppView] === cleanPath) as AppView;
    return matchingView || (cleanPath === '/' ? 'home' : 'not_found');
  };

  // View Management
  const [currentView, setCurrentView] = useState<AppView>(() => {
    if (typeof window !== 'undefined' && window.location) {
      return getInitialViewFromPathname(window.location.pathname);
    }
    return 'home';
  });
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [selectedProfileUserId, setSelectedProfileUserId] = useState<string | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const currentViewRef = useRef<AppView>(currentView);
  const senderProfileCacheRef = useRef<Map<string, UserProfile>>(new Map());
  const notificationTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    currentViewRef.current = currentView;
  }, [currentView]);
  const [chatTargetUser, setChatTargetUser] = useState<{
    uid: string;
    displayName: string;
    username?: string;
    photoURL?: string;
  } | null>(null);

  // Post editing state
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [isNavbarEditingProfile, setIsNavbarEditingProfile] = useState(false);
  const [selectedImageUrl, setSelectedImageUrl] = useState<string | null>(null);

  // Dynamic SEO Title & Meta Description Management
  useEffect(() => {
    let title = 'FluteSangam | Learn Flute, Bansuri & Connect with Flutists';
    let description = 'Learn flute online with lessons, songs, ragas, techniques, practice guides, interactive tools, and Sargam notations for bamboo flute enthusiasts.';

    switch (currentView) {
      case 'community':
        title = 'Flute Community & Practice Discussions | FluteSangam';
        description = 'Connect with flute and bansuri players worldwide. Share practice recordings, ask questions, discuss flute playing and classical ragas, and receive feedback.';
        break;
      case 'chats':
        title = 'Direct Messages & Chat | FluteSangam Community';
        description = 'FluteSangam Direct Messages & Chat: Connect with Indian flute and bansuri flutists, ask questions, exchange guidance, and collaborate on classical ragas.';
        break;
      case 'learn_dashboard':
        title = 'Flute Learning Hub & Lessons | FluteSangam';
        description = 'Comprehensive step-by-step learning modules for Indian Bamboo Flute (Bansuri): posture, embouchure, alankaras, raga guides, daily Swar Sadhana routines, and fingering charts.';
        break;
      case 'learn_intro':
        title = 'Bansuri Flute Guide | History, Types & Basics';
        description = 'Learn about the bansuri flute, its history, types, finger holes, Indian classical music traditions and how the bamboo flute developed into a concert instrument.';
        break;
      case 'learn_basics':
        title = 'Bansuri Basics & Holding Technique | FluteSangam';
        description = 'Learn correct finger positioning, posture, embouchure hole alignment, and air pressure control on the bansuri.';
        break;
      case 'learn_choose_flute':
        title = 'Best Bansuri Scale for Beginners | Flute Scale Guide';
        description = 'Wondering which bansuri scale is best for beginners? Learn how to choose the right flute scale, size, finger reach, and material for comfortable playing.';
        break;
      case 'learn_fingering_chart':
        title = 'Bansuri Fingering Chart: Sa Re Ga Ma for 6-Hole Flute';
        description = 'Learn Sa Re Ga Ma finger positions with our interactive 6-hole bansuri fingering chart, including shuddh, komal and tivra swars across octaves.';
        break;
      case 'learn_tuner':
        title = 'Online Bansuri Pitch Tuner | FluteSangam';
        description = 'FluteSangam Online Bansuri Pitch Tuner: Tune your Indian bamboo flute accurately with real-time frequency detection and precision cent measurement.';
        break;
      case 'learn_alankaras':
        if (location.pathname.includes('/learn/alankaras/intermediate')) {
          title = 'Intermediate Bansuri Alankar Exercises (20 Swara Paltas) | FluteSangam';
          description = 'Master 20 intermediate bansuri alankars (sargam paltas) on Indian bamboo flute. Practice vakra cross-steps, double-skips, komal swaras, half-hole fingerings, speed variations, and rhythmic laya drills.';
        } else if (location.pathname.includes('/learn/alankaras/advanced')) {
          title = 'Advanced Bansuri Alankar Exercises (20 Master Paltas) | FluteSangam';
          description = 'Master 20 advanced bansuri alankars (master paltas) on Indian bamboo flute. Practice fast drut taan sprints, khatka-murki ornaments, gamak oscillations, 3-octave leaps, and jhala speed drills.';
        } else if (location.pathname.includes('/learn/alankaras/beginner')) {
          title = 'Beginner Bansuri Alankar Exercises (20 Sargam Paltas) | FluteSangam';
          description = 'Master 20 beginner bansuri alankars (sargam paltas) on Indian bamboo flute. Practice fundamental Sa Re Ga Ma notes, double swaras, 3 & 4 note patterns, metronome timing, and finger agility.';
        } else {
          title = 'Bansuri Alankar Practice Vault: 60 Sargam Paltas & Exercises | FluteSangam';
          description = 'Explore 60 complete bansuri alankars (paltas) for Indian bamboo flute across Beginner, Intermediate & Advanced levels. Features audio playback, swara notations, and interactive metronome.';
        }
        break;
      case 'learn_daily_practice':
        title = 'Daily Flute Practice Routine: Step-by-Step Bansuri Riyaz Guide';
        description = 'Follow a structured daily flute and bansuri practice routine for breath control, long notes, tone, fingering, alankars, rhythm and musical expression.';
        break;
      case 'learn_scales_octaves':
        title = 'Bansuri Scales & Octaves Explained | FluteSangam';
        description = 'Understanding Mandra (Lower), Madhya (Middle), and Tara (Higher) Saptaks on the Indian bamboo flute, scale conversions, and pitch keys.';
        break;
      case 'learn_common_mistakes':
        title = '15 Common Bansuri Mistakes & How to Fix Them | FluteSangam';
        description = 'Avoid common flute playing pitfalls: airy sound, pitch sharpness, flat notes, finger leaks, shoulder tension, and improper embouchure.';
        break;
      case 'learn_ma_to_pa':
        title = 'Ma to Pa Transition on Flute | Tips & Exercises';
        description = "Struggling with the Ma to Pa transition on flute? Learn finger placement, grip, breath control and practical Alankar exercises to play Ma and Pa smoothly on Bansuri.";
        break;
      case 'flute_faq':
        title = 'Flute FAQ | Common Questions & Answers for Flute Learners | FluteSangam';
        description = 'Find answers to common flute questions about learning, practice, bamboo flutes, raagas, breathing, maintenance, and more. Explore the FluteSangam FAQ for helpful guidance.';
        break;
      case 'note_key_converter':
        title = 'Flute Note & Key Converter | Swara to Western Notes | FluteSangam';
        description = 'Convert Indian flute swaras to Western notes, translate Western notes to swaras, and explore note relationships across different flute keys with FluteSangam’s interactive converter.';
        break;
      case 'flute_note_detector':
        title = 'Flute Note Detector – Live Notes & Pitch | FluteSangam';
        description = 'Play your flute or bansuri and see every note live in order—Sargam, Western notes, octave, and frequency (Hz). Free online tool using your mic.';
        break;
      case 'flute_3d':
        title = '3D Bansuri Player Online | Sargam Notes';
        description = 'Play Sargam notes with an interactive 3D Bansuri Player. Enter Sa Re Ga Ma sequences and watch the corresponding flute finger positions to practise alankars, ragas and songs.';
        break;
      case 'tanpura':
        title = 'Online Tanpura for Riyaz & Flute | FluteSangam';
        description = "Use FluteSangam's online Tanpura for your daily flute and bansuri practice. Play a steady drone to master your sargam, alankars, and ragas.";
        break;
      case 'metronome':
        title = 'Online Metronome for Flute, Bansuri & Riyaz | FluteSangam';
        description = 'Free online metronome for flute and bansuri practice (40–240 BPM). Set 1–12 beats, Sam accents, muted rests, Taal cycles, and Dugun/Chaugun speed for riyaz.';
        break;
      case 'riyaz_studio':
        title = 'Online Tabla Player: Teentaal, Keherwa & More | FluteSangam';
        description = 'Free online tabla loop player with real sound for bansuri & vocal riyaz. 8 taals (Teentaal, Keherwa, Dadra, Rupak, Ektaal), 12 Sa scales & 30-300 BPM.';
        break;
      case 'find_song_scale':
        title = 'How to Find the Scale or Key of a Song on Flute | FluteSangam';
        description = 'Learn how to find the scale or key of any song on flute, identify the tonic or Sa, test the melody, and choose a comfortable flute for playing by ear.';
        break;
      case 'how_to_read_bansuri_notation':
        title = 'How to Read Bansuri Notation | Beginner Guide';
        description = 'Learn how to read bansuri notation step by step, including Sargam symbols, Komal and Tivra swaras, octaves, rhythm and basic ornaments.';
        break;
      case 'alankar_generator':
        title = 'Interactive Alankar Pattern Generator | FluteSangam';
        description = 'Generate custom Alankar swar patterns in any scale, tempo, or rhythmic structure for bansuri finger practice.';
        break;
      case 'learn_raagas':
        title = 'Hindustani Classical Raaga Guides for Bansuri | FluteSangam';
        description = 'Explore comprehensive Raaga guides for Indian flute: Aaroh, Avaroh, Pakad, Vadi, Samvadi, time of day, and song compositions.';
        break;
      case 'raga_bhoopali':
        title = 'Raag Bhoopali — Notes, Aaroh, Avaroh, Pakad & Practice | FluteSangam';
        description = 'Master Raag Bhoopali on Indian Bamboo Flute (Bansuri): Audav-Audav pentatonic scale, Aaroh, Avaroh, Pakad, Vadi, Samvadi, and classical compositions.';
        break;
      case 'raga_durga':
        title = 'Raag Durga — Notes, Aaroh, Avaroh, Pakad & Practice | FluteSangam';
        description = 'Learn Raag Durga on Indian Bamboo Flute (Bansuri): Audav-Audav scale omitting Ga and Ni, Aaroh, Avaroh, Pakad, Vadi, Samvadi, and compositions.';
        break;
      case 'raga_yaman':
        title = 'Raag Yaman Flute Notes | Aroha, Avaroha & Alap';
        description = 'Learn Raag Yaman on flute with detailed notes, Aroha, Avaroha and Alap. Explore the important swaras, phrases and practice guidance for playing Raag Yaman.';
        break;
      case 'raga_hamsadhwani':
        title = 'Raag Hamsadhwani — Notes, Aaroh, Avaroh, Pakad & Practice | FluteSangam';
        description = 'Learn Raag Hamsadhwani on Indian Bamboo Flute (Bansuri): pentatonic scale with Shuddha Ga and Ni, Aaroh, Avaroh, Pakad, and flute compositions.';
        break;
      case 'raga_bilawal':
        title = 'Raag Bilawal — Notes, Aaroh, Avaroh, Pakad & Practice | FluteSangam';
        description = 'Learn Raag Bilawal on Indian Bamboo Flute (Bansuri): all Shuddha swaras, Bilawal Thaat, Aaroh, Avaroh, Pakad, Vadi, Samvadi, and compositions.';
        break;
      case 'raga_desh':
        title = 'Raag Desh — Notes, Aaroh, Avaroh, Pakad & Practice | FluteSangam';
        description = 'Master Raag Desh on Indian Bamboo Flute (Bansuri): Khamaj Thaat, Shuddha & Komal Ni usage, Aaroh, Avaroh, Pakad, and popular melodies.';
        break;
      case 'raga_kafi':
        title = 'Raag Kafi Notes for Flute | Aaroh, Avaroh & Pakad';
        description = 'Learn Raag Kafi notes for flute with Aaroh, Avaroh, Pakad, Komal Ga and Ni, Sargam notation, and practical alankars and flute exercises.';
        break;
      case 'raga_bageshree':
        title = 'Raag Bageshree — Notes, Aaroh, Avaroh, Pakad & Practice | FluteSangam';
        description = 'Master Raag Bageshree on Indian Bamboo Flute (Bansuri): midnight beauty, Komal Ga & Ni, Audav-Sampurna scale, Aaroh, Avaroh, Pakad, and compositions.';
        break;
      case 'raga_bhimpalasi':
        title = 'Raag Bhimpalasi — Notes, Aaroh, Avaroh, Pakad & Practice | FluteSangam';
        description = 'Learn Raag Bhimpalasi on Indian Bamboo Flute (Bansuri): afternoon Raag, Komal Ga & Ni, Audav-Sampurna scale, Aaroh, Avaroh, Pakad, and gat compositions.';
        break;
      case 'raga_brindavani_sarang':
        title = 'Raag Brindavani Sarang — Notes, Aaroh, Avaroh, Pakad & Practice | FluteSangam';
        description = 'Master Raag Brindavani Sarang on Indian Bamboo Flute (Bansuri): Audav-Audav scale, Kafi Thaat, Aaroh, Avaroh, Pakad, and classical gat compositions.';
        break;
      case 'raga_khamaj':
        title = 'Raag Khamaj Notes | Aaroh, Avaroh & Pakad for Flute';
        description = 'Learn Raag Khamaj with detailed notes, Aaroh, Avaroh, Pakad and flute practice guidance. Explore the Khamaj scale, important phrases and notes for playing.';
        break;
      case 'raga_bhairav':
        title = 'Raag Bhairav — Notes, Aaroh, Avaroh, Pakad & Practice | FluteSangam';
        description = 'Master Raag Bhairav on Indian Bamboo Flute (Bansuri): morning Raag, Komal Re & Dha, Bhairav Thaat, Aaroh, Avaroh, Pakad, and devotional compositions.';
        break;
      case 'raga_bihag':
        title = 'Raag Bihag — Notes, Aaroh, Avaroh, Pakad & Practice | FluteSangam';
        description = 'Learn Raag Bihag on Indian Bamboo Flute (Bansuri): Bilawal Thaat, Shuddha & Tivra Ma usage, Aaroh, Avaroh, Pakad, and night compositions.';
        break;
      case 'raga_malkauns':
        title = 'Raag Malkauns — Notes, Aaroh, Avaroh, Pakad & Practice | FluteSangam';
        description = 'Master Raag Malkauns on Indian Bamboo Flute (Bansuri): deep midnight Raag, Komal Ga, Dha, Ni, Audav-Audav scale, Aaroh, Avaroh, Pakad, and compositions.';
        break;
      case 'raga_marwa':
        title = 'Raag Marwa — Notes, Aaroh, Avaroh, Pakad & Practice | FluteSangam';
        description = 'Learn Raag Marwa on Indian Bamboo Flute (Bansuri): sunset Raag, Komal Re & Tivra Ma, Marwa Thaat, Aaroh, Avaroh, Pakad, and classical gat compositions.';
        break;
      case 'raga_jog':
        title = 'Raag Jog — Notes, Aaroh, Avaroh, Pakad & Practice | FluteSangam';
        description = 'Master Raag Jog on Indian Bamboo Flute (Bansuri): meditative night Raag, dual Ga usage, Audav-Shadav scale, Aaroh, Avaroh, Pakad, and compositions.';
        break;
      case 'raga_todi':
        title = 'Raag Todi — Notes, Aaroh, Avaroh, Pakad & Practice | FluteSangam';
        description = 'Learn Raag Todi on Indian Bamboo Flute (Bansuri): morning Raag, Komal Re, Ga, Dha & Tivra Ma, Todi Thaat, Aaroh, Avaroh, Pakad, and classical compositions.';
        break;
      case 'raga_multani':
        title = 'Raag Multani — Notes, Aaroh, Avaroh, Pakad & Practice | FluteSangam';
        description = 'Learn Raag Multani with detailed notes, Aaroh, Avaroh, Pakad, characteristics, Aalap practice, flute tips, and an original FluteSangam learning piece.';
        break;
      case 'raga_pahadi':
        title = 'Raag Pahadi Notes for Flute | Aaroh, Avaroh & Pakad';
        description = 'Learn Raag Pahadi on flute with notes, Aaroh, Avaroh, Pakad, Sargam exercises, Aalap and an original practice piece. Explore its expressive folk-style melodies.';
        break;
      case 'raga_miyan_ki_malhar':
        title = 'Raag Miyan Ki Malhar — Notes, Aaroh, Avaroh, Pakad & Practice | FluteSangam';
        description = 'Master Raag Miyan Ki Malhar on Indian Bamboo Flute (Bansuri): rain Raag composed by Tansen, dual Ni & Komal Ga, Aaroh, Avaroh, Pakad, and compositions.';
        break;
      case 'raga_tilang':
        title = 'Raag Tilang — Notes, Aaroh, Avaroh, Pakad & Practice | FluteSangam';
        description = 'Learn Raag Tilang on Indian Bamboo Flute (Bansuri): Khamaj Thaat, Shuddha & Komal Ni, Aaroh, Avaroh, Pakad, practice drills, and original FluteSangam learning piece.';
        break;
      case 'raga_shivranjani':
        title = 'Raag Shivranjani — Notes, Aaroh, Avaroh, Pakad & Practice | FluteSangam';
        description = 'Learn Raag Shivranjani on Indian Bamboo Flute (Bansuri): Kafi Thaat, Komal Ga (g), Audav-Audav pentatonic scale, Aaroh, Avaroh, Pakad, practice drills, and original learning piece.';
        break;
      case 'raga_jaunpuri':
        title = 'Raag Jaunpuri — Notes, Aaroh, Avaroh, Pakad & Practice | FluteSangam';
        description = 'Learn Raag Jaunpuri on Indian Bamboo Flute (Bansuri): Asavari Thaat, Komal Ga, Dha, Ni, Aaroh, Avaroh, Pakad, practice drills, and original learning piece.';
        break;
      case 'notation_requests':
        title = 'Flute & Bansuri Song Notations: Easy Notes, Lyrics & Lessons';
        description = 'Explore FluteSangam’s flute and bansuri song notation library with song lyrics alongside Sargam notes, suggested flute scales, phrase breakdowns and practical playing tips.';
        break;
      case 'notation_happy_birthday':
        title = 'Happy Birthday Flute Notes: Easy Sargam & Western Notes';
        description = 'Play Happy Birthday on flute or bansuri with easy Sargam and Western notes, lyrics, octave guidance, breathing marks and beginner practice tips.';
        break;
      case 'notation_jingle_bells':
        title = 'Jingle Bells Flute Notes: Easy Sargam & Western Notes';
        description = 'Learn Jingle Bells on flute or bansuri with easy Sargam and Western notes for the chorus and verse, plus octave guidance and beginner practice tips.';
        break;
      case 'notation_titanic':
        title = 'Titanic Flute Notes: My Heart Will Go On Sargam & Western';
        description = 'Learn the Titanic theme My Heart Will Go On on flute or bansuri with easy Sargam and Western notes, octave guidance, breath marks and beginner tips.';
        break;
      case 'notation_tum_hi_ho':
        title = 'Tum Hi Ho Flute Notes: Easy Sargam for Bansuri';
        description = 'Learn the main melody of Tum Hi Ho on flute or bansuri with easy Sargam notation, octave guidance, phrase breakdowns and beginner tips.';
        break;
      case 'notation_kal_ho_naa_ho':
        title = 'Kal Ho Naa Ho Flute Notes | Sargam & Western Notes';
        description = 'Learn Kal Ho Naa Ho flute notes with Sargam and Western notation. Play the song melody on flute with clear notes for each section and helpful practice guidance.';
        break;
      case 'notation_achyutam_keshavam':
        title = 'Achyutam Keshavam Flute Notes: Easy Bansuri Sargam';
        description = 'Learn Achyutam Keshavam on flute or bansuri with easy Sargam notation, octave guidance, breath marks, phrase-by-phrase notes and beginner playing tips.';
        break;
      case 'notation_radha_krishna':
        title = 'Radha Krishna Flute Notes | Star Bharat Theme Tune';
        description = 'Learn to play the Radha Krishna flute tune from the Star Bharat TV serial with easy flute notes. Explore the melody in Sargam and Western notes on FluteSangam.';
        break;
      case 'notation_jana_gana_mana':
        title = 'Jana Gana Mana Flute Notes | India’s National Anthem';
        description = 'Learn to play Jana Gana Mana on flute with easy Sargam and flute notes. Explore the National Anthem of India with clear notation for flute practice.';
        break;
      case 'notation_mahabharat_krishna_theme':
        title = 'Mahabharat Krishna Flute Theme Notes | Sargam & Western';
        description = 'Learn Mahabharat Krishna Flute Theme notes with Sargam and Western notation. Master Star Plus Mahabharat flute tune with easy notes and playing tips.';
        break;
      case 'notation_shri_krishna_govind_hare_murari':
        title = 'Shri Krishna Govind Hare Murari Flute Notes | Sargam & Western';
        description = 'Learn Shri Krishna Govind Hare Murari flute notes with Sargam and Western notation. Master this peaceful Krishna bhajan on bansuri with easy notes and tips.';
        break;
      case 'notation_hothon_se_chhoo_lo_tum':
        title = 'Hothon Se Chhu Lo Tum Flute Notes | Sargam & Western';
        description = 'Learn Hothon Se Chhu Lo Tum flute notes with Sargam and Western notation. Practice Jagjit Singh’s timeless ghazal with easy flute notes and playing tips.';
        break;
      case 'notation_krrish_theme':
        title = 'Krrish Theme Flute Notes | Sargam & Western';
        description = 'Learn the Krrish theme tune on flute with Sargam and Western notes. Explore the iconic Bollywood melody with clear notation and practical flute-playing tips.';
        break;
      case 'notation_enchanting_flute_krishna_aur_kans':
        title = 'Enchanting Flute Krishna Aur Kans Flute Notes | Sargam';
        description = 'Learn Enchanting Flute from Krishna Aur Kans with Sargam and Western notes. Explore this beautiful Krishna-themed instrumental melody with flute notation and practical playing tips.';
        break;
      case 'notation_lag_ja_gale':
        title = 'Lag Ja Gale Flute Notes | Sargam & Western';
        description = "Learn Lag Ja Gale flute notes with Sargam and Western notation. Practice Lata Mangeshkar's timeless melody with octave markings and helpful flute-playing tips.";
        break;
      case 'notation_chhu_kar_mere_mann_ko':
        title = 'Chhu Kar Mere Mann Ko Flute Notes | Sargam & Western';
        description = "Learn Chhu Kar Mere Mann Ko flute notes with Sargam and Western notation. Play Kishore Kumar's evergreen melody from Yaarana with octave markings and helpful flute-playing tips.";
        break;
      case 'notation_tujhe_dekha_to':
        title = 'Tujhe Dekha To Flute Notes | Sargam & Western';
        description = 'Learn Tujhe Dekha To Yeh Jaana Sanam flute notes with Sargam and Western notation. Play this iconic DDLJ melody with octave markings and practical flute-playing tips.';
        break;
      case 'notation_yeh_shaam_mastani':
        title = 'Yeh Shaam Mastani Flute Notes | Sargam & Western';
        description = "Learn Yeh Shaam Mastani flute notes with Sargam and Western notation. Play Kishore Kumar's evergreen melody from Kati Patang with octave markings and practical flute-playing tips.";
        break;
      case 'notation_hero_1983_flute_theme':
        title = 'Hero Movie Flute Theme Notes | Sargam & Western';
        description = 'Learn the iconic Hero (1983) flute theme notes with Sargam and Western notation. Play the memorable Jackie Shroff movie melody with octave markings and practical bansuri tips.';
        break;
      case 'notation_bombay_theme':
        title = 'Bombay Theme Flute Notes | Sargam & Western';
        description = 'Learn to play the beautiful Bombay Theme by A.R. Rahman on flute. Explore easy bansuri notes and musical notation to practice this iconic melody.';
        break;
      case 'notation_zara_zara':
        title = 'Zara Zara Flute Notes | Sargam & Western Notation';
        description = "Learn Zara Zara flute notes from Rehnaa Hai Terre Dil Mein with Sargam and Western notation. Practice Bombay Jayashri's beautiful melody with octave markings and helpful flute-playing tips.";
        break;
      case 'notation_pehla_nasha':
        title = 'Pehla Nasha Flute Notes | Sargam & Western';
        description = 'Learn Pehla Nasha flute notes from Jo Jeeta Wohi Sikandar with Sargam and Western notation. Play this timeless romantic melody with octave markings and practical flute-playing tips.';
        break;
      case 'notation_we_wish_you_a_merry_christmas':
        title = 'We Wish You a Merry Christmas Flute Notes | Sargam & Western';
        description = 'Learn We Wish You a Merry Christmas flute notes with Western letter notes and Indian Sargam notation. Play this popular Christmas carol on flute with octave markings and helpful practice tips.';
        break;
      case 'notation_pal_pal_dil_ke_paas':
        title = 'Pal Pal Dil Ke Paas Flute Notes | Sargam & Western';
        description = 'Learn Pal Pal Dil Ke Paas flute notes with Sargam and Western notation. Play Kishore Kumar\'s timeless romantic melody with octave markings and practical flute-playing tips.';
        break;
      case 'notation_ek_pyar_ka_nagma_hai':
        title = 'Ek Pyar Ka Nagma Hai Flute Notes | Sargam & Western';
        description = 'Learn Ek Pyar Ka Nagma Hai flute notes from Shor with Western letter notes and Indian Sargam notation. Play this timeless melody by Lata Mangeshkar and Mukesh with octave markings and practical flute-playing tips.';
        break;
      case 'notation_khairiyat':
        title = 'Khairiyat Flute Notes | Sargam & Western Notation';
        description = 'Learn Khairiyat flute notes from Chhichhore with Indian Sargam and Western letter notation. Play Arijit Singh\'s soulful melody with octave markings and practical flute-playing tips.';
        break;
      case 'notation_vande_mataram':
        title = 'Vande Mataram Flute Notes | Sargam & Western';
        description = 'Learn Vande Mataram flute notes with Indian Sargam and Western letter notation. Play India\'s National Song on flute with octave markings and practical flute-playing tips.';
        break;
      case 'notation_moh_moh_ke_dhaage':
        title = 'Moh Moh Ke Dhaage Flute Notes | Sargam & Western';
        description = 'Learn Moh Moh Ke Dhaage flute notes from Dum Laga Ke Haisha with Indian Sargam and Western letter notation. Play this beautiful melody with octave markings and practical flute-playing tips.';
        break;
      case 'notation_twinkle_twinkle_little_star':
        title = 'Twinkle Twinkle Little Star Flute Notes | Easy Notes';
        description = 'Learn Twinkle Twinkle Little Star flute notes with easy Western letter notes and Indian Sargam notation. A simple beginner-friendly flute song with octave markings and practice tips.';
        break;
      case 'notation_hedwigs_theme':
        title = "Hedwig's Theme Flute Notes | Harry Potter";
        description = "Learn Hedwig's Theme flute notes from Harry Potter with Sargam and Western notation. Play John Williams' iconic magical melody with octave markings and practical flute-playing tips.";
        break;
      case 'notation_krishna_theme':
        title = 'Krishna Theme Flute Notes | OMG Movie';
        description = 'Learn Krishna Theme flute notes from OMG (Oh My God!) with Sargam and Western notation. Play the beautiful flute melody composed by Meet Bros Anjjan, with octave markings and practical playing tips.';
        break;
      case 'notation_kesariya':
        title = 'Kesariya Flute Notes | Sargam & Western';
        description = "Learn Kesariya flute notes from Brahmastra with Sargam and Western notation. Play Arijit Singh's popular melody with octave markings and practical flute-playing tips.";
        break;
      case 'notation_jeene_laga_hoon':
        title = 'Jeene Laga Hoon Flute Notes | Sargam & Western';
        description = "Learn Jeene Laga Hoon flute notes from Ramaiya Vastavaiya with Sargam and Western notation. Play Atif Aslam and Shreya Ghoshal's romantic melody with octave markings and practical flute-playing tips.";
        break;
      case 'notation_aye_mere_watan_ke_logon':
        title = 'Aye Mere Watan Ke Logon Flute Notes | Sargam';
        description = "Learn Aye Mere Watan Ke Logon flute notes with Sargam and Western notation. Play Lata Mangeshkar's iconic patriotic song with octave markings and practical flute-playing tips.";
        break;
      case 'notation_saare_jahan_se_achha':
        title = 'Saare Jahan Se Achha Flute Notes | Sargam & Western';
        description = 'Learn Saare Jahan Se Achha flute notes with Sargam and Western notation. Play this iconic patriotic melody with octave markings and practical flute and bansuri playing tips.';
        break;
      case 'store_alankars_pdf':
        title = '100 Bansuri Alankars PDF | FluteSangam';
        description = 'Download 100 Bansuri Alankars PDF (30 pages, 60 Beginner + 40 Intermediate), with 6-hole fingering chart, curriculum roadmap, riyaz tips, and 30-day practice log.';
        break;
      case 'community_members':
        title = 'Community Members | FluteSangam';
        description = 'Meet flutists, learners, and contributors in the global FluteSangam community.';
        break;
      case 'about_us':
        title = 'About FluteSangam - Mission, Editorial Standards & Community | FluteSangam';
        description = 'Learn about FluteSangam, founded by Aplut: our mission, editorial methodology, and open platform making Indian Bamboo Flute (Bansuri) education accessible worldwide.';
        break;
      case 'founder':
        title = "Founder's Story - Aplut | FluteSangam";
        description = 'Meet Aplut, founder of FluteSangam, software engineer (B.Tech CS) based in Jharkhand, India, learning the bansuri since 2020 and continuously practicing after starting his career in the IT industry.';
        break;
      case 'contact_us':
        title = 'Contact Us & Editorial Support | FluteSangam';
        description = 'Contact FluteSangam and founder Aplut at contact@flutesangam.com for bansuri learning questions, song Sargam notation requests, editorial corrections, or community collaboration.';
        break;
      case 'privacy_policy':
        title = 'Privacy Policy | FluteSangam';
        description = 'Privacy Policy for FluteSangam: data protection, security, user account safety, cookies, and privacy compliance for the global Indian flute community.';
        break;
      case 'terms_of_service':
        title = 'Terms of Service | FluteSangam';
        description = 'Terms of Service for FluteSangam: platform guidelines, community code of conduct, intellectual property, and user account terms.';
        break;
      case 'copyright_policy':
        title = 'Copyright Policy & DMCA Notice | FluteSangam';
        description = "Read FluteSangam's copyright policy and learn how copyright owners can report material, submit infringement concerns, and contact us.";
        break;
      case 'not_found':
        title = 'Page Not Found | FluteSangam';
        description = 'The requested page could not be found on FluteSangam.';
        break;
      case 'post-detail':
        if (selectedPost) {
          let pTitle = `${selectedPost.title} | FluteSangam`;
          if (pTitle.length > 58) {
            pTitle = pTitle.substring(0, 55) + '...';
          }
          title = pTitle;

          let rawDesc = selectedPost.description ? selectedPost.description.replace(/\s+/g, ' ').trim() : '';
          if (rawDesc.length < 151) {
            rawDesc = `FluteSangam post on "${selectedPost.title}" by ${selectedPost.authorName}: Read community discussions, audio recitals, and sargam notes from our Indian flute community.`;
          }
          if (rawDesc.length > 160) {
            rawDesc = rawDesc.substring(0, 157) + '...';
          }
          description = rawDesc;
        } else {
          title = 'Post Details & Discussions | FluteSangam';
          description = 'FluteSangam Post Details & Discussions: View community post details, audio recordings, raga performance feedback, song discussions, and member replies.';
        }
        break;
      case 'user-profile':
        title = 'Flutist Member Profile | FluteSangam';
        description = 'FluteSangam Flutist Member Profile: View flutist profile, bansuri scale preferences, skill level, bio, audio recordings, and community contributions.';
        break;
      default:
        break;
    }

    // Set Document Title
    document.title = title;

    // Determine Freshness Timestamps for current view
    let pubDate = '2026-07-26T00:00:00Z';
    let modDate = '2026-07-30T10:00:00Z';

    if (
      currentView.startsWith('notation_') ||
      currentView === 'notation_requests' ||
      currentView === 'home' ||
      currentView === 'community' ||
      currentView === 'about_us' ||
      currentView === 'founder' ||
      currentView === 'contact_us'
    ) {
      modDate = '2026-11-07T00:00:00Z';
    } else if (currentView === 'flute_note_detector') {
      modDate = '2026-12-23T00:00:00Z';
    } else if (currentView === 'flute_3d') {
      modDate = '2026-12-29T00:00:00Z';
    } else if (currentView.startsWith('raga_')) {
      modDate = '2026-11-13T00:00:00Z';
    } else if (currentView === 'learn_raagas' || currentView === 'learn_scales_octaves') {
      modDate = '2026-10-18T00:00:00Z';
    } else if (
      currentView === 'learn_basics' ||
      currentView === 'learn_choose_flute' ||
      currentView === 'learn_alankaras' ||
      currentView === 'how_to_read_bansuri_notation' ||
      currentView === 'note_key_converter' ||
      currentView === 'tanpura' ||
      currentView === 'metronome' ||
      currentView === 'riyaz_studio' ||
      currentView === 'learn_dashboard'
    ) {
      modDate = '2026-10-11T00:00:00Z';
    } else if (currentView === 'post-detail' && selectedPost) {
      if (selectedPost.createdAt) {
        pubDate = selectedPost.createdAt.toDate
          ? selectedPost.createdAt.toDate().toISOString()
          : new Date(selectedPost.createdAt).toISOString();
      }
      if (selectedPost.updatedAt) {
        modDate = selectedPost.updatedAt.toDate
          ? selectedPost.updatedAt.toDate().toISOString()
          : new Date(selectedPost.updatedAt).toISOString();
      } else {
        modDate = pubDate;
      }
    }

    // Helper to safely set or create meta tags
    const setMeta = (selector: string, attrName: string, attrVal: string, contentVal: string) => {
      let tag = document.querySelector(selector);
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(attrName, attrVal);
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', contentVal);
    };

    setMeta('meta[name="description"]', 'name', 'description', description);
    setMeta('meta[name="title"]', 'name', 'title', title);
    setMeta('meta[property="og:title"]', 'property', 'og:title', title);
    setMeta('meta[property="og:description"]', 'property', 'og:description', description);
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', title);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description);

    // Robots meta tag for search indexing vs 404/member/post thin content protection
    if (
      currentView === 'not_found' || 
      currentView === 'community' ||
      currentView === 'community_members' || 
      currentView === 'user-profile' || 
      currentView === 'chats' || 
      currentView === 'post-detail'
    ) {
      setMeta('meta[name="robots"]', 'name', 'robots', 'noindex, follow');
    } else {
      setMeta('meta[name="robots"]', 'name', 'robots', 'index, follow, max-image-preview:large');
    }
    
    // Explicit Freshness Meta Tags
    setMeta('meta[name="article:published_time"]', 'name', 'article:published_time', pubDate);
    setMeta('meta[name="article:modified_time"]', 'name', 'article:modified_time', modDate);
    setMeta('meta[property="og:updated_time"]', 'property', 'og:updated_time', modDate);

    // Track dynamic view navigation in Google Analytics & Microsoft Clarity
    if (typeof window !== 'undefined') {
      if ((window as any).gtag) {
        (window as any).gtag('config', 'G-X3ZN371N8X', {
          page_title: title,
          page_path: '/' + currentView,
        });
      }
      if ((window as any).clarity) {
        (window as any).clarity('set', 'view', currentView);
      }
    }

    // Dynamic JSON-LD Structured Data Graph for AI SEO & LLM Optimization
    let jsonLdScript = document.getElementById('dynamic-jsonld') as HTMLScriptElement | null;
    if (!jsonLdScript) {
      jsonLdScript = document.createElement('script');
      jsonLdScript.id = 'dynamic-jsonld';
      jsonLdScript.type = 'application/ld+json';
      document.head.appendChild(jsonLdScript);
    }

    const founderPersonSchema = {
      '@type': 'Person',
      '@id': 'https://flutesangam.com/founder#aplut',
      'name': 'Aplut',
      'jobTitle': 'Founder & Creator of FluteSangam',
      'image': 'https://flutesangam.com/founder_photo.jpeg',
      'email': 'contact@flutesangam.com',
      'url': 'https://flutesangam.com/founder',
      'alumniOf': {
        '@type': 'EducationalOrganization',
        'name': 'B.Tech in Computer Science'
      },
      'homeLocation': {
        '@type': 'Place',
        'name': 'Jharkhand, India',
        'address': {
          '@type': 'PostalAddress',
          'addressRegion': 'Jharkhand',
          'addressCountry': 'IN'
        }
      },
      'worksFor': {
        '@id': 'https://flutesangam.com/#organization'
      }
    };

    const organizationSchema = {
      '@type': 'Organization',
      '@id': 'https://flutesangam.com/#organization',
      'name': 'FluteSangam',
      'alternateName': 'Flute Sangam',
      'url': 'https://flutesangam.com/',
      'logo': 'https://flutesangam.com/flutesangam_icon_compressed.png',
      'email': 'contact@flutesangam.com',
      'founder': {
        '@id': 'https://flutesangam.com/founder#aplut'
      },
      'contactPoint': {
        '@type': 'ContactPoint',
        'email': 'contact@flutesangam.com',
        'contactType': 'customer support',
        'url': 'https://flutesangam.com/contact',
        'availableLanguage': ['English', 'Hindi']
      }
    };

    let breadcrumbItems = [
      { '@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': 'https://flutesangam.com/' }
    ];

    if (currentView === 'community') {
      breadcrumbItems.push({ '@type': 'ListItem', 'position': 2, 'name': 'Flute Community', 'item': 'https://flutesangam.com/community' });
    } else if (currentView === 'founder') {
      breadcrumbItems.push({ '@type': 'ListItem', 'position': 2, 'name': 'Founder Story (Aplut)', 'item': 'https://flutesangam.com/founder' });
    } else if (currentView === 'about_us') {
      breadcrumbItems.push({ '@type': 'ListItem', 'position': 2, 'name': 'About FluteSangam', 'item': 'https://flutesangam.com/about' });
    } else if (currentView === 'contact_us') {
      breadcrumbItems.push({ '@type': 'ListItem', 'position': 2, 'name': 'Contact FluteSangam', 'item': 'https://flutesangam.com/contact' });
    } else if (currentView === 'post-detail' && selectedPost) {
      breadcrumbItems.push({ '@type': 'ListItem', 'position': 2, 'name': 'Community', 'item': 'https://flutesangam.com/community' });
      breadcrumbItems.push({ '@type': 'ListItem', 'position': 3, 'name': selectedPost.title, 'item': `https://flutesangam.com/post/${selectedPost.id}` });
    } else if (currentView.startsWith('learn_')) {
      breadcrumbItems.push({ '@type': 'ListItem', 'position': 2, 'name': 'Learn', 'item': 'https://flutesangam.com/learn' });
      breadcrumbItems.push({ '@type': 'ListItem', 'position': 3, 'name': title, 'item': `https://flutesangam.com/learn#${currentView}` });
    } else if (currentView === 'learn_tuner') {
      breadcrumbItems.push({ '@type': 'ListItem', 'position': 2, 'name': 'Bansuri Tuner', 'item': 'https://flutesangam.com/tuner' });
    } else if (currentView === 'tanpura') {
      breadcrumbItems.push({ '@type': 'ListItem', 'position': 2, 'name': 'Online Tanpura Drone', 'item': 'https://flutesangam.com/tools/tanpura' });
    } else if (currentView === 'metronome') {
      breadcrumbItems.push({ '@type': 'ListItem', 'position': 2, 'name': 'Online Flute Metronome', 'item': 'https://flutesangam.com/tools/metronome' });
    } else if (currentView === 'riyaz_studio') {
      breadcrumbItems.push({ '@type': 'ListItem', 'position': 2, 'name': 'Online Tabla & Taal Loop Player', 'item': 'https://flutesangam.com/tools/tabla' });
    } else if (currentView === 'note_key_converter') {
      breadcrumbItems.push({ '@type': 'ListItem', 'position': 2, 'name': 'Flute Note & Key Converter', 'item': 'https://flutesangam.com/tools/flute-note-key-converter' });
    } else if (currentView === 'flute_note_detector') {
      breadcrumbItems.push({ '@type': 'ListItem', 'position': 2, 'name': 'Flute Note Detector', 'item': 'https://flutesangam.com/tools/flute-note-detector' });
    } else if (currentView === 'flute_3d') {
      breadcrumbItems.push({ '@type': 'ListItem', 'position': 2, 'name': '3D Bansuri Player', 'item': 'https://flutesangam.com/tools/3d-bansuri-player' });
    } else if (currentView === 'flute_faq') {
      breadcrumbItems.push({ '@type': 'ListItem', 'position': 2, 'name': 'Flute FAQ', 'item': 'https://flutesangam.com/faq' });
      if (location.pathname.startsWith('/faq/')) {
        breadcrumbItems.push({ '@type': 'ListItem', 'position': 3, 'name': title, 'item': `https://flutesangam.com${location.pathname}` });
      }
    }

    const breadcrumbSchema = {
      '@type': 'BreadcrumbList',
      'itemListElement': breadcrumbItems
    };

    let primarySchema: any = {
      '@context': 'https://schema.org',
      'inLanguage': 'en',
      'datePublished': pubDate,
      'dateModified': modDate,
    };

    if (currentView === 'post-detail' && selectedPost) {
      primarySchema['@type'] = 'DiscussionForumPosting';
      primarySchema['@id'] = `https://flutesangam.com/post/${selectedPost.id}#posting`;
      primarySchema['headline'] = title;
      primarySchema['description'] = description;
      primarySchema['author'] = {
        '@type': 'Person',
        'name': selectedPost.authorName
      };
      if (selectedPost.imageUrl) {
        primarySchema['image'] = selectedPost.imageUrl;
      }
    } else if (currentView === 'founder') {
      primarySchema['@type'] = 'ProfilePage';
      primarySchema['@id'] = 'https://flutesangam.com/founder#webpage';
      primarySchema['name'] = title;
      primarySchema['headline'] = title;
      primarySchema['description'] = description;
      primarySchema['mainEntity'] = { '@id': 'https://flutesangam.com/founder#aplut' };
    } else if (currentView === 'about_us') {
      primarySchema['@type'] = 'AboutPage';
      primarySchema['@id'] = 'https://flutesangam.com/about#webpage';
      primarySchema['name'] = title;
      primarySchema['headline'] = title;
      primarySchema['description'] = description;
      primarySchema['mainEntity'] = { '@id': 'https://flutesangam.com/#organization' };
    } else if (currentView === 'contact_us') {
      primarySchema['@type'] = 'ContactPage';
      primarySchema['@id'] = 'https://flutesangam.com/contact#webpage';
      primarySchema['name'] = title;
      primarySchema['headline'] = title;
      primarySchema['description'] = description;
      primarySchema['mainEntity'] = { '@id': 'https://flutesangam.com/#organization' };
    } else if (currentView.startsWith('learn_')) {
      primarySchema['@type'] = ['LearningResource', 'HowTo', 'Course'];
      primarySchema['@id'] = `https://flutesangam.com/learn#${currentView}`;
      primarySchema['name'] = title;
      primarySchema['headline'] = title;
      primarySchema['description'] = description;
      primarySchema['educationalLevel'] = 'Beginner to Advanced';
      primarySchema['learningResourceType'] = 'Music Lesson & Sargam Guide';
      primarySchema['provider'] = { '@id': 'https://flutesangam.com/#organization' };
      
      primarySchema['step'] = [
        {
          '@type': 'HowToStep',
          'name': 'Posture & Breathing',
          'text': 'Maintain correct spine posture and diaphragmatic breath control before blowing into the Bansuri.'
        },
        {
          '@type': 'HowToStep',
          'name': 'Finger Placement',
          'text': 'Cover tone holes using the pads of your fingers for airtight seals.'
        },
        {
          '@type': 'HowToStep',
          'name': 'Practice Alankaras',
          'text': 'Practice Sa-Re-Ga-Ma patterns consistently with a metronome to build tone stability.'
        }
      ];

      primarySchema['video'] = {
        '@type': 'VideoObject',
        'name': `${title} - Video Demonstration`,
        'description': `Visual and audio demonstration of ${title} on Indian Bamboo Flute (Bansuri).`,
        'thumbnailUrl': 'https://flutesangam.com/flutesangam_logo.png',
        'uploadDate': pubDate,
        'contentUrl': 'https://flutesangam.com/learn',
        'embedUrl': 'https://flutesangam.com/learn'
      };
    } else {
      primarySchema['@type'] = 'WebPage';
      primarySchema['@id'] = `https://flutesangam.com/#${currentView}`;
      primarySchema['headline'] = title;
      primarySchema['description'] = description;
      primarySchema['image'] = 'https://flutesangam.com/flutesangam_logo.png';
      primarySchema['about'] = {
        '@id': 'https://flutesangam.com/#organization'
      };
    }

    const graphData = {
      '@context': 'https://schema.org',
      '@graph': [
        organizationSchema,
        founderPersonSchema,
        breadcrumbSchema,
        primarySchema
      ]
    };

    jsonLdScript.textContent = JSON.stringify(graphData);
  }, [currentView, selectedPost, selectedProfileUserId]);

  // AdSense controller: exclude script, account tag, and auto-ads on non-content routes
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const pathname = window.location.pathname.toLowerCase();
    const isExcluded = 
      currentView === 'not_found' ||
      currentView === 'community' ||
      currentView === 'post-detail' ||
      currentView === 'community_members' ||
      currentView === 'user-profile' ||
      currentView === 'chats' ||
      currentView === 'contact_us' ||
      currentView === 'privacy_policy' ||
      currentView === 'terms_of_service' ||
      currentView === 'copyright_policy' ||
      pathname === '/community' ||
      pathname.startsWith('/community/') ||
      pathname === '/feed' ||
      pathname === '/post' ||
      pathname.startsWith('/post/') ||
      pathname.startsWith('/faq/') ||
      pathname === '/contact' ||
      pathname === '/privacy-policy' ||
      pathname === '/privacy' ||
      pathname === '/terms-of-service' ||
      pathname === '/terms' ||
      pathname === '/copyright-policy' ||
      pathname === '/members' ||
      pathname.startsWith('/members/') ||
      pathname === '/login' ||
      pathname.startsWith('/login/') ||
      pathname === '/signup' ||
      pathname.startsWith('/signup/') ||
      pathname === '/profile' ||
      pathname.startsWith('/profile/') ||
      pathname === '/settings' ||
      pathname.startsWith('/settings/') ||
      pathname === '/admin' ||
      pathname.startsWith('/admin/') ||
      pathname === '/404' ||
      pathname.startsWith('/404/');

    if (isExcluded) {
      // Remove AdSense script
      const adScript = document.querySelector('script[src*="adsbygoogle.js"]');
      if (adScript) {
        adScript.remove();
      }
      // Remove AdSense meta tag
      const adMeta = document.querySelector('meta[name="google-adsense-account"]');
      if (adMeta) {
        adMeta.remove();
      }
      // Remove Auto Ad insertions if dynamically injected
      const autoAds = document.querySelectorAll('.google-auto-placed, ins.adsbygoogle');
      autoAds.forEach(el => el.remove());
      return;
    }

    // On regular educational pages, ensure AdSense verification meta tag exists immediately
    let adMeta = document.querySelector('meta[name="google-adsense-account"]');
    if (!adMeta) {
      adMeta = document.createElement('meta');
      adMeta.setAttribute('name', 'google-adsense-account');
      adMeta.setAttribute('content', 'ca-pub-1813736970267098');
      document.head.appendChild(adMeta);
    }

    // If script is already present, nothing else to do
    if (document.querySelector('script[src*="adsbygoogle.js"]')) {
      return;
    }

    // Defer AdSense script loading until first user interaction or idle timeout to protect LCP/CLS
    let loaded = false;
    let fallbackTimer: number | null = null;
    const interactionEvents = ['touchstart', 'scroll', 'mousemove', 'click', 'keydown'];

    const loadAdSense = () => {
      if (loaded) return;
      loaded = true;
      cleanup();
      if (!hasAdvertisingConsent()) return;
      if (document.querySelector('script[src*="adsbygoogle.js"]')) return;
      const adScript = document.createElement('script');
      adScript.setAttribute('async', '');
      adScript.setAttribute('src', 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1813736970267098');
      adScript.setAttribute('crossorigin', 'anonymous');
      document.head.appendChild(adScript);
    };

    const cleanup = () => {
      interactionEvents.forEach(ev => window.removeEventListener(ev, loadAdSense));
      if (fallbackTimer !== null) {
        window.clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
    };

    interactionEvents.forEach(ev => window.addEventListener(ev, loadAdSense, { once: true, passive: true }));
    fallbackTimer = window.setTimeout(loadAdSense, 3000);

    return cleanup;
  }, [currentView]);


  // Sync URL with view
  useEffect(() => {
    const path = location.pathname;
    
    if (path.startsWith('/post/')) {
      const postId = path.split('/')[2];
      if (postId && (currentView !== 'post-detail' || selectedPost?.id !== postId)) {
        const foundPost = posts.find(p => p.id === postId);
        if (foundPost) {
          handleViewChange('post-detail', { postId, post: foundPost }, false);
        } else {
          import('./lib/db').then(({ getPost }) => getPost(postId)).then((fetchedPost) => {
            if (fetchedPost) {
              handleViewChange('post-detail', { postId, post: fetchedPost }, false);
            } else {
              handleViewChange('not_found', {}, false);
            }
          });
        }
      }
    } else if (path.startsWith('/profile/')) {
        const userId = path.split('/')[2];
        if (currentView !== 'user-profile' || selectedProfileUserId !== userId) {
            handleViewChange('user-profile', { userId }, false);
        }
    } else if (path === '/privacy' || path === '/privacy-policy') {
        if (currentView !== 'privacy_policy') {
            handleViewChange('privacy_policy', {}, false);
        }
    } else if (path === '/terms' || path === '/terms-of-service') {
        if (currentView !== 'terms_of_service') {
            handleViewChange('terms_of_service', {}, false);
        }
    } else if (path === '/faq/music-theory-and-tuning' || path === '/faq/music-theory-and-tuning/') {
        if (currentView !== 'flute_faq') {
            handleViewChange('flute_faq', {}, false);
        }
        navigate('/faq/music-theory', { replace: true });
    } else if (path === '/faq/flute-tuning-and-pitch' || path === '/faq/flute-tuning-and-pitch/') {
        if (currentView !== 'flute_faq') {
            handleViewChange('flute_faq', {}, false);
        }
        navigate('/faq/tuning-and-pitch', { replace: true });
    } else if (path === '/faq' || path.startsWith('/faq/')) {
        if (currentView !== 'flute_faq') {
            handleViewChange('flute_faq', {}, false);
        }
    } else if (path === '/learn/alankaras' || path.startsWith('/learn/alankaras/')) {
        if (currentView !== 'learn_alankaras') {
            handleViewChange('learn_alankaras', {}, false);
        }
    } else if (path === '/community' || path === '/community/' || path === '/feed') {
        if (currentView !== 'community') {
            handleViewChange('community', {}, false);
        }
    } else if (path === '/practice' || path === '/learn/daily-practice' || path === '/learn/daily-practice/') {
        if (currentView !== 'learn_daily_practice') {
            handleViewChange('learn_daily_practice', {}, false);
        }
        navigate('/learn/daily-practice-guide', { replace: true });
    } else if (path === '/ragas') {
        if (currentView !== 'learn_raagas') {
            handleViewChange('learn_raagas', {}, false);
        }
        navigate('/learn/raagas', { replace: true });
    } else {
        const matchingView = Object.keys(VIEW_URLS).find(v => VIEW_URLS[v as AppView] === path) as AppView;
        const targetView = matchingView || (path === '/' ? 'home' : 'not_found');
        if (targetView && currentView !== targetView) {
            handleViewChange(targetView, {}, false);
        }
    }
  }, [location.pathname, posts]);

  const handleViewChange = (
    view: AppView,
    stateExtra: any = {},
    push = true
  ) => {
    console.log(`handleViewChange called for view: ${view}`);
    
    // Navigate URL
    if (push) {
      let url = VIEW_URLS[view];
      if (view === 'post-detail' && stateExtra.postId) {
        url = `/post/${stateExtra.postId}`;
      } else if (view === 'user-profile' && stateExtra.userId) {
        url = `/profile/${stateExtra.userId}`;
      } else if (view === 'user-profile' && !stateExtra.userId && currentUser) {
        url = `/profile/${currentUser.uid}`;
      }
      if (url && location.pathname !== url) {
        navigate(url);
      }
    }

    setCurrentView(view);
    window.scrollTo(0, 0);

    if (
      view === 'community' || 
      view.startsWith('learn_') ||
      view.startsWith('raga_') ||
      view === 'community_members' ||
      view === 'about_us' ||
      view === 'founder' ||
      view === 'contact_us' ||
      view === 'notation_requests' ||
      view === 'not_found'
    ) {
      setSelectedPost(null);
      setSelectedProfileUserId(null);
    } else if (view === 'post-detail') {
      if (stateExtra.post) setSelectedPost(stateExtra.post);
    } else if (view === 'user-profile') {
      if (stateExtra.userId) {
        setSelectedProfileUserId(stateExtra.userId);
      } else if (currentUser) {
        setSelectedProfileUserId(currentUser.uid);
      }
    }
  };

  const handleGoBack = () => {
    if (window.history.state && typeof window.history.state.idx === 'number' && window.history.state.idx > 0) {
      navigate(-1);
    } else if (currentView.startsWith('learn_') || currentView.startsWith('raga_') || currentView === 'alankar_generator') {
      handleViewChange('learn_dashboard');
    } else {
      handleViewChange('community');
    }
  };

  // Incoming floating notification toast
  const [activeNotification, setActiveNotification] = useState<{
    id: string;
    senderName: string;
    senderPhoto?: string;
    text: string;
    chatId: string;
    targetUser: any;
  } | null>(null);

  const notifiedMessageIdsRef = useRef<Set<string>>(new Set());

  const handleOpenUserProfile = (userId: string) => {
    handleViewChange('user-profile', { userId });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSadhanaFeedClick = (e: React.MouseEvent) => {
    e.preventDefault();
    handleViewChange('community');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartChat = (targetUser: { uid: string; displayName: string; username?: string; photoURL?: string }) => {
    if (!currentUser) {
      setAuthModalOpen(true);
      return;
    }
    setChatTargetUser(targetUser);
    handleViewChange('chats');
  };

  // 1. Initial Auth check (loads immediately for returning logged-in users or community/auth routes;
  //    defers until interaction/idle for logged-out visitors on educational pages to keep LCP fast)
  const authInitStartedRef = useRef(false);
  const authUnsubscribeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const startAuthListener = async () => {
      if (authInitStartedRef.current) return;
      authInitStartedRef.current = true;

      try {
        const [{ onAuthStateChanged, signOut }, { auth, isAuthTransitionInProgress }, { getUserProfile, getUserProfileByEmail }] = await Promise.all([
          import('firebase/auth'),
          import('./lib/firebase'),
          import('./lib/db'),
        ]);

        authUnsubscribeRef.current = onAuthStateChanged(auth, async (firebaseUser) => {
          if (firebaseUser) {
            // Wait until active email signup/sign-in finishes saving the Firestore profile & sending verification
            if (isAuthTransitionInProgress()) {
              return;
            }
            // Enforce email verification check for password provider logins
            const isPasswordProvider = firebaseUser.providerData.some(p => p.providerId === 'password') || (!firebaseUser.providerData.length && !firebaseUser.emailVerified);
            if (isPasswordProvider && !firebaseUser.emailVerified) {
              await signOut(auth);
              try { localStorage.removeItem('fs_auth_hint'); } catch {}
              setCurrentUser(null);
              return;
            }

            let profile = await getUserProfile(firebaseUser.uid);
            if (!profile && firebaseUser.email) {
              profile = await getUserProfileByEmail(firebaseUser.email);
            }

            // If profile is not found immediately, retry to give AuthModal time to save custom user profile
            if (!profile) {
              for (let attempt = 0; attempt < 2; attempt++) {
                await new Promise(r => setTimeout(r, 600));
                profile = await getUserProfile(firebaseUser.uid);
                if (!profile && firebaseUser.email) {
                  profile = await getUserProfileByEmail(firebaseUser.email);
                }
                if (profile) break;
              }
            }

            if (profile && (profile.isDeleted || profile.status === 'deleted')) {
              await signOut(auth);
              try { localStorage.removeItem('fs_auth_hint'); } catch {}
              setCurrentUser(null);
              return;
            }
            if (profile) {
              try { localStorage.setItem('fs_auth_hint', '1'); } catch {}
              setCurrentUser({
                ...profile,
                email: profile.email || firebaseUser.email || ''
              });
            } else {
              await signOut(auth);
              try { localStorage.removeItem('fs_auth_hint'); } catch {}
              setCurrentUser(null);
            }
          } else {
            try { localStorage.removeItem('fs_auth_hint'); } catch {}
            setCurrentUser(null);
          }
        });
      } catch (err) {
        authInitStartedRef.current = false;
        console.warn("Auth initialization warning:", err);
      }
    };

    const hasStoredSession = () => {
      try {
        if (localStorage.getItem('fs_auth_hint') === '1') return true;
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key && key.startsWith('firebase:authUser:')) return true;
        }
      } catch {}
      return false;
    };

    const pathname = window.location.pathname.toLowerCase();
    const isCommunityOrAuthRoute =
      currentView === 'community' ||
      currentView === 'post-detail' ||
      currentView === 'community_members' ||
      currentView === 'user-profile' ||
      currentView === 'chats' ||
      pathname === '/community' ||
      pathname.startsWith('/post/') ||
      pathname.startsWith('/profile/') ||
      pathname === '/members' ||
      pathname === '/chats' ||
      pathname === '/login' ||
      pathname === '/signup';

    if (authModalOpen || isCommunityOrAuthRoute || hasStoredSession()) {
      void startAuthListener();
      return;
    }

    const interactionEvents = ['touchstart', 'scroll', 'mousemove', 'click', 'keydown'];
    let timerId: number | null = null;
    const triggerAuth = () => {
      cleanup();
      void startAuthListener();
    };
    const cleanup = () => {
      interactionEvents.forEach(ev => window.removeEventListener(ev, triggerAuth));
      if (timerId !== null) {
        window.clearTimeout(timerId);
        timerId = null;
      }
    };

    interactionEvents.forEach(ev => window.addEventListener(ev, triggerAuth, { once: true, passive: true }));
    timerId = window.setTimeout(triggerAuth, 3500);

    return cleanup;
  }, [currentView, authModalOpen]);

  useEffect(() => {
    return () => {
      if (authUnsubscribeRef.current) {
        authUnsubscribeRef.current();
        authUnsubscribeRef.current = null;
      }
    };
  }, []);

  // 1b. One-time cached paginated fetch for community posts (5-min cache avoids repeat reads on navigation)
  const POSTS_CACHE_TTL_MS = 5 * 60 * 1000;
  useEffect(() => {
    if (currentView !== 'community') return;
    if (postsFetchedAtRef.current > 0 && Date.now() - postsFetchedAtRef.current < POSTS_CACHE_TTL_MS) {
      return;
    }

    let isActive = true;
    setLoading(postsFetchedAtRef.current === 0);

    import('./lib/db')
      .then(({ getPostsPage, seedDatabaseIfEmpty }) =>
        getPostsPage(10, null).then(({ posts: loadedPosts, lastDoc, hasMore }) => {
          if (!isActive) return;
          postsFetchedAtRef.current = Date.now();
          postsLastDocRef.current = lastDoc;
          setHasMorePosts(hasMore);
          if (loadedPosts && loadedPosts.length > 0) {
            const mergedMap = new Map<string, Post>();
            for (const p of loadedPosts) {
              mergedMap.set(p.id, p);
            }
            for (const sp of STATIC_INITIAL_POSTS) {
              if (!mergedMap.has(sp.id)) {
                mergedMap.set(sp.id, sp);
              }
            }
            setPosts(Array.from(mergedMap.values()));
          } else {
            // Keep STATIC_INITIAL_POSTS visible and seed in background
            seedDatabaseIfEmpty().catch(() => {});
          }
        })
      )
      .catch((err) => {
        console.warn("Posts fetch warning:", err);
      })
      .finally(() => {
        if (isActive) setLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [currentView]);

  const handleLoadMorePosts = async () => {
    if (loadingMorePosts || !hasMorePosts || !postsLastDocRef.current) return;
    setLoadingMorePosts(true);
    try {
      const { getPostsPage } = await import('./lib/db');
      const { posts: nextPosts, lastDoc, hasMore } = await getPostsPage(10, postsLastDocRef.current);
      postsLastDocRef.current = lastDoc;
      setHasMorePosts(hasMore);
      if (nextPosts.length > 0) {
        setPosts((prev) => {
          const mergedMap = new Map<string, Post>();
          for (const p of prev) mergedMap.set(p.id, p);
          for (const p of nextPosts) mergedMap.set(p.id, p);
          return Array.from(mergedMap.values());
        });
        setVisiblePostsCount((prev) => prev + nextPosts.length);
      }
    } catch (err) {
      console.warn("Load more posts warning:", err);
    } finally {
      setLoadingMorePosts(false);
    }
  };

  // 2. Real-time unread message counts subscription (attached once per signed-in user)
  useEffect(() => {
    const uid = currentUser?.uid;
    if (!uid) {
      setUnreadCount(0);
      return;
    }

    let isActive = true;
    let unsubscribeUnread: (() => void) | undefined;

    import('./lib/db').then(({ subscribeToUnreadMessages, getUserProfile }) => {
      if (!isActive) return;

      // Subscribe to unread messages destined for the current user
      unsubscribeUnread = subscribeToUnreadMessages(uid, (unreadMsgs) => {
        setUnreadCount(unreadMsgs.length);

        // If we are currently in chats view, we don't want to show notifications/toasts
        if (currentViewRef.current === 'chats') {
          unreadMsgs.forEach(m => notifiedMessageIdsRef.current.add(m.id));
          return;
        }

        // Check if there is any new unread message that hasn't been notified yet
        const newUnread = unreadMsgs.find(m => !notifiedMessageIdsRef.current.has(m.id));
        if (!newUnread) return;

        // Mark it as notified immediately so duplicate snapshots never re-trigger
        notifiedMessageIdsRef.current.add(newUnread.id);

        const showToast = (sender?: UserProfile | null) => {
          if (!isActive || currentViewRef.current === 'chats') return;
          const senderName = sender?.displayName || "Fellow Flutist";
          const senderPhoto = sender?.photoURL || "https://api.dicebear.com/7.x/adventurer/svg?seed=Felix";

          setActiveNotification({
            id: newUnread.id,
            senderName,
            senderPhoto,
            text: newUnread.imageUrl ? "📷 Sent an image attachment" : newUnread.text,
            chatId: newUnread.chatId,
            targetUser: sender || { uid: newUnread.senderId, displayName: senderName, photoURL: senderPhoto }
          });

          if (notificationTimerRef.current) {
            clearTimeout(notificationTimerRef.current);
          }
          notificationTimerRef.current = setTimeout(() => {
            setActiveNotification(prev => prev?.id === newUnread.id ? null : prev);
          }, 5000);
        };

        // Look up sender profile from cache first, or fetch just that single document once
        const cachedSender = senderProfileCacheRef.current.get(newUnread.senderId);
        if (cachedSender) {
          showToast(cachedSender);
        } else {
          getUserProfile(newUnread.senderId)
            .then((profile) => {
              if (profile) {
                senderProfileCacheRef.current.set(newUnread.senderId, profile);
              }
              showToast(profile);
            })
            .catch(() => {
              showToast(null);
            });
        }
      });
    }).catch(() => {});

    return () => {
      isActive = false;
      if (unsubscribeUnread) unsubscribeUnread();
      if (notificationTimerRef.current) {
        clearTimeout(notificationTimerRef.current);
        notificationTimerRef.current = null;
      }
    };
  }, [currentUser?.uid]);

  // Filter posts based on search query, category, and raga filter
  const filteredPosts = posts.filter(post => {
    // Search match
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch = 
      post.title.toLowerCase().includes(searchLower) ||
      post.description.toLowerCase().includes(searchLower) ||
      (post.raga && post.raga.toLowerCase().includes(searchLower)) ||
      post.authorName.toLowerCase().includes(searchLower);

    // Category match
    const matchesCategory = activeCategory === 'All' || post.category === activeCategory;

    // Raga match
    const matchesRaga = !activeRagaFilter || post.raga === activeRagaFilter;

    return matchesSearch && matchesCategory && matchesRaga;
  });

  const handleSelectRagaDiscussion = (ragaName: string) => {
    if (activeRagaFilter === ragaName) {
      // Toggle off
      setActiveRagaFilter(null);
    } else {
      setActiveRagaFilter(ragaName);
      setActiveCategory('All'); // Reset category filter to show all discussions for that raga
    }
  };

  const handleOpenCreatePost = () => {
    if (!currentUser) {
      setAuthModalOpen(true);
    } else {
      setEditingPost(null);
      setCreatePostModalOpen(true);
    }
  };

  const handleOpenEditPost = (post: Post) => {
    if (!currentUser) {
      setAuthModalOpen(true);
    } else {
      setEditingPost(post);
      setCreatePostModalOpen(true);
    }
  };

  const handleOpenShare = (post: Post) => {
    setActiveSharePost(post);
    setShareModalOpen(true);
  };

  const handleDeletePost = async (postId: string) => {
    try {
      const { deletePost } = await import('./lib/db');
      await deletePost(postId);
      setPosts(prev => prev.filter(p => p.id !== postId));
    } catch (err) {
      console.error('Failed to delete post:', err);
    }
  };

  const handleAuthSuccess = (profile: UserProfile) => {
    try { localStorage.setItem('fs_auth_hint', '1'); } catch {}
    setCurrentUser(profile);
  };

  const handleSelectPostById = async (postId: string) => {
    let targetPost = posts.find(p => p.id === postId);
    if (!targetPost) {
      const { getPost } = await import('./lib/db');
      targetPost = (await getPost(postId)) || undefined;
    }
    if (targetPost) {
      handleViewChange('post-detail', { postId: targetPost.id, post: targetPost });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      alert('This post may have been removed or is no longer available.');
    }
  };

  return (
    <TipModalProvider>
      <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#fdfbf7] via-[#fff4e6] to-[#fdebd0] pb-24 md:pb-0" id="flutesangam-app-container">
      {/* Navbar Component */}
      <Navbar 
        currentUser={currentUser} 
        onOpenAuth={() => setAuthModalOpen(true)}
        onLogout={() => setCurrentUser(null)}
        onProfileUpdated={(updatedProfile) => setCurrentUser(updatedProfile)}
        currentView={currentView}
        onViewChange={(view) => handleViewChange(view)}
        unreadCount={unreadCount}
        onEditingProfile={setIsNavbarEditingProfile}
        onSelectPost={handleSelectPostById}
        onMobileMenuToggle={setIsMobileMenuOpen}
      />

      {/* Main Layout Area */}
      <main className="w-full max-w-(--breakpoint-2xl) mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 pt-3 sm:pt-6 flex-1 pb-24 md:pb-12 min-h-[75vh]" id="main-content-layout">
        <ErrorBoundary>
          <React.Suspense fallback={<ViewFallbackLoader />}>


        {currentView === 'user-profile' ? (
          (selectedProfileUserId || currentUser) ? (
            <UserProfileView
              userId={selectedProfileUserId || currentUser!.uid}
              currentUser={currentUser}
              onBack={() => handleViewChange('community', {}, true)}
              onStartChat={handleStartChat}
              onOpenAuth={() => setAuthModalOpen(true)}
            />
          ) : (
            <div className="flex flex-col items-center justify-center p-12 text-center bg-white rounded-3xl border border-bamboo-100 shadow-sm max-w-lg mx-auto space-y-3 my-8">
              <User className="w-12 h-12 text-amber-600 mb-1" />
              <h3 className="text-xl font-display font-bold text-bamboo-900">Musician Profile</h3>
              <p className="text-xs text-gray-600 max-w-xs mx-auto">Please sign in to view your profile and contributions.</p>
              <button 
                onClick={() => setAuthModalOpen(true)} 
                className="bg-bamboo-700 text-white px-6 py-2.5 rounded-xl text-xs font-bold hover:bg-bamboo-800 transition shadow-sm cursor-pointer"
              >
                Join / Sign In
              </button>
            </div>
          )
        ) : currentView === 'post-detail' ? (
          selectedPost ? (
            <PostDetailView
              post={posts.find(p => p.id === selectedPost.id) || selectedPost}
              currentUser={currentUser}
              autoFocusComment={window.history.state?.focusComment}
              onBack={() => handleViewChange('community', {}, true)}
              onOpenAuth={() => setAuthModalOpen(true)}
              onOpenShare={handleOpenShare}
              onStartChat={handleStartChat}
              onUserProfileClick={handleOpenUserProfile}
              onEditPost={handleOpenEditPost}
              onDeletePost={handleDeletePost}
              onOpenImage={(url) => setSelectedImageUrl(url)}
              onPostUpdated={(updatedPost) => {
                setPosts((prev) => prev.map((p) => (p.id === updatedPost.id ? updatedPost : p)));
                setSelectedPost((prev) => (prev && prev.id === updatedPost.id ? updatedPost : prev));
              }}
            />
          ) : (
            <div className="frosted-panel rounded-2xl p-12 text-center my-8 bg-white border border-bamboo-100 shadow-xs">
              <div className="w-10 h-10 border-4 border-bamboo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-sm font-semibold text-gray-500">Loading post details...</p>
            </div>
          )
        ) : currentView === 'learn_dashboard' ? (
          <LearnDashboard onViewChange={handleViewChange} />
        ) : currentView === 'learn_intro' ? (
          <LearnIntroView onViewChange={handleViewChange} />
        ) : currentView === 'learn_basics' ? (
          <LearnBasicsView onViewChange={handleViewChange} />
        ) : currentView === 'learn_fingering_chart' ? (
          <LearnFingeringChartView onViewChange={handleViewChange} />
        ) : currentView === 'learn_choose_flute' ? (
          <LearnChooseFluteView onViewChange={handleViewChange} />
        ) : currentView === 'learn_tuner' ? (
          <LearnTunerView onViewChange={handleViewChange} />
        ) : currentView === 'flute_note_detector' ? (
          <FluteNoteDetectorView onViewChange={handleViewChange} />
        ) : currentView === 'flute_3d' ? (
          <Bansuri3DPlayerView onNavigate={handleViewChange} />
        ) : currentView === 'tanpura' ? (
          <TanpuraDroneView onViewChange={handleViewChange} onBackToHomepage={() => handleViewChange('home')} />
        ) : currentView === 'metronome' ? (
          <MetronomeView onViewChange={handleViewChange} onBackToHomepage={() => handleViewChange('home')} />
        ) : currentView === 'riyaz_studio' ? (
          <RiyazStudio
            onBack={() => handleViewChange('home')}
            onOpenTanpura={() => handleViewChange('tanpura')}
          />
        ) : currentView === 'learn_alankaras' ? (
          <LearnAlankarasView onViewChange={handleViewChange} />
        ) : currentView === 'learn_daily_practice' ? (
          <DailyPracticeGuideView onViewChange={handleViewChange} />
        ) : currentView === 'learn_scales_octaves' ? (
          <LearnScalesOctavesView onViewChange={handleViewChange} />
        ) : currentView === 'learn_common_mistakes' ? (
          <CommonFluteMistakesView onViewChange={handleViewChange} />
        ) : currentView === 'learn_ma_to_pa' ? (
          <MaToPaTransitionView onViewChange={handleViewChange} />
        ) : currentView === 'flute_faq' ? (
          <FluteFaqView onViewChange={handleViewChange} />
        ) : currentView === 'note_key_converter' ? (
          <FluteNoteKeyConverterView onNavigate={handleViewChange} />
        ) : currentView === 'find_song_scale' ? (
          <HowToFindSongScaleView onViewChange={handleViewChange} />
        ) : currentView === 'how_to_read_bansuri_notation' ? (
          <HowToReadBansuriNotationView onViewChange={handleViewChange} />
        ) : currentView === 'alankar_generator' ? (
          <AlankarGeneratorView currentUser={currentUser} onViewChange={handleViewChange} />
        ) : currentView === 'learn_raagas' ? (
          <LearnRaagasView onViewChange={handleViewChange} />
        ) : currentView === 'raga_bhoopali' ? (
          <RagaBhoopaliView onViewChange={handleViewChange} />
        ) : currentView === 'raga_durga' ? (
          <RagaDurgaView onViewChange={handleViewChange} />
        ) : currentView === 'raga_yaman' ? (
          <RagaYamanView onViewChange={handleViewChange} />
        ) : currentView === 'raga_hamsadhwani' ? (
          <RagaHamsadhwaniView onViewChange={handleViewChange} />
        ) : currentView === 'raga_bilawal' ? (
          <RagaBilawalView onViewChange={handleViewChange} />
        ) : currentView === 'raga_desh' ? (
          <RagaDeshView onViewChange={handleViewChange} />
        ) : currentView === 'raga_kafi' ? (
          <RagaKafiView onViewChange={handleViewChange} />
        ) : currentView === 'raga_bageshree' ? (
          <RagaBageshreeView onViewChange={handleViewChange} />
        ) : currentView === 'raga_bhimpalasi' ? (
          <RagaBhimpalasiView onViewChange={handleViewChange} />
        ) : currentView === 'raga_brindavani_sarang' ? (
          <RagaBrindavaniSarangView onViewChange={handleViewChange} />
        ) : currentView === 'raga_khamaj' ? (
          <RagaKhamajView onViewChange={handleViewChange} />
        ) : currentView === 'raga_bhairav' ? (
          <RagaBhairavView onViewChange={handleViewChange} />
        ) : currentView === 'raga_bihag' ? (
          <RagaBihagView onViewChange={handleViewChange} />
        ) : currentView === 'raga_malkauns' ? (
          <RagaMalkaunsView onViewChange={handleViewChange} />
        ) : currentView === 'raga_marwa' ? (
          <RagaMarwaView onViewChange={handleViewChange} />
        ) : currentView === 'raga_jog' ? (
          <RagaJogView onViewChange={handleViewChange} />
        ) : currentView === 'raga_todi' ? (
          <RagaTodiView onViewChange={handleViewChange} />
        ) : currentView === 'raga_multani' ? (
          <RagaMultaniView onViewChange={handleViewChange} />
        ) : currentView === 'raga_pahadi' ? (
          <RagaPahadiView onViewChange={handleViewChange} />
        ) : currentView === 'raga_miyan_ki_malhar' ? (
          <RagaMiyanKiMalharView onViewChange={handleViewChange} />
        ) : currentView === 'raga_tilang' ? (
          <RagaTilangView onViewChange={handleViewChange} />
        ) : currentView === 'raga_shivranjani' ? (
          <RagaShivranjaniView onViewChange={handleViewChange} />
        ) : currentView === 'raga_jaunpuri' ? (
          <RagaJaunpuriView onViewChange={handleViewChange} />
        ) : currentView === 'about_us' ? (
          <AboutUsView onViewChange={handleViewChange} />
        ) : currentView === 'founder' ? (
          <FounderView onViewChange={handleViewChange} />
        ) : currentView === 'contact_us' ? (
          <ContactUsView onBackToHomepage={() => handleViewChange('home')} />
        ) : currentView === 'privacy_policy' ? (
          <PrivacyPolicyView onBackToHomepage={() => handleViewChange('home')} />
        ) : currentView === 'terms_of_service' ? (
          <TermsOfServiceView onBackToHomepage={() => handleViewChange('home')} />
        ) : currentView === 'copyright_policy' ? (
          <CopyrightPolicyView onBackToHomepage={() => handleViewChange('home')} />
        ) : currentView === 'not_found' ? (
          <NotFoundView 
            onViewChange={handleViewChange} 
            onSearchSubmit={(q) => {
              setSearchQuery(q);
              handleViewChange('community');
            }} 
          />
        ) : currentView === 'notation_requests' ? (
          <SongNotationsLibraryView 
            onViewChange={handleViewChange} 
            onNavigateToSong={(slug) => {
              if (slug === 'happy-birthday-flute-notes') {
                handleViewChange('notation_happy_birthday');
              } else if (slug === 'jingle-bells-flute-notes') {
                handleViewChange('notation_jingle_bells');
              } else if (slug === 'my-heart-will-go-on-flute-notes') {
                handleViewChange('notation_titanic');
              } else if (slug === 'tum-hi-ho-flute-notes') {
                handleViewChange('notation_tum_hi_ho');
              } else if (slug === 'kal-ho-naa-ho-flute-notes') {
                handleViewChange('notation_kal_ho_naa_ho');
              } else if (slug === 'achyutam-keshavam-flute-notes') {
                handleViewChange('notation_achyutam_keshavam');
              } else if (slug === 'radha-krishna-flute-notes') {
                handleViewChange('notation_radha_krishna');
              } else if (slug === 'jana-gana-mana-flute-notes') {
                handleViewChange('notation_jana_gana_mana');
              } else if (slug === 'mahabharat-krishna-theme-flute-notes') {
                handleViewChange('notation_mahabharat_krishna_theme');
              } else if (slug === 'shri-krishna-govind-hare-murari-flute-notes') {
                handleViewChange('notation_shri_krishna_govind_hare_murari');
              } else if (slug === 'hothon-se-chhoo-lo-tum-flute-notes') {
                handleViewChange('notation_hothon_se_chhoo_lo_tum');
              } else if (slug === 'krrish-theme-flute-notes') {
                handleViewChange('notation_krrish_theme');
              } else if (slug === 'enchanting-flute-krishna-aur-kans-flute-notes') {
                handleViewChange('notation_enchanting_flute_krishna_aur_kans');
              } else if (slug === 'lag-ja-gale-flute-notes') {
                handleViewChange('notation_lag_ja_gale');
              } else if (slug === 'chhu-kar-mere-mann-ko-flute-notes') {
                handleViewChange('notation_chhu_kar_mere_mann_ko');
              } else if (slug === 'tujhe-dekha-to-flute-notes') {
                handleViewChange('notation_tujhe_dekha_to');
              } else if (slug === 'yeh-shaam-mastani-flute-notes') {
                handleViewChange('notation_yeh_shaam_mastani');
              } else if (slug === 'hero-1983-flute-theme-notes') {
                handleViewChange('notation_hero_1983_flute_theme');
              } else if (slug === 'bombay-theme-flute-notes') {
                handleViewChange('notation_bombay_theme');
              } else if (slug === 'zara-zara-flute-notes') {
                handleViewChange('notation_zara_zara');
              } else if (slug === 'pehla-nasha-flute-notes') {
                handleViewChange('notation_pehla_nasha');
              } else if (slug === 'we-wish-you-a-merry-christmas-flute-notes') {
                handleViewChange('notation_we_wish_you_a_merry_christmas');
              } else if (slug === 'pal-pal-dil-ke-paas-flute-notes') {
                handleViewChange('notation_pal_pal_dil_ke_paas');
              } else if (slug === 'ek-pyar-ka-nagma-hai-flute-notes') {
                handleViewChange('notation_ek_pyar_ka_nagma_hai');
              } else if (slug === 'khairiyat-flute-notes') {
                handleViewChange('notation_khairiyat');
              } else if (slug === 'vande-mataram-flute-notes') {
                handleViewChange('notation_vande_mataram');
              } else if (slug === 'moh-moh-ke-dhaage-flute-notes') {
                handleViewChange('notation_moh_moh_ke_dhaage');
              } else if (slug === 'twinkle-twinkle-little-star-flute-notes') {
                handleViewChange('notation_twinkle_twinkle_little_star');
              } else if (slug === 'hedwigs-theme-flute-notes') {
                handleViewChange('notation_hedwigs_theme');
              } else if (slug === 'krishna-theme-flute-notes') {
                handleViewChange('notation_krishna_theme');
              } else if (slug === 'kesariya-flute-notes') {
                handleViewChange('notation_kesariya');
              } else if (slug === 'jeene-laga-hoon-flute-notes') {
                handleViewChange('notation_jeene_laga_hoon');
              } else if (slug === 'aye-mere-watan-ke-logon-flute-notes') {
                handleViewChange('notation_aye_mere_watan_ke_logon');
              } else if (slug === 'saare-jahan-se-achha-flute-notes') {
                handleViewChange('notation_saare_jahan_se_achha');
              }
            }}
          />
        ) : currentView === 'notation_happy_birthday' ? (
          <HappyBirthdayNotationView onViewChange={handleViewChange} />
        ) : currentView === 'notation_jingle_bells' ? (
          <JingleBellsNotationView onViewChange={handleViewChange} />
        ) : currentView === 'notation_titanic' ? (
          <TitanicNotationView onViewChange={handleViewChange} />
        ) : currentView === 'notation_tum_hi_ho' ? (
          <TumHiHoNotationView onViewChange={handleViewChange} />
        ) : currentView === 'notation_kal_ho_naa_ho' ? (
          <KalHoNaaHoNotationView onViewChange={handleViewChange} />
        ) : currentView === 'notation_achyutam_keshavam' ? (
          <AchyutamKeshavamNotationView onViewChange={handleViewChange} />
        ) : currentView === 'notation_radha_krishna' ? (
          <RadhaKrishnaNotationView onViewChange={handleViewChange} />
        ) : currentView === 'notation_jana_gana_mana' ? (
          <JanaGanaManaNotationView onViewChange={handleViewChange} />
        ) : currentView === 'notation_mahabharat_krishna_theme' ? (
          <MahabharatKrishnaThemeNotationView onViewChange={handleViewChange} />
        ) : currentView === 'notation_shri_krishna_govind_hare_murari' ? (
          <ShriKrishnaGovindHareMurariNotationView onViewChange={handleViewChange} />
        ) : currentView === 'notation_hothon_se_chhoo_lo_tum' ? (
          <HothonSeChhuLoTumNotationView onViewChange={handleViewChange} />
        ) : currentView === 'notation_krrish_theme' ? (
          <KrrishThemeNotationView onViewChange={handleViewChange} />
        ) : currentView === 'notation_enchanting_flute_krishna_aur_kans' ? (
          <EnchantingFluteKrishnaAurKansNotationView onViewChange={handleViewChange} />
        ) : currentView === 'notation_lag_ja_gale' ? (
          <LagJaGaleNotationView onViewChange={handleViewChange} />
        ) : currentView === 'notation_chhu_kar_mere_mann_ko' ? (
          <ChhuKarMereMannKoNotationView onViewChange={handleViewChange} />
        ) : currentView === 'notation_tujhe_dekha_to' ? (
          <TujheDekhaToNotationView onViewChange={handleViewChange} />
        ) : currentView === 'notation_yeh_shaam_mastani' ? (
          <YehShaamMastaniNotationView onViewChange={handleViewChange} />
        ) : currentView === 'notation_hero_1983_flute_theme' ? (
          <Hero1983FluteThemeNotationView onViewChange={handleViewChange} />
        ) : currentView === 'notation_bombay_theme' ? (
          <BombayThemeFluteNotationView onViewChange={handleViewChange} />
        ) : currentView === 'notation_zara_zara' ? (
          <ZaraZaraNotationView onViewChange={handleViewChange} />
        ) : currentView === 'notation_pehla_nasha' ? (
          <PehlaNashaNotationView onViewChange={handleViewChange} />
        ) : currentView === 'notation_we_wish_you_a_merry_christmas' ? (
          <WeWishYouAMerryChristmasNotationView onViewChange={handleViewChange} />
        ) : currentView === 'notation_pal_pal_dil_ke_paas' ? (
          <PalPalDilKePaasNotationView onViewChange={handleViewChange} />
        ) : currentView === 'notation_ek_pyar_ka_nagma_hai' ? (
          <EkPyarKaNagmaHaiNotationView onViewChange={handleViewChange} />
        ) : currentView === 'notation_khairiyat' ? (
          <KhairiyatNotationView onViewChange={handleViewChange} />
        ) : currentView === 'notation_vande_mataram' ? (
          <VandeMataramNotationView onViewChange={handleViewChange} />
        ) : currentView === 'notation_moh_moh_ke_dhaage' ? (
          <MohMohKeDhaageNotationView onViewChange={handleViewChange} />
        ) : currentView === 'notation_twinkle_twinkle_little_star' ? (
          <TwinkleTwinkleLittleStarNotationView onViewChange={handleViewChange} />
        ) : currentView === 'notation_hedwigs_theme' ? (
          <HedwigsThemeNotationView onViewChange={handleViewChange} />
        ) : currentView === 'notation_krishna_theme' ? (
          <KrishnaThemeOmgNotationView onViewChange={handleViewChange} />
        ) : currentView === 'notation_kesariya' ? (
          <KesariyaNotationView onViewChange={handleViewChange} />
        ) : currentView === 'notation_jeene_laga_hoon' ? (
          <JeeneLagaHoonNotationView onViewChange={handleViewChange} />
        ) : currentView === 'notation_aye_mere_watan_ke_logon' ? (
          <AyeMereWatanKeLogonNotationView onViewChange={handleViewChange} />
        ) : currentView === 'notation_saare_jahan_se_achha' ? (
          <SaareJahanSeAchhaNotationView onViewChange={handleViewChange} />
        ) : currentView === 'store_alankars_pdf' ? (
          <AlankarsStoreView currentUser={currentUser} onViewChange={handleViewChange} />
        ) : currentView === 'community_members' ? (
          <MembersView 
            currentUser={currentUser} 
            onUserProfileClick={handleOpenUserProfile} 
            onStartChat={handleStartChat}
            onOpenAuth={() => setAuthModalOpen(true)}
          />
        ) : currentView === 'chats' ? (
          currentUser ? (
            <div className="space-y-5">
              <div className="hidden md:flex items-center justify-between bg-white/70 backdrop-blur-md p-4.5 rounded-2xl border border-bamboo-100/60 shadow-3xs">
                <div>
                  <h2 className="text-sm font-bold text-bamboo-900 font-display flex items-center gap-1.5">
                    <MessageSquare className="w-5 h-5 text-amber-600 animate-pulse" />
                    Sadhaka Conversation Sangam
                  </h2>
                  <p className="text-[11px] text-gray-500 font-medium">Request composition keys, raw feedback reviews, or discuss bansuri blowing styles with fellow learners.</p>
                </div>
                <button
                  onClick={() => {
                    handleViewChange('community');
                  }}
                  className="px-4 py-2 bg-bamboo-50 hover:bg-bamboo-100 border border-bamboo-100 text-bamboo-700 text-xs font-bold rounded-xl transition cursor-pointer"
                >
                  Back to Feed
                </button>
              </div>
              
              <ChatSection
                currentUser={currentUser}
                onProfileUpdated={(updatedProfile) => setCurrentUser(updatedProfile)}
                initialTargetUser={chatTargetUser}
                onClearInitialTargetUser={() => setChatTargetUser(null)}
                onOpenImage={(url) => setSelectedImageUrl(url)}
              />
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center p-12 text-center bg-white rounded-3xl border border-bamboo-100 shadow-sm max-w-lg mx-auto space-y-3 my-8">
              <MessageSquare className="w-12 h-12 text-amber-600 mb-1" />
              <h3 className="text-xl font-display font-bold text-bamboo-900">Sangam Direct Messages</h3>
              <p className="text-xs text-gray-600 max-w-xs mx-auto">Please sign in to chat directly with flute learners and contributors.</p>
              <button 
                onClick={() => setAuthModalOpen(true)} 
                className="bg-bamboo-700 text-white px-6 py-2.5 rounded-xl text-xs font-bold hover:bg-bamboo-800 transition shadow-sm cursor-pointer"
              >
                Join / Sign In
              </button>
            </div>
          )
        ) : currentView === 'community' ? (
          <CommunityFeedView
            posts={posts}
            loading={loading}
            currentUser={currentUser}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            activeCategory={activeCategory}
            setActiveCategory={setActiveCategory}
            activeRagaFilter={activeRagaFilter}
            setActiveRagaFilter={setActiveRagaFilter}
            visiblePostsCount={visiblePostsCount}
            setVisiblePostsCount={setVisiblePostsCount}
            onOpenAuth={() => setAuthModalOpen(true)}
            onOpenCreatePost={handleOpenCreatePost}
            onOpenShare={handleOpenShare}
            onStartChat={handleStartChat}
            onPostClick={(clickedPost, focusComment) => {
              handleViewChange('post-detail', { postId: clickedPost.id, post: clickedPost, focusComment });
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onUserProfileClick={handleOpenUserProfile}
            onEditPost={handleOpenEditPost}
            onDeletePost={handleDeletePost}
            onOpenImage={(url) => setSelectedImageUrl(url)}
            onPostUpdated={(updatedPost) => {
              setPosts((prev) => prev.map((p) => (p.id === updatedPost.id ? updatedPost : p)));
              setSelectedPost((prev) => (prev && prev.id === updatedPost.id ? updatedPost : prev));
            }}
            onViewChange={handleViewChange}
            onSelectRagaDiscussion={handleSelectRagaDiscussion}
            hasMorePosts={hasMorePosts}
            loadingMorePosts={loadingMorePosts}
            onLoadMorePosts={handleLoadMorePosts}
          />
        ) : (
          <div className="space-y-8 sm:space-y-12">
            {/* 100% Focused Flute & Bansuri Learning Academy for Visitors & AdSense */}
            <HomepageOverview 
              onViewChange={handleViewChange}
              onOpenAuth={() => setAuthModalOpen(true)}
              onOpenCreatePost={handleOpenCreatePost}
              currentUser={currentUser}
            />
            <AboutAuthorSection onViewChange={handleViewChange} />
            <FlutePracticeFaqSection onViewChange={handleViewChange} />
          </div>
        )}
          </React.Suspense>
        </ErrorBoundary>
      </main>

      {/* Global Crawlable Footer */}
      <Footer onViewChange={handleViewChange} onSadhanaFeedClick={handleSadhanaFeedClick} />

      {/* Interactive Cookie Consent Banner (Zero CLS, mounted post-hydration) */}
      <CookieConsentBanner />

      {/* MODALS RENDER SECTION */}
      <React.Suspense fallback={null}>
        {authModalOpen && (
          <AuthModal
            isOpen={authModalOpen}
            onClose={() => setAuthModalOpen(false)}
            onAuthSuccess={handleAuthSuccess}
          />
        )}
      </React.Suspense>

      <ErrorBoundary>
        <React.Suspense fallback={null}>
          {currentUser && createPostModalOpen && (
            <CreatePostModal
              isOpen={createPostModalOpen}
              onClose={() => {
                setCreatePostModalOpen(false);
                setEditingPost(null);
              }}
              currentUser={currentUser}
              postToEdit={editingPost}
              onPostSaved={(savedPost, isEdit) => {
                if (isEdit) {
                  setPosts((prev) => prev.map((p) => (p.id === savedPost.id ? savedPost : p)));
                  setSelectedPost((prev) => (prev && prev.id === savedPost.id ? savedPost : prev));
                } else {
                  setPosts((prev) => [savedPost, ...prev.filter((p) => p.id !== savedPost.id)]);
                }
              }}
            />
          )}

          {shareModalOpen && (
            <ShareModal
              isOpen={shareModalOpen}
              onClose={() => {
                setShareModalOpen(false);
                setActiveSharePost(null);
              }}
              post={activeSharePost}
            />
          )}

          {selectedImageUrl && <ImageModal imageUrl={selectedImageUrl} onClose={() => setSelectedImageUrl(null)} />}

          {(() => {
            const isChatbotHidden = isMobileMenuOpen || isChatbotSuppressedForMobileNav || authModalOpen || createPostModalOpen || shareModalOpen || isNavbarEditingProfile || !!editingPost || currentView === 'learn_tuner' || currentView === 'tanpura' || currentView === 'metronome' || currentView === 'riyaz_studio' || currentView === 'notation_requests' || currentView.startsWith('notation_') || location.pathname.startsWith('/notations') || currentView === 'flute_note_detector' || currentView === 'flute_3d' || currentView === 'note_key_converter';
            if (chatbotActivated) {
              return (
                <FluteSangamChatbot 
                  initialOpen={true}
                  onViewChange={handleViewChange}
                  isHidden={isChatbotHidden}
                  onOpenChange={setIsChatbotOpen}
                />
              );
            }
            if (isChatbotHidden) return null;
            return (
              <button
                type="button"
                onClick={() => setChatbotActivated(true)}
                id="flute-chatbot-trigger-btn"
                className="fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom,0px))] md:bottom-6 right-4 md:right-6 z-[1001] bg-white hover:bg-amber-50 text-bamboo-950 px-4 py-3 rounded-full shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105 flex items-center gap-2.5 border border-amber-300 group cursor-pointer"
                title="Ask FluteSangam Assistant"
              >
                <div className="relative flex items-center justify-center shrink-0">
                  <Bot className="w-5 h-5 text-amber-700 transition-transform group-hover:scale-110 shrink-0" />
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-white animate-pulse" />
                </div>
                <span className="font-extrabold text-xs sm:text-sm tracking-wide text-bamboo-950 pr-0.5">
                  Flute Assistant
                </span>
              </button>
            );
          })()}

          <ScrollToTopButton 
            isHidden={isMobileMenuOpen || isChatbotSuppressedForMobileNav || authModalOpen || createPostModalOpen || shareModalOpen || isNavbarEditingProfile || !!editingPost || currentView === 'learn_tuner' || currentView === 'tanpura' || currentView === 'metronome' || currentView === 'riyaz_studio' || currentView === 'notation_requests' || currentView === 'flute_3d' || isChatbotOpen}
          />
        </React.Suspense>
      </ErrorBoundary>

      {/* Floating Real-Time Notifications Toast */}
      {activeNotification && (
        <div
          className="fixed bottom-6 right-6 z-50 max-w-sm w-80 sm:w-96 bg-white/95 backdrop-blur-md rounded-2xl border border-amber-200 shadow-xl overflow-hidden flex items-start gap-3 p-4 transition-all duration-200"
          id="floating-message-notification-toast"
        >
          <div className="relative shrink-0 mt-0.5">
            <img
              src={activeNotification.senderPhoto}
              alt={activeNotification.senderName}
              className="w-10 h-10 rounded-full object-cover border border-amber-300 shadow-3xs"
              referrerPolicy="no-referrer"
            />
            <span className="absolute -bottom-1 -right-1 bg-yellow-500 text-white p-0.5 rounded-full border border-white">
              <Bell className="w-2.5 h-2.5 animate-bounce" />
            </span>
          </div>
          
          <div className="flex-1 min-w-0 space-y-1">
            <h4 className="font-bold text-[11px] text-gray-800 leading-none">
              New Message from {activeNotification.senderName}
            </h4>
            <p className="text-[11px] text-gray-500 truncate leading-relaxed">
              {activeNotification.text}
            </p>
            
            <div className="flex items-center gap-2 pt-2.5">
              <button
                onClick={() => {
                  handleStartChat(activeNotification.targetUser);
                  setActiveNotification(null);
                }}
                className="px-3.5 py-1 bg-bamboo-700 hover:bg-bamboo-800 text-white font-bold text-[10px] uppercase tracking-wider rounded-lg transition cursor-pointer shadow-3xs"
              >
                Reply
              </button>
              <button
                onClick={() => setActiveNotification(null)}
                className="px-3 py-1 bg-gray-50 hover:bg-gray-100 text-gray-500 font-semibold text-[10px] uppercase rounded-lg transition cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </div>

          <button
            onClick={() => setActiveNotification(null)}
            className="text-gray-400 hover:text-gray-600 shrink-0 p-0.5 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
      <MobileBottomNav
        currentView={currentView}
        onViewChange={handleViewChange}
        onOpenAuth={() => setAuthModalOpen(true)}
        currentUser={currentUser}
        unreadCount={unreadCount}
        isHidden={authModalOpen || createPostModalOpen || shareModalOpen || isNavbarEditingProfile || !!editingPost || !!selectedImageUrl}
      />
      </div>
    </TipModalProvider>
  );
}
