import React from 'react';
import ReactDOMServer from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';

// Synchronously import all view components for server rendering
import HomepageOverview from '../components/HomepageOverview';
import LearnDashboard from '../components/LearnDashboard';
import LearnIntroView from '../components/LearnIntroView';
import LearnChooseFluteView from '../components/LearnChooseFluteView';
import LearnTunerView from '../components/LearnTunerView';
import LearnBasicsView from '../components/LearnBasicsView';
import LearnFingeringChartView from '../components/LearnFingeringChartView';
import LearnAlankarasView from '../components/LearnAlankarasView';
import DailyPracticeGuideView from '../components/DailyPracticeGuideView';
import LearnScalesOctavesView from '../components/LearnScalesOctavesView';
import CommonFluteMistakesView from '../components/CommonFluteMistakesView';
import MaToPaTransitionView from '../components/MaToPaTransitionView';
import AlankarGeneratorView from '../components/AlankarGeneratorView';
import LearnRaagasView from '../components/LearnRaagasView';

import RagaBhoopaliView from '../components/RagaBhoopaliView';
import RagaDurgaView from '../components/RagaDurgaView';
import RagaYamanView from '../components/RagaYamanView';
import RagaHamsadhwaniView from '../components/RagaHamsadhwaniView';
import RagaBilawalView from '../components/RagaBilawalView';
import RagaDeshView from '../components/RagaDeshView';
import RagaKafiView from '../components/RagaKafiView';
import RagaBageshreeView from '../components/RagaBageshreeView';
import RagaBhimpalasiView from '../components/RagaBhimpalasiView';
import RagaBrindavaniSarangView from '../components/RagaBrindavaniSarangView';
import RagaKhamajView from '../components/RagaKhamajView';
import RagaBhairavView from '../components/RagaBhairavView';
import RagaBihagView from '../components/RagaBihagView';
import RagaMalkaunsView from '../components/RagaMalkaunsView';
import RagaMarwaView from '../components/RagaMarwaView';
import RagaJogView from '../components/RagaJogView';
import RagaTodiView from '../components/RagaTodiView';
import RagaMultaniView from '../components/RagaMultaniView';
import RagaPahadiView from '../components/RagaPahadiView';
import RagaMiyanKiMalharView from '../components/RagaMiyanKiMalharView';
import RagaTilangView from '../components/RagaTilangView';
import RagaShivranjaniView from '../components/RagaShivranjaniView';
import RagaJaunpuriView from '../components/RagaJaunpuriView';
import FluteNoteKeyConverterView from '../components/FluteNoteKeyConverterView';
import FluteNoteDetectorView from '../components/FluteNoteDetectorView';
import Bansuri3DPlayerView from '../components/Bansuri3DPlayerView';
import TanpuraDroneView from '../components/TanpuraDroneView';
import RiyazStudio from '../riyaz/RiyazStudio';
import MetronomeView from '../components/MetronomeView';
import HowToFindSongScaleView from '../components/HowToFindSongScaleView';
import HowToReadBansuriNotationView from '../components/HowToReadBansuriNotationView';

import MembersView from '../components/MembersView';
import UserProfileView from '../components/UserProfileView';
import ChatSection from '../components/ChatSection';
import AboutUsView from '../components/AboutUsView';
import FounderView from '../components/FounderView';
import ContactUsView from '../components/ContactUsView';
import { PrivacyPolicyView } from '../components/PrivacyPolicyView';
import { TermsOfServiceView } from '../components/TermsOfServiceView';
import { CopyrightPolicyView } from '../components/CopyrightPolicyView';
import FluteFaqView from '../components/FluteFaqView';
import { SongNotationsLibraryView } from '../components/SongNotationsLibraryView';
import { HappyBirthdayNotationView } from '../components/HappyBirthdayNotationView';
import { JingleBellsNotationView } from '../components/JingleBellsNotationView';
import { TitanicNotationView } from '../components/TitanicNotationView';
import { TumHiHoNotationView } from '../components/TumHiHoNotationView';
import { KalHoNaaHoNotationView } from '../components/KalHoNaaHoNotationView';
import { AchyutamKeshavamNotationView } from '../components/AchyutamKeshavamNotationView';
import { RadhaKrishnaNotationView } from '../components/RadhaKrishnaNotationView';
import { JanaGanaManaNotationView } from '../components/JanaGanaManaNotationView';
import { MahabharatKrishnaThemeNotationView } from '../components/MahabharatKrishnaThemeNotationView';
import { ShriKrishnaGovindHareMurariNotationView } from '../components/ShriKrishnaGovindHareMurariNotationView';
import { HothonSeChhuLoTumNotationView } from '../components/HothonSeChhuLoTumNotationView';
import { KrrishThemeNotationView } from '../components/KrrishThemeNotationView';
import { EnchantingFluteKrishnaAurKansNotationView } from '../components/EnchantingFluteKrishnaAurKansNotationView';
import { LagJaGaleNotationView } from '../components/LagJaGaleNotationView';
import { ChhuKarMereMannKoNotationView } from '../components/ChhuKarMereMannKoNotationView';
import { TujheDekhaToNotationView } from '../components/TujheDekhaToNotationView';
import { YehShaamMastaniNotationView } from '../components/YehShaamMastaniNotationView';
import { Hero1983FluteThemeNotationView } from '../components/Hero1983FluteThemeNotationView';
import { BombayThemeFluteNotationView } from '../components/BombayThemeFluteNotationView';
import { ZaraZaraNotationView } from '../components/ZaraZaraNotationView';
import { PehlaNashaNotationView } from '../components/PehlaNashaNotationView';
import { WeWishYouAMerryChristmasNotationView } from '../components/WeWishYouAMerryChristmasNotationView';
import { PalPalDilKePaasNotationView } from '../components/PalPalDilKePaasNotationView';
import { EkPyarKaNagmaHaiNotationView } from '../components/EkPyarKaNagmaHaiNotationView';
import { KhairiyatNotationView } from '../components/KhairiyatNotationView';
import { VandeMataramNotationView } from '../components/VandeMataramNotationView';
import { MohMohKeDhaageNotationView } from '../components/MohMohKeDhaageNotationView';
import { TwinkleTwinkleLittleStarNotationView } from '../components/TwinkleTwinkleLittleStarNotationView';
import { HedwigsThemeNotationView } from '../components/HedwigsThemeNotationView';
import { KrishnaThemeOmgNotationView } from '../components/KrishnaThemeOmgNotationView';
import { KesariyaNotationView } from '../components/KesariyaNotationView';
import { JeeneLagaHoonNotationView } from '../components/JeeneLagaHoonNotationView';
import { AyeMereWatanKeLogonNotationView } from '../components/AyeMereWatanKeLogonNotationView';
import { SaareJahanSeAchhaNotationView } from '../components/SaareJahanSeAchhaNotationView';
import { AlankarsStoreView } from '../components/AlankarsStoreView';
import { CommunityFeedView } from '../components/CommunityFeedView';
import PostDetailView from '../components/PostDetailView';
import NotFoundView from '../components/NotFoundView';
import { Post } from '../types';

const postCache = new Map<string, RouteMetadata>();
let communityPostsCache: { posts: Post[]; fetchedAt: number } | null = null;

import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import FlutePracticeFaqSection from '../components/FlutePracticeFaqSection';
import AboutAuthorSection from '../components/AboutAuthorSection';

import { CATEGORY_SLUGS, FAQ_DATA } from '../data/allFaqData';
import { FAQ_CATEGORY_METADATA } from '../data/faqCategoryMetadata';
import { STATIC_INITIAL_POSTS } from '../data/mockPosts';

export interface RouteMetadata {
  title: string;
  description: string;
  canonicalUrl: string;
  jsonLd?: object;
  component: React.ComponentType<any>;
  componentProps?: Record<string, any>;
  is404?: boolean;
  robots?: string;
  redirectUrl?: string;
}

const DOMAIN = 'https://flutesangam.com';
const OFFICIAL_CONTACT_EMAIL = 'contact@flutesangam.com';

const FOUNDER_PERSON_SCHEMA = {
  '@type': 'Person',
  '@id': `${DOMAIN}/founder#aplut`,
  'name': 'Aplut',
  'jobTitle': 'Founder & Creator of FluteSangam',
  'image': `${DOMAIN}/founder_photo.jpeg`,
  'email': OFFICIAL_CONTACT_EMAIL,
  'url': `${DOMAIN}/founder`,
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
  'knowsAbout': [
    'Indian Bamboo Flute (Bansuri)',
    'Hindustani Classical Music',
    'Sargam & Western Flute Notation',
    'Alankar & Raga Riyaz',
    'Software Engineering'
  ],
  'worksFor': {
    '@type': 'Organization',
    '@id': `${DOMAIN}/#organization`,
    'name': 'FluteSangam',
    'url': DOMAIN
  },
  'description': 'Founder of FluteSangam, software engineer (B.Tech in Computer Science) based in Jharkhand, India, learning the bansuri since 2020 and continuously practicing after starting his career in the IT industry—building structured educational lessons, interactive practice tools, and Sargam notations for flute learners worldwide.'
};

const ORGANIZATION_SCHEMA = {
  '@type': 'Organization',
  '@id': `${DOMAIN}/#organization`,
  'name': 'FluteSangam',
  'alternateName': 'Flute Sangam',
  'url': DOMAIN,
  'logo': `${DOMAIN}/flutesangam_icon_compressed.png`,
  'email': OFFICIAL_CONTACT_EMAIL,
  'founder': {
    '@type': 'Person',
    '@id': `${DOMAIN}/founder#aplut`,
    'name': 'Aplut',
    'url': `${DOMAIN}/founder`
  },
  'location': {
    '@type': 'Place',
    'name': 'Jharkhand, India',
    'address': {
      '@type': 'PostalAddress',
      'addressRegion': 'Jharkhand',
      'addressCountry': 'IN'
    }
  },
  'contactPoint': {
    '@type': 'ContactPoint',
    'email': OFFICIAL_CONTACT_EMAIL,
    'contactType': 'customer support',
    'url': `${DOMAIN}/contact`,
    'availableLanguage': ['English', 'Hindi']
  },
  'sameAs': [
    'https://www.facebook.com/FluteSangam/',
    'https://www.reddit.com/r/FluteSangam/',
    'https://whatsapp.com/channel/0029VbDHo7cHFxOsAAvybY2E'
  ],
  'description': 'Global community and open educational platform for Indian Bamboo Flute (Bansuri) practitioners, featuring structured lessons, Raga guides, Sargam song notations, and interactive practice tools.'
};

async function getCommunityFeedPosts(): Promise<Post[]> {
  const now = Date.now();
  if (communityPostsCache && now - communityPostsCache.fetchedAt < 5 * 60 * 1000) {
    return communityPostsCache.posts;
  }

  const mergedById = new Map<string, Post>();
  for (const staticPost of STATIC_INITIAL_POSTS) {
    mergedById.set(staticPost.id, staticPost);
  }

  try {
    const apiKey = 'AIzaSyA2N-RGtzr0j7RFL7O7i6c5ioj1UkuajAE';
    const firestoreDb = 'ai-studio-flutesangam-1ddb0191-a147-4a93-8968-cf11ac1d554d';
    const response = await fetch(
      `https://firestore.googleapis.com/v1/projects/gen-lang-client-0699287191/databases/${firestoreDb}/documents/posts?key=${apiKey}&pageSize=50`
    );

    if (response.ok) {
      const data = await response.json();
      if (data && Array.isArray(data.documents)) {
        for (const doc of data.documents) {
          const parts = (doc.name || '').split('/');
          const id = parts[parts.length - 1];
          if (!id) continue;
          const f = doc.fields || {};
          const title = f.title?.stringValue;
          const description = f.description?.stringValue;
          if (!title || !description) continue;

          const createdAtRaw = f.createdAt?.timestampValue;
          const createdAt = createdAtRaw ? new Date(createdAtRaw) : new Date(1722000000000);
          const post: Post = {
            id,
            authorId: f.authorId?.stringValue || 'system',
            authorName: f.authorName?.stringValue || 'Flute Community Member',
            authorUsername: f.authorUsername?.stringValue || 'musician',
            authorPhoto: f.authorPhoto?.stringValue || 'https://api.dicebear.com/7.x/adventurer/svg?seed=Flute',
            authorLevel: f.authorLevel?.stringValue || 'Beginner',
            title,
            description,
            category: (f.category?.stringValue || 'Question') as any,
            likes: [],
            likeCount: parseInt(f.likeCount?.integerValue || '0', 10),
            commentsCount: parseInt(f.commentsCount?.integerValue || '0', 10),
            createdAt,
            imageUrl: f.imageUrl?.stringValue,
            videoUrl: f.videoUrl?.stringValue,
            raga: f.raga?.stringValue
          };
          mergedById.set(id, post);
        }
      }
    }
  } catch (err) {
    // Fallback cleanly to STATIC_INITIAL_POSTS if offline or unreachable
  }

  const posts = Array.from(mergedById.values()).sort((a, b) => {
    const timeA = a.createdAt instanceof Date ? a.createdAt.getTime() : new Date(a.createdAt || 0).getTime();
    const timeB = b.createdAt instanceof Date ? b.createdAt.getTime() : new Date(b.createdAt || 0).getTime();
    return timeB - timeA;
  });

  communityPostsCache = { posts, fetchedAt: now };
  return posts;
}

function createWebPageSchema(url: string, name: string, description: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${url}#webpage`,
    'url': url,
    'name': name,
    'description': description,
    'isPartOf': {
      '@type': 'WebSite',
      '@id': `${DOMAIN}/#website`,
      'name': 'FluteSangam',
      'url': DOMAIN
    }
  };
}

const AD_EXCLUDED_ROUTES = [
  '/community',
  '/feed',
  '/members',
  '/login',
  '/signup',
  '/profile',
  '/settings',
  '/admin',
  '/404',
  '/post',
  '/chats',
  '/search',
  '/contact',
  '/privacy-policy',
  '/privacy',
  '/terms-of-service',
  '/terms',
  '/copyright-policy',
  '/store'
];

export function isAdExcludedRoute(routePath: string, is404?: boolean, robots?: string): boolean {
  if (is404) return true;
  if (robots && robots.toLowerCase().includes('noindex')) return true;
  const clean = routePath.trim().split('?')[0].split('#')[0].replace(/\/+$/, '') || '/';
  if (clean.startsWith('/faq/')) return true;
  return AD_EXCLUDED_ROUTES.some(p => clean === p || clean.startsWith(p + '/'));
}

