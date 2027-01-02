import React, { useState, useEffect, useRef } from 'react';
import { UserProfile, AppView } from '../types';
import { VIEW_URLS } from '../routes';
import { Music, LogOut, User, Globe, Edit3, Check, X, ShieldAlert, MapPin, Feather, Phone, Mail, MessageSquare, Wind, BookOpen, ChevronDown, Users, Zap, Menu, Info, Radio, Trash2, Sliders, CircleDot, HelpCircle, Clock, Mic, Box } from 'lucide-react';
import { CARTOON_AVATARS, getDeterministicAvatar, getSafeAvatarUrl } from '../constants/avatars';
import NotificationsDropdown from './NotificationsDropdown';

interface NavbarProps {
  currentUser: UserProfile | null;
  onOpenAuth: () => void;
  onLogout: () => void;
  onProfileUpdated: (updatedProfile: UserProfile) => void;
  currentView?: AppView;
  onViewChange?: (view: AppView) => void;
  unreadCount?: number;
  onEditingProfile?: (isEditing: boolean) => void;
  onSelectPost?: (postId: string) => void;
  onMobileMenuToggle?: (isOpen: boolean) => void;
}

export default function Navbar({ 
  currentUser, 
  onOpenAuth, 
  onLogout, 
  onProfileUpdated,
  currentView = 'community',
  onViewChange,
  unreadCount = 0,
  onEditingProfile,
  onSelectPost,
  onMobileMenuToggle
}: NavbarProps) {
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [showMobileLearnMenu, setShowMobileLearnMenu] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  
  useEffect(() => {
    onEditingProfile?.(isEditingProfile);
  }, [isEditingProfile, onEditingProfile]);

  useEffect(() => {
    onMobileMenuToggle?.(showMobileMenu);
  }, [showMobileMenu, onMobileMenuToggle]);
  
  // Editable fields
  const [editName, setEditName] = useState('');
  const [editUsername, setEditUsername] = useState('');
  const [editBio, setEditBio] = useState('');
  const [editLevel, setEditLevel] = useState<string>('Beginner');
  const [editBansuri, setEditBansuri] = useState('');
  const [editLocation, setEditLocation] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editPhotoURL, setEditPhotoURL] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleDeleteAccount = async () => {
    if (!currentUser) return;
    if (!confirm("Are you sure you want to delete your account?")) {
      return;
    }
    setDeleting(true);
    try {
      const [{ signOut }, { auth }, { deleteUserAccount }] = await Promise.all([
        import('firebase/auth'),
        import('../lib/firebase'),
        import('../lib/db'),
      ]);
      await deleteUserAccount(currentUser.uid);
      await signOut(auth);
      try { localStorage.removeItem('fs_auth_hint'); } catch {}
      onLogout();
      setIsEditingProfile(false);
      setShowProfileDropdown(false);
      alert("Your account has been deleted.");
    } catch (err: any) {
      console.error("Error deleting account:", err);
      const [{ signOut }, { auth }] = await Promise.all([
        import('firebase/auth'),
        import('../lib/firebase'),
      ]);
      await signOut(auth);
      try { localStorage.removeItem('fs_auth_hint'); } catch {}
      onLogout();
      setIsEditingProfile(false);
      setShowProfileDropdown(false);
      alert("Account marked as deleted in database.");
    } finally {
      setDeleting(false);
    }
  };

  const dropdownRef = useRef<HTMLDivElement>(null);
  const [showLearnDropdown, setShowLearnDropdown] = useState(false);
  const learnDropdownRef = useRef<HTMLDivElement>(null);
  const [showToolsDropdown, setShowToolsDropdown] = useState(false);
  const toolsDropdownRef = useRef<HTMLDivElement>(null);
  const [showMoreDropdown, setShowMoreDropdown] = useState(false);
  const moreDropdownRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const mobileMenuBtnRef = useRef<HTMLButtonElement>(null);

  // Close mobile menus on route change
  useEffect(() => {
    setShowMobileMenu(false);
    setShowProfileDropdown(false);
    setShowLearnDropdown(false);
    setShowToolsDropdown(false);
    setShowMoreDropdown(false);
  }, [currentView]);

  // Lock background body scroll when mobile menu is open on smartphones
  useEffect(() => {
    if (showMobileMenu) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [showMobileMenu]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent | TouchEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowProfileDropdown(false);
      }
      if (learnDropdownRef.current && !learnDropdownRef.current.contains(event.target as Node)) {
        setShowLearnDropdown(false);
      }
      if (toolsDropdownRef.current && !toolsDropdownRef.current.contains(event.target as Node)) {
        setShowToolsDropdown(false);
      }
      if (moreDropdownRef.current && !moreDropdownRef.current.contains(event.target as Node)) {
        setShowMoreDropdown(false);
      }
      if (
        event.type !== 'touchstart' &&
        mobileMenuRef.current && 
        !mobileMenuRef.current.contains(event.target as Node) &&
        (!mobileMenuBtnRef.current || !mobileMenuBtnRef.current.contains(event.target as Node))
      ) {
        setShowMobileMenu(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setShowMobileMenu(false);
        setShowProfileDropdown(false);
        setShowLearnDropdown(false);
        setShowToolsDropdown(false);
        setShowMoreDropdown(false);
      }
    }

    if (showProfileDropdown || showLearnDropdown || showToolsDropdown || showMoreDropdown || showMobileMenu) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside, { passive: true });
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [showProfileDropdown, showLearnDropdown, showToolsDropdown, showMoreDropdown, showMobileMenu]);


  const handleLogout = async () => {
    try {
      const [{ signOut }, { auth }] = await Promise.all([
        import('firebase/auth'),
        import('../lib/firebase'),
      ]);
      await signOut(auth);
      try { localStorage.removeItem('fs_auth_hint'); } catch {}
      onLogout();
      setShowProfileDropdown(false);
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  const startEditing = () => {
    if (!currentUser) return;
    setEditName(currentUser.displayName);
    const defaultUsername = currentUser.username || currentUser.displayName.toLowerCase().replace(/[^a-z0-9_]/g, '') || 'sadhaka';
    setEditUsername(defaultUsername);
    setEditBio(currentUser.bio);
    setEditLevel(currentUser.level);
    setEditBansuri(currentUser.bansuriType);
    setEditLocation(currentUser.location);
    setEditEmail(currentUser.email || '');
    setEditPhone(currentUser.phoneNumber || '');
    setEditPhotoURL(getSafeAvatarUrl(currentUser.photoURL, currentUser.uid));
    setErrorMsg('');
    setSuccessMsg('');
    setIsEditingProfile(true);
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    
    setLoading(true);
    setSuccessMsg('');
    setErrorMsg('');
    
    try {
      const { updateUserProfile, isEmailTaken, isPhoneTaken, isUsernameTaken } = await import('../lib/db');
      // 1. Email uniqueness check if email was modified
      const normalizedEmail = editEmail.trim().toLowerCase();
      const currentNormalizedEmail = (currentUser.email || '').trim().toLowerCase();
      if (normalizedEmail && normalizedEmail !== currentNormalizedEmail) {
        const emailTaken = await isEmailTaken(normalizedEmail, currentUser.uid);
        if (emailTaken) {
          setErrorMsg(`The email address "${editEmail}" is already taken by another flutist!`);
          setLoading(false);
          return;
        }
      }

      // 2. Phone number uniqueness check if phone was modified
      const cleanedPhone = editPhone.trim().replace(/\s+/g, '');
      const currentCleanedPhone = (currentUser.phoneNumber || '').trim().replace(/\s+/g, '');
      if (cleanedPhone && cleanedPhone !== currentCleanedPhone) {
        const phoneTaken = await isPhoneTaken(cleanedPhone, currentUser.uid);
        if (phoneTaken) {
          setErrorMsg(`The phone number "${editPhone}" is already taken by another member!`);
          setLoading(false);
          return;
        }
      }

      // 3. Username validation & uniqueness check
      const cleanedUsername = editUsername.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
      if (!cleanedUsername) {
        setErrorMsg("Username cannot be empty and can only contain alphanumeric characters and underscores.");
        setLoading(false);
        return;
      }
      if (cleanedUsername.length < 3) {
        setErrorMsg("Username must be at least 3 characters.");
        setLoading(false);
        return;
      }
      if (cleanedUsername !== (currentUser.username || '').toLowerCase()) {
        const usernameTaken = await isUsernameTaken(cleanedUsername, currentUser.uid);
        if (usernameTaken) {
          setErrorMsg(`The username "${cleanedUsername}" is already taken!`);
          setLoading(false);
          return;
        }
      }

      const updates = {
        displayName: editName,
        username: cleanedUsername,
        bio: editBio,
        level: editLevel,
        bansuriType: editBansuri,
        location: editLocation,
        email: editEmail.trim(),
        phoneNumber: editPhone.trim(),
        photoURL: getSafeAvatarUrl(editPhotoURL, currentUser.uid)
      };
      
      await updateUserProfile(currentUser.uid, updates);
      
      const updatedProfile: UserProfile = {
        ...currentUser,
        ...updates
      };
      
      onProfileUpdated(updatedProfile);
      setSuccessMsg('Your flutist profile has been updated!');
      setTimeout(() => {
        setIsEditingProfile(false);
        setSuccessMsg('');
      }, 1500);
    } catch (error: any) {
      console.error("Error updating profile:", error);
      setErrorMsg(error.message || "Failed to update profile.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <header className={`sticky top-0 frosted-navbar shadow-3xs overflow-x-clip ${showMobileMenu ? 'z-[1060]' : 'z-40'}`} id="app-navbar">
        <div className="w-full max-w-(--breakpoint-2xl) mx-auto px-2.5 sm:px-4 lg:px-8 xl:px-10 h-14 sm:h-16 flex items-center justify-between gap-1.5 sm:gap-3 lg:gap-4 xl:gap-6 min-w-0">
        {/* Brand Logo & Name */}
        <a 
          href={VIEW_URLS['home'] || '/'}
          onClick={(e) => {
            e.preventDefault();
            onViewChange?.('home');
            setShowMobileMenu(false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className="flex items-center gap-1.5 sm:gap-2.5 group focus:outline-none cursor-pointer shrink-0 mr-1 sm:mr-2 lg:mr-4"
          id="navbar-brand-logo-btn"
          title="FluteSangam - Go to Home"
        >
          <img 
            src="/flutesangam_icon_compressed.png"
            alt="FluteSangam Logo" 
            width="40"
            height="40"
            className="h-8 sm:h-9 lg:h-10 w-8 sm:w-9 lg:w-10 transition-transform group-hover:scale-105 shrink-0 object-contain drop-shadow-2xs" 
            loading="eager"
            decoding="sync"
          />
          <span className="text-xl sm:text-2xl font-display font-extrabold text-bamboo-950 group-hover:text-bamboo-800 transition-colors tracking-tight whitespace-nowrap">
            Flute<span className="text-amber-700">Sangam</span>
          </span>
        </a>

        {/* Desktop View Selector */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center space-x-0.5 xl:space-x-1 bg-bamboo-50/80 p-1 rounded-xl border border-bamboo-100/50 shrink min-w-0">
          
          {/* 1. Community */}
          <a
            href={VIEW_URLS['community'] || '/community'}
            rel="nofollow"
            onClick={(e) => { 
              e.preventDefault(); 
              onViewChange?.('community'); 
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`px-2.5 xl:px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              currentView === 'community' 
                ? 'bg-amber-600 text-white shadow-xs' 
                : 'text-gray-600 hover:text-bamboo-800 hover:bg-bamboo-100/30'
            }`}
          >
            <Globe className={`w-3.5 h-3.5 ${currentView === 'community' ? 'text-white' : 'text-amber-600'}`} />
            <span>Community</span>
          </a>

          {/* 2. Practice Tools Dropdown */}
          <div className="relative" ref={toolsDropdownRef}>
            <button
              onClick={() => setShowToolsDropdown(!showToolsDropdown)}
              className={`px-2.5 xl:px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                currentView === 'learn_tuner' || currentView === 'flute_note_detector' || currentView === 'flute_3d' || currentView === 'tanpura' || currentView === 'metronome' || currentView === 'riyaz_studio' || currentView === 'alankar_generator' || currentView === 'note_key_converter'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'text-amber-950 bg-amber-100/70 hover:bg-amber-200/80 border border-amber-300/60'
              }`}
            >
              <Radio className={`w-3.5 h-3.5 ${currentView === 'learn_tuner' || currentView === 'flute_note_detector' || currentView === 'flute_3d' || currentView === 'tanpura' || currentView === 'metronome' || currentView === 'riyaz_studio' || currentView === 'alankar_generator' || currentView === 'note_key_converter' ? 'text-white' : 'text-amber-700 animate-pulse'}`} />
              <span>Practice Tools</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-70" />
            </button>
            
            <div className={`${showToolsDropdown ? 'block' : 'hidden'} absolute top-full mt-2 left-0 w-64 bg-white rounded-xl shadow-xl border border-bamboo-100 py-1.5 z-50 overflow-hidden`}>
                <a
                  href={VIEW_URLS['flute_3d'] || '/tools/3d-bansuri-player'}
                  onClick={(e) => {
                    e.preventDefault();
                    onViewChange?.('flute_3d');
                    setShowToolsDropdown(false);
                  }}
                  className="w-full text-left px-4 py-2.5 text-xs font-bold text-amber-950 bg-amber-50/90 hover:bg-amber-100 transition border-b border-bamboo-100 cursor-pointer flex items-center justify-between"
                >
                  <span className="flex items-center gap-2">
                    <Box className="w-3.5 h-3.5 text-amber-600" />
                    <span>3D Bansuri Sargam Player</span>
                  </span>
                  <span className="text-[9px] bg-emerald-100 text-emerald-900 font-black px-1.5 py-0.5 rounded-full">New</span>
                </a>
                <a
                  href={VIEW_URLS['flute_note_detector'] || '/tools/flute-note-detector'}
                  onClick={(e) => {
                    e.preventDefault();
                    onViewChange?.('flute_note_detector');
                    setShowToolsDropdown(false);
                  }}
                  className="w-full text-left px-4 py-2.5 text-xs font-bold text-amber-950 bg-amber-50/80 hover:bg-amber-100 transition border-b border-bamboo-100 cursor-pointer flex items-center justify-between"
                >
                  <span className="flex items-center gap-2">
                    <Mic className="w-3.5 h-3.5 text-amber-600" />
                    <span>Flute Note Detector</span>
                  </span>
                </a>
                <a
                  href={VIEW_URLS['note_key_converter'] || '/tools/flute-note-key-converter'}
                  onClick={(e) => {
                    e.preventDefault();
                    onViewChange?.('note_key_converter');
                    setShowToolsDropdown(false);
                  }}
                  className="w-full text-left px-4 py-2.5 text-xs font-bold text-amber-950 bg-amber-50/80 hover:bg-amber-100 transition border-b border-bamboo-100 cursor-pointer flex items-center justify-between"
                >
                  <span className="flex items-center gap-2">
                    <Music className="w-3.5 h-3.5 text-amber-600" />
                    <span>Note &amp; Key Converter</span>
                  </span>
                </a>
                <a
                  href={VIEW_URLS['learn_tuner'] || '/tuner'}
                  onClick={(e) => {
                    e.preventDefault();
                    onViewChange?.('learn_tuner');
                    setShowToolsDropdown(false);
                  }}
                  className="w-full text-left px-4 py-2.5 text-xs font-bold text-bamboo-900 hover:bg-bamboo-50 hover:text-amber-800 transition border-b border-bamboo-100 cursor-pointer flex items-center justify-between"
                >
                  <span className="flex items-center gap-2">
                    <Radio className="w-3.5 h-3.5 text-amber-600" />
                    <span>Flute Tuner &amp; Scales</span>
                  </span>
                  <span className="text-[9px] bg-amber-200 text-amber-950 font-black px-1.5 py-0.5 rounded-full">440Hz</span>
                </a>
                <a
                  href={VIEW_URLS['alankar_generator'] || '/alankar-generator'}
                  onClick={(e) => {
                    e.preventDefault();
                    onViewChange?.('alankar_generator');
                    setShowToolsDropdown(false);
                  }}
                  className="w-full text-left px-4 py-2.5 text-xs font-bold text-bamboo-900 hover:bg-bamboo-50 hover:text-amber-800 transition cursor-pointer flex items-center gap-2 border-b border-bamboo-100"
                >
                  <Sliders className="w-3.5 h-3.5 text-amber-600" />
                  <span>Alankar Generator</span>
                </a>
                <a
                  href={VIEW_URLS['tanpura'] || '/tools/tanpura'}
                  onClick={(e) => {
                    e.preventDefault();
                    onViewChange?.('tanpura');
                    setShowToolsDropdown(false);
                  }}
                  className="w-full text-left px-4 py-2.5 text-xs font-bold text-bamboo-900 hover:bg-bamboo-50 hover:text-amber-800 transition cursor-pointer flex items-center justify-between border-b border-bamboo-100"
                >
                  <span className="flex items-center gap-2">
                    <Radio className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
                    <span>Tanpura Drone</span>
                  </span>
                </a>
                <a
                  href={VIEW_URLS['metronome'] || '/tools/metronome'}
                  onClick={(e) => {
                    e.preventDefault();
                    onViewChange?.('metronome');
                    setShowToolsDropdown(false);
                  }}
                  className="w-full text-left px-4 py-2.5 text-xs font-bold text-bamboo-900 hover:bg-bamboo-50 hover:text-amber-800 transition cursor-pointer flex items-center justify-between border-b border-bamboo-100"
                >
                  <span className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-amber-600" />
                    <span>Online Metronome</span>
                  </span>
                </a>
                <a
                  href={VIEW_URLS['riyaz_studio'] || '/tools/tabla'}
                  onClick={(e) => {
                    e.preventDefault();
                    onViewChange?.('riyaz_studio');
                    setShowToolsDropdown(false);
                  }}
                  className="w-full text-left px-4 py-2.5 text-xs font-bold text-bamboo-900 hover:bg-bamboo-50 hover:text-amber-800 transition cursor-pointer flex items-center justify-between"
                >
                  <span className="flex items-center gap-2">
                    <CircleDot className="w-3.5 h-3.5 text-amber-600" />
                    <span>Tabla &amp; Taal Studio</span>
                  </span>
                </a>
              </div>
          </div>
          
          {/* 3. Learn Flute Dropdown */}
          <div className="relative" ref={learnDropdownRef}>
            <button
              onClick={() => setShowLearnDropdown(!showLearnDropdown)}
              className={`px-2.5 xl:px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                currentView === 'learn_intro' || currentView === 'learn_basics' || currentView === 'learn_choose_flute' || currentView === 'learn_alankaras' || currentView === 'learn_raagas' || currentView === 'learn_dashboard' || currentView === 'learn_ma_to_pa'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'text-gray-600 hover:text-bamboo-800 hover:bg-bamboo-100/30'
              }`}
            >
              <BookOpen className={`w-3.5 h-3.5 ${currentView?.startsWith('learn_') ? 'text-white' : 'text-amber-600'}`} />
              <span>Learn Flute</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-70" />
            </button>
            
            <div className={`${showLearnDropdown ? 'block' : 'hidden'} absolute top-full mt-2 left-0 w-60 bg-white rounded-xl shadow-xl border border-bamboo-100 py-1.5 z-50 overflow-hidden`}>
                <a
                  href={VIEW_URLS['learn_dashboard'] || '/learn'}
                  onClick={(e) => {
                    e.preventDefault();
                    onViewChange?.('learn_dashboard');
                    setShowLearnDropdown(false);
                  }}
                  className="w-full text-left px-4 py-2.5 text-xs font-bold text-bamboo-900 bg-bamboo-50/60 hover:bg-bamboo-100/70 transition border-b border-bamboo-100 cursor-pointer flex items-center justify-between"
                >
                  <span>All Lessons Overview</span>
                  <BookOpen className="w-3.5 h-3.5 text-amber-600" />
                </a>
                <a
                  href={VIEW_URLS['learn_intro'] || '/learn/intro'}
                  onClick={(e) => {
                    e.preventDefault();
                    onViewChange?.('learn_intro');
                    setShowLearnDropdown(false);
                  }}
                  className="w-full text-left px-4 py-2.5 text-xs font-semibold text-gray-700 hover:bg-bamboo-50 hover:text-bamboo-800 transition border-b border-bamboo-50 cursor-pointer block"
                >
                  Introduction To Flute/Bansuri
                </a>
                <a
                  href={VIEW_URLS['learn_choose_flute'] || '/learn/choose-flute'}
                  onClick={(e) => {
                    e.preventDefault();
                    onViewChange?.('learn_choose_flute');
                    setShowLearnDropdown(false);
                  }}
                  className="w-full text-left px-4 py-2.5 text-xs font-semibold text-gray-700 hover:bg-bamboo-50 hover:text-bamboo-800 transition border-b border-bamboo-50 cursor-pointer block"
                >
                  Choose the Right Flute
                </a>
                <a
                  href={VIEW_URLS['learn_basics'] || '/learn/basics'}
                  onClick={(e) => {
                    e.preventDefault();
                    onViewChange?.('learn_basics');
                    setShowLearnDropdown(false);
                  }}
                  className="w-full text-left px-4 py-2.5 text-xs font-semibold text-gray-700 hover:bg-bamboo-50 hover:text-bamboo-800 transition border-b border-bamboo-50 cursor-pointer block"
                >
                  The Basics &amp; Blowing
                </a>
                <a
                  href={VIEW_URLS['learn_fingering_chart'] || '/learn/fingering-chart'}
                  onClick={(e) => {
                    e.preventDefault();
                    onViewChange?.('learn_fingering_chart');
                    setShowLearnDropdown(false);
                  }}
                  className="w-full text-left px-4 py-2.5 text-xs font-semibold text-amber-800 hover:bg-amber-50 transition border-b border-bamboo-50 cursor-pointer flex items-center justify-between"
                >
                  <span className="flex items-center gap-2">
                    <CircleDot className="w-3.5 h-3.5 text-amber-600" />
                    <span>Interactive Fingering Chart</span>
                  </span>
                  <span className="text-[9px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.5 rounded-md uppercase">Chart</span>
                </a>
                <a
                  href={VIEW_URLS['learn_alankaras'] || '/learn/alankaras'}
                  onClick={(e) => {
                    e.preventDefault();
                    onViewChange?.('learn_alankaras');
                    setShowLearnDropdown(false);
                  }}
                  className="w-full text-left px-4 py-2.5 text-xs font-semibold text-gray-700 hover:bg-bamboo-50 hover:text-bamboo-800 transition border-b border-bamboo-50 cursor-pointer block"
                >
                  Alankaras Practice
                </a>
                <a
                  href={VIEW_URLS['learn_daily_practice'] || '/learn/daily-practice-guide'}
                  onClick={(e) => {
                    e.preventDefault();
                    onViewChange?.('learn_daily_practice');
                    setShowLearnDropdown(false);
                  }}
                  className="w-full text-left px-4 py-2.5 text-xs font-semibold text-gray-700 hover:bg-bamboo-50 hover:text-bamboo-800 transition border-b border-bamboo-50 cursor-pointer block"
                >
                  Daily Flute Practice Guide
                </a>
                <a
                  href={VIEW_URLS['learn_ma_to_pa'] || '/learn/ma-to-pa-transition-on-flute'}
                  onClick={(e) => {
                    e.preventDefault();
                    onViewChange?.('learn_ma_to_pa');
                    setShowLearnDropdown(false);
                  }}
                  className="w-full text-left px-4 py-2.5 text-xs font-semibold text-gray-700 hover:bg-bamboo-50 hover:text-bamboo-800 transition border-b border-bamboo-50 cursor-pointer block"
                >
                  Ma to Pa Transition Guide
                </a>
                <a
                  href={VIEW_URLS['learn_raagas'] || '/learn/raagas'}
                  onClick={(e) => {
                    e.preventDefault();
                    onViewChange?.('learn_raagas');
                    setShowLearnDropdown(false);
                  }}
                  className="w-full text-left px-4 py-2.5 text-xs font-semibold text-gray-700 hover:bg-bamboo-50 hover:text-bamboo-800 transition cursor-pointer block"
                >
                  Classical Raagas
                </a>
              </div>
          </div>

          {/* 4. Flute FAQ (Top-level Button) */}
          <a
            href={VIEW_URLS['flute_faq'] || '/faq'}
            onClick={(e) => { e.preventDefault(); onViewChange?.('flute_faq'); }}
            className={`px-2.5 xl:px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              currentView === 'flute_faq'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'text-gray-600 hover:text-bamboo-800 hover:bg-bamboo-100/30'
            }`}
            title="Flute FAQ Knowledge Base"
          >
            <HelpCircle className={`w-3.5 h-3.5 ${currentView === 'flute_faq' ? 'text-white' : 'text-amber-600'}`} />
            <span>Flute FAQ</span>
          </a>

          {/* 5. Sangam Chats (Only visible when user is signed in) */}
          {currentUser && (
            <a
              href={VIEW_URLS['chats'] || '/chats'}
              onClick={(e) => {
                e.preventDefault();
                onViewChange?.('chats');
              }}
              className={`px-2.5 xl:px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 relative cursor-pointer whitespace-nowrap ${
                currentView === 'chats' 
                  ? 'bg-amber-600 text-white shadow-xs' 
                  : 'text-gray-600 hover:text-bamboo-800 hover:bg-bamboo-100/30'
              }`}
            >
              <MessageSquare className={`w-3.5 h-3.5 ${currentView === 'chats' ? 'text-white' : 'text-amber-600'}`} />
              <span>Chats</span>
              {unreadCount > 0 && (
                <span className="absolute -top-1.5 -right-1 bg-yellow-500 text-white text-[9px] font-black h-4.5 min-w-4.5 px-1 rounded-full flex items-center justify-center border border-white animate-bounce shadow-xs">
                  {unreadCount}
                </span>
              )}
            </a>
          )}
          
          {/* 6. Song Notation */}
          <a
            href={VIEW_URLS['notation_requests'] || '/notations'}
            onClick={(e) => { e.preventDefault(); onViewChange?.('notation_requests'); }}
            className={`px-2.5 xl:px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              currentView === 'notation_requests' || currentView === 'notation_happy_birthday' || currentView === 'notation_jingle_bells' || currentView?.startsWith('notation_')
                ? 'bg-amber-600 text-white shadow-xs'
                : 'text-amber-950 bg-amber-50/90 hover:bg-amber-100/80 border border-amber-200/80'
            }`}
            title="Song Notation Library"
          >
            <Music className={`w-3.5 h-3.5 ${currentView === 'notation_requests' || currentView?.startsWith('notation_') ? 'text-white' : 'text-amber-700'}`} />
            <span>Song Notation</span>
          </a>

          {/* 6b. PDF Workbook Store */}
          <a
            href={VIEW_URLS['store_alankars_pdf'] || '/store/100_alankars-pdf'}
            onClick={(e) => { e.preventDefault(); onViewChange?.('store_alankars_pdf'); }}
            className={`px-2.5 xl:px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              currentView === 'store_alankars_pdf'
                ? 'bg-bamboo-900 text-white shadow-xs'
                : 'text-bamboo-900 hover:text-amber-900 hover:bg-amber-100/70'
            }`}
            title="100 Bansuri Alankars PDF Workbook"
          >
            <BookOpen className={`w-3.5 h-3.5 ${currentView === 'store_alankars_pdf' ? 'text-amber-300' : 'text-amber-700'}`} />
            <span>PDF Book</span>
          </a>

          {/* 6. More Dropdown (Members & About Us) */}
          <div className="relative" ref={moreDropdownRef}>
            <button
              onClick={() => setShowMoreDropdown(!showMoreDropdown)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                currentView === 'community_members' || currentView === 'about_us'
                  ? 'bg-bamboo-700 text-white shadow-3xs'
                  : 'text-gray-600 hover:text-bamboo-800 hover:bg-bamboo-100/30'
              }`}
            >
              <span>More</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-70" />
            </button>

            <div className={`${showMoreDropdown ? 'block' : 'hidden'} absolute top-full mt-2 right-0 w-48 bg-white rounded-xl shadow-xl border border-bamboo-100 py-1.5 z-50 overflow-hidden`}>
                {currentUser && (
                  <a
                    href={VIEW_URLS['community_members'] || '/members'}
                    onClick={(e) => {
                      e.preventDefault();
                      onViewChange?.('community_members');
                      setShowMoreDropdown(false);
                    }}
                    className="w-full text-left px-4 py-2.5 text-xs font-semibold text-gray-700 hover:bg-bamboo-50 hover:text-bamboo-800 transition border-b border-bamboo-50 flex items-center gap-2 cursor-pointer"
                  >
                    <Users className="w-3.5 h-3.5 text-amber-600" />
                    <span>Flutists Directory</span>
                  </a>
                )}
                <a
                  href={VIEW_URLS['about_us'] || '/about'}
                  onClick={(e) => {
                    e.preventDefault();
                    onViewChange?.('about_us');
                    setShowMoreDropdown(false);
                  }}
                  className="w-full text-left px-4 py-2.5 text-xs font-semibold text-gray-700 hover:bg-bamboo-50 hover:text-bamboo-800 transition flex items-center gap-2 cursor-pointer"
                >
                  <Info className="w-3.5 h-3.5 text-amber-600" />
                  <span>About FluteSangam</span>
                </a>
              </div>
          </div>

        </nav>

        {/* Hamburger Menu Button (Mobile & Tablet < lg) */}
        <div className="lg:hidden">
          <button
            ref={mobileMenuBtnRef}
            onClick={() => setShowMobileMenu(prev => !prev)}
            className={`p-2 rounded-xl transition cursor-pointer flex items-center justify-center ${
              showMobileMenu 
                ? 'bg-amber-100 text-amber-900 border border-amber-300' 
                : 'text-bamboo-800 hover:bg-bamboo-50 border border-transparent'
            }`}
            aria-label={showMobileMenu ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={showMobileMenu}
          >
            {showMobileMenu ? (
              <X className="w-6 h-6 text-amber-900" />
            ) : (
              <Menu className="w-6 h-6 text-bamboo-800" />
            )}
          </button>
        </div>



        {/* Global user stats and profile management */}
        <div className="flex items-center space-x-1.5 sm:space-x-3 shrink-0 min-w-0">
          {currentUser ? (
            <>
              <NotificationsDropdown 
                currentUser={currentUser}
                onSelectPost={(postId) => onSelectPost?.(postId)}
              />

              <div className="relative" ref={dropdownRef}>
                {/* Signed in avatar button */}
              <button
                onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                className="flex items-center space-x-1.5 sm:space-x-2 p-1 rounded-xl hover:bg-bamboo-50 border border-transparent hover:border-bamboo-100/60 transition shrink min-w-0"
                id="user-profile-dropdown-trigger"
                title={currentUser.displayName}
              >
                <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 border border-bamboo-600 bg-amber-100 flex items-center justify-center">
                  <img
                    src={currentUser.photoURL}
                    alt={currentUser.displayName}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover rounded-full"
                  />
                </div>
                <span className="hidden md:inline-block text-xs font-semibold text-gray-700 truncate max-w-[80px] lg:max-w-[120px] xl:max-w-[150px] align-middle shrink min-w-0">
                  {currentUser.displayName}
                </span>
              </button>

              {/* Profile dropdown */}
              {showProfileDropdown && (
                <div 
                  className="absolute right-0 mt-2.5 w-72 max-w-[calc(100vw-1.5rem)] bg-white border border-bamboo-100/80 rounded-2xl shadow-xl p-4 space-y-3.5 origin-top-right animate-fadeIn z-50 overflow-hidden"
                  id="user-profile-dropdown"
                >
                  <div className="flex items-center space-x-3 border-b border-gray-100 pb-3 min-w-0">
                    <div className="w-12 h-12 rounded-full overflow-hidden shrink-0 border border-bamboo-600 bg-amber-100 flex items-center justify-center">
                      <img
                        src={currentUser.photoURL}
                        alt={currentUser.displayName}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover rounded-full"
                      />
                    </div>
                    <div className="min-w-0 flex-1 overflow-hidden">
                      <h4 className="font-bold text-sm text-gray-800 flex items-center gap-1.5 min-w-0">
                        <span className="truncate min-w-0">{currentUser.displayName}</span>
                        <span className="text-[8px] bg-bamboo-100 text-bamboo-800 px-1 py-0.5 rounded font-bold uppercase shrink-0">
                          {currentUser.level}
                        </span>
                      </h4>
                      <p className="text-[10px] text-gray-400 font-medium flex items-center gap-0.5 mt-0.5 min-w-0 truncate">
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span className="truncate min-w-0">{currentUser.location}</span>
                      </p>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between py-1 border-b border-gray-50">
                      <span className="text-gray-400 font-medium">Bansuri Key:</span>
                      <span className="font-semibold text-bamboo-800">{currentUser.bansuriType}</span>
                    </div>
                    <p className="text-gray-600 leading-normal italic text-[11px] pt-1">
                      "{currentUser.bio}"
                    </p>
                  </div>

                  <div className="flex gap-2 pt-2 border-t border-gray-100">
                    <button
                      onClick={startEditing}
                      className="flex-1 py-2 bg-bamboo-50 hover:bg-bamboo-100 border border-bamboo-100 text-bamboo-700 text-xs font-semibold rounded-lg transition flex items-center justify-center space-x-1"
                    >
                      <Edit3 className="w-3.5 h-3.5 shrink-0" />
                      <span>Edit Profile</span>
                    </button>
                    <button
                      onClick={handleLogout}
                      className="py-2 px-3 border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold rounded-lg transition flex items-center justify-center"
                      title="Log Out"
                    >
                      <LogOut className="w-3.5 h-3.5 shrink-0" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </>
          ) : (
            <button
              onClick={onOpenAuth}
              className="px-2 sm:px-3 py-1 sm:py-1.5 bg-bamboo-700 text-white hover:bg-bamboo-600 text-[9px] sm:text-[11px] font-bold tracking-wide uppercase rounded-xl transition shadow-xs flex items-center justify-center shrink-0"
              id="join-sangam-header-btn"
            >
              <span className="flex flex-col text-center leading-tight">
                <span>Join</span>
                <span>The Sangam</span>
              </span>
            </button>
          )}
        </div>
      </div>
    </header>

      {/* Mobile Menu Backdrop */}
      {showMobileMenu && (
        <div 
          className="fixed inset-0 bg-bamboo-950/45 backdrop-blur-[2px] z-[1050] lg:hidden transition-opacity"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setShowMobileMenu(false);
          }}
          onTouchEnd={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setShowMobileMenu(false);
          }}
          aria-hidden="true"
        />
      )}

      {/* Mobile Menu Overlay Drawer (Optimized for Smartphones, safe distance above bottom nav bar) */}
      {showMobileMenu && (
        <div 
          ref={mobileMenuRef}
          className="fixed top-14 sm:top-16 left-2.5 right-2.5 sm:left-4 sm:right-4 max-h-[calc(100dvh-7.5rem-env(safe-area-inset-bottom,0px))] overflow-y-auto overscroll-contain bg-white/98 backdrop-blur-xl border border-bamboo-200/90 shadow-2xl rounded-2xl p-2.5 sm:p-3.5 z-[1060] lg:hidden space-y-2.5 text-left pb-4"
          style={{
            WebkitOverflowScrolling: 'touch',
          }}
        >
          {/* Quick Practice Tools */}
          <div>
            <div className="flex items-center justify-between px-0.5 mb-1">
              <span className="text-[9.5px] font-black uppercase tracking-wider text-amber-800/80">
                Practice Tools
              </span>
              <span className="text-[9.5px] text-gray-500 font-medium">Quick Access</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <a
                href={VIEW_URLS['flute_note_detector'] || '/tools/flute-note-detector'}
                onClick={(e) => { e.preventDefault(); onViewChange?.('flute_note_detector'); setShowMobileMenu(false); }}
                className={`w-full flex items-center gap-1.5 px-2 py-1.5 min-h-[38px] sm:min-h-[48px] border rounded-lg transition cursor-pointer text-left ${
                  currentView === 'flute_note_detector'
                    ? 'bg-amber-600 text-white border-amber-700 shadow-xs'
                    : 'bg-amber-50/90 border-amber-300/80 hover:bg-amber-100/80'
                }`}
              >
                <div className={`w-6 h-6 sm:w-7 sm:h-7 rounded-md shrink-0 flex items-center justify-center ${
                  currentView === 'flute_note_detector' ? 'bg-white/20 text-white' : 'bg-amber-600 text-white'
                }`}>
                  <Mic className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className={`text-[11px] sm:text-xs font-bold leading-tight truncate ${currentView === 'flute_note_detector' ? 'text-white' : 'text-bamboo-950'}`}>
                    Note Detector
                  </div>
                  <div className={`hidden sm:block text-[9.5px] leading-tight truncate ${currentView === 'flute_note_detector' ? 'text-amber-100' : 'text-gray-600'}`}>
                    Live Notes &amp; Octave
                  </div>
                </div>
              </a>

              <a
                href={VIEW_URLS['note_key_converter'] || '/converter'}
                onClick={(e) => { e.preventDefault(); onViewChange?.('note_key_converter'); setShowMobileMenu(false); }}
                className={`w-full flex items-center gap-1.5 px-2 py-1.5 min-h-[38px] sm:min-h-[48px] border rounded-lg transition cursor-pointer text-left ${
                  currentView === 'note_key_converter'
                    ? 'bg-amber-600 text-white border-amber-700 shadow-xs'
                    : 'bg-emerald-50/70 border-emerald-200/80 hover:bg-emerald-100/80'
                }`}
              >
                <div className={`w-6 h-6 sm:w-7 sm:h-7 rounded-md shrink-0 flex items-center justify-center ${
                  currentView === 'note_key_converter' ? 'bg-white/20 text-white' : 'bg-emerald-600 text-white'
                }`}>
                  <Music className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className={`text-[11px] sm:text-xs font-bold leading-tight truncate ${currentView === 'note_key_converter' ? 'text-white' : 'text-bamboo-950'}`}>
                    Note Converter
                  </div>
                  <div className={`hidden sm:block text-[9.5px] leading-tight truncate ${currentView === 'note_key_converter' ? 'text-emerald-100' : 'text-gray-600'}`}>
                    Swaras ⇄ Keys
                  </div>
                </div>
              </a>

              <a
                href={VIEW_URLS['learn_tuner'] || '/tuner'}
                onClick={(e) => { e.preventDefault(); onViewChange?.('learn_tuner'); setShowMobileMenu(false); }}
                className={`w-full flex items-center gap-1.5 px-2 py-1.5 min-h-[38px] sm:min-h-[48px] border rounded-lg transition cursor-pointer text-left ${
                  currentView === 'learn_tuner'
                    ? 'bg-amber-600 text-white border-amber-700 shadow-xs'
                    : 'bg-gradient-to-br from-amber-500/10 via-amber-100/40 to-bamboo-100/30 border-amber-300/80 hover:bg-amber-100/70'
                }`}
              >
                <div className={`w-6 h-6 sm:w-7 sm:h-7 rounded-md shrink-0 flex items-center justify-center ${
                  currentView === 'learn_tuner' ? 'bg-white/20 text-white' : 'bg-amber-500 text-white'
                }`}>
                  <Radio className="w-3 h-3 sm:w-3.5 sm:h-3.5 animate-pulse" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className={`text-[11px] sm:text-xs font-bold leading-tight truncate ${currentView === 'learn_tuner' ? 'text-white' : 'text-bamboo-950'}`}>
                    Flute Tuner
                  </div>
                  <div className={`hidden sm:block text-[9.5px] leading-tight truncate ${currentView === 'learn_tuner' ? 'text-amber-100' : 'text-gray-500'}`}>
                    Live Pitch A=440
                  </div>
                </div>
              </a>

              <a
                href={VIEW_URLS['alankar_generator'] || '/alankar-generator'}
                onClick={(e) => { e.preventDefault(); onViewChange?.('alankar_generator'); setShowMobileMenu(false); }}
                className={`w-full flex items-center gap-1.5 px-2 py-1.5 min-h-[38px] sm:min-h-[48px] border rounded-lg transition cursor-pointer text-left ${
                  currentView === 'alankar_generator'
                    ? 'bg-amber-600 text-white border-amber-700 shadow-xs'
                    : 'bg-amber-50/70 border-amber-200/80 hover:bg-amber-100/80'
                }`}
              >
                <div className={`w-6 h-6 sm:w-7 sm:h-7 rounded-md shrink-0 flex items-center justify-center ${
                  currentView === 'alankar_generator' ? 'bg-white/20 text-white' : 'bg-amber-500 text-white'
                }`}>
                  <Sliders className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className={`text-[11px] sm:text-xs font-bold leading-tight truncate ${currentView === 'alankar_generator' ? 'text-white' : 'text-bamboo-950'}`}>
                    Alankar Generator
                  </div>
                  <div className={`hidden sm:block text-[9.5px] leading-tight truncate ${currentView === 'alankar_generator' ? 'text-amber-100' : 'text-gray-500'}`}>
                    Custom Patterns
                  </div>
                </div>
              </a>

              <a
                href={VIEW_URLS['tanpura'] || '/tools/tanpura'}
                onClick={(e) => { e.preventDefault(); onViewChange?.('tanpura'); setShowMobileMenu(false); }}
                className={`w-full flex items-center gap-1.5 px-2 py-1.5 min-h-[38px] sm:min-h-[48px] border rounded-lg transition cursor-pointer text-left ${
                  currentView === 'tanpura'
                    ? 'bg-amber-600 text-white border-amber-700 shadow-xs'
                    : 'bg-gradient-to-br from-amber-500/10 via-amber-100/40 to-bamboo-100/30 border-amber-300/80 hover:bg-amber-100/70'
                }`}
              >
                <div className={`w-6 h-6 sm:w-7 sm:h-7 rounded-md shrink-0 flex items-center justify-center ${
                  currentView === 'tanpura' ? 'bg-white/20 text-white' : 'bg-amber-600 text-white'
                }`}>
                  <Radio className="w-3 h-3 sm:w-3.5 sm:h-3.5 animate-pulse" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className={`text-[11px] sm:text-xs font-bold leading-tight truncate ${currentView === 'tanpura' ? 'text-white' : 'text-bamboo-950'}`}>
                    Tanpura Drone
                  </div>
                  <div className={`hidden sm:block text-[9.5px] leading-tight truncate ${currentView === 'tanpura' ? 'text-amber-100' : 'text-gray-500'}`}>
                    Acoustic Swar
                  </div>
                </div>
              </a>

              <a
                href={VIEW_URLS['metronome'] || '/tools/metronome'}
                onClick={(e) => { e.preventDefault(); onViewChange?.('metronome'); setShowMobileMenu(false); }}
                className={`w-full flex items-center gap-1.5 px-2 py-1.5 min-h-[38px] sm:min-h-[48px] border rounded-lg transition cursor-pointer text-left ${
                  currentView === 'metronome'
                    ? 'bg-amber-600 text-white border-amber-700 shadow-xs'
                    : 'bg-amber-50/70 border-amber-200/80 hover:bg-amber-100/80'
                }`}
              >
                <div className={`w-6 h-6 sm:w-7 sm:h-7 rounded-md shrink-0 flex items-center justify-center ${
                  currentView === 'metronome' ? 'bg-white/20 text-white' : 'bg-amber-600 text-white'
                }`}>
                  <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className={`text-[11px] sm:text-xs font-bold leading-tight truncate ${currentView === 'metronome' ? 'text-white' : 'text-bamboo-950'}`}>
                    Metronome
                  </div>
                  <div className={`hidden sm:block text-[9.5px] leading-tight truncate ${currentView === 'metronome' ? 'text-amber-100' : 'text-gray-500'}`}>
                    Taal &amp; BPM Click
                  </div>
                </div>
              </a>

              <a
                href={VIEW_URLS['flute_3d'] || '/tools/3d-bansuri-player'}
                onClick={(e) => { e.preventDefault(); onViewChange?.('flute_3d'); setShowMobileMenu(false); }}
                className={`col-span-2 w-full flex items-center gap-2 px-2.5 py-1.5 min-h-[40px] sm:min-h-[48px] border rounded-lg transition cursor-pointer text-left ${
                  currentView === 'flute_3d'
                    ? 'bg-amber-600 text-white border-amber-700 shadow-xs'
                    : 'bg-stone-900 border-amber-500/40 hover:bg-stone-800'
                }`}
              >
                <div className={`w-6 h-6 sm:w-7 sm:h-7 rounded-md shrink-0 flex items-center justify-center ${
                  currentView === 'flute_3d' ? 'bg-white/20 text-white' : 'bg-amber-500 text-stone-950'
                }`}>
                  <Box className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className={`text-[11.5px] sm:text-xs font-bold leading-tight truncate ${currentView === 'flute_3d' ? 'text-white' : 'text-amber-100'}`}>
                    3D Bansuri Sargam Player
                  </div>
                  <div className={`hidden sm:block text-[9.5px] leading-tight truncate ${currentView === 'flute_3d' ? 'text-amber-100' : 'text-stone-400'}`}>
                    Interactive 3D Holes · Half-Notes · 13 Scales
                  </div>
                </div>
                <span className={`text-[8.5px] font-black px-1.5 py-0.5 rounded-full shrink-0 ${currentView === 'flute_3d' ? 'bg-white/20 text-white' : 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'}`}>
                  New
                </span>
              </a>

              <a
                href={VIEW_URLS['riyaz_studio'] || '/tools/tabla'}
                onClick={(e) => { e.preventDefault(); onViewChange?.('riyaz_studio'); setShowMobileMenu(false); }}
                className={`col-span-2 w-full flex items-center gap-2 px-2.5 py-1.5 min-h-[38px] sm:min-h-[46px] border rounded-lg transition cursor-pointer text-left ${
                  currentView === 'riyaz_studio'
                    ? 'bg-amber-600 text-white border-amber-700 shadow-xs'
                    : 'bg-amber-50/70 border-amber-200/80 hover:bg-amber-100/80'
                }`}
              >
                <div className={`w-6 h-6 sm:w-7 sm:h-7 rounded-md shrink-0 flex items-center justify-center ${
                  currentView === 'riyaz_studio' ? 'bg-white/20 text-white' : 'bg-amber-600 text-white'
                }`}>
                  <CircleDot className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className={`text-[11.5px] sm:text-xs font-bold leading-tight truncate ${currentView === 'riyaz_studio' ? 'text-white' : 'text-bamboo-950'}`}>
                    Tabla &amp; Taal Studio (Riyaz)
                  </div>
                  <div className={`hidden sm:block text-[9.5px] leading-tight truncate ${currentView === 'riyaz_studio' ? 'text-amber-100' : 'text-gray-500'}`}>
                    8 Taals · Smart Sa · Auto-Rise Tempo
                  </div>
                </div>
              </a>
            </div>
          </div>

          {/* Community Section */}
          <div>
            <span className="text-[9.5px] font-black uppercase tracking-wider text-gray-600 px-0.5 mb-1 block">
              Community &amp; Resources
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              <a
                href={VIEW_URLS['community'] || '/community'}
                rel="nofollow"
                onClick={(e) => { 
                  e.preventDefault(); 
                  onViewChange?.('community'); 
                  setShowMobileMenu(false); 
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-[11px] font-bold border transition text-left cursor-pointer ${
                  currentView === 'community'
                    ? 'bg-amber-600 text-white border-amber-700 shadow-xs'
                    : 'bg-bamboo-50/60 text-gray-700 border-bamboo-100 hover:bg-bamboo-100/60'
                }`}
              >
                <Globe className={`w-3.5 h-3.5 shrink-0 ${currentView === 'community' ? 'text-white' : 'text-amber-600'}`} />
                <span className="truncate">Feed</span>
              </a>

              {currentUser && (
                <a
                  href={VIEW_URLS['chats'] || '/chats'}
                  onClick={(e) => { 
                    e.preventDefault(); 
                    onViewChange?.('chats'); 
                    setShowMobileMenu(false); 
                  }}
                  className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-[11px] font-bold border transition text-left relative cursor-pointer ${
                    currentView === 'chats'
                      ? 'bg-amber-600 text-white border-amber-700 shadow-xs'
                      : 'bg-bamboo-50/60 text-gray-700 border-bamboo-100 hover:bg-bamboo-100/60'
                  }`}
                >
                  <MessageSquare className={`w-3.5 h-3.5 shrink-0 ${currentView === 'chats' ? 'text-white' : 'text-amber-600'}`} />
                  <span className="truncate">Sangam Chats</span>
                  {unreadCount > 0 && (
                    <span className="ml-auto bg-yellow-400 text-amber-950 text-[8.5px] font-black px-1.5 py-0.5 rounded-full">
                      {unreadCount}
                    </span>
                  )}
                </a>
              )}

              <a
                href={VIEW_URLS['notation_requests'] || '/notations'}
                onClick={(e) => { e.preventDefault(); onViewChange?.('notation_requests'); setShowMobileMenu(false); }}
                className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-[11px] font-bold border transition text-left cursor-pointer ${
                  currentView === 'notation_requests' || currentView === 'notation_happy_birthday' || currentView === 'notation_jingle_bells' || currentView?.startsWith('notation_')
                    ? 'bg-amber-600 text-white border-amber-700 shadow-xs'
                    : 'bg-amber-100/70 text-amber-950 border-amber-300/80 hover:bg-amber-200/80'
                }`}
              >
                <Music className={`w-3.5 h-3.5 shrink-0 ${currentView === 'notation_requests' || currentView?.startsWith('notation_') ? 'text-white' : 'text-amber-700'}`} />
                <span className="truncate">Song Notation</span>
              </a>

              <a
                href={VIEW_URLS['store_alankars_pdf'] || '/store/100_alankars-pdf'}
                onClick={(e) => { e.preventDefault(); onViewChange?.('store_alankars_pdf'); setShowMobileMenu(false); }}
                className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-[11px] font-bold border transition text-left cursor-pointer ${
                  currentView === 'store_alankars_pdf'
                    ? 'bg-bamboo-900 text-white border-bamboo-950 shadow-xs'
                    : 'bg-amber-50 text-bamboo-900 border-amber-200 hover:bg-amber-100/80'
                }`}
              >
                <BookOpen className={`w-3.5 h-3.5 shrink-0 ${currentView === 'store_alankars_pdf' ? 'text-amber-300' : 'text-amber-700'}`} />
                <span className="truncate">100 Alankars PDF</span>
              </a>

              <a
                href={VIEW_URLS['flute_faq'] || '/faq'}
                onClick={(e) => { e.preventDefault(); onViewChange?.('flute_faq'); setShowMobileMenu(false); }}
                className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-[11px] font-bold border transition text-left cursor-pointer ${
                  currentView === 'flute_faq'
                    ? 'bg-amber-600 text-white border-amber-700 shadow-xs'
                    : 'bg-bamboo-50/60 text-gray-700 border-bamboo-100 hover:bg-bamboo-100/60'
                }`}
              >
                <HelpCircle className={`w-3.5 h-3.5 shrink-0 ${currentView === 'flute_faq' ? 'text-white' : 'text-amber-600'}`} />
                <span className="truncate">Flute FAQ</span>
              </a>

              {currentUser && (
                <a
                  href={VIEW_URLS['community_members'] || '/members'}
                  onClick={(e) => { e.preventDefault(); onViewChange?.('community_members'); setShowMobileMenu(false); }}
                  className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-[11px] font-bold border transition text-left cursor-pointer ${
                    currentView === 'community_members'
                      ? 'bg-amber-600 text-white border-amber-700 shadow-xs'
                      : 'bg-bamboo-50/60 text-gray-700 border-bamboo-100 hover:bg-bamboo-100/60'
                  }`}
                >
                  <Users className={`w-3.5 h-3.5 shrink-0 ${currentView === 'community_members' ? 'text-white' : 'text-amber-600'}`} />
                  <span className="truncate">Flutists</span>
                </a>
              )}
            </div>
          </div>

          {/* Learn Flute Section */}
          <div>
            <button
              onClick={() => setShowMobileLearnMenu(!showMobileLearnMenu)}
              className="w-full flex items-center justify-between px-2.5 py-2 bg-bamboo-50/80 border border-bamboo-100 rounded-lg text-[11px] font-bold text-bamboo-950 hover:bg-bamboo-100/80 transition cursor-pointer"
            >
              <span className="flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-amber-600" />
                <span>Learn Bansuri Lessons</span>
              </span>
              <ChevronDown className={`w-3.5 h-3.5 text-bamboo-700 transition-transform ${showMobileLearnMenu ? 'rotate-180' : ''}`} />
            </button>

            {showMobileLearnMenu && (
              <div className="mt-1.5 pl-2.5 pr-2 py-1 space-y-0.5 bg-white border border-bamboo-100 rounded-lg text-left">
                <a
                  href={VIEW_URLS['learn_dashboard'] || '/learn'}
                  onClick={(e) => { e.preventDefault(); onViewChange?.('learn_dashboard'); setShowMobileMenu(false); }}
                  className="block w-full text-left text-[11px] font-bold text-bamboo-900 hover:text-amber-700 py-1.5 border-b border-bamboo-50 cursor-pointer"
                >
                  📚 All Lessons Dashboard
                </a>
                <a
                  href={VIEW_URLS['learn_intro'] || '/learn/introduction'}
                  onClick={(e) => { e.preventDefault(); onViewChange?.('learn_intro'); setShowMobileMenu(false); }}
                  className="block w-full text-left text-[11px] text-gray-700 hover:text-bamboo-800 py-1.5 border-b border-bamboo-50 cursor-pointer"
                >
                  1. Introduction to Bansuri
                </a>
                <a
                  href={VIEW_URLS['learn_choose_flute'] || '/learn/choose-flute'}
                  onClick={(e) => { e.preventDefault(); onViewChange?.('learn_choose_flute'); setShowMobileMenu(false); }}
                  className="block w-full text-left text-[11px] text-gray-700 hover:text-bamboo-800 py-1.5 border-b border-bamboo-50 cursor-pointer"
                >
                  2. Choose the Right Flute
                </a>
                <a
                  href={VIEW_URLS['learn_basics'] || '/learn/basics'}
                  onClick={(e) => { e.preventDefault(); onViewChange?.('learn_basics'); setShowMobileMenu(false); }}
                  className="block w-full text-left text-[11px] text-gray-700 hover:text-bamboo-800 py-1.5 border-b border-bamboo-50 cursor-pointer"
                >
                  3. The Basics &amp; Blowing
                </a>
                <a
                  href={VIEW_URLS['learn_fingering_chart'] || '/learn/fingering-chart'}
                  onClick={(e) => { e.preventDefault(); onViewChange?.('learn_fingering_chart'); setShowMobileMenu(false); }}
                  className="flex items-center justify-between w-full text-left text-[11px] font-bold text-amber-800 hover:text-bamboo-900 py-1.5 border-b border-bamboo-50 cursor-pointer"
                >
                  <span className="flex items-center gap-1.5">
                    <CircleDot className="w-3 h-3 text-amber-600" />
                    <span>Interactive Fingering Chart</span>
                  </span>
                  <span className="text-[8.5px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.5 rounded-full uppercase">Chart</span>
                </a>
                <a
                  href={VIEW_URLS['learn_alankaras'] || '/learn/alankaras'}
                  onClick={(e) => { e.preventDefault(); onViewChange?.('learn_alankaras'); setShowMobileMenu(false); }}
                  className="block w-full text-left text-[11px] text-gray-700 hover:text-bamboo-800 py-1.5 border-b border-bamboo-50 cursor-pointer"
                >
                  4. Alankaras Practice
                </a>
                <a
                  href={VIEW_URLS['learn_daily_practice'] || '/learn/daily-practice-guide'}
                  onClick={(e) => { e.preventDefault(); onViewChange?.('learn_daily_practice'); setShowMobileMenu(false); }}
                  className="block w-full text-left text-[11px] text-gray-700 hover:text-bamboo-800 py-1.5 border-b border-bamboo-50 cursor-pointer"
                >
                  5. Daily Flute Practice Guide
                </a>
                <a
                  href={VIEW_URLS['learn_ma_to_pa'] || '/learn/ma-to-pa-transition-on-flute'}
                  onClick={(e) => { e.preventDefault(); onViewChange?.('learn_ma_to_pa'); setShowMobileMenu(false); }}
                  className="block w-full text-left text-[11px] text-gray-700 hover:text-bamboo-800 py-1.5 border-b border-bamboo-50 cursor-pointer"
                >
                  6. Ma to Pa Transition Guide
                </a>
                <a
                  href={VIEW_URLS['learn_raagas'] || '/learn/raagas'}
                  onClick={(e) => { e.preventDefault(); onViewChange?.('learn_raagas'); setShowMobileMenu(false); }}
                  className="block w-full text-left text-[11px] text-gray-700 hover:text-bamboo-800 py-1.5 cursor-pointer"
                >
                  7. Indian Classical Raagas
                </a>
              </div>
            )}
          </div>

          {/* About Section */}
          <div className="pt-1.5 border-t border-bamboo-100">
            <a
              href={VIEW_URLS['about_us'] || '/about'}
              onClick={(e) => { e.preventDefault(); onViewChange?.('about_us'); setShowMobileMenu(false); }}
              className="w-full flex items-center justify-between px-2 py-1 text-[11px] font-semibold text-gray-600 hover:text-bamboo-900 transition cursor-pointer"
            >
              <span className="flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-amber-600" />
                <span>About FluteSangam</span>
              </span>
            </a>
          </div>
        </div>
      )}

      {/* Edit Profile Dialog Overlay (Absolute modal inside navbar/context for simplicity) */}
      {isEditingProfile && currentUser && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-3xs" id="edit-profile-overlay">
          <div className="w-full max-w-sm bg-white rounded-2xl shadow-xl border border-bamboo-100 overflow-hidden flex flex-col max-h-[92vh]" id="edit-profile-card">
            <div className="bg-bamboo-700 px-5 py-4 text-white flex justify-between items-center shrink-0">
              <h3 className="font-display font-semibold text-sm flex items-center gap-1.5">
                <Feather className="w-4 h-4 text-yellow-300 shrink-0" />
                Update Musician Profile
              </h3>
              <button 
                onClick={() => setIsEditingProfile(false)}
                className="p-1 rounded-full hover:bg-white/10 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

             <form onSubmit={handleUpdateProfile} className="p-5 space-y-3.5 overflow-y-auto flex-1" id="edit-profile-form">
              {successMsg && (
                <div className="p-3 bg-green-50 border border-green-200 text-green-700 text-xs rounded-lg flex items-center space-x-1">
                  <Check className="w-4 h-4 shrink-0" />
                  <span>{successMsg}</span>
                </div>
              )}

              {errorMsg && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg flex items-start space-x-1.5">
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-red-500" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Profile Picture Cartoon Chooser (keeps Google photo unless changed) */}
              <div className="space-y-2.5 p-3 bg-gray-50/70 rounded-xl border border-gray-100" id="edit-profile-photo-container">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider">Profile Picture</label>
                
                <div className="flex items-center space-x-3">
                  <img 
                    src={getSafeAvatarUrl(editPhotoURL, currentUser?.uid)} 
                    alt="Profile Preview" 
                    onError={(e) => {
                      const fallback = getDeterministicAvatar(currentUser?.uid);
                      if (e.currentTarget.src !== fallback) e.currentTarget.src = fallback;
                    }}
                    className="w-12 h-12 rounded-full object-cover border-2 border-bamboo-600 shadow-3xs bg-white"
                    referrerPolicy="no-referrer"
                  />
                  <p className="flex-1 text-[11px] font-medium text-gray-500 leading-normal">
                    Keep your current photo or choose one of the 10 lightweight avatars below.
                  </p>
                </div>

                <div className="border-t border-gray-100/80 pt-2 space-y-1">
                  <div className="grid grid-cols-5 gap-2 px-0.5 justify-items-center">
                    {CARTOON_AVATARS.map((avatarUrl, index) => {
                      const isSelected = editPhotoURL === avatarUrl;
                      return (
                        <button
                          key={index}
                          type="button"
                          onClick={() => {
                            setEditPhotoURL(avatarUrl);
                            setErrorMsg('');
                          }}
                          className={`relative rounded-full p-0.5 border-2 transition hover:scale-105 cursor-pointer ${
                            isSelected ? 'border-bamboo-600 bg-bamboo-50 scale-105' : 'border-transparent hover:border-gray-200'
                          }`}
                        >
                          <img 
                            src={avatarUrl} 
                            alt={`Avatar ${index + 1}`} 
                            className="w-8 h-8 rounded-full bg-white"
                            referrerPolicy="no-referrer"
                          />
                          {isSelected && (
                            <span className="absolute -top-1 -right-1 bg-bamboo-600 text-white p-0.5 rounded-full shadow-md">
                              <Check className="w-2 h-2 stroke-[3]" />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="edit-profile-display-name" className="block text-[11px] font-bold text-gray-800 uppercase tracking-wider mb-1">Your Display Name</label>
                <input
                  id="edit-profile-display-name"
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3 py-2.5 min-h-[44px] border border-gray-300 rounded-lg text-xs font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-bamboo-600"
                  aria-label="Your Display Name"
                />
              </div>

              <div>
                <label htmlFor="edit-profile-username" className="block text-[11px] font-bold text-gray-800 uppercase tracking-wider mb-1">Unique Username</label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 text-xs font-semibold text-gray-500">@</span>
                  <input
                    id="edit-profile-username"
                    type="text"
                    required
                    value={editUsername}
                    onChange={(e) => setEditUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                    placeholder="username"
                    className="w-full pl-7 pr-3 py-2.5 min-h-[44px] border border-gray-300 rounded-lg text-xs font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-bamboo-600 font-mono"
                    aria-label="Unique Username"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="edit-profile-level" className="block text-[11px] font-bold text-gray-800 uppercase tracking-wider mb-1">Playing Level</label>
                  <select
                    id="edit-profile-level"
                    value={editLevel}
                    onChange={(e) => setEditLevel(e.target.value as any)}
                    className="w-full px-2 py-2.5 min-h-[44px] border border-gray-300 rounded-lg text-xs font-medium text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-bamboo-600"
                    aria-label="Playing Level"
                  >
                    <option value="Beginner">Beginner (Sadhaka)</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                    <option value="Guru">Guru / Expert</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="edit-profile-bansuri" className="block text-[11px] font-bold text-gray-800 uppercase tracking-wider mb-1">Bansuri Flute Key</label>
                  <input
                    id="edit-profile-bansuri"
                    type="text"
                    required
                    value={editBansuri}
                    onChange={(e) => setEditBansuri(e.target.value)}
                    className="w-full px-3 py-2.5 min-h-[44px] border border-gray-300 rounded-lg text-xs font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-bamboo-600"
                    aria-label="Bansuri Flute Key"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="edit-profile-email" className="block text-[11px] font-bold text-gray-800 uppercase tracking-wider mb-1">Email Address</label>
                <div className="relative flex items-center">
                  <Mail className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500 pointer-events-none" />
                  <input
                    id="edit-profile-email"
                    type="email"
                    required
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 min-h-[44px] border border-gray-300 rounded-lg text-xs font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-bamboo-600"
                    placeholder="e.g. name@domain.com"
                    aria-label="Email Address"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="edit-profile-phone" className="block text-[11px] font-bold text-gray-800 uppercase tracking-wider mb-1">Phone Number</label>
                <div className="relative flex items-center">
                  <Phone className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500 pointer-events-none" />
                  <input
                    id="edit-profile-phone"
                    type="tel"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 min-h-[44px] border border-gray-300 rounded-lg text-xs font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-bamboo-600"
                    placeholder="e.g. +919876543210 (with country code)"
                    aria-label="Phone Number"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="edit-profile-location" className="block text-[11px] font-bold text-gray-800 uppercase tracking-wider mb-1">Musician Location</label>
                <input
                  id="edit-profile-location"
                  type="text"
                  required
                  value={editLocation}
                  onChange={(e) => setEditLocation(e.target.value)}
                  className="w-full px-3 py-2.5 min-h-[44px] border border-gray-300 rounded-lg text-xs font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-bamboo-600"
                  aria-label="Musician Location"
                />
              </div>

              <div>
                <label htmlFor="edit-profile-bio" className="block text-[11px] font-bold text-gray-800 uppercase tracking-wider mb-1">Sadhana Bio</label>
                <textarea
                  id="edit-profile-bio"
                  rows={2}
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  className="w-full px-3 py-2.5 min-h-[80px] border border-gray-300 rounded-lg text-xs font-medium text-gray-900 focus:outline-none focus:ring-2 focus:ring-bamboo-600 resize-y"
                  aria-label="Sadhana Bio"
                />
              </div>

              <div className="flex space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditingProfile(false)}
                  className="w-1/3 py-2.5 min-h-[44px] border border-gray-300 text-gray-800 text-xs font-bold rounded-lg transition hover:bg-gray-50 flex items-center justify-center cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading || deleting}
                  className="flex-1 py-2.5 min-h-[44px] bg-bamboo-800 text-white text-xs font-bold rounded-lg transition hover:bg-bamboo-700 flex items-center justify-center cursor-pointer"
                >
                  {loading ? "Saving..." : "Save Changes"}
                </button>
              </div>

              <div className="pt-3 border-t border-gray-100 mt-2">
                <button
                  type="button"
                  onClick={handleDeleteAccount}
                  disabled={deleting || loading}
                  className="w-full py-2 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-xs font-bold rounded-lg transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{deleting ? "Deleting Account..." : "Delete Account"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
