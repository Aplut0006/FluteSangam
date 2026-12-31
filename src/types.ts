export interface AppNotification {
  id: string;
  recipientId: string; // post author's uid
  senderId: string;    // liker or commenter's uid
  senderName: string;
  senderPhoto?: string;
  type: 'like' | 'comment';
  postId: string;
  postTitle: string;
  commentText?: string;
  read: boolean;
  createdAt: any;
}

export type AppView = 'home' | 'community' | 'chats' | 'post-detail' | 'user-profile' | 'learn_intro' | 'learn_choose_flute' | 'learn_tuner' | 'flute_note_detector' | 'flute_3d' | 'tanpura' | 'metronome' | 'riyaz_studio' | 'learn_basics' | 'learn_fingering_chart' | 'learn_alankaras' | 'learn_daily_practice' | 'learn_scales_octaves' | 'learn_ma_to_pa' | 'learn_raagas' | 'raga_bhoopali' | 'raga_durga' | 'raga_yaman' | 'raga_hamsadhwani' | 'raga_bilawal' | 'raga_desh' | 'raga_kafi' | 'raga_bageshree' | 'raga_bhimpalasi' | 'raga_brindavani_sarang' | 'raga_khamaj' | 'raga_bhairav' | 'raga_bihag' | 'raga_malkauns' | 'raga_marwa' | 'raga_jog' | 'raga_todi' | 'raga_multani' | 'raga_pahadi' | 'raga_miyan_ki_malhar' | 'raga_tilang' | 'raga_shivranjani' | 'raga_jaunpuri' | 'alankar_generator' | 'store_alankars_pdf' | 'community_members' | 'about_us' | 'founder' | 'contact_us' | 'learn_dashboard' | 'notation_requests' | 'notation_happy_birthday' | 'notation_jingle_bells' | 'notation_titanic' | 'notation_tum_hi_ho' | 'notation_kal_ho_naa_ho' | 'notation_achyutam_keshavam' | 'notation_radha_krishna' | 'notation_jana_gana_mana' | 'notation_mahabharat_krishna_theme' | 'notation_shri_krishna_govind_hare_murari' | 'notation_hothon_se_chhoo_lo_tum' | 'notation_krrish_theme' | 'notation_enchanting_flute_krishna_aur_kans' | 'notation_lag_ja_gale' | 'notation_chhu_kar_mere_mann_ko' | 'notation_tujhe_dekha_to' | 'notation_yeh_shaam_mastani' | 'notation_hero_1983_flute_theme' | 'notation_bombay_theme' | 'notation_zara_zara' | 'notation_pehla_nasha' | 'notation_we_wish_you_a_merry_christmas' | 'notation_pal_pal_dil_ke_paas' | 'notation_ek_pyar_ka_nagma_hai' | 'notation_khairiyat' | 'notation_vande_mataram' | 'notation_moh_moh_ke_dhaage' | 'notation_twinkle_twinkle_little_star' | 'notation_hedwigs_theme' | 'notation_krishna_theme' | 'notation_kesariya' | 'notation_jeene_laga_hoon' | 'notation_aye_mere_watan_ke_logon' | 'notation_saare_jahan_se_achha' | 'privacy_policy' | 'terms_of_service' | 'copyright_policy' | 'learn_common_mistakes' | 'flute_faq' | 'note_key_converter' | 'find_song_scale' | 'how_to_read_bansuri_notation' | 'not_found';

export interface UserProfile {
  uid: string;
  displayName: string;
  username: string; // unique username
  email: string;
  photoURL: string;
  bio: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Guru' | 'N/A' | string;
  bansuriType: string; // e.g. "E Bass", "G Medium", "C Natural"
  location: string;
  joinedAt: any; // Firebase Timestamp or ISO String
  phoneNumber?: string;
  blockedUsers?: string[]; // UIDs of users this user has blocked
  isDeleted?: boolean;
  status?: string;
  deletedAt?: any;
}

export interface DirectMessage {
  id: string;
  chatId: string;
  senderId: string;
  receiverId: string;
  text: string;
  imageUrl?: string;
  createdAt: any;
  editedAt?: any;
  read?: boolean; // track unread state for real-time highlights
}

export interface Comment {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  authorPhoto: string;
  authorUsername?: string; // unique username of comment author
  text: string;
  createdAt: any;
  likes?: string[];      // UIDs of users who liked
  dislikes?: string[];   // UIDs of users who disliked
  imageUrl?: string;     // Base64 or external image URL
  parentId?: string;
  replyToName?: string;
  replyToText?: string;
}

export interface Post {
  id: string;
  authorId: string;
  authorName: string;
  authorPhoto: string;
  authorLevel: string;
  authorUsername?: string; // unique username of post author
  title: string;
  description: string;
  category: 'Performance' | 'Tutorial' | 'Raga Discussion' | 'Review' | 'Question';
  raga?: string; // e.g. "Yaman", "Bhairav", "Bhimpalasi"
  videoUrl?: string; // YouTube URL or audio/video simulation
  likes: string[]; // list of user UIDs who liked
  likeCount: number;
  commentsCount: number;
  createdAt: any;
  updatedAt?: any;
  imageUrl?: string;     // Base64 or external image URL
}

export interface RagaDetail {
  name: string;
  level?: 'Beginner' | 'Intermediate' | 'Advanced';
  aaroh: string; // ascending notes
  avroh: string; // descending notes
  vadi: string; // principal note
  samvadi: string; // second most important note
  pakad: string; // characteristic catchphrase
  time: string; // time of day
  mood: string; // sentiment/emotion
  description: string;
  link?: AppView | string;
}