export async function getRouteMetadata(path: string): Promise<RouteMetadata> {
  // Normalize path
  let cleanPath = path.trim().split('?')[0].split('#')[0];
  if (cleanPath.length > 1 && cleanPath.endsWith('/')) {
    cleanPath = cleanPath.slice(0, -1);
  }

  // Legacy FAQ URL 301 Permanent Redirects
  if (cleanPath === '/faq/music-theory-and-tuning') {
    return {
      title: 'Music Theory & Notation FAQ | FluteSangam',
      description: 'Redirecting to Music Theory & Notation FAQ on FluteSangam.',
      canonicalUrl: `${DOMAIN}/faq/music-theory`,
      redirectUrl: `${DOMAIN}/faq/music-theory`,
      robots: 'noindex, follow',
      component: FluteFaqView
    };
  }
  if (cleanPath === '/faq/flute-tuning-and-pitch') {
    return {
      title: 'Flute Tuning & Pitch Calibration FAQ | FluteSangam',
      description: 'Redirecting to Flute Tuning & Pitch Calibration FAQ on FluteSangam.',
      canonicalUrl: `${DOMAIN}/faq/tuning-and-pitch`,
      redirectUrl: `${DOMAIN}/faq/tuning-and-pitch`,
      robots: 'noindex, follow',
      component: FluteFaqView
    };
  }
  if (cleanPath === '/learn/daily-practice' || cleanPath === '/practice') {
    return {
      title: 'Swar Sadhana & Daily Flute Practice Routine | FluteSangam',
      description: 'Redirecting to Daily Flute Practice Guide on FluteSangam.',
      canonicalUrl: `${DOMAIN}/learn/daily-practice-guide`,
      redirectUrl: `${DOMAIN}/learn/daily-practice-guide`,
      robots: 'noindex, follow',
      component: DailyPracticeGuideView
    };
  }

  // 1. Home
  if (cleanPath === '' || cleanPath === '/') {
    return {
      title: 'FluteSangam | Learn Flute, Bansuri & Connect with Flutists',
      description: 'Learn flute online with lessons, songs, ragas, techniques, practice guides, interactive tools, and Sargam notations for bamboo flute enthusiasts.',
      canonicalUrl: `${DOMAIN}/`,
      component: HomepageOverview,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        '@id': `${DOMAIN}/#website`,
        'name': 'FluteSangam',
        'url': DOMAIN,
        'description': 'A comprehensive platform and community for Indian Bamboo Flute (Bansuri) practice, lessons, raga guides, and Sargam notations.',
        'publisher': {
          '@type': 'Organization',
          '@id': `${DOMAIN}/#organization`,
          'name': 'FluteSangam',
          'url': DOMAIN,
          'logo': `${DOMAIN}/flutesangam_icon_compressed.png`
        }
      }
    };
  }

  // 1a. Search (Search results page: noindex, ad-excluded per Google AdSense policies)
  if (cleanPath === '/search') {
    const title = 'Search Flute Lessons, Ragas & Notations | FluteSangam';
    const description = 'Search Indian bamboo flute tutorials, Sargam notes, classical ragas, and practice tools on FluteSangam.';
    const canonicalUrl = `${DOMAIN}/search`;
    return {
      title,
      description,
      canonicalUrl,
      component: HomepageOverview,
      robots: 'noindex, follow',
      is404: false
    };
  }

  // 1b. Members Directory (Auth-gated / thin content protection for AdSense)
  if (cleanPath === '/members') {
    const title = 'FluteSangam Community Members Directory | FluteSangam';
    const description = 'Meet flutists, learners, and contributors in the global FluteSangam community.';
    const canonicalUrl = `${DOMAIN}/members`;
    return {
      title,
      description,
      canonicalUrl,
      component: MembersView,
      componentProps: {
        currentUser: null,
        onUserProfileClick: () => {},
        onStartChat: () => {},
        onOpenAuth: () => {}
      },
      robots: 'noindex, follow',
      is404: false
    };
  }

  // 1c. Chats & Messages (Private / Auth-gated protection for AdSense)
  if (cleanPath === '/chats') {
    const title = 'Direct Messages & Chat | FluteSangam Community';
    const description = 'Connect and chat with Indian flute learners and practitioners worldwide.';
    const canonicalUrl = `${DOMAIN}/chats`;
    return {
      title,
      description,
      canonicalUrl,
      component: ChatSection as any,
      componentProps: {
        currentUser: null,
        onProfileUpdated: () => {}
      },
      robots: 'noindex, follow',
      is404: false
    };
  }

  // 1d. User Profile (Private user account protection for AdSense)
  if (cleanPath === '/profile' || cleanPath.startsWith('/profile/')) {
    const userId = cleanPath.replace('/profile/', '').replace('/profile', '').trim();
    const title = 'Flutist Member Profile | FluteSangam';
    const description = 'View flutist profile, bansuri scale preferences, skill level, and community contributions.';
    const canonicalUrl = `${DOMAIN}/profile`;
    return {
      title,
      description,
      canonicalUrl,
      component: UserProfileView as any,
      componentProps: {
        userId,
        currentUser: null,
        onBack: () => {},
        onStartChat: () => {},
        onOpenAuth: () => {}
      },
      robots: 'noindex, follow',
      is404: false
    };
  }

  // 1b. Community Feed
  if (cleanPath === '/community' || cleanPath === '/feed') {
    const title = 'Flute Community & Practice Discussions | FluteSangam';
    const description = 'Connect with flute and bansuri players worldwide. Share practice recordings, ask questions, discuss flute playing and classical ragas, and receive feedback.';
    const canonicalUrl = `${DOMAIN}/community`;
    const communityPosts = await getCommunityFeedPosts();
    return {
      title,
      description,
      canonicalUrl,
      robots: 'noindex, follow',
      component: CommunityFeedView,
      componentProps: {
        posts: communityPosts,
        loading: false,
        currentUser: null,
        searchQuery: '',
        setSearchQuery: () => {},
        activeCategory: 'All',
        setActiveCategory: () => {},
        activeRagaFilter: null,
        setActiveRagaFilter: () => {},
        visiblePostsCount: Math.max(50, communityPosts.length),
        setVisiblePostsCount: () => {},
        onOpenAuth: () => {},
        onOpenCreatePost: () => {},
        onOpenShare: () => {},
        onStartChat: () => {},
        onPostClick: () => {},
        onUserProfileClick: () => {},
        onEditPost: () => {},
        onDeletePost: () => {},
        onOpenImage: () => {},
        onViewChange: () => {}
      },
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'CollectionPage',
            '@id': `${canonicalUrl}#webpage`,
            'url': canonicalUrl,
            'name': title,
            'description': description,
            'datePublished': '2026-07-26T00:00:00Z',
            'dateModified': '2026-11-07T00:00:00Z',
            'isPartOf': {
              '@type': 'WebSite',
              '@id': `${DOMAIN}/#website`,
              'name': 'FluteSangam',
              'url': DOMAIN
            },
            'mainEntity': {
              '@type': 'ItemList',
              'itemListElement': communityPosts.slice(0, 20).map((post, idx) => ({
                '@type': 'ListItem',
                'position': idx + 1,
                'item': {
                  '@type': 'DiscussionForumPosting',
                  '@id': `${DOMAIN}/post/${post.id}#posting`,
                  'headline': post.title,
                  'articleBody': post.description,
                  'url': `${DOMAIN}/post/${post.id}`,
                  'datePublished': (post.createdAt instanceof Date ? post.createdAt : new Date(post.createdAt || 1722000000000)).toISOString(),
                  'author': {
                    '@type': 'Person',
                    'name': post.authorName || 'FluteSangam Member'
                  }
                }
              }))
            }
          },
          {
            '@type': 'BreadcrumbList',
            '@id': `${canonicalUrl}#breadcrumb`,
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Home',
                'item': DOMAIN
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': 'Flute Community',
                'item': canonicalUrl
              }
            ]
          }
        ]
      }
    };
  }

  // 2. Privacy Policy & Aliases
  if (cleanPath === '/privacy-policy' || cleanPath === '/privacy') {
    const title = 'Privacy Policy | FluteSangam';
    const description = 'Privacy Policy for FluteSangam: data protection, security, user account safety, cookies, and privacy compliance for the global Indian flute community.';
    const canonicalUrl = `${DOMAIN}/privacy-policy`;
    return {
      title,
      description,
      canonicalUrl,
      component: PrivacyPolicyView,
      jsonLd: createWebPageSchema(canonicalUrl, title, description)
    };
  }

  // 3. Terms of Service & Aliases
  if (cleanPath === '/terms-of-service' || cleanPath === '/terms') {
    const title = 'Terms of Service | FluteSangam';
    const description = 'Terms of Service for FluteSangam: platform guidelines, community code of conduct, intellectual property, and user account terms.';
    const canonicalUrl = `${DOMAIN}/terms-of-service`;
    return {
      title,
      description,
      canonicalUrl,
      component: TermsOfServiceView,
      jsonLd: createWebPageSchema(canonicalUrl, title, description)
    };
  }

  // 4. Copyright Policy & DMCA Notice
  if (cleanPath === '/copyright-policy' || cleanPath === '/dmca') {
    const title = 'Copyright Policy & DMCA Notice | FluteSangam';
    const description = "Read FluteSangam's copyright policy and learn how copyright owners can report material, submit infringement concerns, and contact us.";
    const canonicalUrl = `${DOMAIN}/copyright-policy`;
    return {
      title,
      description,
      canonicalUrl,
      component: CopyrightPolicyView,
      jsonLd: createWebPageSchema(canonicalUrl, title, description)
    };
  }

  // 4. Founder Story
  if (cleanPath === '/founder') {
    const title = "Founder's Story - Aplut | FluteSangam";
    const description = 'Meet Aplut, founder of FluteSangam, software engineer (B.Tech CS) based in Jharkhand, India, learning the bansuri since 2020 and continuously practicing after starting his career in the IT industry.';
    const canonicalUrl = `${DOMAIN}/founder`;
    return {
      title,
      description,
      canonicalUrl,
      component: FounderView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'ProfilePage',
            '@id': `${canonicalUrl}#webpage`,
            'url': canonicalUrl,
            'name': title,
            'description': description,
            'datePublished': '2026-07-26T00:00:00Z',
            'dateModified': '2026-11-07T00:00:00Z',
            'mainEntity': FOUNDER_PERSON_SCHEMA,
            'isPartOf': {
              '@type': 'WebSite',
              '@id': `${DOMAIN}/#website`,
              'name': 'FluteSangam',
              'url': DOMAIN
            }
          },
          FOUNDER_PERSON_SCHEMA,
          ORGANIZATION_SCHEMA,
          {
            '@type': 'BreadcrumbList',
            '@id': `${canonicalUrl}#breadcrumb`,
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Home',
                'item': DOMAIN
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': 'Founder Story (Aplut)',
                'item': canonicalUrl
              }
            ]
          }
        ]
      }
    };
  }

  // 5. About Us
  if (cleanPath === '/about') {
    const title = 'About FluteSangam - Mission, Editorial Standards & Community | FluteSangam';
    const description = 'Learn about FluteSangam, founded by Aplut: our mission, editorial methodology, and open platform making Indian Bamboo Flute (Bansuri) education accessible worldwide.';
    const canonicalUrl = `${DOMAIN}/about`;
    return {
      title,
      description,
      canonicalUrl,
      component: AboutUsView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'AboutPage',
            '@id': `${canonicalUrl}#webpage`,
            'url': canonicalUrl,
            'name': title,
            'description': description,
            'datePublished': '2026-07-26T00:00:00Z',
            'dateModified': '2026-11-07T00:00:00Z',
            'mainEntity': ORGANIZATION_SCHEMA,
            'isPartOf': {
              '@type': 'WebSite',
              '@id': `${DOMAIN}/#website`,
              'name': 'FluteSangam',
              'url': DOMAIN
            }
          },
          ORGANIZATION_SCHEMA,
          FOUNDER_PERSON_SCHEMA,
          {
            '@type': 'BreadcrumbList',
            '@id': `${canonicalUrl}#breadcrumb`,
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Home',
                'item': DOMAIN
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': 'About FluteSangam',
                'item': canonicalUrl
              }
            ]
          }
        ]
      }
    };
  }

  // 6. FAQ Pages (Root /faq or /faq/:slug)
  if (cleanPath === '/faq' || cleanPath.startsWith('/faq/')) {
    const slug = cleanPath.replace('/faq/', '').replace('/faq', '');
    
    let title = 'Flute FAQ | Common Questions & Answers for Flute Learners | FluteSangam';
    let description = 'Find answers to common flute questions about learning, practice, bamboo flutes, raagas, breathing, maintenance, and more. Explore the FluteSangam FAQ for helpful guidance.';
    let categoryName = '';

    if (slug && FAQ_CATEGORY_METADATA[slug]) {
      const catMeta = FAQ_CATEGORY_METADATA[slug];
      title = catMeta.metaTitle;
      description = catMeta.metaDescription;
      categoryName = catMeta.categoryName;
    } else if (slug) {
      const foundCat = Object.keys(CATEGORY_SLUGS).find(k => CATEGORY_SLUGS[k] === slug);
      if (foundCat) {
        title = `${foundCat} Flute FAQ | FluteSangam`;
        categoryName = foundCat;
      }
    }

    // Generate FAQ Schema.org data ONLY for questions belonging to this specific page's category
    let faqItems: { name: string; acceptedAnswer: { text: string } }[] = [];
    if (slug) {
      const matchingFaqs = FAQ_DATA.filter(item => {
        switch (slug) {
          case 'getting-started':
            return item.category === 'Getting Started';
          case 'learning-the-flute':
            return item.category === 'Learning the Flute';
          case 'adult-learners':
            return item.category === 'Adult Learners';
          case 'choosing-the-right-flute':
          case 'choosing-a-flute':
            return item.category === 'Choosing a Flute' || item.category === 'Choosing the Right Flute';
          case 'playing-techniques':
            return item.category === 'Playing Techniques';
          case 'advanced-techniques':
            return item.category === 'Advanced Techniques';
          case 'daily-practice':
            return item.category === 'Daily Practice';
          case 'scales-and-alankars':
            return item.category === 'Scales & Alankars';
          case 'raagas':
            return item.category === 'Raagas' || item.category === 'Raagas & Sargam';
          case 'flute-care-and-maintenance':
            return item.category === 'Flute Care & Maintenance';
          case 'health-and-breathing':
            return item.category === 'Health & Breathing';
          case 'children-and-beginners':
            return item.category === 'Children & Beginners';
          case 'music-theory':
            return item.category === 'Music Theory & Notation' || item.category === 'Music Theory & Tuning' || item.category === 'Music Theory';
          case 'tuning-and-pitch':
            return item.category === 'Flute Tuning & Pitch' || item.category === 'Tuning & Pitch Calibration';
          case 'flute-accessories':
            return item.category === 'Flute Accessories' || item.category === 'Flute Accessories & Gear';
          case 'flute-types':
            return item.category === 'Flute Types' || item.category === 'Flute Types & Scales';
          case 'platform':
            return item.category === 'FluteSangam Platform';
          default:
            return item.category === categoryName;
        }
      });
      faqItems = matchingFaqs.map(item => ({
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer.replace(/\n/g, ' ')
        }
      }));
    } else {
      // General root FAQ: include only the first 10 foundational questions
      faqItems = FAQ_DATA.slice(0, 10).map(item => ({
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer.replace(/\n/g, ' ')
        }
      }));
    }

    const canonicalUrl = `${DOMAIN}/faq`;
    return {
      title,
      description,
      canonicalUrl,
      robots: slug ? 'noindex, follow' : undefined,
      component: FluteFaqView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        'mainEntity': faqItems.map(item => ({
          '@type': 'Question',
          'name': item.name,
          'acceptedAnswer': item.acceptedAnswer
        }))
      }
    };
  }

  // 7. Learn Dashboard
  if (cleanPath === '/learn') {
    const title = 'Flute Learning Hub & Lessons | FluteSangam';
    const description = 'Comprehensive step-by-step learning modules for Indian Bamboo Flute (Bansuri): posture, embouchure, alankaras, raga guides, daily Swar Sadhana routines, and fingering charts.';
    const canonicalUrl = `${DOMAIN}/learn`;
    return {
      title,
      description,
      canonicalUrl,
      component: LearnDashboard,
      jsonLd: createWebPageSchema(canonicalUrl, title, description)
    };
  }

  if (cleanPath === '/learn/intro') {
    const title = 'Bansuri Flute Guide | History, Types & Basics';
    const description = 'Learn about the bansuri flute, its history, types, finger holes, Indian classical music traditions and how the bamboo flute developed into a concert instrument.';
    const canonicalUrl = `${DOMAIN}/learn/intro`;
    return {
      title,
      description,
      canonicalUrl,
      component: LearnIntroView,
      jsonLd: createWebPageSchema(canonicalUrl, title, description)
    };
  }

  if (cleanPath === '/learn/choose-flute') {
    const title = 'Best Bansuri Scale for Beginners | Flute Scale Guide';
    const description = 'Wondering which bansuri scale is best for beginners? Learn how to choose the right flute scale, size, finger reach, and material for comfortable playing.';
    const canonicalUrl = `${DOMAIN}/learn/choose-flute`;
    return {
      title,
      description,
      canonicalUrl,
      component: LearnChooseFluteView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'LearningResource',
        'headline': 'Which Bansuri Is Best for Beginners? Flute Scale & Size Guide',
        'description': description,
        'image': `${DOMAIN}/flutesangam_icon_compressed.png`,
        'datePublished': '2026-07-26T00:00:00Z',
        'dateModified': '2026-10-11T00:00:00Z',
        'author': {
          '@type': 'Person',
          'name': 'Aplut',
          'url': `${DOMAIN}/founder`
        },
        'publisher': {
          '@type': 'Organization',
          'name': 'FluteSangam',
          'logo': {
            '@type': 'ImageObject',
            'url': `${DOMAIN}/flutesangam_icon_compressed.png`
          }
        },
        'mainEntityOfPage': {
          '@type': 'WebPage',
          '@id': `${DOMAIN}/learn/choose-flute`
        }
      }
    };
  }

  if (cleanPath === '/tools/flute-note-key-converter') {
    const title = 'Flute Note & Key Converter | Swara to Western Notes | FluteSangam';
    const description = 'Convert Indian flute swaras to Western notes, translate Western notes to swaras, and explore note relationships across different flute keys with FluteSangam’s interactive converter.';
    const canonicalUrl = `${DOMAIN}/tools/flute-note-key-converter`;
    return {
      title,
      description,
      canonicalUrl,
      component: FluteNoteKeyConverterView,
      jsonLd: createWebPageSchema(canonicalUrl, title, description)
    };
  }

  if (cleanPath === '/tools/tanpura' || cleanPath === '/tanpura') {
    const title = 'Online Tanpura for Riyaz & Flute | FluteSangam';
    const description = "Use FluteSangam's online Tanpura for your daily flute and bansuri practice. Play a steady drone to master your sargam, alankars, and ragas.";
    const canonicalUrl = `${DOMAIN}/tools/tanpura`;
    return {
      title,
      description,
      canonicalUrl,
      component: TanpuraDroneView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          createWebPageSchema(canonicalUrl, title, description),
          {
            '@type': 'WebApplication',
            '@id': `${canonicalUrl}#app`,
            'name': 'FluteSangam Online Tanpura',
            'applicationCategory': 'MusicApplication',
            'operatingSystem': 'All',
            'browserRequirements': 'Requires Web Audio API support',
            'offers': {
              '@type': 'Offer',
              'price': '0',
              'priceCurrency': 'USD'
            },
            'description': description,
            'featureList': [
              '12-pitch root tonic (Sa) selection from C to B',
              'First string tuning modes: Pa (Pancham), Ma (Madhyam), Ni (Nishad), Pure Sa',
              '4-string visual vibration animation',
              'Adjustable pluck tempo from 40 BPM to 80 BPM',
              'Fine tuning in cents and concert pitch (432Hz, 440Hz, 444Hz)'
            ]
          },
          {
            '@type': 'FAQPage',
            '@id': `${canonicalUrl}#faq`,
            'mainEntity': [
              {
                '@type': 'Question',
                'name': 'Why is practicing with a Tanpura drone essential for Bansuri players?',
                'acceptedAnswer': {
                  '@type': 'Answer',
                  'text': 'Unlike fretted or keyed instruments which use Equal Temperament, the Indian bamboo flute is played in pure Just Intonation (Gandhar and Pancham Bhava). The Tanpura produces an uninterrupted harmonic ocean of 16+ overtones, training your ear to recognize microtonal purity (Sur) and eliminate frequency beating.'
                }
              },
              {
                '@type': 'Question',
                'name': 'Should I choose Pa, Ma, or Ni for the first string tuning mode?',
                'acceptedAnswer': {
                  '@type': 'Answer',
                  'text': 'Use Pa (Pancham) for ~85% of ragas with natural Pancham. Use Ma (Shuddha Madhyam) when Pancham is omitted or when Madhyam is Vadi (Malkauns, Bageshree). Use Ni (Shuddha Nishad) for ragas that omit Pa and have a strong Nishad that leans toward Komal Re (Marwa, Puriya, Sohini).'
                }
              },
              {
                '@type': 'Question',
                'name': 'How do I match the Tanpura Root Pitch (Sa) and Pluck Tempo to my Bansuri?',
                'acceptedAnswer': {
                  '@type': 'Answer',
                  'text': 'Select the Root Pitch (Sa) that matches the natural key stamped on your Bansuri (when the top three finger holes are closed)—for example, choose E for an E Bass flute, C for a C Medium flute, or G for a G Base flute. For Pluck Tempo, start around 56–60 BPM during slow long-note Swar Sadhana and Alankars.'
                }
              }
            ]
          },
          {
            '@type': 'BreadcrumbList',
            '@id': `${canonicalUrl}#breadcrumb`,
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Home',
                'item': DOMAIN
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': 'Practice Tools',
                'item': `${DOMAIN}/learn`
              },
              {
                '@type': 'ListItem',
                'position': 3,
                'name': 'Online Tanpura Drone',
                'item': canonicalUrl
              }
            ]
          }
        ]
      }
    };
  }

  if (cleanPath === '/tools/tabla' || cleanPath === '/tabla') {
    const title = 'Online Tabla Player: Teentaal, Keherwa & More | FluteSangam';
    const description = 'Free online tabla loop player with real sound for bansuri & vocal riyaz. 8 taals (Teentaal, Keherwa, Dadra, Rupak, Ektaal), 12 Sa scales & 30-300 BPM.';
    const canonicalUrl = `${DOMAIN}/tools/tabla`;
    return {
      title,
      description,
      canonicalUrl,
      component: RiyazStudio,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          createWebPageSchema(canonicalUrl, title, description),
          {
            '@type': 'WebApplication',
            '@id': `${canonicalUrl}#app`,
            'name': 'FluteSangam Online Tabla & Taal Loop Player',
            'applicationCategory': 'MusicApplication',
            'operatingSystem': 'All',
            'browserRequirements': 'Requires Web Audio API support',
            'offers': {
              '@type': 'Offer',
              'price': '0',
              'priceCurrency': 'USD'
            },
            'description': description,
            'featureList': [
              '8 traditional taals: Teentaal, Keherwa, Dadra, Rupak, Ektaal, Jhaptaal, Bhajani, and Deepchandi',
              'Real tabla sound samples with Dayan and Bayan mixer controls',
              '12 root pitch (Sa) scales with fine-tuning in cents',
              'Adjustable tempo from 30 BPM to 300 BPM with Tap Tempo',
              'Auto-Rise tempo, 1x Thah and 2x Dugun layakari, and English/Devanagari bols'
            ]
          },
          {
            '@type': 'FAQPage',
            '@id': `${canonicalUrl}#faq`,
            'mainEntity': [
              {
                '@type': 'Question',
                'name': 'Which Taal should beginners start with?',
                'acceptedAnswer': {
                  '@type': 'Answer',
                  'text': 'Start with Keherwa (8 beats) for bhajans and songs, or Teentaal (16 beats) for alankars and classical practice at 70–90 BPM.'
                }
              },
              {
                '@type': 'Question',
                'name': 'No sound on my iPhone?',
                'acceptedAnswer': {
                  '@type': 'Answer',
                  'text': 'Turn off the side Silent switch, raise your media volume, and tap Play once directly on the screen.'
                }
              },
              {
                '@type': 'Question',
                'name': 'When should I use Fine-Tune (cents)?',
                'acceptedAnswer': {
                  '@type': 'Answer',
                  'text': 'If your bansuri sounds slightly sharp or flat with the tabla, move Fine-Tune slightly left or right until both sound in tune.'
                }
              },
              {
                '@type': 'Question',
                'name': 'What does the dash (-) mean?',
                'acceptedAnswer': {
                  '@type': 'Answer',
                  'text': 'It is a quiet rest beat. No new stroke plays, so the sound breathes while the highlighted beat keeps counting in time.'
                }
              }
            ]
          },
          {
            '@type': 'BreadcrumbList',
            '@id': `${canonicalUrl}#breadcrumb`,
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Home',
                'item': DOMAIN
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': 'Practice Tools',
                'item': `${DOMAIN}/learn`
              },
              {
                '@type': 'ListItem',
                'position': 3,
                'name': 'Online Tabla & Taal Loop Player',
                'item': canonicalUrl
              }
            ]
          }
        ]
      }
    };
  }

  if (cleanPath === '/tools/3d-bansuri-player' || cleanPath === '/tools/3d-flute') {
    const title = '3D Bansuri Player Online | Sargam Notes';
    const description = 'Play Sargam notes with an interactive 3D Bansuri Player. Enter Sa Re Ga Ma sequences and watch the corresponding flute finger positions to practise alankars, ragas and songs.';
    const canonicalUrl = `${DOMAIN}/tools/3d-bansuri-player`;
    return {
      title,
      description,
      canonicalUrl,
      component: Bansuri3DPlayerView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          createWebPageSchema(canonicalUrl, title, description),
          {
            '@type': 'WebApplication',
            '@id': `${canonicalUrl}#app`,
            'name': '3D Bansuri Player – Interactive Sargam Notes & Fingering Visualizer',
            'applicationCategory': 'MusicApplication',
            'operatingSystem': 'All',
            'browserRequirements': 'Requires Web Audio API (WebGL recommended, 2D SVG fallback available)',
            'offers': {
              '@type': 'Offer',
              'price': '0',
              'priceCurrency': 'USD'
            },
            'description': description,
            'featureList': [
              'Procedural 3D bamboo bansuri with animated open, half-closed, and closed finger positions',
              'Hindustani Sargam parser supporting ASCII, Devanagari, Mandra/Taar octaves, sustains, rests, and fast grouped notes',
              '13 standard bansuri scales defaulting to G Bass (Sa = G4, 392.0 Hz)',
              'Real G Bass bansuri sample engine with seamless sustain looping and warm synth preview fallback',
              'Camera presets (Player POV, Front View, Top-Down), Left/Right-handed grip flip, and 2D/3D toggle'
            ]
          },
          {
            '@type': 'BreadcrumbList',
            '@id': `${canonicalUrl}#breadcrumb`,
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Home',
                'item': DOMAIN
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': 'Practice Tools',
                'item': `${DOMAIN}/learn`
              },
              {
                '@type': 'ListItem',
                'position': 3,
                'name': '3D Bansuri Player',
                'item': canonicalUrl
              }
            ]
          }
        ]
      }
    };
  }

  if (cleanPath === '/tools/flute-note-detector') {
    const title = 'Flute Note Detector – Live Notes & Pitch | FluteSangam';
    const description = 'Play your flute or bansuri and see every note live in order—Sargam, Western notes, octave, and frequency (Hz). Free online tool using your mic.';
    const canonicalUrl = `${DOMAIN}/tools/flute-note-detector`;
    return {
      title,
      description,
      canonicalUrl,
      component: FluteNoteDetectorView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          createWebPageSchema(canonicalUrl, title, description),
          {
            '@type': 'WebApplication',
            '@id': `${canonicalUrl}#app`,
            'name': 'FluteSangam Flute Note Detector',
            'applicationCategory': 'MusicApplication',
            'operatingSystem': 'All',
            'browserRequirements': 'Requires Web Audio API and microphone permission',
            'offers': {
              '@type': 'Offer',
              'price': '0',
              'priceCurrency': 'USD'
            },
            'description': description,
            'featureList': [
              'Live flute and bansuri note detection logging every played note in order',
              'Switch between Both, Sargam, and Western note display modes',
              'Clear octave labels (Lower, Middle, Higher and Mandra, Madhya, Taar) with live frequency (Hz)',
              '19 flute scale presets (C Bass to G High, default C Middle = C5)',
              'Live 3-octave scale map, tuning meter, and one-click Copy Sargam / Copy Western'
            ]
          },
          {
            '@type': 'FAQPage',
            '@id': `${canonicalUrl}#faq`,
            'mainEntity': [
              {
                '@type': 'Question',
                'name': 'Why do I need to pick my flute scale (Sa) first?',
                'acceptedAnswer': {
                  '@type': 'Answer',
                  'text': 'Every bansuri has a different tonic (Sa). On a standard C Natural Middle flute (~19 inches), Madhya Sa sounds at C5 (523.3 Hz) and Mandra Pa is G4 (392.0 Hz). On a G Bass flute (~25.5 inches), Madhya Sa sounds at G4 (392.0 Hz). Choosing your flute scale lets the detector map your pitch to the exact Sargam note and octave (Mandra, Madhya, or Taar).'
                }
              },
              {
                '@type': 'Question',
                'name': 'What do the dots and apostrophes in the Sargam display mean?',
                'acceptedAnswer': {
                  '@type': 'Answer',
                  'text': 'Following standard Hindustani notation used across FluteSangam, a dot before a note (.P, .D, .N) marks the Mandra Saptak (lower octave). Plain letters (S, R, G, M, P, D, N) mark the Madhya Saptak (middle octave). An apostrophe after a note (S\', R\', G\') marks the Taar Saptak (higher octave).'
                }
              },
              {
                '@type': 'Question',
                'name': 'Does Flute Note Detector record or upload my microphone audio?',
                'acceptedAnswer': {
                  '@type': 'Answer',
                  'text': 'No. All pitch analysis happens 100% locally inside your web browser using the Web Audio API. Your audio is never recorded, stored, or sent to any server.'
                }
              },
              {
                '@type': 'Question',
                'name': 'How can I get the most accurate note detection on bansuri?',
                'acceptedAnswer': {
                  '@type': 'Answer',
                  'text': 'Sit in a quiet room (switch sensitivity to Noisy Room if a fan is running), hold your device 1 to 2 feet away from the flute, and blow clean steady notes. Breathy air sounds or playing along with loud music can make pitch detection jump.'
                }
              }
            ]
          },
          {
            '@type': 'BreadcrumbList',
            '@id': `${canonicalUrl}#breadcrumb`,
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Home',
                'item': DOMAIN
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': 'Practice Tools',
                'item': `${DOMAIN}/learn`
              },
              {
                '@type': 'ListItem',
                'position': 3,
                'name': 'Flute Note Detector',
                'item': canonicalUrl
              }
            ]
          }
        ]
      }
    };
  }

  if (cleanPath === '/tools/metronome' || cleanPath === '/metronome') {
    const title = 'Online Metronome for Flute, Bansuri & Riyaz | FluteSangam';
    const description = 'Free online metronome for flute and bansuri practice (40–240 BPM). Set 1–12 beats, Sam accents, muted rests, Taal cycles, and Dugun/Chaugun speed for riyaz.';
    const canonicalUrl = `${DOMAIN}/tools/metronome`;
    return {
      title,
      description,
      canonicalUrl,
      component: MetronomeView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          createWebPageSchema(canonicalUrl, title, description),
          {
            '@type': 'WebApplication',
            '@id': `${canonicalUrl}#app`,
            'name': 'FluteSangam Online Flute Metronome',
            'applicationCategory': 'MusicApplication',
            'operatingSystem': 'All',
            'browserRequirements': 'Requires Web Audio API support',
            'offers': {
              '@type': 'Offer',
              'price': '0',
              'priceCurrency': 'USD'
            },
            'description': description,
            'featureList': [
              'Tempo control from 40 BPM to 240 BPM with Tap Tempo',
              '1 to 12 Beats per cycle selector with Interactive Beat Accent & Mute Matrix',
              'Clear accent tick on Beat 1 (Sam) and steady beat ticks matching the Alankar practice engine',
              'Optional Western meters (2/4, 3/4, 4/4) and Hindustani Taal presets (Dadra, Rupak, Keherwa, Jhaptal, Ektaal, Teental)',
              'Optional Alankar speed subdivisions: Barabar (1x), Dugun (2x), Tigun (3x), and Chaugun (4x)'
            ]
          },
          {
            '@type': 'FAQPage',
            '@id': `${canonicalUrl}#faq`,
            'mainEntity': [
              {
                '@type': 'Question',
                'name': 'Why is practicing Bansuri with a metronome essential for beginners?',
                'acceptedAnswer': {
                  '@type': 'Answer',
                  'text': 'When playing the bamboo flute, beginners naturally slow down on difficult finger transitions (such as moving from Ma to Pa, or jumping between octaves) and speed up on easy descending runs. Practicing with a steady metronome tick exposes these micro-hesitations immediately, training your fingers and breath to move with smooth, even timing.'
                }
              },
              {
                '@type': 'Question',
                'name': 'What BPM and Beat count should a beginner choose first?',
                'acceptedAnswer': {
                  '@type': 'Answer',
                  'text': 'Start with 4 Beats at 60 to 80 BPM. For Long Notes (Swar Sadhana), set the metronome to 60 BPM (1 tick = 1 second) and hold each note for 4, 8, or 12 beats on a single calm breath. For basic Sa Re Ga Ma Alankars, start around 75–85 BPM playing one note per tick.'
                }
              },
              {
                '@type': 'Question',
                'name': 'How do the Beats from 1 to 12 work?',
                'acceptedAnswer': {
                  '@type': 'Answer',
                  'text': 'The metronome counts repeatedly from Beat 1 up to your selected Beat number (between 1 and 12). Beat 1 plays a higher-pitched accent tick so you can always hear the start of each cycle without having to look at the screen while holding your flute.'
                }
              }
            ]
          },
          {
            '@type': 'BreadcrumbList',
            '@id': `${canonicalUrl}#breadcrumb`,
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Home',
                'item': DOMAIN
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': 'Practice Tools',
                'item': `${DOMAIN}/learn`
              },
              {
                '@type': 'ListItem',
                'position': 3,
                'name': 'Online Flute Metronome',
                'item': canonicalUrl
              }
            ]
          }
        ]
      }
    };
  }

  if (cleanPath === '/learn/how-to-find-scale-of-a-song-on-flute') {
    return {
      title: 'How to Find the Scale or Key of a Song on Flute | FluteSangam',
      description: 'Learn how to find the scale or key of any song on flute, identify the tonic or Sa, test the melody, and choose a comfortable flute for playing by ear.',
      canonicalUrl: `${DOMAIN}/learn/how-to-find-scale-of-a-song-on-flute`,
      component: HowToFindSongScaleView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Article',
        'headline': 'How to Find the Scale or Key of a Song on Flute',
        'description': 'Learn how to find the scale or key of any song on flute, identify the tonic or Sa, test the melody, and choose a comfortable flute for playing by ear.',
        'image': `${DOMAIN}/flute_tuner_image.jpeg`,
        'datePublished': '2026-08-18T00:00:00Z',
        'dateModified': '2026-08-18T00:00:00Z',
        'author': {
          '@type': 'Person',
          'name': 'Aplut',
          'url': `${DOMAIN}/founder`
        },
        'publisher': {
          '@type': 'Organization',
          'name': 'FluteSangam',
          'logo': {
            '@type': 'ImageObject',
            'url': `${DOMAIN}/flutesangam_icon_compressed.png`
          }
        },
        'mainEntityOfPage': {
          '@type': 'WebPage',
          '@id': `${DOMAIN}/learn/how-to-find-scale-of-a-song-on-flute`
        }
      }
    };
  }

  if (cleanPath === '/learn/how-to-read-bansuri-notation') {
    return {
      title: 'How to Read Bansuri Notation | Beginner Guide',
      description: 'Learn how to read bansuri notation step by step, including Sargam symbols, Komal and Tivra swaras, octaves, rhythm and basic ornaments.',
      canonicalUrl: `${DOMAIN}/learn/how-to-read-bansuri-notation`,
      component: HowToReadBansuriNotationView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Article',
        'headline': 'How to Read Bansuri Notation: A Beginner’s Guide',
        'description': 'Learn how to read bansuri notation step by step, including Sargam symbols, Komal and Tivra swaras, octaves, rhythm and basic ornaments.',
        'image': `${DOMAIN}/flutesangam_icon_compressed.png`,
        'datePublished': '2026-09-01T00:00:00Z',
        'dateModified': '2026-10-11T00:00:00Z',
        'author': {
          '@type': 'Person',
          'name': 'Aplut',
          'url': `${DOMAIN}/founder`
        },
        'publisher': {
          '@type': 'Organization',
          'name': 'FluteSangam',
          'logo': {
            '@type': 'ImageObject',
            'url': `${DOMAIN}/flutesangam_icon_compressed.png`
          }
        },
        'mainEntityOfPage': {
          '@type': 'WebPage',
          '@id': `${DOMAIN}/learn/how-to-read-bansuri-notation`
        }
      }
    };
  }

  if (cleanPath === '/tuner') {
    const title = 'Online Bansuri Pitch Tuner | FluteSangam';
    const description = 'FluteSangam Online Bansuri Pitch Tuner: Tune your Indian bamboo flute accurately with real-time frequency detection and precision cent measurement.';
    const canonicalUrl = `${DOMAIN}/tuner`;
    return {
      title,
      description,
      canonicalUrl,
      component: LearnTunerView,
      jsonLd: createWebPageSchema(canonicalUrl, title, description)
    };
  }

  if (cleanPath === '/learn/basics') {
    const title = 'Bansuri Basics & Holding Technique | FluteSangam';
    const description = 'Learn correct finger positioning, posture, embouchure hole alignment, and air pressure control on the bansuri.';
    const canonicalUrl = `${DOMAIN}/learn/basics`;
    return {
      title,
      description,
      canonicalUrl,
      component: LearnBasicsView,
      jsonLd: createWebPageSchema(canonicalUrl, title, description)
    };
  }

  if (cleanPath === '/learn/fingering-chart') {
    const title = 'Bansuri Fingering Chart: Sa Re Ga Ma for 6-Hole Flute';
    const description = 'Learn Sa Re Ga Ma finger positions with our interactive 6-hole bansuri fingering chart, including shuddh, komal and tivra swars across octaves.';
    const canonicalUrl = `${DOMAIN}/learn/fingering-chart`;
    return {
      title,
      description,
      canonicalUrl,
      component: LearnFingeringChartView,
      jsonLd: createWebPageSchema(canonicalUrl, title, description)
    };
  }

  if (cleanPath === '/learn/alankaras' || cleanPath.startsWith('/learn/alankaras/')) {
    const level = (cleanPath.split('/')[3] || 'overview').toLowerCase();
    let title = 'Bansuri Alankar Practice Guide: 60 Sargam Paltas & Exercises | FluteSangam';
    let description = 'Master Indian bamboo flute with our complete guide to 60 Bansuri Alankars (Paltas). Discover practice methodology, octave navigation, and structured exercises across all levels.';
    let initialLevel: 'Beginner' | 'Intermediate' | 'Advanced' = 'Beginner';
    let viewMode: 'hub' | 'level' = 'hub';
    let canonicalUrl = `${DOMAIN}/learn/alankaras`;

    if (level === 'beginner') {
      title = 'Beginner Bansuri Alankar Exercises (20 Sargam Paltas) | FluteSangam';
      description = 'Master 20 beginner bansuri alankars (sargam paltas) on Indian bamboo flute. Practice fundamental Sa Re Ga Ma notes, double swaras, 3 & 4 note patterns, metronome timing, and finger agility.';
      initialLevel = 'Beginner';
      viewMode = 'level';
      canonicalUrl = `${DOMAIN}/learn/alankaras/beginner`;
    } else if (level === 'intermediate') {
      title = 'Intermediate Bansuri Alankar Exercises (20 Swara Paltas) | FluteSangam';
      description = 'Master 20 intermediate bansuri alankars (sargam paltas) on Indian bamboo flute. Practice vakra cross-steps, double-skips, komal swaras, half-hole fingerings, speed variations, and rhythmic laya drills.';
      initialLevel = 'Intermediate';
      viewMode = 'level';
      canonicalUrl = `${DOMAIN}/learn/alankaras/intermediate`;
    } else if (level === 'advanced') {
      title = 'Advanced Bansuri Alankar Exercises (20 Master Paltas) | FluteSangam';
      description = 'Master 20 advanced bansuri alankars (master paltas) on Indian bamboo flute. Practice fast drut taan sprints, khatka-murki ornaments, gamak oscillations, 3-octave leaps, and jhala speed drills.';
      initialLevel = 'Advanced';
      viewMode = 'level';
      canonicalUrl = `${DOMAIN}/learn/alankaras/advanced`;
    }

    return {
      title,
      description,
      canonicalUrl,
      component: LearnAlankarasView,
      componentProps: { initialLevel, viewMode },
      jsonLd: createWebPageSchema(canonicalUrl, title, description)
    };
  }

  if (cleanPath === '/learn/daily-practice-guide') {
    const title = 'Daily Flute Practice Routine: Step-by-Step Bansuri Riyaz Guide';
    const description = 'Follow a structured daily flute and bansuri practice routine for breath control, long notes, tone, fingering, alankars, rhythm and musical expression.';
    const canonicalUrl = `${DOMAIN}/learn/daily-practice-guide`;
    return {
      title,
      description,
      canonicalUrl,
      component: DailyPracticeGuideView,
      jsonLd: createWebPageSchema(canonicalUrl, title, description)
    };
  }

  if (cleanPath === '/learn/flute-scales-octaves') {
    const title = 'Bansuri Scales & Octaves Explained | FluteSangam';
    const description = 'Understanding Mandra (Lower), Madhya (Middle), and Tara (Higher) Saptaks on the Indian bamboo flute, scale conversions, and pitch keys.';
    const canonicalUrl = `${DOMAIN}/learn/flute-scales-octaves`;
    return {
      title,
      description,
      canonicalUrl,
      component: LearnScalesOctavesView,
      jsonLd: createWebPageSchema(canonicalUrl, title, description)
    };
  }

  if (cleanPath === '/learn/common-flute-mistakes') {
    const title = '15 Common Bansuri Mistakes & How to Fix Them | FluteSangam';
    const description = 'Avoid common flute playing pitfalls: airy sound, pitch sharpness, flat notes, finger leaks, shoulder tension, and improper embouchure.';
    const canonicalUrl = `${DOMAIN}/learn/common-flute-mistakes`;
    return {
      title,
      description,
      canonicalUrl,
      component: CommonFluteMistakesView,
      jsonLd: createWebPageSchema(canonicalUrl, title, description)
    };
  }

  if (cleanPath === '/learn/ma-to-pa-transition-on-flute') {
    const title = 'Ma to Pa Transition on Flute | Tips & Exercises';
    const description = 'Struggling with the Ma to Pa transition on flute? Learn finger placement, grip, breath control and practical Alankar exercises to play Ma and Pa smoothly on Bansuri.';
    const canonicalUrl = `${DOMAIN}/learn/ma-to-pa-transition-on-flute`;
    return {
      title,
      description,
      canonicalUrl,
      component: MaToPaTransitionView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Article',
            'headline': 'How to Improve Ma to Pa Transition on Flute – Beginner Tips & Exercises',
            'description': description,
            'image': `${DOMAIN}/hold_and_grip.jpeg`,
            'datePublished': '2026-12-04T00:00:00Z',
            'dateModified': '2026-12-04T00:00:00Z',
            'author': {
              '@type': 'Person',
              'name': 'Aplut',
              'url': `${DOMAIN}/founder`
            },
            'publisher': {
              '@type': 'Organization',
              'name': 'FluteSangam',
              'logo': {
                '@type': 'ImageObject',
                'url': `${DOMAIN}/flutesangam_icon_compressed.png`
              }
            },
            'mainEntityOfPage': {
              '@type': 'WebPage',
              '@id': canonicalUrl
            }
          },
          {
            '@type': 'BreadcrumbList',
            'itemListElement': [
              { '@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': DOMAIN },
              { '@type': 'ListItem', 'position': 2, 'name': 'Learn Flute', 'item': `${DOMAIN}/learn` },
              { '@type': 'ListItem', 'position': 3, 'name': 'Ma to Pa Transition on Flute', 'item': canonicalUrl }
            ]
          },
          {
            '@type': 'FAQPage',
            'mainEntity': [
              {
                '@type': 'Question',
                'name': 'Why is Ma to Pa difficult on Bansuri?',
                'acceptedAnswer': {
                  '@type': 'Answer',
                  'text': 'Moving from Ma to Pa requires closing almost every hole at once—moving from Shuddha Ma or Tivra Ma directly to Pa (all six holes sealed). Without steady thumb-and-lip anchor points, fingers lift too high or miss a hole edge, causing air leaks, squeaks, or the flute rolling out of position.'
                }
              },
              {
                '@type': 'Question',
                'name': 'How can I play Ma to Pa without a break?',
                'acceptedAnswer': {
                  '@type': 'Answer',
                  'text': 'Keep your airstream continuous across the note change rather than stopping your breath while moving your fingers. Hover your fingers closely over the holes, use the bottom-three-hole pre-close shortcut on Shuddha Ma (or keep the top hole open on fast Tivra Ma–Pa passages), and practice slowly so your fingers seal cleanly together.'
                }
              },
              {
                '@type': 'Question',
                'name': 'How long should beginners practise Ma to Pa?',
                'acceptedAnswer': {
                  '@type': 'Answer',
                  'text': 'Spend 5 to 10 focused minutes every day on slow Ma–Pa drills at 60–80 BPM before moving to songs or fast taans. Within 1 to 2 weeks of consistent daily riyaz, finger synchronization and grip stability improve noticeably.'
                }
              },
              {
                '@type': 'Question',
                'name': 'Which Alankar improves Ma to Pa transition?',
                'acceptedAnswer': {
                  '@type': 'Answer',
                  'text': 'Start with Ma Pa | Ma Pa | Ma Pa, then progress to Ga Ma Pa, Ga Ma Pa Ma, Ga Ma Pa Dha Pa Ma, and Re Ga Ma Pa Dha Pa Ma Ga.'
                }
              }
            ]
          }
        ]
      }
    };
  }

  if (cleanPath === '/alankar-generator') {
    const title = 'Interactive Alankar Pattern Generator | FluteSangam';
    const description = 'Generate custom Alankar swar patterns in any scale, tempo, or rhythmic structure for bansuri finger practice.';
    const canonicalUrl = `${DOMAIN}/alankar-generator`;
    return {
      title,
      description,
      canonicalUrl,
      component: AlankarGeneratorView,
      jsonLd: createWebPageSchema(canonicalUrl, title, description)
    };
  }

  if (cleanPath === '/learn/raagas' || cleanPath === '/ragas') {
    const title = 'Hindustani Classical Raaga Guides for Bansuri | FluteSangam';
    const description = 'Explore comprehensive Raaga guides for Indian flute: Aaroh, Avaroh, Pakad, Vadi, Samvadi, time of day, and song compositions.';
    const canonicalUrl = `${DOMAIN}/learn/raagas`;
    return {
      title,
      description,
      canonicalUrl,
      component: LearnRaagasView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        '@id': `${canonicalUrl}#webpage`,
        'url': canonicalUrl,
        'name': title,
        'description': description,
        'datePublished': '2026-07-26T00:00:00Z',
        'dateModified': '2026-09-11T00:00:00Z',
        'isPartOf': {
          '@type': 'WebSite',
          '@id': `${DOMAIN}/#website`,
          'name': 'FluteSangam',
          'url': DOMAIN
        }
      }
    };
  }

  // 8. Individual Raag Pages (Supports /learn/raga-<name>, /raag/<name>, /raag-<name>)
  const raagMap: Record<string, { title: string; desc: string; comp: React.ComponentType<any> }> = {
    'bhoopali': {
      title: 'Raag Bhoopali — Notes, Aaroh, Avaroh, Pakad & Practice | FluteSangam',
      desc: 'Master Raag Bhoopali on Indian Bamboo Flute (Bansuri): Audav-Audav pentatonic scale, Aaroh, Avaroh, Pakad, Vadi, Samvadi, and classical compositions.',
      comp: RagaBhoopaliView
    },
    'durga': {
      title: 'Raag Durga — Notes, Aaroh, Avaroh, Pakad & Practice | FluteSangam',
      desc: 'Learn Raag Durga on Indian Bamboo Flute (Bansuri): Audav-Audav scale omitting Ga and Ni, Aaroh, Avaroh, Pakad, Vadi, Samvadi, and compositions.',
      comp: RagaDurgaView
    },
    'yaman': {
      title: 'Raag Yaman Flute Notes | Aroha, Avaroha & Alap',
      desc: 'Learn Raag Yaman on flute with detailed notes, Aroha, Avaroha and Alap. Explore the important swaras, phrases and practice guidance for playing Raag Yaman.',
      comp: RagaYamanView
    },
    'hamsadhwani': {
      title: 'Raag Hamsadhwani — Notes, Aaroh, Avaroh, Pakad & Practice | FluteSangam',
      desc: 'Learn Raag Hamsadhwani on Indian Bamboo Flute (Bansuri): pentatonic scale with Shuddha Ga and Ni, Aaroh, Avaroh, Pakad, and flute compositions.',
      comp: RagaHamsadhwaniView
    },
    'bilawal': {
      title: 'Raag Bilawal — Notes, Aaroh, Avaroh, Pakad & Practice | FluteSangam',
      desc: 'Learn Raag Bilawal on Indian Bamboo Flute (Bansuri): all Shuddha swaras, Bilawal Thaat, Aaroh, Avaroh, Pakad, Vadi, Samvadi, and compositions.',
      comp: RagaBilawalView
    },
    'desh': {
      title: 'Raag Desh — Notes, Aaroh, Avaroh, Pakad & Practice | FluteSangam',
      desc: 'Master Raag Desh on Indian Bamboo Flute (Bansuri): Khamaj Thaat, Shuddha & Komal Ni usage, Aaroh, Avaroh, Pakad, and popular melodies.',
      comp: RagaDeshView
    },
    'kafi': {
      title: 'Raag Kafi Notes for Flute | Aaroh, Avaroh & Pakad',
      desc: 'Learn Raag Kafi notes for flute with Aaroh, Avaroh, Pakad, Komal Ga and Ni, Sargam notation, and practical alankars and flute exercises.',
      comp: RagaKafiView
    },
    'bageshree': {
      title: 'Raag Bageshree — Notes, Aaroh, Avaroh, Pakad & Practice | FluteSangam',
      desc: 'Master Raag Bageshree on Indian Bamboo Flute (Bansuri): midnight beauty, Komal Ga & Ni, Audav-Sampurna scale, Aaroh, Avaroh, Pakad, and compositions.',
      comp: RagaBageshreeView
    },
    'bhimpalasi': {
      title: 'Raag Bhimpalasi — Notes, Aaroh, Avaroh, Pakad & Practice | FluteSangam',
      desc: 'Learn Raag Bhimpalasi on Indian Bamboo Flute (Bansuri): afternoon Raag, Komal Ga & Ni, Audav-Sampurna scale, Aaroh, Avaroh, Pakad, and gat compositions.',
      comp: RagaBhimpalasiView
    },
    'brindavani-sarang': {
      title: 'Raag Brindavani Sarang — Notes, Aaroh, Avaroh, Pakad & Practice | FluteSangam',
      desc: 'Master Raag Brindavani Sarang on Indian Bamboo Flute (Bansuri): Audav-Audav scale, Kafi Thaat, Aaroh, Avaroh, Pakad, and classical gat compositions.',
      comp: RagaBrindavaniSarangView
    },
    'khamaj': {
      title: 'Raag Khamaj Notes | Aaroh, Avaroh & Pakad for Flute',
      desc: 'Learn Raag Khamaj with detailed notes, Aaroh, Avaroh, Pakad and flute practice guidance. Explore the Khamaj scale, important phrases and notes for playing.',
      comp: RagaKhamajView
    },
    'bhairav': {
      title: 'Raag Bhairav — Notes, Aaroh, Avaroh, Pakad & Practice | FluteSangam',
      desc: 'Master Raag Bhairav on Indian Bamboo Flute (Bansuri): morning Raag, Komal Re & Dha, Bhairav Thaat, Aaroh, Avaroh, Pakad, and devotional compositions.',
      comp: RagaBhairavView
    },
    'bihag': {
      title: 'Raag Bihag — Notes, Aaroh, Avaroh, Pakad & Practice | FluteSangam',
      desc: 'Learn Raag Bihag on Indian Bamboo Flute (Bansuri): Bilawal Thaat, Shuddha & Tivra Ma usage, Aaroh, Avaroh, Pakad, and night compositions.',
      comp: RagaBihagView
    },
    'malkauns': {
      title: 'Raag Malkauns — Notes, Aaroh, Avaroh, Pakad & Practice | FluteSangam',
      desc: 'Master Raag Malkauns on Indian Bamboo Flute (Bansuri): deep midnight Raag, Komal Ga, Dha, Ni, Audav-Audav scale, Aaroh, Avaroh, Pakad, and compositions.',
      comp: RagaMalkaunsView
    },
    'marwa': {
      title: 'Raag Marwa — Notes, Aaroh, Avaroh, Pakad & Practice | FluteSangam',
      desc: 'Learn Raag Marwa on Indian Bamboo Flute (Bansuri): sunset Raag, Komal Re & Tivra Ma, Marwa Thaat, Aaroh, Avaroh, Pakad, and classical gat compositions.',
      comp: RagaMarwaView
    },
    'jog': {
      title: 'Raag Jog — Notes, Aaroh, Avaroh, Pakad & Practice | FluteSangam',
      desc: 'Master Raag Jog on Indian Bamboo Flute (Bansuri): meditative night Raag, dual Ga usage, Audav-Shadav scale, Aaroh, Avaroh, Pakad, and compositions.',
      comp: RagaJogView
    },
    'todi': {
      title: 'Raag Todi — Notes, Aaroh, Avaroh, Pakad & Practice | FluteSangam',
      desc: 'Learn Raag Todi on Indian Bamboo Flute (Bansuri): morning Raag, Komal Re, Ga, Dha & Tivra Ma, Todi Thaat, Aaroh, Avaroh, Pakad, and classical compositions.',
      comp: RagaTodiView
    },
    'multani': {
      title: 'Raag Multani — Notes, Aaroh, Avaroh, Pakad & Practice | FluteSangam',
      desc: 'Learn Raag Multani with detailed notes, Aaroh, Avaroh, Pakad, characteristics, Aalap practice, flute tips, and an original FluteSangam learning piece.',
      comp: RagaMultaniView
    },
    'pahadi': {
      title: 'Raag Pahadi Notes for Flute | Aaroh, Avaroh & Pakad',
      desc: 'Learn Raag Pahadi on flute with notes, Aaroh, Avaroh, Pakad, Sargam exercises, Aalap and an original practice piece. Explore its expressive folk-style melodies.',
      comp: RagaPahadiView
    },
    'miyan-ki-malhar': {
      title: 'Raag Miyan Ki Malhar — Notes, Aaroh, Avaroh, Pakad & Practice | FluteSangam',
      desc: 'Master Raag Miyan Ki Malhar on Indian Bamboo Flute (Bansuri): rain Raag composed by Tansen, dual Ni & Komal Ga, Aaroh, Avaroh, Pakad, and compositions.',
      comp: RagaMiyanKiMalharView
    },
    'tilang': {
      title: 'Raag Tilang — Notes, Aaroh, Avaroh, Pakad & Practice | FluteSangam',
      desc: 'Learn Raag Tilang on Indian Bamboo Flute (Bansuri): Khamaj Thaat, Shuddha & Komal Ni, Aaroh, Avaroh, Pakad, practice drills, and original FluteSangam learning piece.',
      comp: RagaTilangView
    },
    'shivranjani': {
      title: 'Raag Shivranjani — Notes, Aaroh, Avaroh, Pakad & Practice | FluteSangam',
      desc: 'Learn Raag Shivranjani on Indian Bamboo Flute (Bansuri): Kafi Thaat, Komal Ga (g), Audav-Audav pentatonic scale, Aaroh, Avaroh, Pakad, practice drills, and original learning piece.',
      comp: RagaShivranjaniView
    },
    'jaunpuri': {
      title: 'Raag Jaunpuri — Notes, Aaroh, Avaroh, Pakad & Practice | FluteSangam',
      desc: 'Learn Raag Jaunpuri on Indian Bamboo Flute (Bansuri): Asavari Thaat, Komal Ga, Dha, Ni, Aaroh, Avaroh, Pakad, practice drills, and original learning piece.',
      comp: RagaJaunpuriView
    }
  };

  // Check if path matches a Raag route
  let raagSlug = '';
  let isRaagAlias = false;
  if (cleanPath.startsWith('/learn/raga-')) {
    raagSlug = cleanPath.replace('/learn/raga-', '');
  } else if (cleanPath.startsWith('/raag/')) {
    raagSlug = cleanPath.replace('/raag/', '');
    isRaagAlias = true;
  } else if (cleanPath.startsWith('/raag-')) {
    raagSlug = cleanPath.replace('/raag-', '');
    isRaagAlias = true;
  }

  if (raagSlug && raagMap[raagSlug]) {
    const raagInfo = raagMap[raagSlug];
    if (isRaagAlias) {
      return {
        title: raagInfo.title,
        description: raagInfo.desc,
        canonicalUrl: `${DOMAIN}/learn/raga-${raagSlug}`,
        redirectUrl: `${DOMAIN}/learn/raga-${raagSlug}`,
        robots: 'noindex, follow',
        component: raagInfo.comp
      };
    }
    return {
      title: raagInfo.title,
      description: raagInfo.desc,
      canonicalUrl: `${DOMAIN}/learn/raga-${raagSlug}`,
      component: raagInfo.comp,
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'TechArticle',
        'headline': raagInfo.title,
        'description': raagInfo.desc,
        'author': {
          '@type': 'Organization',
          'name': 'FluteSangam',
          'url': DOMAIN
        },
        'publisher': {
          '@type': 'Organization',
          'name': 'FluteSangam',
          'url': DOMAIN,
          'logo': {
            '@type': 'ImageObject',
            'url': `${DOMAIN}/flutesangam_logo.png`
          }
        },
        'datePublished': '2026-08-17T00:00:00Z',
        'dateModified': '2026-11-13T00:00:00Z',
        'url': `${DOMAIN}/learn/raga-${raagSlug}`
      }
    };
  }

  // 9. Community Members (noindex, follow)
  if (cleanPath === '/members') {
    const title = 'Community Members | FluteSangam';
    const description = 'Meet flutists, learners, and contributors in the global FluteSangam community.';
    const canonicalUrl = `${DOMAIN}/members`;
    return {
      title,
      description,
      canonicalUrl,
      robots: 'noindex, follow',
      component: MembersView,
      jsonLd: createWebPageSchema(canonicalUrl, title, description)
    };
  }

  // 10. Contact Us
  if (cleanPath === '/contact') {
    const title = 'Contact Us & Editorial Support | FluteSangam';
    const description = 'Contact FluteSangam and founder Aplut at contact@flutesangam.com for bansuri learning questions, song Sargam notation requests, editorial corrections, or community collaboration.';
    const canonicalUrl = `${DOMAIN}/contact`;
    return {
      title,
      description,
      canonicalUrl,
      component: ContactUsView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'ContactPage',
            '@id': `${canonicalUrl}#webpage`,
            'url': canonicalUrl,
            'name': title,
            'description': description,
            'datePublished': '2026-07-26T00:00:00Z',
            'dateModified': '2026-11-07T00:00:00Z',
            'mainEntity': ORGANIZATION_SCHEMA,
            'isPartOf': {
              '@type': 'WebSite',
              '@id': `${DOMAIN}/#website`,
              'name': 'FluteSangam',
              'url': DOMAIN
            }
          },
          ORGANIZATION_SCHEMA,
          FOUNDER_PERSON_SCHEMA,
          {
            '@type': 'BreadcrumbList',
            '@id': `${canonicalUrl}#breadcrumb`,
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Home',
                'item': DOMAIN
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': 'Contact FluteSangam',
                'item': canonicalUrl
              }
            ]
          }
        ]
      }
    };
  }

  // 11. Notations Library (publicly accessible, indexed, self-referencing canonical)
  if (cleanPath === '/notations') {
    const title = 'Flute & Bansuri Song Notations: Easy Notes, Lyrics & Lessons';
    const description = 'Explore FluteSangam’s flute and bansuri song notation library with song lyrics alongside Sargam notes, suggested flute scales, phrase breakdowns and practical playing tips.';
    const canonicalUrl = `${DOMAIN}/notations`;
    return {
      title,
      description,
      canonicalUrl,
      component: SongNotationsLibraryView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          createWebPageSchema(canonicalUrl, title, description),
          {
            '@type': 'BreadcrumbList',
            '@id': `${canonicalUrl}#breadcrumb`,
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Home',
                'item': DOMAIN
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': 'Song Notation',
                'item': canonicalUrl
              }
            ]
          }
        ]
      }
    };
  }

  // 12. Standalone Song Notation Pages
  if (cleanPath === '/notations/jingle-bells-flute-notes') {
    const title = 'Jingle Bells Flute Notes: Easy Sargam & Western Notes';
    const description = 'Learn Jingle Bells on flute or bansuri with easy Sargam and Western notes for the chorus and verse, plus octave guidance and beginner practice tips.';
    const canonicalUrl = `${DOMAIN}/notations/jingle-bells-flute-notes`;
    return {
      title,
      description,
      canonicalUrl,
      component: JingleBellsNotationView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          createWebPageSchema(canonicalUrl, title, description),
          {
            '@type': 'BreadcrumbList',
            '@id': `${canonicalUrl}#breadcrumb`,
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Home',
                'item': DOMAIN
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': 'Song Notation',
                'item': `${DOMAIN}/notations`
              },
              {
                '@type': 'ListItem',
                'position': 3,
                'name': 'Jingle Bells Flute Notes',
                'item': canonicalUrl
              }
            ]
          },
          {
            '@type': 'Article',
            '@id': `${canonicalUrl}#article`,
            'headline': 'Jingle Bells Flute Notes – Easy Sargam & Western Notes',
            'description': description,
            'mainEntityOfPage': canonicalUrl,
            'author': {
              '@type': 'Person',
              'name': 'Aplut',
              'url': `${DOMAIN}/founder`
            },
            'publisher': {
              '@type': 'Organization',
              'name': 'FluteSangam',
              'url': DOMAIN,
              'logo': {
                '@type': 'ImageObject',
                'url': `${DOMAIN}/flutesangam_logo.png`
              }
            },
            'datePublished': '2026-09-19T00:00:00Z',
            'dateModified': '2026-11-07T00:00:00Z'
          }
        ]
      }
    };
  }

  if (cleanPath === '/notations/happy-birthday-flute-notes') {
    const title = 'Happy Birthday Flute Notes: Easy Sargam & Western Notes';
    const description = 'Play Happy Birthday on flute or bansuri with easy Sargam and Western notes, lyrics, octave guidance, breathing marks and beginner practice tips.';
    const canonicalUrl = `${DOMAIN}/notations/happy-birthday-flute-notes`;
    return {
      title,
      description,
      canonicalUrl,
      component: HappyBirthdayNotationView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          createWebPageSchema(canonicalUrl, title, description),
          {
            '@type': 'BreadcrumbList',
            '@id': `${canonicalUrl}#breadcrumb`,
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Home',
                'item': DOMAIN
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': 'Song Notation',
                'item': `${DOMAIN}/notations`
              },
              {
                '@type': 'ListItem',
                'position': 3,
                'name': 'Happy Birthday Flute Notes',
                'item': canonicalUrl
              }
            ]
          },
          {
            '@type': 'Article',
            '@id': `${canonicalUrl}#article`,
            'headline': 'Happy Birthday Flute Notes – Easy Sargam & Western Notes',
            'description': description,
            'mainEntityOfPage': canonicalUrl,
            'author': {
              '@type': 'Person',
              'name': 'Aplut',
              'url': `${DOMAIN}/founder`
            },
            'publisher': {
              '@type': 'Organization',
              'name': 'FluteSangam',
              'url': DOMAIN,
              'logo': {
                '@type': 'ImageObject',
                'url': `${DOMAIN}/flutesangam_logo.png`
              }
            },
            'datePublished': '2026-09-19T00:00:00Z',
            'dateModified': '2026-11-07T00:00:00Z'
          }
        ]
      }
    };
  }

  if (cleanPath === '/notations/my-heart-will-go-on-flute-notes') {
    const title = 'Titanic Flute Notes: My Heart Will Go On Sargam & Western';
    const description = 'Learn the Titanic theme My Heart Will Go On on flute or bansuri with easy Sargam and Western notes, octave guidance, breath marks and beginner tips.';
    const canonicalUrl = `${DOMAIN}/notations/my-heart-will-go-on-flute-notes`;
    return {
      title,
      description,
      canonicalUrl,
      component: TitanicNotationView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          createWebPageSchema(canonicalUrl, title, description),
          {
            '@type': 'BreadcrumbList',
            '@id': `${canonicalUrl}#breadcrumb`,
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Home',
                'item': DOMAIN
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': 'Song Notation',
                'item': `${DOMAIN}/notations`
              },
              {
                '@type': 'ListItem',
                'position': 3,
                'name': 'Titanic Flute Notes',
                'item': canonicalUrl
              }
            ]
          },
          {
            '@type': 'Article',
            '@id': `${canonicalUrl}#article`,
            'headline': 'Titanic Flute Notes – My Heart Will Go On Sargam & Western Notes',
            'description': description,
            'mainEntityOfPage': canonicalUrl,
            'author': {
              '@type': 'Person',
              'name': 'Aplut',
              'url': `${DOMAIN}/founder`
            },
            'publisher': {
              '@type': 'Organization',
              'name': 'FluteSangam',
              'url': DOMAIN,
              'logo': {
                '@type': 'ImageObject',
                'url': `${DOMAIN}/flutesangam_logo.png`
              }
            },
            'datePublished': '2026-09-19T00:00:00Z',
            'dateModified': '2026-11-07T00:00:00Z'
          }
        ]
      }
    };
  }

  if (cleanPath === '/notations/tum-hi-ho-flute-notes') {
    const title = 'Tum Hi Ho Flute Notes: Easy Sargam for Bansuri';
    const description = 'Learn the main melody of Tum Hi Ho on flute or bansuri with easy Sargam notation, octave and breath guidance, phrase breakdowns and beginner playing tips.';
    const canonicalUrl = `${DOMAIN}/notations/tum-hi-ho-flute-notes`;
    return {
      title,
      description,
      canonicalUrl,
      component: TumHiHoNotationView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          createWebPageSchema(canonicalUrl, title, description),
          {
            '@type': 'BreadcrumbList',
            '@id': `${canonicalUrl}#breadcrumb`,
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Home',
                'item': DOMAIN
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': 'Song Notation',
                'item': `${DOMAIN}/notations`
              },
              {
                '@type': 'ListItem',
                'position': 3,
                'name': 'Tum Hi Ho Flute Notes',
                'item': canonicalUrl
              }
            ]
          },
          {
            '@type': 'Article',
            '@id': `${canonicalUrl}#article`,
            'headline': 'Tum Hi Ho Flute Notes – Easy Sargam for Bansuri',
            'description': description,
            'mainEntityOfPage': canonicalUrl,
            'author': {
              '@type': 'Person',
              'name': 'Aplut',
              'url': `${DOMAIN}/founder`
            },
            'publisher': {
              '@type': 'Organization',
              'name': 'FluteSangam',
              'url': DOMAIN,
              'logo': {
                '@type': 'ImageObject',
                'url': `${DOMAIN}/flutesangam_logo.png`
              }
            },
            'datePublished': '2026-09-19T00:00:00Z',
            'dateModified': '2026-11-07T00:00:00Z'
          }
        ]
      }
    };
  }

  if (cleanPath === '/notations/kal-ho-naa-ho-flute-notes') {
    const title = 'Kal Ho Naa Ho Flute Notes | Sargam & Western Notes';
    const description = 'Learn Kal Ho Naa Ho flute notes with Sargam and Western notation. Play the song melody on flute with clear notes for each section and helpful practice guidance.';
    const canonicalUrl = `${DOMAIN}/notations/kal-ho-naa-ho-flute-notes`;
    return {
      title,
      description,
      canonicalUrl,
      component: KalHoNaaHoNotationView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          createWebPageSchema(canonicalUrl, title, description),
          {
            '@type': 'BreadcrumbList',
            '@id': `${canonicalUrl}#breadcrumb`,
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Home',
                'item': DOMAIN
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': 'Song Notation',
                'item': `${DOMAIN}/notations`
              },
              {
                '@type': 'ListItem',
                'position': 3,
                'name': 'Kal Ho Naa Ho Flute Notes',
                'item': canonicalUrl
              }
            ]
          },
          {
            '@type': 'Article',
            '@id': `${canonicalUrl}#article`,
            'headline': 'Kal Ho Naa Ho Flute Notes – Sargam & Western Notes',
            'description': description,
            'mainEntityOfPage': canonicalUrl,
            'author': {
              '@type': 'Person',
              'name': 'Aplut',
              'url': `${DOMAIN}/founder`
            },
            'publisher': {
              '@type': 'Organization',
              'name': 'FluteSangam',
              'url': DOMAIN,
              'logo': {
                '@type': 'ImageObject',
                'url': `${DOMAIN}/flutesangam_logo.png`
              }
            },
            'datePublished': '2026-09-25T00:00:00Z',
            'dateModified': '2026-11-07T00:00:00Z'
          }
        ]
      }
    };
  }

  if (cleanPath === '/notations/achyutam-keshavam-flute-notes') {
    const title = 'Achyutam Keshavam Flute Notes: Easy Bansuri Sargam';
    const description = 'Learn Achyutam Keshavam on flute or bansuri with easy Sargam notation, octave guidance, breath marks, phrase-by-phrase notes and beginner playing tips.';
    const canonicalUrl = `${DOMAIN}/notations/achyutam-keshavam-flute-notes`;
    return {
      title,
      description,
      canonicalUrl,
      component: AchyutamKeshavamNotationView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          createWebPageSchema(canonicalUrl, title, description),
          {
            '@type': 'BreadcrumbList',
            '@id': `${canonicalUrl}#breadcrumb`,
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Home',
                'item': DOMAIN
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': 'Song Notation',
                'item': `${DOMAIN}/notations`
              },
              {
                '@type': 'ListItem',
                'position': 3,
                'name': 'Achyutam Keshavam Flute Notes',
                'item': canonicalUrl
              }
            ]
          },
          {
            '@type': 'Article',
            '@id': `${canonicalUrl}#article`,
            'headline': 'Achyutam Keshavam Flute Notes – Easy Sargam for Bansuri',
            'description': description,
            'mainEntityOfPage': canonicalUrl,
            'author': {
              '@type': 'Person',
              'name': 'Aplut',
              'url': `${DOMAIN}/founder`
            },
            'publisher': {
              '@type': 'Organization',
              'name': 'FluteSangam',
              'url': DOMAIN,
              'logo': {
                '@type': 'ImageObject',
                'url': `${DOMAIN}/flutesangam_logo.png`
              }
            },
            'datePublished': '2026-09-21T00:00:00Z',
            'dateModified': '2026-11-07T00:00:00Z'
          }
        ]
      }
    };
  }

  if (cleanPath === '/notations/radha-krishna-flute-notes') {
    const title = 'Radha Krishna Flute Notes | Star Bharat Theme Tune';
    const description = 'Learn to play the Radha Krishna flute tune from the Star Bharat TV serial with easy flute notes. Explore the melody in Sargam and Western notes on FluteSangam.';
    const canonicalUrl = `${DOMAIN}/notations/radha-krishna-flute-notes`;
    return {
      title,
      description,
      canonicalUrl,
      component: RadhaKrishnaNotationView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          createWebPageSchema(canonicalUrl, title, description),
          {
            '@type': 'BreadcrumbList',
            '@id': `${canonicalUrl}#breadcrumb`,
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Home',
                'item': DOMAIN
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': 'Song Notation',
                'item': `${DOMAIN}/notations`
              },
              {
                '@type': 'ListItem',
                'position': 3,
                'name': 'Radha Krishna Flute Notes',
                'item': canonicalUrl
              }
            ]
          },
          {
            '@type': 'Article',
            '@id': `${canonicalUrl}#article`,
            'headline': 'Radha Krishna Flute Notes – Star Bharat Theme Tune',
            'description': description,
            'mainEntityOfPage': canonicalUrl,
            'author': {
              '@type': 'Person',
              'name': 'Aplut',
              'url': `${DOMAIN}/founder`
            },
            'publisher': {
              '@type': 'Organization',
              'name': 'FluteSangam',
              'url': DOMAIN,
              'logo': {
                '@type': 'ImageObject',
                'url': `${DOMAIN}/flutesangam_logo.png`
              }
            },
            'datePublished': '2026-09-23T00:00:00Z',
            'dateModified': '2026-11-07T00:00:00Z'
          }
        ]
      }
    };
  }

  if (cleanPath === '/notations/jana-gana-mana-flute-notes') {
    const title = 'Jana Gana Mana Flute Notes | India’s National Anthem';
    const description = 'Learn to play Jana Gana Mana on flute with easy Sargam and flute notes. Explore the National Anthem of India with clear notation for flute practice.';
    const canonicalUrl = `${DOMAIN}/notations/jana-gana-mana-flute-notes`;
    return {
      title,
      description,
      canonicalUrl,
      component: JanaGanaManaNotationView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          createWebPageSchema(canonicalUrl, title, description),
          {
            '@type': 'BreadcrumbList',
            '@id': `${canonicalUrl}#breadcrumb`,
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Home',
                'item': DOMAIN
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': 'Song Notation',
                'item': `${DOMAIN}/notations`
              },
              {
                '@type': 'ListItem',
                'position': 3,
                'name': 'Jana Gana Mana Flute Notes',
                'item': canonicalUrl
              }
            ]
          },
          {
            '@type': 'Article',
            '@id': `${canonicalUrl}#article`,
            'headline': 'Jana Gana Mana Flute Notes – India’s National Anthem',
            'description': description,
            'mainEntityOfPage': canonicalUrl,
            'author': {
              '@type': 'Person',
              'name': 'Aplut',
              'url': `${DOMAIN}/founder`
            },
            'publisher': {
              '@type': 'Organization',
              'name': 'FluteSangam',
              'url': DOMAIN,
              'logo': {
                '@type': 'ImageObject',
                'url': `${DOMAIN}/flutesangam_logo.png`
              }
            },
            'datePublished': '2026-09-24T00:00:00Z',
            'dateModified': '2026-11-07T00:00:00Z'
          }
        ]
      }
    };
  }

  if (cleanPath === '/notations/mahabharat-krishna-theme-flute-notes') {
    const title = 'Mahabharat Krishna Theme Flute Notes | Sargam & Western';
    const description = 'Learn the Mahabharat Krishna Theme on flute with Sargam and Western notes. Explore the iconic Star Plus melody with octave markings and helpful flute practice tips.';
    const canonicalUrl = `${DOMAIN}/notations/mahabharat-krishna-theme-flute-notes`;
    return {
      title,
      description,
      canonicalUrl,
      component: MahabharatKrishnaThemeNotationView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          createWebPageSchema(canonicalUrl, title, description),
          {
            '@type': 'BreadcrumbList',
            '@id': `${canonicalUrl}#breadcrumb`,
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Home',
                'item': DOMAIN
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': 'Song Notation',
                'item': `${DOMAIN}/notations`
              },
              {
                '@type': 'ListItem',
                'position': 3,
                'name': 'Mahabharat Krishna Theme Flute Notes',
                'item': canonicalUrl
              }
            ]
          },
          {
            '@type': 'Article',
            '@id': `${canonicalUrl}#article`,
            'headline': 'Mahabharat Krishna Theme Flute Notes – Sargam & Western Notes',
            'description': description,
            'mainEntityOfPage': canonicalUrl,
            'author': {
              '@type': 'Person',
              'name': 'Aplut',
              'url': `${DOMAIN}/founder`
            },
            'publisher': {
              '@type': 'Organization',
              'name': 'FluteSangam',
              'url': DOMAIN,
              'logo': {
                '@type': 'ImageObject',
                'url': `${DOMAIN}/flutesangam_logo.png`
              }
            },
            'datePublished': '2026-09-26T00:00:00Z',
            'dateModified': '2026-11-07T00:00:00Z'
          }
        ]
      }
    };
  }

  if (cleanPath === '/notations/shri-krishna-govind-hare-murari-flute-notes') {
    const title = 'Shri Krishna Govind Hare Murari Flute Notes | Sargam & Western';
    const description = 'Learn Shri Krishna Govind Hare Murari flute notes with Sargam and Western notation. Practice this popular Krishna bhajan with clear flute notes and playing guidance.';
    const canonicalUrl = `${DOMAIN}/notations/shri-krishna-govind-hare-murari-flute-notes`;
    return {
      title,
      description,
      canonicalUrl,
      component: ShriKrishnaGovindHareMurariNotationView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          createWebPageSchema(canonicalUrl, title, description),
          {
            '@type': 'BreadcrumbList',
            '@id': `${canonicalUrl}#breadcrumb`,
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Home',
                'item': DOMAIN
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': 'Song Notation',
                'item': `${DOMAIN}/notations`
              },
              {
                '@type': 'ListItem',
                'position': 3,
                'name': 'Shri Krishna Govind Hare Murari Flute Notes',
                'item': canonicalUrl
              }
            ]
          },
          {
            '@type': 'Article',
            '@id': `${canonicalUrl}#article`,
            'headline': 'Shri Krishna Govind Hare Murari Flute Notes – Sargam & Western Notes',
            'description': description,
            'mainEntityOfPage': canonicalUrl,
            'author': {
              '@type': 'Person',
              'name': 'Aplut',
              'url': `${DOMAIN}/founder`
            },
            'publisher': {
              '@type': 'Organization',
              'name': 'FluteSangam',
              'url': DOMAIN,
              'logo': {
                '@type': 'ImageObject',
                'url': `${DOMAIN}/flutesangam_logo.png`
              }
            },
            'datePublished': '2026-09-27T00:00:00Z',
            'dateModified': '2026-11-07T00:00:00Z'
          }
        ]
      }
    };
  }

  if (cleanPath === '/notations/hothon-se-chhoo-lo-tum-flute-notes') {
    const title = 'Hothon Se Chhu Lo Tum Flute Notes | Sargam & Western';
    const description = 'Learn Hothon Se Chhu Lo Tum flute notes with Sargam and Western notation. Practice Jagjit Singh’s timeless ghazal with easy flute notes and playing tips.';
    const canonicalUrl = `${DOMAIN}/notations/hothon-se-chhoo-lo-tum-flute-notes`;
    return {
      title,
      description,
      canonicalUrl,
      component: HothonSeChhuLoTumNotationView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          createWebPageSchema(canonicalUrl, title, description),
          {
            '@type': 'BreadcrumbList',
            '@id': `${canonicalUrl}#breadcrumb`,
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Home',
                'item': DOMAIN
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': 'Song Notation',
                'item': `${DOMAIN}/notations`
              },
              {
                '@type': 'ListItem',
                'position': 3,
                'name': 'Hothon Se Chhu Lo Tum Flute Notes',
                'item': canonicalUrl
              }
            ]
          },
          {
            '@type': 'Article',
            '@id': `${canonicalUrl}#article`,
            'headline': 'Hothon Se Chhu Lo Tum Flute Notes – Sargam & Western Notes',
            'description': description,
            'mainEntityOfPage': canonicalUrl,
            'author': {
              '@type': 'Person',
              'name': 'Aplut',
              'url': `${DOMAIN}/founder`
            },
            'publisher': {
              '@type': 'Organization',
              'name': 'FluteSangam',
              'url': DOMAIN,
              'logo': {
                '@type': 'ImageObject',
                'url': `${DOMAIN}/flutesangam_logo.png`
              }
            },
            'datePublished': '2026-10-01T00:00:00Z',
            'dateModified': '2026-11-07T00:00:00Z'
          }
        ]
      }
    };
  }

  if (cleanPath === '/notations/krrish-theme-flute-notes') {
    const title = 'Krrish Theme Flute Notes | Sargam & Western';
    const description = 'Learn the Krrish theme tune on flute with Sargam and Western notes. Explore the iconic Bollywood melody with clear notation and practical flute-playing tips.';
    const canonicalUrl = `${DOMAIN}/notations/krrish-theme-flute-notes`;
    return {
      title,
      description,
      canonicalUrl,
      component: KrrishThemeNotationView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          createWebPageSchema(canonicalUrl, title, description),
          {
            '@type': 'BreadcrumbList',
            '@id': `${canonicalUrl}#breadcrumb`,
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Home',
                'item': DOMAIN
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': 'Song Notation',
                'item': `${DOMAIN}/notations`
              },
              {
                '@type': 'ListItem',
                'position': 3,
                'name': 'Krrish Theme Flute Notes',
                'item': canonicalUrl
              }
            ]
          },
          {
            '@type': 'Article',
            '@id': `${canonicalUrl}#article`,
            'headline': 'Krrish Theme Flute Notes – Sargam & Western Notes',
            'description': description,
            'mainEntityOfPage': canonicalUrl,
            'author': {
              '@type': 'Person',
              'name': 'Aplut',
              'url': `${DOMAIN}/founder`
            },
            'publisher': {
              '@type': 'Organization',
              'name': 'FluteSangam',
              'url': DOMAIN,
              'logo': {
                '@type': 'ImageObject',
                'url': `${DOMAIN}/flutesangam_logo.png`
              }
            },
            'datePublished': '2026-10-25T00:00:00Z',
            'dateModified': '2026-11-07T00:00:00Z'
          }
        ]
      }
    };
  }

  if (cleanPath === '/notations/enchanting-flute-krishna-aur-kans-flute-notes') {
    const title = 'Enchanting Flute Krishna Aur Kans Flute Notes | Sargam';
    const description = 'Learn Enchanting Flute from Krishna Aur Kans with Sargam and Western notes. Explore this beautiful Krishna-themed instrumental melody with flute notation and practical playing tips.';
    const canonicalUrl = `${DOMAIN}/notations/enchanting-flute-krishna-aur-kans-flute-notes`;
    return {
      title,
      description,
      canonicalUrl,
      component: EnchantingFluteKrishnaAurKansNotationView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          createWebPageSchema(canonicalUrl, title, description),
          {
            '@type': 'BreadcrumbList',
            '@id': `${canonicalUrl}#breadcrumb`,
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Home',
                'item': DOMAIN
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': 'Song Notation',
                'item': `${DOMAIN}/notations`
              },
              {
                '@type': 'ListItem',
                'position': 3,
                'name': 'Enchanting Flute (Krishna Aur Kans) Flute Notes',
                'item': canonicalUrl
              }
            ]
          },
          {
            '@type': 'Article',
            '@id': `${canonicalUrl}#article`,
            'headline': 'Enchanting Flute (Krishna Aur Kans) Flute Notes – Sargam & Western Notes',
            'description': description,
            'mainEntityOfPage': canonicalUrl,
            'author': {
              '@type': 'Person',
              'name': 'Aplut',
              'url': `${DOMAIN}/founder`
            },
            'publisher': {
              '@type': 'Organization',
              'name': 'FluteSangam',
              'url': DOMAIN,
              'logo': {
                '@type': 'ImageObject',
                'url': `${DOMAIN}/flutesangam_logo.png`
              }
            },
            'datePublished': '2026-10-31T00:00:00Z',
            'dateModified': '2026-11-07T00:00:00Z'
          }
        ]
      }
    };
  }

  if (cleanPath === '/notations/lag-ja-gale-flute-notes') {
    const title = 'Lag Ja Gale Flute Notes | Sargam & Western';
    const description = "Learn Lag Ja Gale flute notes with Sargam and Western notation. Practice Lata Mangeshkar's timeless melody with octave markings and helpful flute-playing tips.";
    const canonicalUrl = `${DOMAIN}/notations/lag-ja-gale-flute-notes`;
    return {
      title,
      description,
      canonicalUrl,
      component: LagJaGaleNotationView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          createWebPageSchema(canonicalUrl, title, description),
          {
            '@type': 'BreadcrumbList',
            '@id': `${canonicalUrl}#breadcrumb`,
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Home',
                'item': DOMAIN
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': 'Song Notation',
                'item': `${DOMAIN}/notations`
              },
              {
                '@type': 'ListItem',
                'position': 3,
                'name': 'Lag Ja Gale Flute Notes',
                'item': canonicalUrl
              }
            ]
          },
          {
            '@type': 'Article',
            '@id': `${canonicalUrl}#article`,
            'headline': 'Lag Ja Gale Flute Notes – Sargam & Western Notes',
            'description': description,
            'mainEntityOfPage': canonicalUrl,
            'author': {
              '@type': 'Person',
              'name': 'Aplut',
              'url': `${DOMAIN}/founder`
            },
            'publisher': {
              '@type': 'Organization',
              'name': 'FluteSangam',
              'url': DOMAIN,
              'logo': {
                '@type': 'ImageObject',
                'url': `${DOMAIN}/flutesangam_logo.png`
              }
            },
            'datePublished': '2026-10-31T00:00:00Z',
            'dateModified': '2026-11-07T00:00:00Z'
          }
        ]
      }
    };
  }

  if (cleanPath === '/notations/chhu-kar-mere-mann-ko-flute-notes') {
    const title = 'Chhu Kar Mere Mann Ko Flute Notes | Sargam & Western';
    const description = "Learn Chhu Kar Mere Mann Ko flute notes with Sargam and Western notation. Play Kishore Kumar's evergreen melody from Yaarana with octave markings and helpful flute-playing tips.";
    const canonicalUrl = `${DOMAIN}/notations/chhu-kar-mere-mann-ko-flute-notes`;
    return {
      title,
      description,
      canonicalUrl,
      component: ChhuKarMereMannKoNotationView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          createWebPageSchema(canonicalUrl, title, description),
          {
            '@type': 'BreadcrumbList',
            '@id': `${canonicalUrl}#breadcrumb`,
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Home',
                'item': DOMAIN
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': 'Song Notation',
                'item': `${DOMAIN}/notations`
              },
              {
                '@type': 'ListItem',
                'position': 3,
                'name': 'Chhu Kar Mere Mann Ko Flute Notes',
                'item': canonicalUrl
              }
            ]
          },
          {
            '@type': 'Article',
            '@id': `${canonicalUrl}#article`,
            'headline': 'Chhu Kar Mere Mann Ko Flute Notes – Sargam & Western Notes',
            'description': description,
            'mainEntityOfPage': canonicalUrl,
            'author': {
              '@type': 'Person',
              'name': 'Aplut',
              'url': `${DOMAIN}/founder`
            },
            'publisher': {
              '@type': 'Organization',
              'name': 'FluteSangam',
              'url': DOMAIN,
              'logo': {
                '@type': 'ImageObject',
                'url': `${DOMAIN}/flutesangam_logo.png`
              }
            },
            'datePublished': '2026-10-31T00:00:00Z',
            'dateModified': '2026-11-07T00:00:00Z'
          }
        ]
      }
    };
  }

  if (cleanPath === '/notations/tujhe-dekha-to-flute-notes') {
    const title = 'Tujhe Dekha To Flute Notes | Sargam & Western';
    const description = 'Learn Tujhe Dekha To Yeh Jaana Sanam flute notes with Sargam and Western notation. Play this iconic DDLJ melody with octave markings and practical flute-playing tips.';
    const canonicalUrl = `${DOMAIN}/notations/tujhe-dekha-to-flute-notes`;
    return {
      title,
      description,
      canonicalUrl,
      component: TujheDekhaToNotationView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          createWebPageSchema(canonicalUrl, title, description),
          {
            '@type': 'BreadcrumbList',
            '@id': `${canonicalUrl}#breadcrumb`,
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Home',
                'item': DOMAIN
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': 'Song Notation',
                'item': `${DOMAIN}/notations`
              },
              {
                '@type': 'ListItem',
                'position': 3,
                'name': 'Tujhe Dekha To Flute Notes',
                'item': canonicalUrl
              }
            ]
          },
          {
            '@type': 'Article',
            '@id': `${canonicalUrl}#article`,
            'headline': 'Tujhe Dekha To Flute Notes – Sargam & Western Notes',
            'description': description,
            'mainEntityOfPage': canonicalUrl,
            'author': {
              '@type': 'Person',
              'name': 'Aplut',
              'url': `${DOMAIN}/founder`
            },
            'publisher': {
              '@type': 'Organization',
              'name': 'FluteSangam',
              'url': DOMAIN,
              'logo': {
                '@type': 'ImageObject',
                'url': `${DOMAIN}/flutesangam_logo.png`
              }
            },
            'datePublished': '2026-10-31T00:00:00Z',
            'dateModified': '2026-11-07T00:00:00Z'
          }
        ]
      }
    };
  }

  if (cleanPath === '/notations/yeh-shaam-mastani-flute-notes') {
    const title = 'Yeh Shaam Mastani Flute Notes | Sargam & Western';
    const description = "Learn Yeh Shaam Mastani flute notes with Sargam and Western notation. Play Kishore Kumar's evergreen melody from Kati Patang with octave markings and practical flute-playing tips.";
    const canonicalUrl = `${DOMAIN}/notations/yeh-shaam-mastani-flute-notes`;
    return {
      title,
      description,
      canonicalUrl,
      component: YehShaamMastaniNotationView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          createWebPageSchema(canonicalUrl, title, description),
          {
            '@type': 'BreadcrumbList',
            '@id': `${canonicalUrl}#breadcrumb`,
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Home',
                'item': DOMAIN
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': 'Song Notation',
                'item': `${DOMAIN}/notations`
              },
              {
                '@type': 'ListItem',
                'position': 3,
                'name': 'Yeh Shaam Mastani Flute Notes',
                'item': canonicalUrl
              }
            ]
          },
          {
            '@type': 'Article',
            '@id': `${canonicalUrl}#article`,
            'headline': 'Yeh Shaam Mastani Flute Notes – Sargam & Western Notes',
            'description': description,
            'mainEntityOfPage': canonicalUrl,
            'author': {
              '@type': 'Person',
              'name': 'Aplut',
              'url': `${DOMAIN}/founder`
            },
            'publisher': {
              '@type': 'Organization',
              'name': 'FluteSangam',
              'url': DOMAIN,
              'logo': {
                '@type': 'ImageObject',
                'url': `${DOMAIN}/flutesangam_logo.png`
              }
            },
            'datePublished': '2026-10-31T00:00:00Z',
            'dateModified': '2026-11-07T00:00:00Z'
          }
        ]
      }
    };
  }

  if (cleanPath === '/notations/hero-1983-flute-theme-notes') {
    const title = 'Hero Movie Flute Theme Notes | Sargam & Western';
    const description = 'Learn the iconic Hero (1983) flute theme notes with Sargam and Western notation. Play the memorable Jackie Shroff movie melody with octave markings and practical bansuri tips.';
    const canonicalUrl = `${DOMAIN}/notations/hero-1983-flute-theme-notes`;
    return {
      title,
      description,
      canonicalUrl,
      component: Hero1983FluteThemeNotationView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          createWebPageSchema(canonicalUrl, title, description),
          {
            '@type': 'BreadcrumbList',
            '@id': `${canonicalUrl}#breadcrumb`,
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Home',
                'item': DOMAIN
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': 'Song Notation',
                'item': `${DOMAIN}/notations`
              },
              {
                '@type': 'ListItem',
                'position': 3,
                'name': 'Hero (1983) Flute Theme Notes',
                'item': canonicalUrl
              }
            ]
          },
          {
            '@type': 'Article',
            '@id': `${canonicalUrl}#article`,
            'headline': 'Hero (1983) Flute Theme Notes – Sargam & Western Notes',
            'description': description,
            'mainEntityOfPage': canonicalUrl,
            'author': {
              '@type': 'Person',
              'name': 'Aplut',
              'url': `${DOMAIN}/founder`
            },
            'publisher': {
              '@type': 'Organization',
              'name': 'FluteSangam',
              'url': DOMAIN,
              'logo': {
                '@type': 'ImageObject',
                'url': `${DOMAIN}/flutesangam_logo.png`
              }
            },
            'datePublished': '2026-11-22T00:00:00Z',
            'dateModified': '2026-11-22T00:00:00Z'
          }
        ]
      }
    };
  }

  if (cleanPath === '/notations/bombay-theme-flute-notes') {
    const title = 'Bombay Theme Flute Notes | Sargam & Western';
    const description = 'Learn to play the beautiful Bombay Theme by A.R. Rahman on flute. Explore easy bansuri notes and musical notation to practice this iconic melody.';
    const canonicalUrl = `${DOMAIN}/notations/bombay-theme-flute-notes`;
    return {
      title,
      description,
      canonicalUrl,
      component: BombayThemeFluteNotationView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          createWebPageSchema(canonicalUrl, title, description),
          {
            '@type': 'BreadcrumbList',
            '@id': `${canonicalUrl}#breadcrumb`,
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Home',
                'item': DOMAIN
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': 'Song Notation',
                'item': `${DOMAIN}/notations`
              },
              {
                '@type': 'ListItem',
                'position': 3,
                'name': 'Bombay Theme Flute Notes',
                'item': canonicalUrl
              }
            ]
          },
          {
            '@type': 'Article',
            '@id': `${canonicalUrl}#article`,
            'headline': 'Bombay Theme Flute Notes – Sargam & Western Notes',
            'description': description,
            'mainEntityOfPage': canonicalUrl,
            'author': {
              '@type': 'Person',
              'name': 'Aplut',
              'url': `${DOMAIN}/founder`
            },
            'publisher': {
              '@type': 'Organization',
              'name': 'FluteSangam',
              'url': DOMAIN,
              'logo': {
                '@type': 'ImageObject',
                'url': `${DOMAIN}/flutesangam_logo.png`
              }
            },
            'datePublished': '2026-11-24T00:00:00Z',
            'dateModified': '2026-11-24T00:00:00Z'
          }
        ]
      }
    };
  }

  if (cleanPath === '/notations/zara-zara-flute-notes') {
    const title = 'Zara Zara Flute Notes | Sargam & Western Notation';
    const description = "Learn Zara Zara flute notes from Rehnaa Hai Terre Dil Mein with Sargam and Western notation. Practice Bombay Jayashri's beautiful melody with octave markings and helpful flute-playing tips.";
    const canonicalUrl = `${DOMAIN}/notations/zara-zara-flute-notes`;
    return {
      title,
      description,
      canonicalUrl,
      component: ZaraZaraNotationView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          createWebPageSchema(canonicalUrl, title, description),
          {
            '@type': 'BreadcrumbList',
            '@id': `${canonicalUrl}#breadcrumb`,
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Home',
                'item': DOMAIN
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': 'Song Notation',
                'item': `${DOMAIN}/notations`
              },
              {
                '@type': 'ListItem',
                'position': 3,
                'name': 'Zara Zara Flute Notes',
                'item': canonicalUrl
              }
            ]
          },
          {
            '@type': 'Article',
            '@id': `${canonicalUrl}#article`,
            'headline': 'Zara Zara Flute Notes – Sargam & Western Notes',
            'description': description,
            'mainEntityOfPage': canonicalUrl,
            'author': {
              '@type': 'Person',
              'name': 'Aplut',
              'url': `${DOMAIN}/founder`
            },
            'publisher': {
              '@type': 'Organization',
              'name': 'FluteSangam',
              'url': DOMAIN,
              'logo': {
                '@type': 'ImageObject',
                'url': `${DOMAIN}/flutesangam_logo.png`
              }
            },
            'datePublished': '2026-11-25T00:00:00Z',
            'dateModified': '2026-11-25T00:00:00Z'
          }
        ]
      }
    };
  }

  if (cleanPath === '/notations/pehla-nasha-flute-notes') {
    const title = 'Pehla Nasha Flute Notes | Sargam & Western';
    const description = 'Learn Pehla Nasha flute notes from Jo Jeeta Wohi Sikandar with Sargam and Western notation. Play this timeless romantic melody with octave markings and practical flute-playing tips.';
    const canonicalUrl = `${DOMAIN}/notations/pehla-nasha-flute-notes`;
    return {
      title,
      description,
      canonicalUrl,
      component: PehlaNashaNotationView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          createWebPageSchema(canonicalUrl, title, description),
          {
            '@type': 'BreadcrumbList',
            '@id': `${canonicalUrl}#breadcrumb`,
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Home',
                'item': DOMAIN
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': 'Song Notation',
                'item': `${DOMAIN}/notations`
              },
              {
                '@type': 'ListItem',
                'position': 3,
                'name': 'Pehla Nasha Flute Notes',
                'item': canonicalUrl
              }
            ]
          },
          {
            '@type': 'Article',
            '@id': `${canonicalUrl}#article`,
            'headline': 'Pehla Nasha Flute Notes – Sargam & Western Notes',
            'description': description,
            'mainEntityOfPage': canonicalUrl,
            'author': {
              '@type': 'Person',
              'name': 'Aplut',
              'url': `${DOMAIN}/founder`
            },
            'publisher': {
              '@type': 'Organization',
              'name': 'FluteSangam',
              'url': DOMAIN,
              'logo': {
                '@type': 'ImageObject',
                'url': `${DOMAIN}/flutesangam_logo.png`
              }
            },
            'datePublished': '2026-11-27T00:00:00Z',
            'dateModified': '2026-11-27T00:00:00Z'
          }
        ]
      }
    };
  }

  if (cleanPath === '/notations/we-wish-you-a-merry-christmas-flute-notes') {
    const title = 'We Wish You a Merry Christmas Flute Notes | Sargam & Western';
    const description = 'Learn We Wish You a Merry Christmas flute notes with Western letter notes and Indian Sargam notation. Play this popular Christmas carol on flute with octave markings and helpful practice tips.';
    const canonicalUrl = `${DOMAIN}/notations/we-wish-you-a-merry-christmas-flute-notes`;
    return {
      title,
      description,
      canonicalUrl,
      component: WeWishYouAMerryChristmasNotationView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          createWebPageSchema(canonicalUrl, title, description),
          {
            '@type': 'BreadcrumbList',
            '@id': `${canonicalUrl}#breadcrumb`,
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Home',
                'item': DOMAIN
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': 'Song Notation',
                'item': `${DOMAIN}/notations`
              },
              {
                '@type': 'ListItem',
                'position': 3,
                'name': 'We Wish You a Merry Christmas Flute Notes',
                'item': canonicalUrl
              }
            ]
          },
          {
            '@type': 'Article',
            '@id': `${canonicalUrl}#article`,
            'headline': 'We Wish You a Merry Christmas Flute Notes – Sargam & Western Notes',
            'description': description,
            'mainEntityOfPage': canonicalUrl,
            'author': {
              '@type': 'Person',
              'name': 'Aplut',
              'url': `${DOMAIN}/founder`
            },
            'publisher': {
              '@type': 'Organization',
              'name': 'FluteSangam',
              'url': DOMAIN,
              'logo': {
                '@type': 'ImageObject',
                'url': `${DOMAIN}/flutesangam_logo.png`
              }
            },
            'datePublished': '2026-11-28T00:00:00Z',
            'dateModified': '2026-11-28T00:00:00Z'
          }
        ]
      }
    };
  }

  if (cleanPath === '/notations/pal-pal-dil-ke-paas-flute-notes') {
    const title = 'Pal Pal Dil Ke Paas Flute Notes | Sargam & Western';
    const description = 'Learn Pal Pal Dil Ke Paas flute notes with Sargam and Western notation. Play Kishore Kumar\'s timeless romantic melody with octave markings and practical flute-playing tips.';
    const canonicalUrl = `${DOMAIN}/notations/pal-pal-dil-ke-paas-flute-notes`;
    return {
      title,
      description,
      canonicalUrl,
      component: PalPalDilKePaasNotationView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          createWebPageSchema(canonicalUrl, title, description),
          {
            '@type': 'BreadcrumbList',
            '@id': `${canonicalUrl}#breadcrumb`,
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Home',
                'item': DOMAIN
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': 'Song Notation',
                'item': `${DOMAIN}/notations`
              },
              {
                '@type': 'ListItem',
                'position': 3,
                'name': 'Pal Pal Dil Ke Paas Flute Notes',
                'item': canonicalUrl
              }
            ]
          },
          {
            '@type': 'Article',
            '@id': `${canonicalUrl}#article`,
            'headline': 'Pal Pal Dil Ke Paas Flute Notes – Sargam & Western Notes',
            'description': description,
            'mainEntityOfPage': canonicalUrl,
            'author': {
              '@type': 'Person',
              'name': 'Aplut',
              'url': `${DOMAIN}/founder`
            },
            'publisher': {
              '@type': 'Organization',
              'name': 'FluteSangam',
              'url': DOMAIN,
              'logo': {
                '@type': 'ImageObject',
                'url': `${DOMAIN}/flutesangam_logo.png`
              }
            },
            'datePublished': '2026-11-29T00:00:00Z',
            'dateModified': '2026-11-29T00:00:00Z'
          }
        ]
      }
    };
  }

  if (cleanPath === '/notations/ek-pyar-ka-nagma-hai-flute-notes') {
    const title = 'Ek Pyar Ka Nagma Hai Flute Notes | Sargam & Western';
    const description = 'Learn Ek Pyar Ka Nagma Hai flute notes from Shor with Western letter notes and Indian Sargam notation. Play this timeless melody by Lata Mangeshkar and Mukesh with octave markings and practical flute-playing tips.';
    const canonicalUrl = `${DOMAIN}/notations/ek-pyar-ka-nagma-hai-flute-notes`;
    return {
      title,
      description,
      canonicalUrl,
      component: EkPyarKaNagmaHaiNotationView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          createWebPageSchema(canonicalUrl, title, description),
          {
            '@type': 'BreadcrumbList',
            '@id': `${canonicalUrl}#breadcrumb`,
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Home',
                'item': DOMAIN
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': 'Song Notation',
                'item': `${DOMAIN}/notations`
              },
              {
                '@type': 'ListItem',
                'position': 3,
                'name': 'Ek Pyar Ka Nagma Hai Flute Notes',
                'item': canonicalUrl
              }
            ]
          },
          {
            '@type': 'Article',
            '@id': `${canonicalUrl}#article`,
            'headline': 'Ek Pyar Ka Nagma Hai Flute Notes – Sargam & Western Notes',
            'description': description,
            'mainEntityOfPage': canonicalUrl,
            'author': {
              '@type': 'Person',
              'name': 'Aplut',
              'url': `${DOMAIN}/founder`
            },
            'publisher': {
              '@type': 'Organization',
              'name': 'FluteSangam',
              'url': DOMAIN,
              'logo': {
                '@type': 'ImageObject',
                'url': `${DOMAIN}/flutesangam_logo.png`
              }
            },
            'datePublished': '2026-11-29T00:00:00Z',
            'dateModified': '2026-11-29T00:00:00Z'
          }
        ]
      }
    };
  }

  if (cleanPath === '/notations/khairiyat-flute-notes') {
    const title = 'Khairiyat Flute Notes | Sargam & Western Notation';
    const description = 'Learn Khairiyat flute notes from Chhichhore with Indian Sargam and Western letter notation. Play Arijit Singh\'s soulful melody with octave markings and practical flute-playing tips.';
    const canonicalUrl = `${DOMAIN}/notations/khairiyat-flute-notes`;
    return {
      title,
      description,
      canonicalUrl,
      component: KhairiyatNotationView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          createWebPageSchema(canonicalUrl, title, description),
          {
            '@type': 'BreadcrumbList',
            '@id': `${canonicalUrl}#breadcrumb`,
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Home',
                'item': DOMAIN
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': 'Song Notation',
                'item': `${DOMAIN}/notations`
              },
              {
                '@type': 'ListItem',
                'position': 3,
                'name': 'Khairiyat Flute Notes',
                'item': canonicalUrl
              }
            ]
          },
          {
            '@type': 'Article',
            '@id': `${canonicalUrl}#article`,
            'headline': 'Khairiyat Flute Notes – Sargam & Western Notes',
            'description': description,
            'mainEntityOfPage': canonicalUrl,
            'author': {
              '@type': 'Person',
              'name': 'Aplut',
              'url': `${DOMAIN}/founder`
            },
            'publisher': {
              '@type': 'Organization',
              'name': 'FluteSangam',
              'url': DOMAIN,
              'logo': {
                '@type': 'ImageObject',
                'url': `${DOMAIN}/flutesangam_logo.png`
              }
            },
            'datePublished': '2026-12-01T00:00:00Z',
            'dateModified': '2026-12-01T00:00:00Z'
          }
        ]
      }
    };
  }

  if (cleanPath === '/notations/vande-mataram-flute-notes') {
    const title = 'Vande Mataram Flute Notes | Sargam & Western';
    const description = 'Learn Vande Mataram flute notes with Indian Sargam and Western letter notation. Play India\'s National Song on flute with octave markings and practical flute-playing tips.';
    const canonicalUrl = `${DOMAIN}/notations/vande-mataram-flute-notes`;
    return {
      title,
      description,
      canonicalUrl,
      component: VandeMataramNotationView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          createWebPageSchema(canonicalUrl, title, description),
          {
            '@type': 'BreadcrumbList',
            '@id': `${canonicalUrl}#breadcrumb`,
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Home',
                'item': DOMAIN
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': 'Song Notation',
                'item': `${DOMAIN}/notations`
              },
              {
                '@type': 'ListItem',
                'position': 3,
                'name': 'Vande Mataram Flute Notes',
                'item': canonicalUrl
              }
            ]
          },
          {
            '@type': 'Article',
            '@id': `${canonicalUrl}#article`,
            'headline': 'Vande Mataram Flute Notes – Sargam & Western Notes',
            'description': description,
            'mainEntityOfPage': canonicalUrl,
            'author': {
              '@type': 'Person',
              'name': 'Aplut',
              'url': `${DOMAIN}/founder`
            },
            'publisher': {
              '@type': 'Organization',
              'name': 'FluteSangam',
              'url': DOMAIN,
              'logo': {
                '@type': 'ImageObject',
                'url': `${DOMAIN}/flutesangam_logo.png`
              }
            },
            'datePublished': '2026-12-04T00:00:00Z',
            'dateModified': '2026-12-04T00:00:00Z'
          }
        ]
      }
    };
  }

  if (cleanPath === '/notations/moh-moh-ke-dhaage-flute-notes') {
    const title = 'Moh Moh Ke Dhaage Flute Notes | Sargam & Western';
    const description = 'Learn Moh Moh Ke Dhaage flute notes from Dum Laga Ke Haisha with Indian Sargam and Western letter notation. Play this beautiful melody with octave markings and practical flute-playing tips.';
    const canonicalUrl = `${DOMAIN}/notations/moh-moh-ke-dhaage-flute-notes`;
    return {
      title,
      description,
      canonicalUrl,
      component: MohMohKeDhaageNotationView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          createWebPageSchema(canonicalUrl, title, description),
          {
            '@type': 'BreadcrumbList',
            '@id': `${canonicalUrl}#breadcrumb`,
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Home',
                'item': DOMAIN
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': 'Song Notation',
                'item': `${DOMAIN}/notations`
              },
              {
                '@type': 'ListItem',
                'position': 3,
                'name': 'Moh Moh Ke Dhaage Flute Notes',
                'item': canonicalUrl
              }
            ]
          },
          {
            '@type': 'Article',
            '@id': `${canonicalUrl}#article`,
            'headline': 'Moh Moh Ke Dhaage Flute Notes – Sargam & Western Notes',
            'description': description,
            'mainEntityOfPage': canonicalUrl,
            'author': {
              '@type': 'Person',
              'name': 'Aplut',
              'url': `${DOMAIN}/founder`
            },
            'publisher': {
              '@type': 'Organization',
              'name': 'FluteSangam',
              'url': DOMAIN,
              'logo': {
                '@type': 'ImageObject',
                'url': `${DOMAIN}/flutesangam_logo.png`
              }
            },
            'datePublished': '2026-12-05T00:00:00Z',
            'dateModified': '2026-12-05T00:00:00Z'
          }
        ]
      }
    };
  }

  if (cleanPath === '/notations/twinkle-twinkle-little-star-flute-notes') {
    const title = 'Twinkle Twinkle Little Star Flute Notes | Easy Notes';
    const description = 'Learn Twinkle Twinkle Little Star flute notes with easy Western letter notes and Indian Sargam notation. A simple beginner-friendly flute song with octave markings and practice tips.';
    const canonicalUrl = `${DOMAIN}/notations/twinkle-twinkle-little-star-flute-notes`;
    return {
      title,
      description,
      canonicalUrl,
      component: TwinkleTwinkleLittleStarNotationView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          createWebPageSchema(canonicalUrl, title, description),
          {
            '@type': 'BreadcrumbList',
            '@id': `${canonicalUrl}#breadcrumb`,
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Home',
                'item': DOMAIN
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': 'Song Notation',
                'item': `${DOMAIN}/notations`
              },
              {
                '@type': 'ListItem',
                'position': 3,
                'name': 'Twinkle Twinkle Little Star Flute Notes',
                'item': canonicalUrl
              }
            ]
          },
          {
            '@type': 'Article',
            '@id': `${canonicalUrl}#article`,
            'headline': 'Twinkle Twinkle Little Star Flute Notes – Western & Sargam Notation',
            'description': description,
            'mainEntityOfPage': canonicalUrl,
            'author': {
              '@type': 'Person',
              'name': 'Aplut',
              'url': `${DOMAIN}/founder`
            },
            'publisher': {
              '@type': 'Organization',
              'name': 'FluteSangam',
              'url': DOMAIN,
              'logo': {
                '@type': 'ImageObject',
                'url': `${DOMAIN}/flutesangam_logo.png`
              }
            },
            'datePublished': '2026-12-07T00:00:00Z',
            'dateModified': '2026-12-07T00:00:00Z'
          }
        ]
      }
    };
  }

  if (cleanPath === '/notations/hedwigs-theme-flute-notes') {
    const title = "Hedwig's Theme Flute Notes | Harry Potter";
    const description = "Learn Hedwig's Theme flute notes from Harry Potter with Sargam and Western notation. Play John Williams' iconic magical melody with octave markings and practical flute-playing tips.";
    const canonicalUrl = `${DOMAIN}/notations/hedwigs-theme-flute-notes`;
    return {
      title,
      description,
      canonicalUrl,
      component: HedwigsThemeNotationView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          createWebPageSchema(canonicalUrl, title, description),
          {
            '@type': 'BreadcrumbList',
            '@id': `${canonicalUrl}#breadcrumb`,
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Home',
                'item': DOMAIN
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': 'Song Notation',
                'item': `${DOMAIN}/notations`
              },
              {
                '@type': 'ListItem',
                'position': 3,
                'name': "Hedwig's Theme Flute Notes",
                'item': canonicalUrl
              }
            ]
          },
          {
            '@type': 'Article',
            '@id': `${canonicalUrl}#article`,
            'headline': "Hedwig's Theme Flute Notes – Sargam & Western Notation",
            'description': description,
            'mainEntityOfPage': canonicalUrl,
            'author': {
              '@type': 'Person',
              'name': 'Aplut',
              'url': `${DOMAIN}/founder`
            },
            'publisher': {
              '@type': 'Organization',
              'name': 'FluteSangam',
              'url': DOMAIN,
              'logo': {
                '@type': 'ImageObject',
                'url': `${DOMAIN}/flutesangam_logo.png`
              }
            },
            'datePublished': '2026-12-10T00:00:00Z',
            'dateModified': '2026-12-10T00:00:00Z'
          }
        ]
      }
    };
  }

  if (cleanPath === '/notations/krishna-theme-flute-notes') {
    const title = 'Krishna Theme Flute Notes | OMG Movie';
    const description = 'Learn Krishna Theme flute notes from OMG (Oh My God!) with Sargam and Western notation. Play the beautiful flute melody composed by Meet Bros Anjjan, with octave markings and practical playing tips.';
    const canonicalUrl = `${DOMAIN}/notations/krishna-theme-flute-notes`;
    return {
      title,
      description,
      canonicalUrl,
      component: KrishnaThemeOmgNotationView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          createWebPageSchema(canonicalUrl, title, description),
          {
            '@type': 'BreadcrumbList',
            '@id': `${canonicalUrl}#breadcrumb`,
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Home',
                'item': DOMAIN
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': 'Song Notation',
                'item': `${DOMAIN}/notations`
              },
              {
                '@type': 'ListItem',
                'position': 3,
                'name': 'Krishna Theme Flute Notes (OMG Movie)',
                'item': canonicalUrl
              }
            ]
          },
          {
            '@type': 'Article',
            '@id': `${canonicalUrl}#article`,
            'headline': 'Krishna Theme Flute Notes – OMG Movie | Sargam & Western',
            'description': description,
            'mainEntityOfPage': canonicalUrl,
            'author': {
              '@type': 'Person',
              'name': 'Aplut',
              'url': `${DOMAIN}/founder`
            },
            'publisher': {
              '@type': 'Organization',
              'name': 'FluteSangam',
              'url': DOMAIN,
              'logo': {
                '@type': 'ImageObject',
                'url': `${DOMAIN}/flutesangam_logo.png`
              }
            },
            'datePublished': '2026-12-13T00:00:00Z',
            'dateModified': '2026-12-13T00:00:00Z'
          }
        ]
      }
    };
  }

  if (cleanPath === '/store/100_alankars-pdf') {
    const title = '100 Bansuri Alankars PDF | FluteSangam';
    const description = 'Download 100 Bansuri Alankars PDF (30 pages, 60 Beginner + 40 Intermediate), with 6-hole fingering chart, curriculum roadmap, riyaz tips, and 30-day practice log.';
    const canonicalUrl = `${DOMAIN}/store/100_alankars-pdf`;
    return {
      title,
      description,
      canonicalUrl,
      component: AlankarsStoreView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          createWebPageSchema(canonicalUrl, title, description),
          {
            '@type': 'BreadcrumbList',
            '@id': `${canonicalUrl}#breadcrumb`,
            'itemListElement': [
              { '@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': DOMAIN },
              { '@type': 'ListItem', 'position': 2, 'name': 'Alankars', 'item': `${DOMAIN}/learn/alankaras` },
              { '@type': 'ListItem', 'position': 3, 'name': '100 Bansuri Alankars PDF', 'item': canonicalUrl }
            ]
          },
          {
            '@type': 'Product',
            '@id': `${canonicalUrl}#product`,
            'name': '100 Bansuri Alankars PDF (FluteSangam)',
            'description': description,
            'image': `${DOMAIN}/assets/store/alankars-preview/page-1.png`,
            'brand': { '@type': 'Brand', 'name': 'FluteSangam' },
            'offers': [
              {
                '@type': 'Offer',
                'url': canonicalUrl,
                'priceCurrency': 'INR',
                'price': '99',
                'eligibleRegion': { '@type': 'Country', 'name': 'IN' },
                'availability': 'https://schema.org/InStock'
              },
              {
                '@type': 'Offer',
                'url': canonicalUrl,
                'priceCurrency': 'USD',
                'price': '4.99',
                'availability': 'https://schema.org/InStock'
              }
            ]
          }
        ]
      }
    };
  }

  if (cleanPath === '/notations/kesariya-flute-notes') {
    const title = 'Kesariya Flute Notes | Sargam & Western';
    const description = "Learn Kesariya flute notes from Brahmastra with Sargam and Western notation. Play Arijit Singh's popular melody with octave markings and practical flute-playing tips.";
    const canonicalUrl = `${DOMAIN}/notations/kesariya-flute-notes`;
    return {
      title,
      description,
      canonicalUrl,
      component: KesariyaNotationView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          createWebPageSchema(canonicalUrl, title, description),
          {
            '@type': 'BreadcrumbList',
            '@id': `${canonicalUrl}#breadcrumb`,
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Home',
                'item': DOMAIN
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': 'Song Notation',
                'item': `${DOMAIN}/notations`
              },
              {
                '@type': 'ListItem',
                'position': 3,
                'name': 'Kesariya Flute Notes',
                'item': canonicalUrl
              }
            ]
          },
          {
            '@type': 'Article',
            '@id': `${canonicalUrl}#article`,
            'headline': 'Kesariya Flute Notes – Sargam & Western Notation',
            'description': description,
            'mainEntityOfPage': canonicalUrl,
            'author': {
              '@type': 'Person',
              'name': 'Aplut',
              'url': `${DOMAIN}/founder`
            },
            'publisher': {
              '@type': 'Organization',
              'name': 'FluteSangam',
              'url': DOMAIN,
              'logo': {
                '@type': 'ImageObject',
                'url': `${DOMAIN}/flutesangam_logo.png`
              }
            },
            'datePublished': '2026-12-17T00:00:00Z',
            'dateModified': '2026-12-17T00:00:00Z'
          }
        ]
      }
    };
  }

  if (cleanPath === '/notations/jeene-laga-hoon-flute-notes') {
    const title = 'Jeene Laga Hoon Flute Notes | Sargam & Western';
    const description = "Learn Jeene Laga Hoon flute notes from Ramaiya Vastavaiya with Sargam and Western notation. Play Atif Aslam and Shreya Ghoshal's romantic melody with octave markings and practical flute-playing tips.";
    const canonicalUrl = `${DOMAIN}/notations/jeene-laga-hoon-flute-notes`;
    return {
      title,
      description,
      canonicalUrl,
      component: JeeneLagaHoonNotationView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          createWebPageSchema(canonicalUrl, title, description),
          {
            '@type': 'BreadcrumbList',
            '@id': `${canonicalUrl}#breadcrumb`,
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Home',
                'item': DOMAIN
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': 'Song Notation',
                'item': `${DOMAIN}/notations`
              },
              {
                '@type': 'ListItem',
                'position': 3,
                'name': 'Jeene Laga Hoon Flute Notes',
                'item': canonicalUrl
              }
            ]
          },
          {
            '@type': 'Article',
            '@id': `${canonicalUrl}#article`,
            'headline': 'Jeene Laga Hoon Flute Notes – Sargam & Western Notation',
            'description': description,
            'mainEntityOfPage': canonicalUrl,
            'author': {
              '@type': 'Person',
              'name': 'Aplut',
              'url': `${DOMAIN}/founder`
            },
            'publisher': {
              '@type': 'Organization',
              'name': 'FluteSangam',
              'url': DOMAIN,
              'logo': {
                '@type': 'ImageObject',
                'url': `${DOMAIN}/flutesangam_logo.png`
              }
            },
            'datePublished': '2026-12-20T00:00:00Z',
            'dateModified': '2026-12-20T00:00:00Z'
          }
        ]
      }
    };
  }

  if (cleanPath === '/notations/aye-mere-watan-ke-logon-flute-notes') {
    const title = 'Aye Mere Watan Ke Logon Flute Notes | Sargam';
    const description = "Learn Aye Mere Watan Ke Logon flute notes with Sargam and Western notation. Play Lata Mangeshkar's iconic patriotic song with octave markings and practical flute-playing tips.";
    const canonicalUrl = `${DOMAIN}/notations/aye-mere-watan-ke-logon-flute-notes`;
    return {
      title,
      description,
      canonicalUrl,
      component: AyeMereWatanKeLogonNotationView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          createWebPageSchema(canonicalUrl, title, description),
          {
            '@type': 'BreadcrumbList',
            '@id': `${canonicalUrl}#breadcrumb`,
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Home',
                'item': DOMAIN
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': 'Song Notation',
                'item': `${DOMAIN}/notations`
              },
              {
                '@type': 'ListItem',
                'position': 3,
                'name': 'Aye Mere Watan Ke Logon Flute Notes',
                'item': canonicalUrl
              }
            ]
          },
          {
            '@type': 'Article',
            '@id': `${canonicalUrl}#article`,
            'headline': 'Aye Mere Watan Ke Logon Flute Notes – Sargam & Western Notation',
            'description': description,
            'mainEntityOfPage': canonicalUrl,
            'author': {
              '@type': 'Person',
              'name': 'Aplut',
              'url': `${DOMAIN}/founder`
            },
            'publisher': {
              '@type': 'Organization',
              'name': 'FluteSangam',
              'url': DOMAIN,
              'logo': {
                '@type': 'ImageObject',
                'url': `${DOMAIN}/flutesangam_logo.png`
              }
            },
            'datePublished': '2026-12-25T00:00:00Z',
            'dateModified': '2026-12-25T00:00:00Z'
          }
        ]
      }
    };
  }

  if (cleanPath === '/notations/saare-jahan-se-achha-flute-notes') {
    const title = 'Saare Jahan Se Achha Flute Notes | Sargam & Western';
    const description = 'Learn Saare Jahan Se Achha flute notes with Sargam and Western notation. Play this iconic patriotic melody with octave markings and practical flute and bansuri playing tips.';
    const canonicalUrl = `${DOMAIN}/notations/saare-jahan-se-achha-flute-notes`;
    return {
      title,
      description,
      canonicalUrl,
      component: SaareJahanSeAchhaNotationView,
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          createWebPageSchema(canonicalUrl, title, description),
          {
            '@type': 'BreadcrumbList',
            '@id': `${canonicalUrl}#breadcrumb`,
            'itemListElement': [
              {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Home',
                'item': DOMAIN
              },
              {
                '@type': 'ListItem',
                'position': 2,
                'name': 'Song Notation',
                'item': `${DOMAIN}/notations`
              },
              {
                '@type': 'ListItem',
                'position': 3,
                'name': 'Saare Jahan Se Achha Flute Notes',
                'item': canonicalUrl
              }
            ]
          },
          {
            '@type': 'Article',
            '@id': `${canonicalUrl}#article`,
            'headline': 'Saare Jahan Se Achha Flute Notes – Sargam & Western Notation',
            'description': description,
            'mainEntityOfPage': canonicalUrl,
            'author': {
              '@type': 'Person',
              'name': 'Aplut',
              'url': `${DOMAIN}/founder`
            },
            'publisher': {
              '@type': 'Organization',
              'name': 'FluteSangam',
              'url': DOMAIN,
              'logo': {
                '@type': 'ImageObject',
                'url': `${DOMAIN}/flutesangam_logo.png`
              }
            },
            'datePublished': '2026-12-27T00:00:00Z',
            'dateModified': '2026-12-27T00:00:00Z'
          }
        ]
      }
    };
  }

  if (cleanPath.startsWith('/post/')) {
    const postId = cleanPath.replace('/post/', '').trim();
    if (postCache.has(postId)) {
      return postCache.get(postId)!;
    }

    try {
      const apiKey = 'AIzaSyA2N-RGtzr0j7RFL7O7i6c5ioj1UkuajAE';
      const firestoreDb = 'ai-studio-flutesangam-1ddb0191-a147-4a93-8968-cf11ac1d554d';
      const response = await fetch(
        `https://firestore.googleapis.com/v1/projects/gen-lang-client-0699287191/databases/${firestoreDb}/documents/posts/${postId}?key=${apiKey}`
      );

      if (response.status === 200) {
        const doc = await response.json();
        const f = doc.fields || {};

        const title = f.title?.stringValue || 'Bansuri Community Discussion';
        const description = f.description?.stringValue || 'Read and discuss bansuri flute techniques and performances on FluteSangam.';
        const authorName = f.authorName?.stringValue || 'Flute Community Member';
        const authorUsername = f.authorUsername?.stringValue || 'musician';
        const authorPhoto = f.authorPhoto?.stringValue || 'https://api.dicebear.com/7.x/adventurer/svg?seed=Flute';
        const authorLevel = f.authorLevel?.stringValue || 'Beginner';
        const category = (f.category?.stringValue || 'Question') as any;
        const likeCount = parseInt(f.likeCount?.integerValue || '0', 10);
        const commentsCount = parseInt(f.commentsCount?.integerValue || '0', 10);
        const createdAtRaw = f.createdAt?.timestampValue;
        const createdAt = createdAtRaw ? new Date(createdAtRaw) : new Date();
        const authorId = f.authorId?.stringValue || 'system';
        const imageUrl = f.imageUrl?.stringValue;
        const videoUrl = f.videoUrl?.stringValue;
        const raga = f.raga?.stringValue;

        const post: Post = {
          id: postId,
          authorId,
          authorName,
          authorUsername,
          authorPhoto,
          authorLevel,
          title,
          description,
          category,
          likes: [],
          likeCount,
          commentsCount,
          createdAt,
          imageUrl,
          videoUrl,
          raga
        };

        const pageTitle = `${title} | Flute Community | FluteSangam`;
        const metaDesc = description.length > 155 ? `${description.slice(0, 152)}...` : description;
        const canonicalUrl = `${DOMAIN}/post/${postId}`;

        const postMeta: RouteMetadata = {
          title: pageTitle,
          description: metaDesc,
          canonicalUrl,
          component: PostDetailView,
          componentProps: {
            post,
            currentUser: null,
            onBack: () => {},
            onOpenAuth: () => {},
            onOpenShare: () => {}
          },
          is404: false,
          robots: 'noindex, follow',
          jsonLd: {
            '@context': 'https://schema.org',
            '@type': 'DiscussionForumPosting',
            '@id': `${canonicalUrl}#posting`,
            'headline': title,
            'articleBody': description,
            'datePublished': createdAt.toISOString(),
            'url': canonicalUrl,
            'author': {
              '@type': 'Person',
              'name': authorName
            },
            'publisher': {
              '@type': 'Organization',
              'name': 'FluteSangam',
              'url': DOMAIN,
              'logo': `${DOMAIN}/flutesangam_icon_compressed.png`
            },
            'interactionStatistic': [
              {
                '@type': 'InteractionCounter',
                'interactionType': 'https://schema.org/LikeAction',
                'userInteractionCount': likeCount
              },
              {
                '@type': 'InteractionCounter',
                'interactionType': 'https://schema.org/CommentAction',
                'userInteractionCount': commentsCount
              }
            ]
          }
        };

        postCache.set(postId, postMeta);
        return postMeta;
      }
    } catch (error) {
      console.error('Error fetching post from Firestore:', error);
    }

    // Fallback for non-existent posts or error
    return {
      title: 'Page Not Found | FluteSangam',
      description: 'The requested discussion could not be found on FluteSangam.',
      canonicalUrl: `${DOMAIN}/404`,
      component: NotFoundView,
      is404: true
    };
  }

  // Default / 404 Fallback
  return {
    title: 'Page Not Found | FluteSangam',
    description: 'The requested page could not be found on FluteSangam.',
    canonicalUrl: `${DOMAIN}/404`,
    component: NotFoundView,
    is404: true
  };
}

export async function renderRouteHtml(path: string, templateHtml: string): Promise<{ 
  html: string; 
  title: string; 
  description: string; 
  canonicalUrl: string;
  is404: boolean;
}> {
  const meta = await getRouteMetadata(path);

  // If this is an explicit 301/permanent redirect route
  if (meta.redirectUrl) {
    const targetUrl = meta.redirectUrl;
    let redirectHtml = templateHtml;
    redirectHtml = redirectHtml.replace(/<div id="seo-fallback-content"[\s\S]*?<\/div>\s*(?=<div id="root")/i, '');
    redirectHtml = redirectHtml.replace(/<script[^>]*adsbygoogle\.js[^>]*><\/script>/gi, '');
    redirectHtml = redirectHtml.replace(/<meta name="google-adsense-account"[^>]*\/?>/gi, '');
    redirectHtml = redirectHtml.replace(/<link rel="canonical".*?\/>/gi, '');
    redirectHtml = redirectHtml.replace(/<meta name="description".*?\/>/gi, '');
    redirectHtml = redirectHtml.replace(/<meta name="title".*?\/>/gi, '');
    redirectHtml = redirectHtml.replace(/<meta name="robots".*?\/>/gi, '');
    redirectHtml = redirectHtml.replace(/<title>.*?<\/title>/s, `<title>Redirecting to ${meta.title}...</title>`);
    
    const headAdditions = `
    <meta name="robots" content="noindex, follow" />
    <meta http-equiv="refresh" content="0; url=${targetUrl}" />
    <link rel="canonical" href="${targetUrl}" />
    <script>window.location.replace("${targetUrl}");</script>
    `;
    redirectHtml = redirectHtml.replace('</head>', `${headAdditions}\n</head>`);
    
    const redirectBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; text-align: center; padding: 60px 20px; max-width: 600px; margin: 40px auto; background: #ffffff; border-radius: 16px; box-shadow: 0 4px 20px rgba(0,0,0,0.06); border: 1px solid #fed7aa;">
      <h2 style="color: #9a3412; font-size: 24px; font-weight: 700; margin-bottom: 12px;">Redirecting...</h2>
      <p style="color: #4b5563; font-size: 16px; margin-bottom: 20px;">We are taking you to the updated FAQ guide: <strong>${meta.title}</strong></p>
      <p style="color: #6b7280; font-size: 14px;">If you are not redirected automatically within a few seconds, <a href="${targetUrl}" style="color: #ea580c; text-decoration: underline; font-weight: 600;">click here</a>.</p>
    </div>
    `;
    
    const rootStartIndex = redirectHtml.indexOf('<div id="root">');
    if (rootStartIndex !== -1) {
      const rootEndIndex = redirectHtml.indexOf('</div>', rootStartIndex) + 6;
      redirectHtml = redirectHtml.substring(0, rootStartIndex) + 
        `<div id="root">${redirectBody}</div>` + 
        redirectHtml.substring(rootEndIndex);
    }
    
    return {
      html: redirectHtml,
      title: meta.title,
      description: meta.description,
      canonicalUrl: targetUrl,
      is404: false
    };
  }

  const ViewComponent = meta.component;
  const compProps = meta.componentProps || {};

  // Render the full UI layout inside MemoryRouter
  const renderedContent = ReactDOMServer.renderToString(
    <MemoryRouter initialEntries={[path]}>
      <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#fdfbf7] via-[#fff4e6] to-[#fdebd0] pb-24 md:pb-0" id="flutesangam-app-container">
        <Navbar currentUser={null} onOpenAuth={() => {}} onLogout={() => {}} onProfileUpdated={() => {}} />
        <main className="w-full max-w-(--breakpoint-2xl) mx-auto px-3 sm:px-6 lg:px-8 xl:px-10 pt-3 sm:pt-6 flex-1 pb-24 md:pb-12 min-h-[75vh]" id="main-content-layout">
          <ViewComponent {...compProps} />
          {path === '/' && (
            <>
              <AboutAuthorSection />
              <FlutePracticeFaqSection />
            </>
          )}
        </main>
        <Footer />
      </div>
    </MemoryRouter>
  );

  let finalHtml = templateHtml;

  // Clean out default static fallback container so page source shows ONLY the actual pre-rendered route content
  finalHtml = finalHtml.replace(/<div id="seo-fallback-content"[\s\S]*?<\/div>\s*(?=<div id="root")/i, '');

  // Clean out default canonical links and meta tags if present
  finalHtml = finalHtml.replace(/<link rel="canonical".*?\/>/gi, '');
  finalHtml = finalHtml.replace(/<meta name="description".*?\/>/gi, '');
  finalHtml = finalHtml.replace(/<meta name="title".*?\/>/gi, '');
  finalHtml = finalHtml.replace(/<meta name="robots".*?\/>/gi, '');
  finalHtml = finalHtml.replace(/<meta property="og:title".*?\/>/gi, '');
  finalHtml = finalHtml.replace(/<meta property="og:description".*?\/>/gi, '');
  finalHtml = finalHtml.replace(/<meta property="og:url".*?\/>/gi, '');
  finalHtml = finalHtml.replace(/<meta name="twitter:title".*?\/>/gi, '');
  finalHtml = finalHtml.replace(/<meta name="twitter:description".*?\/>/gi, '');

  // Replace Title
  const titleTag = `<title>${meta.title}</title>`;
  if (finalHtml.includes('<title>')) {
    finalHtml = finalHtml.replace(/<title>.*?<\/title>/s, titleTag);
  } else {
    finalHtml = finalHtml.replace('</head>', `  ${titleTag}\n</head>`);
  }

  const isAdExcluded = isAdExcludedRoute(path, meta.is404, meta.robots);

  // AdSense script handling: remove on non-content routes, ensure present on educational routes
  if (isAdExcluded) {
    finalHtml = finalHtml.replace(/<script[^>]*adsbygoogle\.js[^>]*><\/script>/gi, '');
    finalHtml = finalHtml.replace(/<meta name="google-adsense-account"[^>]*\/?>/gi, '');
  } else {
    if (!finalHtml.includes('adsbygoogle.js')) {
      const metaTag = finalHtml.includes('name="google-adsense-account"')
        ? ''
        : `  <meta name="google-adsense-account" content="ca-pub-1813736970267098" />\n`;
      const adSenseSnippet = `${metaTag}  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1813736970267098" crossorigin="anonymous"></script>\n`;
      finalHtml = finalHtml.replace('</head>', `${adSenseSnippet}</head>`);
    }
  }

  const robotsTag = meta.robots
    ? `<meta name="robots" content="${meta.robots}" />`
    : meta.is404
      ? '<meta name="robots" content="noindex, follow" />'
      : '<meta name="robots" content="index, follow, max-image-preview:large" />';

  // Inject Meta Description & Canonical URL & OpenGraph & JSON-LD into <head>
  const headAdditions = `
    ${robotsTag}
    <meta name="title" content="${meta.title.replace(/"/g, '&quot;')}" />
    <meta name="description" content="${meta.description.replace(/"/g, '&quot;')}" />
    <link rel="canonical" href="${meta.canonicalUrl}" />
    <meta property="og:title" content="${meta.title.replace(/"/g, '&quot;')}" />
    <meta property="og:description" content="${meta.description.replace(/"/g, '&quot;')}" />
    <meta property="og:url" content="${meta.canonicalUrl}" />
    <meta name="twitter:title" content="${meta.title.replace(/"/g, '&quot;')}" />
    <meta name="twitter:description" content="${meta.description.replace(/"/g, '&quot;')}" />
    ${meta.jsonLd ? `<script type="application/ld+json">${JSON.stringify(meta.jsonLd)}</script>` : ''}
  `;
  finalHtml = finalHtml.replace('</head>', `${headAdditions}\n</head>`);

  // Inject Pre-rendered React HTML into <div id="root">
  const rootStartIndex = finalHtml.indexOf('<div id="root">');
  if (rootStartIndex !== -1) {
    let rootEndIndex = finalHtml.indexOf('<script', rootStartIndex);
    const bodyEndIndex = finalHtml.indexOf('</body>', rootStartIndex);
    if (rootEndIndex === -1 || (bodyEndIndex !== -1 && rootEndIndex > bodyEndIndex)) {
      rootEndIndex = bodyEndIndex !== -1 ? bodyEndIndex : finalHtml.length;
    }
    finalHtml = finalHtml.substring(0, rootStartIndex) + 
      `<div id="root">${renderedContent}</div>\n  ` + 
      finalHtml.substring(rootEndIndex);
  } else {
    finalHtml = finalHtml.replace('</body>', `<div id="root">${renderedContent}</div>\n</body>`);
  }

  return {
    html: finalHtml,
    title: meta.title,
    description: meta.description,
    canonicalUrl: meta.canonicalUrl,
    is404: !!meta.is404
  };
}
