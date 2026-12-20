import React, { useState, useEffect, createContext, useContext, useMemo, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import { getFirestore, initializeFirestore, persistentLocalCache, collection, addDoc, updateDoc, deleteDoc, doc, query, where, getDocs, onSnapshot, getDoc, setDoc, orderBy, limit, persistentMultipleTabManager } from 'firebase/firestore';
import NotesApp from './NotesApp';
import { runInBackground, fastGetDocs, fastGetDoc } from './firestoreFast';

const getLocalDateString = (date) => {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

const IconCalendar = ({ size = 20, className = "" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
);
const IconChevronLeft = ({ size = 20, className = "" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="15 18 9 12 15 6"></polyline></svg>
);
const IconChevronRight = ({ size = 20, className = "" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="9 18 15 12 9 6"></polyline></svg>
);
const IconPlus = ({ size = 20, className = "" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
);
const IconCheckCircle = ({ size = 20, className = "" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
);
const IconCircle = ({ size = 20, className = "" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="12" cy="12" r="10"></circle></svg>
);
const IconPenTool = ({ size = 20, className = "" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12 19l7-7 3 3-7 7-3-3z"></path><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"></path><path d="M2 2l7.586 7.586"></path><circle cx="11" cy="11" r="2"></circle></svg>
);
const IconEdit2 = ({ size = 20, className = "" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></svg>
);
const IconTrash2 = ({ size = 20, className = "" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
);
const IconPrinter = ({ size = 20, className = "" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
);
const IconLogOut = ({ size = 20, className = "" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>
);
const IconPhone = ({ size = 20, className = "" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
);
const IconX = ({ size = 20, className = "" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
);
const IconBookOpen = ({ size = 20, className = "" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"></path><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"></path></svg>
);
const IconUser = ({ size = 20, className = "" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
);
const IconSort = ({ size = 20, className = "" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><line x1="4" y1="9" x2="20" y2="9"></line><line x1="4" y1="15" x2="14" y2="15"></line><line x1="10" y1="3" x2="10" y2="21"></line><polyline points="7 6 10 3 13 6"></polyline><polyline points="7 18 10 21 13 18"></polyline></svg>
);
const IconRefresh = ({ size = 20, className = "" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"></path><path d="M16 21v-5h5"></path></svg>
);
const IconLink = ({ size = 20, className = "" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>
);
const IconMapPin = ({ size = 20, className = "" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
);

const IconMic = ({ size = 20, className = "" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="23"></line><line x1="8" y1="23" x2="16" y2="23"></line></svg>
);
const IconSettings = ({ size = 20, className = "" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
);

const firebaseConfig = {
  apiKey: "AIzaSyB-944yLcCXCT_ZPuvsSTRroNV-Gxdiw3c",
  authDomain: "km-shaji-diary.firebaseapp.com",
  projectId: "km-shaji-diary",
  storageBucket: "km-shaji-diary.firebasestorage.app",
  messagingSenderId: "205371244740",
  appId: "1:205371244740:web:9e86b088a0ad93f83cc991"
};

const firebaseApp = initializeApp(firebaseConfig);
export let db;
try {
  db = initializeFirestore(firebaseApp, {
    localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() })
  });
} catch (error) {
  db = getFirestore(firebaseApp);
}

const AuthContext = createContext(null);
const AppContext = createContext(null);

const ROLES = {
  PS_EDIT: 'ps_edit',
  PS_VIEW: 'ps_view'
};

// The three admin accounts. Each has its own password.
const ADMIN_TYPES = {
  minister: { label: 'Minister', password: 'shaji@123' },
  ps: { label: 'PS', fullLabel: 'Private Secretary', password: 'PS@123' },
  pa: { label: 'PA Hisham', password: 'PA@123' },
};

const getAdminLabel = (adminType) => ADMIN_TYPES[adminType]?.label || adminType;

// Kerala's 14 districts and their 140 assembly constituencies (2008 delimitation, ECI order).
const KERALA_CONSTITUENCIES = {
  'Kasaragod': ['Manjeshwaram', 'Kasaragod', 'Udma', 'Kanhangad', 'Trikaripur'],
  'Kannur': ['Payyannur', 'Kalliasseri', 'Taliparamba', 'Irikkur', 'Azhikode', 'Kannur', 'Dharmadam', 'Thalassery', 'Kuthuparamba', 'Mattannur', 'Peravoor'],
  'Wayanad': ['Mananthavady', 'Sulthan Bathery', 'Kalpetta'],
  'Kozhikode': ['Vadakara', 'Kuttiadi', 'Nadapuram', 'Koyilandy', 'Perambra', 'Balussery', 'Elathur', 'Kozhikode North', 'Kozhikode South', 'Beypore', 'Kunnamangalam', 'Koduvally', 'Thiruvambady'],
  'Malappuram': ['Kondotty', 'Eranad', 'Nilambur', 'Wandoor', 'Manjeri', 'Perinthalmanna', 'Mankada', 'Malappuram', 'Vengara', 'Vallikkunnu', 'Tirurangadi', 'Tanur', 'Tirur', 'Kottakkal', 'Thavanur', 'Ponnani'],
  'Palakkad': ['Thrithala', 'Pattambi', 'Shornur', 'Ottapalam', 'Kongad', 'Mannarkkad', 'Malampuzha', 'Palakkad', 'Tarur', 'Chittur', 'Nenmara', 'Alathur'],
  'Thrissur': ['Chelakkara', 'Kunnamkulam', 'Guruvayur', 'Manalur', 'Wadakkanchery', 'Ollur', 'Thrissur', 'Nattika', 'Kaipamangalam', 'Irinjalakuda', 'Puthukkad', 'Chalakudy', 'Kodungallur'],
  'Ernakulam': ['Perumbavoor', 'Angamaly', 'Aluva', 'Kalamassery', 'Paravur', 'Vypeen', 'Kochi', 'Thrippunithura', 'Ernakulam', 'Thrikkakara', 'Kunnathunad', 'Piravom', 'Muvattupuzha', 'Kothamangalam'],
  'Idukki': ['Devikulam', 'Udumbanchola', 'Thodupuzha', 'Idukki', 'Peerumade'],
  'Kottayam': ['Pala', 'Kaduthuruthy', 'Vaikom', 'Ettumanoor', 'Kottayam', 'Puthuppally', 'Changanassery', 'Kanjirappally', 'Poonjar'],
  'Alappuzha': ['Aroor', 'Cherthala', 'Alappuzha', 'Ambalappuzha', 'Kuttanad', 'Haripad', 'Kayamkulam', 'Mavelikkara', 'Chengannur'],
  'Pathanamthitta': ['Thiruvalla', 'Ranni', 'Aranmula', 'Konni', 'Adoor'],
  'Kollam': ['Karunagappally', 'Chavara', 'Kunnathur', 'Kottarakkara', 'Pathanapuram', 'Punalur', 'Chadayamangalam', 'Kundara', 'Kollam', 'Eravipuram', 'Chathannoor'],
  'Thiruvananthapuram': ['Varkala', 'Attingal', 'Chirayinkeezhu', 'Nedumangad', 'Vamanapuram', 'Kazhakkoottam', 'Vattiyoorkavu', 'Thiruvananthapuram', 'Nemom', 'Aruvikkara', 'Parassala', 'Kattakkada', 'Kovalam', 'Neyyattinkara'],
};
const KERALA_DISTRICTS = Object.keys(KERALA_CONSTITUENCIES);
const OTHER_DISTRICT = 'Other';

// Select with an inset chevron that never touches the box edge.
const SelectBox = ({ value, onChange, children, disabled, className = '' }) => (
  <div className={`relative ${className}`}>
    <select
      value={value}
      onChange={onChange}
      disabled={disabled}
      className="w-full pl-3.5 pr-10 py-3 rounded-xl border border-stone-200 focus:border-[#4a3b32] focus:ring-1 focus:ring-[#4a3b32] outline-none bg-white appearance-none text-stone-700 text-sm disabled:bg-stone-50 disabled:text-stone-400"
    >
      {children}
    </select>
    <svg className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
  </div>
);

const isTentative = (p) => p.tentative === true;

// Staff with "Can add programmes" send requests; they join the schedule only after an admin approves.
const isPendingRequest = (p) => p.approvalStatus === 'pending';
const isRejectedRequest = (p) => p.approvalStatus === 'rejected';
const isInSchedule = (p) => !isPendingRequest(p) && !isRejectedRequest(p);

// View Only staff (without "See all") see only what an admin has published.
// Older entries have no `published` field, so they stay hidden until published.
const isVisibleToViewers = (p) => p.published === true;

const formatTime12 = (time) => {
  if (!time) return '';
  const [h, m] = time.split(':');
  const hour = parseInt(h, 10);
  return `${hour % 12 || 12}:${m} ${hour >= 12 ? 'PM' : 'AM'}`;
};

const getPermissions = (role) => ({
  canPublish: role === ROLES.PS_EDIT,
  canAdd: role === ROLES.PS_EDIT,
  canEdit: role === ROLES.PS_EDIT,
  canDelete: role === ROLES.PS_EDIT,
  canComplete: role === ROLES.PS_EDIT,
  canViewPriority: role === ROLES.PS_EDIT,
});

const formatDate = (date) => {
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  return date.toLocaleDateString('en-US', options);
};

const LoginCover = () => {
  const { login } = useContext(AuthContext);
  const [selectedRole, setSelectedRole] = useState(null);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  
  // Staff specific states
  const [staffList, setStaffList] = useState([]);
  const [loadingStaff, setLoadingStaff] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [selectedAdmin, setSelectedAdmin] = useState(null);

  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash !== '#login' && selectedRole) {
        setSelectedRole(null);
        setSelectedStaff(null);
        setSelectedAdmin(null);
        setError('');
        setPassword('');
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [selectedRole]);

  useEffect(() => {
    if (selectedRole === ROLES.PS_VIEW) {
      setLoadingStaff(true);
      const q = query(collection(db, 'staff'), where('isEnabled', '==', true));
      getDocs(q).then(snapshot => {
         const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
         setStaffList(list);
         setLoadingStaff(false);
      }).catch(err => {
         console.error(err);
         setLoadingStaff(false);
      });
    }
  }, [selectedRole]);

  const selectRole = (role) => {
    setSelectedRole(role);
    window.location.hash = 'login';
  };

  const handleLogin = (e) => {
    e.preventDefault();
    setError('');
    
    let isValid = false;
    if (selectedRole === ROLES.PS_EDIT && selectedAdmin) {
      if (password === ADMIN_TYPES[selectedAdmin].password) isValid = true;
    } else if (selectedRole === ROLES.PS_VIEW && selectedStaff) {
      if (password === selectedStaff.password) isValid = true;
    }

    if (isValid) {
      if (selectedRole === ROLES.PS_EDIT) {
        login(selectedRole, getAdminLabel(selectedAdmin), rememberMe, selectedAdmin);
      } else {
        login(selectedRole, selectedStaff.name, false, null, selectedStaff.id);
      }
    } else {
      setError('Incorrect password');
    }
  };

  const roleLabels = {
    [ROLES.PS_EDIT]: 'Admin',
    [ROLES.PS_VIEW]: 'View Only'
  };

  return (
    <div className="fixed inset-0 bg-stone-50 flex flex-col items-center justify-center p-4 sm:p-6 print:hidden">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl overflow-hidden border border-stone-200 flex flex-col max-h-full">
        <div className="bg-[#4a3b32] pt-12 pb-8 px-6 text-center text-stone-50 relative overflow-hidden flex-shrink-0">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="relative z-10">
            <div className="w-40 h-40 rounded-full mx-auto mb-3 overflow-hidden bg-transparent">
              <img src="/minister.png" alt="Minister" className="w-full h-full object-cover" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white drop-shadow-md">Minister's Day</h1>
            <p className="text-amber-100/90 mt-1 text-[13px] font-medium tracking-wide">KM Shaji - Hon. LSGD Minister, Keralam</p>
          </div>
        </div>
        
        <div className="p-6 sm:pb-8 flex-shrink-0 overflow-y-auto">
          {!selectedRole ? (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h2 className="text-xs font-bold text-stone-400 uppercase tracking-widest mb-6 text-center">Select Role</h2>
              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => selectRole(ROLES.PS_EDIT)}
                  className="w-full py-4 px-2 text-center rounded-2xl bg-[#4a3b32] hover:bg-[#3a2e26] text-white transition-all font-bold text-sm tracking-wide shadow-lg shadow-[#4a3b32]/30 hover:-translate-y-0.5 active:translate-y-0"
                >
                  Admin
                </button>
                <button
                  onClick={() => selectRole(ROLES.PS_VIEW)}
                  className="w-full py-4 px-2 text-center rounded-2xl bg-white hover:bg-stone-50 text-stone-700 border-2 border-stone-200 transition-all font-bold text-sm tracking-wide shadow-sm hover:shadow hover:-translate-y-0.5 active:translate-y-0"
                >
                  View Only
                </button>
              </div>
            </div>
          ) : selectedRole === ROLES.PS_EDIT && !selectedAdmin ? (
            <div className="animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="flex items-center text-sm font-medium text-stone-500 mb-4">
                <button type="button" onClick={() => window.history.back()} className="flex items-center hover:text-stone-800 transition-colors">
                  <IconChevronLeft size={16} className="mr-1" /> Back
                </button>
                <span className="mx-auto bg-stone-100 px-3 py-1 rounded-full text-stone-700 text-xs">Select Admin</span>
              </div>
              <div className="space-y-2">
                {Object.entries(ADMIN_TYPES).map(([key, info]) => (
                  <button
                    key={key}
                    onClick={() => { setSelectedAdmin(key); setPassword(''); setError(''); }}
                    className="w-full text-left px-4 py-3 bg-stone-50 hover:bg-stone-100 rounded-xl border border-stone-200 font-medium text-stone-700 transition-colors flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#4a3b32] text-white flex items-center justify-center font-bold text-xs">
                        {info.label.charAt(0)}
                      </div>
                      <div className="leading-tight">
                        <div>{info.label}</div>
                        {info.fullLabel && <div className="text-[11px] text-stone-400 font-normal">{info.fullLabel}</div>}
                      </div>
                    </div>
                    <IconChevronRight size={16} className="text-stone-400" />
                  </button>
                ))}
              </div>
            </div>
          ) : selectedRole === ROLES.PS_VIEW && !selectedStaff ? (
            <div className="animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="flex items-center text-sm font-medium text-stone-500 mb-4">
                <button type="button" onClick={() => window.history.back()} className="flex items-center hover:text-stone-800 transition-colors">
                  <IconChevronLeft size={16} className="mr-1" /> Back
                </button>
                <span className="mx-auto bg-stone-100 px-3 py-1 rounded-full text-stone-700 text-xs">Select Staff</span>
              </div>
              
              {loadingStaff ? (
                <div className="flex justify-center py-8">
                  <div className="w-8 h-8 border-4 border-stone-200 border-t-[#4a3b32] rounded-full animate-spin"></div>
                </div>
              ) : staffList.length === 0 ? (
                <div className="text-center py-8 text-stone-500 text-sm">
                  No staff accounts are currently active.<br/>Please contact the administrator.
                </div>
              ) : (
                <div className="space-y-2">
                  {staffList.map(staff => (
                    <button
                      key={staff.id}
                      onClick={() => setSelectedStaff(staff)}
                      className="w-full text-left px-4 py-3 bg-stone-50 hover:bg-stone-100 rounded-xl border border-stone-200 font-medium text-stone-700 transition-colors flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-[#eae6e1] text-[#4a3b32] flex items-center justify-center font-bold">
                          {staff.name.charAt(0).toUpperCase()}
                        </div>
                        {staff.name}
                      </div>
                      <IconChevronRight size={16} className="text-stone-400" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={handleLogin} className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="flex items-center text-sm font-medium text-stone-500 mb-2">
                <button 
                  type="button" 
                  onClick={() => { setPassword(''); setError(''); selectedRole === ROLES.PS_VIEW ? setSelectedStaff(null) : setSelectedAdmin(null); }}
                  className="flex items-center hover:text-stone-800 transition-colors"
                >
                  <IconChevronLeft size={16} className="mr-1" /> Back
                </button>
                <span className="mx-auto bg-stone-100 px-3 py-1 rounded-full text-stone-700 text-xs">
                  {selectedStaff ? selectedStaff.name : selectedAdmin ? `Admin · ${getAdminLabel(selectedAdmin)}` : roleLabels[selectedRole]}
                </span>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">Secure Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-stone-300 focus:border-[#4a3b32] focus:ring-1 focus:ring-[#4a3b32] outline-none transition-all"
                  placeholder="Enter password"
                  autoFocus
                />
                {error && <p className="text-red-600 text-xs mt-2 font-medium">{error}</p>}
              </div>

              {selectedRole === ROLES.PS_EDIT && (
                <label className="flex items-center gap-2.5 cursor-pointer select-none group">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 text-[#4a3b32] focus:ring-[#4a3b32] border-stone-300 rounded cursor-pointer"
                  />
                  <span className="text-sm text-stone-600 group-hover:text-stone-800 transition-colors">Stay logged in on this device</span>
                </label>
              )}
              
              <button
                type="submit"
                disabled={!password}
                className="w-full py-3.5 bg-[#4a3b32] text-white rounded-xl font-medium hover:bg-[#3a2e26] transition-colors flex justify-center items-center shadow-lg shadow-[#4a3b32]/30 active:scale-[0.98]"
              >
                Sign In
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 print:hidden">
      <div className="fixed inset-0 bg-stone-900/40 backdrop-blur-sm transition-opacity" onClick={onClose} />
      <div className="bg-white w-full sm:w-[480px] rounded-t-3xl sm:rounded-2xl shadow-2xl relative z-10 animate-in slide-in-from-bottom-10 sm:slide-in-from-bottom-4 duration-300 max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-5 border-b border-stone-100">
          <h3 className="text-lg font-semibold text-stone-800">{title}</h3>
          <button onClick={onClose} className="p-2 text-stone-400 hover:text-stone-600 hover:bg-stone-100 rounded-full transition-colors">
            <IconX size={20} />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
};

const ProgramForm = ({ initialData, onSubmit, onCancel, isSaving }) => {
  const [entryMode, setEntryMode] = useState(initialData?.type || 'schedule');
  
  let initialHour = '00';
  let initialMin = '00';
  let initialAmPm = 'AM';

  if (initialData?.time) {
    const [hStr, mStr] = initialData.time.split(':');
    let h = parseInt(hStr, 10);
    initialAmPm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    if (h === 12 && initialAmPm === 'AM') {
      initialHour = '00';
    } else {
      initialHour = h < 10 ? `0${h}` : `${h}`;
    }
    initialMin = mStr;
  }

  const [hour, setHour] = useState(initialHour);
  const [minute, setMinute] = useState(initialMin);
  const [ampm, setAmpm] = useState(initialAmPm);
  const [eventName, setEventName] = useState(initialData?.eventName || '');
  const [coName, setCoName] = useState(initialData?.coName || '');
  const [contactNumber, setContactNumber] = useState(initialData?.contactNumber || '');
  const [locationLink, setLocationLink] = useState(initialData?.locationLink || '');
  const [link, setLink] = useState(initialData?.link || '');
  const [priority, setPriority] = useState(initialData?.priority || 'medium');
  const [district, setDistrict] = useState(initialData?.district || '');
  const [constituency, setConstituency] = useState(initialData?.constituency || '');
  // New entries start tentative; editing keeps whatever the entry already is.
  const isNewEntry = !initialData?.id;
  const [tentative, setTentative] = useState(isNewEntry ? true : initialData?.tentative === true);
  const formCtx = useContext(AppContext);
  const canChooseTentative = !!formCtx?.permissions?.canAdd;
  const constituencyOptions = KERALA_CONSTITUENCIES[district] || [];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!eventName.trim()) return;

    let timeString = null;
    if (entryMode === 'schedule' && hour && minute) {
      let h24 = parseInt(hour, 10);
      if (ampm === 'PM' && h24 < 12) h24 += 12;
      if (ampm === 'AM' && h24 === 12) h24 = 0;
      timeString = `${h24.toString().padStart(2, '0')}:${minute.padStart(2, '0')}`;
    }

    onSubmit({ 
      type: entryMode,
      time: timeString, 
      eventName: eventName.trim(), 
      coName: coName.trim(),
      contactNumber: contactNumber.trim(),
      locationLink: locationLink.trim(),
      link: entryMode === 'todo' ? link.trim() : null,
      priority,
      district: district || null,
      constituency: district && district !== OTHER_DISTRICT ? (constituency || null) : null,
      tentative: entryMode === 'schedule' ? (canChooseTentative ? tentative : true) : false
    });
  };

  const hours = ['00', '01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'];
  const minutes = ['00', '05', '10', '15', '20', '25', '30', '35', '40', '45', '50', '55'];

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      
      {/* Type Toggle (staff requests are always schedule entries) */}
      {canChooseTentative && (
      <div className="flex bg-stone-100 p-1.5 rounded-xl">
        <button
          type="button"
          onClick={() => setEntryMode('schedule')}
          className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${entryMode === 'schedule' ? 'bg-white text-[#4a3b32] shadow-sm' : 'text-stone-500 hover:text-stone-700'}`}
        >
          Schedule Entry
        </button>
        <button
          type="button"
          onClick={() => setEntryMode('todo')}
          className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${entryMode === 'todo' ? 'bg-white text-[#4a3b32] shadow-sm' : 'text-stone-500 hover:text-stone-700'}`}
        >
          To-Do Entry
        </button>
      </div>
      )}

      {/* Priority Selection */}
      <div>
        <label className="block text-sm font-medium text-stone-700 mb-2">Priority</label>
        <div className="flex gap-2">
          {['high', 'medium', 'low'].map(level => (
            <button
              key={level}
              type="button"
              onClick={() => setPriority(level)}
              className={`flex-1 py-2.5 px-3 rounded-xl text-sm font-medium transition-all capitalize border ${
                priority === level 
                  ? level === 'high' ? 'bg-red-50 border-red-200 text-red-700 shadow-sm'
                  : level === 'medium' ? 'bg-amber-50 border-amber-200 text-amber-700 shadow-sm'
                  : 'bg-green-50 border-green-200 text-green-700 shadow-sm'
                  : 'bg-white border-stone-200 text-stone-500 hover:bg-stone-50'
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      {/* Custom Time Selection (Only for Schedule) */}
      {entryMode === 'schedule' && (
        <div className="animate-in fade-in duration-300">
          <label className="block text-sm font-medium text-stone-700 mb-2">Time <span className="text-red-500">*</span></label>
          <div className="flex gap-3">
            <div className="flex-1">
              <select
                value={hour}
                onChange={(e) => setHour(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:border-[#4a3b32] focus:ring-1 focus:ring-[#4a3b32] outline-none bg-white appearance-none text-stone-700"
                required
              >
                {hours.map(h => <option key={h} value={h}>{h}</option>)}
              </select>
            </div>
            <div className="text-stone-400 flex items-center font-bold">:</div>
            <div className="flex-1">
              <select
                value={minute}
                onChange={(e) => setMinute(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:border-[#4a3b32] focus:ring-1 focus:ring-[#4a3b32] outline-none bg-white appearance-none text-stone-700"
                required
              >
                {minutes.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div className="flex-1">
              <select
                value={ampm}
                onChange={(e) => setAmpm(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:border-[#4a3b32] focus:ring-1 focus:ring-[#4a3b32] outline-none bg-white appearance-none text-stone-700 font-medium"
              >
                <option value="AM">AM</option>
                <option value="PM">PM</option>
              </select>
            </div>
          </div>
        </div>
      )}
      
      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">
          {entryMode === 'schedule' ? 'Programme / Event Name' : 'Description'} <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <textarea
            value={eventName}
            onChange={(e) => setEventName(e.target.value)}
            required
            rows={4}
            className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:border-[#4a3b32] focus:ring-1 focus:ring-[#4a3b32] outline-none transition-all resize-none"
            placeholder="Enter details..."
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">District &amp; Constituency <span className="text-stone-400 font-normal">(Optional)</span></label>
        <div className="flex gap-2">
          <SelectBox
            className="flex-1 min-w-0"
            value={district}
            onChange={(e) => { setDistrict(e.target.value); setConstituency(''); }}
          >
            <option value="">District</option>
            {KERALA_DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
            <option value={OTHER_DISTRICT}>Other</option>
          </SelectBox>
          {district && district !== OTHER_DISTRICT && (
            <SelectBox
              className="flex-1 min-w-0"
              value={constituency}
              onChange={(e) => setConstituency(e.target.value)}
            >
              <option value="">Constituency</option>
              {constituencyOptions.map(c => <option key={c} value={c}>{c}</option>)}
            </SelectBox>
          )}
        </div>
      </div>

      {entryMode === 'schedule' && canChooseTentative && (
        <label className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-stone-200 cursor-pointer select-none">
          <div>
            <div className="text-sm font-medium text-stone-700">Tentative</div>
            <div className="text-[11px] text-stone-400">Turn off once the programme is confirmed</div>
          </div>
          <button
            type="button"
            onClick={() => setTentative(t => !t)}
            className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors flex-shrink-0 ${tentative ? 'bg-amber-500' : 'bg-stone-300'}`}
            aria-pressed={tentative}
          >
            <span className={`bg-white w-4 h-4 rounded-full shadow-sm transform transition-transform ${tentative ? 'translate-x-5' : 'translate-x-0'}`}></span>
          </button>
        </label>
      )}

      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">C/o (Person Name) <span className="text-stone-400 font-normal">(Optional)</span></label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-stone-400">
            <IconUser size={16} />
          </div>
          <input
            type="text"
            value={coName}
            onChange={(e) => setCoName(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-stone-200 focus:border-[#4a3b32] focus:ring-1 focus:ring-[#4a3b32] outline-none transition-all"
            placeholder="Care of..."
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">Contact Number <span className="text-stone-400 font-normal">(Optional)</span></label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-stone-400">
            <IconPhone size={16} />
          </div>
          <input
            type="tel"
            value={contactNumber}
            onChange={(e) => setContactNumber(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-stone-200 focus:border-[#4a3b32] focus:ring-1 focus:ring-[#4a3b32] outline-none transition-all"
            placeholder="Mobile or office number"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-stone-700 mb-1.5">Google Maps Location <span className="text-stone-400 font-normal">(Optional)</span></label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-stone-400">
            <IconMapPin size={16} />
          </div>
          <input
            type="url"
            value={locationLink}
            onChange={(e) => setLocationLink(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-stone-200 focus:border-[#4a3b32] focus:ring-1 focus:ring-[#4a3b32] outline-none transition-all"
            placeholder="https://maps.app.goo.gl/..."
          />
        </div>
      </div>

      {/* Link Selection (Only for To-Do) */}
      {entryMode === 'todo' && (
        <div className="animate-in fade-in duration-300">
          <label className="block text-sm font-medium text-stone-700 mb-1.5">Link <span className="text-stone-400 font-normal">(Optional)</span></label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-stone-400">
              <IconLink size={16} />
            </div>
            <input
              type="url"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-stone-200 focus:border-[#4a3b32] focus:ring-1 focus:ring-[#4a3b32] outline-none transition-all"
              placeholder="https://..."
            />
          </div>
        </div>
      )}

      <div className="pt-2 flex gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 py-3.5 bg-stone-100 text-stone-700 rounded-xl font-medium hover:bg-stone-200 transition-colors"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSaving || !eventName.trim()}
          className="flex-1 py-3.5 bg-[#4a3b32] text-white rounded-xl font-medium hover:bg-[#3a2e26] transition-colors disabled:opacity-50 flex justify-center items-center"
        >
          {isSaving ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Save'}
        </button>
      </div>
    </form>
  );
};

const CalendarModal = ({ isOpen, onClose, selectedDate, onSelectDate }) => {
  const appCtx = useContext(AppContext);
  const isViewer = !appCtx?.permissions?.seesAll;
  const [viewDate, setViewDate] = useState(new Date(selectedDate));
  const [showPicker, setShowPicker] = useState(false);
  const [monthCounts, setMonthCounts] = useState({});

  useEffect(() => {
    if (isOpen) {
      setViewDate(new Date(selectedDate));
      setShowPicker(false);
    }
  }, [isOpen, selectedDate]);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  useEffect(() => {
    if (isOpen) {
      const fetchMonthData = async () => {
        const mStr = String(month + 1).padStart(2, '0');
        const startDate = `${year}-${mStr}-01`;
        const endDate = `${year}-${mStr}-31`;
        
        try {
          const q = query(
            collection(db, 'programs'), 
            where('date', '>=', startDate), 
            where('date', '<=', endDate)
          );
          const snapshot = await fastGetDocs(q);
          const counts = {};
          snapshot.forEach(doc => {
            const data = doc.data();
            if (data.type !== 'todo' && isInSchedule(data) && (!isViewer || isVisibleToViewers(data))) {
              counts[data.date] = (counts[data.date] || 0) + 1;
            }
          });
          setMonthCounts(counts);
        } catch (error) {
          console.error("Error fetching month counts:", error);
        }
      };
      fetchMonthData();
    }
  }, [isOpen, year, month, isViewer]);

  if (!isOpen) return null;

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();

  const days = [];
  for (let i = 0; i < firstDay; i++) {
    days.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(new Date(year, month, i));
  }

  const prevMonth = () => setViewDate(new Date(year, month - 1, 1));
  const nextMonth = () => setViewDate(new Date(year, month + 1, 1));
  const monthName = viewDate.toLocaleString('default', { month: 'long' });
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  
  const monthsList = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Select Date">
      <div className="flex items-center justify-between mb-6 bg-stone-50 p-2 rounded-xl border border-stone-200">
        <button onClick={prevMonth} className="p-2 text-stone-600 hover:bg-stone-200 rounded-lg transition-colors"><IconChevronLeft size={20}/></button>
        <button onClick={() => setShowPicker(!showPicker)} className="font-semibold text-stone-800 hover:bg-stone-200 px-4 py-1.5 rounded-lg transition-colors flex items-center gap-1">
          {monthName} {year}
        </button>
        <button onClick={nextMonth} className="p-2 text-stone-600 hover:bg-stone-200 rounded-lg transition-colors"><IconChevronRight size={20}/></button>
      </div>

      {showPicker ? (
        <div className="animate-in fade-in zoom-in-95 duration-200 min-h-[250px] flex flex-col justify-center">
          <div className="mb-6 flex justify-center">
            <select 
              value={year} 
              onChange={(e) => setViewDate(new Date(parseInt(e.target.value), month, 1))}
              className="px-4 py-2.5 bg-stone-100 border border-stone-200 rounded-lg font-bold text-stone-800 outline-none text-lg text-center w-32 appearance-none"
            >
              {Array.from({length: 20}, (_, i) => new Date().getFullYear() - 10 + i).map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-3 gap-3 mb-6">
            {monthsList.map((mName, idx) => (
              <button
                key={mName}
                onClick={() => {
                  setViewDate(new Date(year, idx, 1));
                  setShowPicker(false);
                }}
                className={`py-3 text-sm rounded-xl font-medium transition-colors ${
                  idx === month ? 'bg-[#4a3b32] text-white shadow-md' : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                {mName.slice(0,3)}
              </button>
            ))}
          </div>
          <button 
            onClick={() => setShowPicker(false)}
            className="w-full py-2.5 text-stone-500 font-medium hover:bg-stone-100 rounded-lg transition-colors"
          >
            Cancel
          </button>
        </div>
      ) : (
        <div className="animate-in fade-in duration-200">
          <div className="grid grid-cols-7 gap-1 text-center mb-2">
            {weekDays.map(day => (
              <div key={day} className="text-xs font-semibold text-stone-400 uppercase tracking-wider py-1">{day}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {days.map((d, i) => {
              if (!d) return <div key={i} className="h-12" />;
              
              const isSelected = d.toDateString() === selectedDate.toDateString();
              const isToday = d.toDateString() === new Date().toDateString();
              
              const dayStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
              const pCount = monthCounts[dayStr] || 0;

              return (
                <button
                  key={i}
                  onClick={() => {
                    onSelectDate(d);
                    onClose();
                  }}
                  className={`h-12 relative w-full rounded-xl flex flex-col items-center justify-center text-sm transition-colors ${
                    isSelected ? 'bg-[#4a3b32] text-white font-bold shadow-md' :
                    isToday ? 'bg-amber-100 text-amber-900 font-semibold' :
                    'text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  <span className="leading-none">{d.getDate()}</span>
                  {pCount > 0 && (
                    <span className={`text-[9px] mt-0.5 font-bold px-1 rounded-full ${isSelected ? 'text-white' : 'text-red-500 bg-red-50'}`}>
                      {pCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          
          <div className="mt-6">
            <button 
              onClick={() => { onSelectDate(new Date()); onClose(); }}
              className="w-full py-3 bg-stone-100 text-stone-700 rounded-xl font-medium hover:bg-stone-200 transition-colors"
            >
              Go to Today
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
};

const PrintModal = ({ isOpen, onClose, onPrint, viewMode, currentDate, programsCache, inChargeCache }) => {
  const appCtx = useContext(AppContext);
  const isViewer = !appCtx?.permissions?.seesAll;
  const [step, setStep] = useState('mode'); // 'mode', 'dates', 'programs'
  const [selectedDates, setSelectedDates] = useState([]);
  const [viewDate, setViewDate] = useState(new Date());
  
  const [fetchedData, setFetchedData] = useState({ programs: {}, inCharge: {}, sortedDates: [] });
  const [selectedIds, setSelectedIds] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isExportingModal, setIsExportingModal] = useState(false);

  // Reset when opened
  useEffect(() => {
    if (isOpen) {
      setStep('mode');
      setSelectedDates([]);
      setViewDate(currentDate || new Date());
      setFetchedData({ programs: {}, inCharge: {}, sortedDates: [] });
      setSelectedIds([]);
      setIsLoading(false);
      setIsExportingModal(false);
    }
  }, [isOpen, currentDate]);

  const handleSelectMode = (mode) => {
    if (mode === 'current') {
      const dStr = getLocalDateString(currentDate);
      setSelectedDates([dStr]);
      fetchDataForDates([dStr]);
    } else {
      setStep('dates');
    }
  };

  const toggleDate = (dateObj) => {
    const dStr = getLocalDateString(dateObj);
    setSelectedDates(prev => prev.includes(dStr) ? prev.filter(d => d !== dStr) : [...prev, dStr]);
  };

  const handleProceedDates = () => {
    if (selectedDates.length === 0) return;
    fetchDataForDates(selectedDates);
  };

  const fetchDataForDates = async (dates) => {
    setStep('programs');
    setIsLoading(true);
    try {
      const programsByDate = {};
      const inChargeByDate = {};
      const allSelectedIds = [];

      await Promise.all(dates.map(async (dStr) => {
        let progs = programsCache?.[dStr];
        if (!progs) {
          try {
            const q = query(collection(db, 'programs'), where('date', '==', dStr));
            const pSnap = await fastGetDocs(q);
            progs = pSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          } catch (err) {
            console.error("Error fetching programs:", err);
            progs = [];
          }
        }
        
        const relevant = progs.filter(p => {
          if (!isInSchedule(p)) return false;
          if (isViewer && !isVisibleToViewers(p)) return false;
          if (viewMode === 'schedule') return !p.type || p.type === 'schedule';
          return p.type === 'todo';
        }).sort((a, b) => {
          if (!a.time && !b.time) return (a.createdAt || 0) - (b.createdAt || 0);
          if (!a.time) return -1;
          if (!b.time) return 1;
          return (a.time || '').localeCompare(b.time || '');
        });
        
        programsByDate[dStr] = relevant;
        allSelectedIds.push(...relevant.map(p => p.id));

        let icData = inChargeCache?.[dStr];
        if (icData === undefined) {
          try {
            const icSnap = await fastGetDoc(doc(db, 'in_charge', dStr));
            icData = icSnap.exists() ? icSnap.data() : null;
          } catch (err) {
            console.error("Error fetching in_charge:", err);
            icData = null;
          }
        }

        if (icData) {
          inChargeByDate[dStr] = icData;
        } else {
          inChargeByDate[dStr] = {
            pa: { type: 'Adv Hisham', name: 'Adv Hisham', phone: '9744660071' },
            gunman: { type: 'Yasar', name: 'Yasar', phone: '9947700895' }
          };
        }
      }));

      const sortedDates = [...dates].sort();
      setFetchedData({ programs: programsByDate, inCharge: inChargeByDate, sortedDates });
      setSelectedIds(allSelectedIds);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggle = (id) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const handlePrint = () => {
    setIsExportingModal(true);
    const filteredProgramsByDate = {};
    fetchedData.sortedDates.forEach(dStr => {
      const filtered = fetchedData.programs[dStr].filter(p => selectedIds.includes(p.id));
      if (filtered.length > 0) {
        filteredProgramsByDate[dStr] = filtered;
      }
    });

    onPrint({ 
      groupedPrograms: filteredProgramsByDate, 
      inChargeByDate: fetchedData.inCharge,
      sortedDates: fetchedData.sortedDates.filter(d => filteredProgramsByDate[d] && filteredProgramsByDate[d].length > 0),
      viewMode,
      // Close this window only once the protocol reminder is answered and the PDF starts.
      onGenerated: () => onClose(),
      onCancelled: () => setIsExportingModal(false)
    });
  };

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const days = Array.from({length: 42}, (_, i) => {
    if (i < firstDay || i >= firstDay + daysInMonth) return null;
    return new Date(year, month, i - firstDay + 1);
  });
  const weekDays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  const monthsList = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Export ${viewMode === 'todo' ? 'To-Dos' : 'Schedule'}`}>
      {step === 'mode' && (
        <div className="space-y-4">
          <p className="text-center text-sm text-stone-600 mb-6">Which dates do you want to export?</p>
          <button onClick={() => handleSelectMode('current')} className="w-full py-4 bg-[#4a3b32] text-white rounded-xl font-bold hover:bg-[#3a2e26] transition-colors flex flex-col items-center shadow-md">
            <span>Current Date</span>
            <span className="text-xs font-normal opacity-80 mt-1">{getLocalDateString(currentDate || new Date())}</span>
          </button>
          <button onClick={() => handleSelectMode('custom')} className="w-full py-4 bg-white border-2 border-[#4a3b32] text-[#4a3b32] rounded-xl font-bold hover:bg-stone-50 transition-colors flex flex-col items-center">
            <span>Custom Dates</span>
            <span className="text-xs font-normal opacity-80 mt-1">Select multiple days</span>
          </button>
        </div>
      )}

      {step === 'dates' && (
        <div className="space-y-4 animate-in fade-in duration-300">
          <div className="flex justify-between items-center bg-stone-100 rounded-lg p-1 mb-2">
            <button onClick={() => setViewDate(new Date(year, month - 1, 1))} className="p-2 hover:bg-stone-200 rounded-md transition-colors"><IconChevronLeft size={20} /></button>
            <div className="font-bold text-stone-800">{monthsList[month]} {year}</div>
            <button onClick={() => setViewDate(new Date(year, month + 1, 1))} className="p-2 hover:bg-stone-200 rounded-md transition-colors"><IconChevronRight size={20} /></button>
          </div>
          
          <div className="grid grid-cols-7 gap-1 text-center mb-1">
            {weekDays.map(day => <div key={day} className="text-xs font-semibold text-stone-400 py-1">{day}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-1 mb-4">
            {days.map((d, i) => {
              if (!d) return <div key={i} className="h-10" />;
              const dStr = getLocalDateString(d);
              const isSelected = selectedDates.includes(dStr);
              const isCurrentDate = dStr === getLocalDateString(currentDate || new Date());
              return (
                <button
                  key={i}
                  onClick={() => toggleDate(d)}
                  className={`h-10 relative w-full rounded-xl flex items-center justify-center text-sm font-medium transition-colors ${isSelected ? 'bg-[#4a3b32] text-white shadow-md' : isCurrentDate ? 'text-[#4a3b32] border-2 border-[#4a3b32] bg-white' : 'text-stone-700 hover:bg-stone-100'}`}
                >
                  {d.getDate()}
                </button>
              );
            })}
          </div>
          <div className="flex gap-2">
            <button onClick={() => setStep('mode')} className="flex-1 py-3 bg-stone-100 text-stone-700 rounded-xl font-medium hover:bg-stone-200 transition-colors">Back</button>
            <button onClick={handleProceedDates} disabled={selectedDates.length === 0} className="flex-1 py-3 bg-[#4a3b32] text-white rounded-xl font-medium hover:bg-[#3a2e26] transition-colors disabled:opacity-50">Proceed ({selectedDates.length})</button>
          </div>
        </div>
      )}

      {step === 'programs' && (
        <div className="space-y-4 animate-in slide-in-from-right-4 duration-300">
          <div className="flex items-center justify-between px-1">
            <label className="text-sm font-medium text-stone-700">Select entries to include:</label>
            <div className="flex gap-2">
              <button 
                onClick={() => setSelectedIds(fetchedData.sortedDates.flatMap(d => fetchedData.programs[d].map(p => p.id)))}
                className="text-xs font-semibold text-[#4a3b32] hover:underline"
              >Select All</button>
              <span className="text-stone-300">|</span>
              <button 
                onClick={() => setSelectedIds([])}
                className="text-xs font-semibold text-stone-500 hover:text-stone-800 hover:underline"
              >Unselect All</button>
            </div>
          </div>

          <div className="max-h-[40vh] overflow-y-auto border border-stone-200 rounded-xl bg-stone-50/50 p-2 space-y-4">
            {isLoading ? (
              <div className="flex justify-center py-8"><div className="w-8 h-8 border-4 border-stone-200 border-t-[#4a3b32] rounded-full animate-spin"></div></div>
            ) : fetchedData.sortedDates.length === 0 || fetchedData.sortedDates.every(d => fetchedData.programs[d].length === 0) ? (
              <p className="text-sm text-center text-stone-500 py-4">No entries found.</p>
            ) : (
              fetchedData.sortedDates.map(dStr => {
                const progs = fetchedData.programs[dStr];
                if (progs.length === 0) return null;
                
                return (
                  <div key={dStr} className="space-y-1">
                    <div className="sticky top-0 bg-stone-50/95 backdrop-blur-sm z-10 py-1.5 px-2 border-b border-stone-200 mb-1">
                      <span className="text-xs font-bold text-stone-500 uppercase tracking-widest">{formatDate(new Date(dStr))}</span>
                    </div>
                    {progs.map(p => {
                      let displayTime = "All Day";
                      if (p.time && p.type !== 'todo') {
                        const [h, m] = p.time.split(':');
                        const hour = parseInt(h, 10);
                        const ampm = hour >= 12 ? 'PM' : 'AM';
                        displayTime = `${hour % 12 || 12}:${m} ${ampm}`;
                      }

                      return (
                        <label key={p.id} className={`flex items-start gap-3 p-3 rounded-lg cursor-pointer transition-all ${selectedIds.includes(p.id) ? 'bg-white shadow-sm border border-stone-200' : 'hover:bg-stone-100 border border-transparent'}`}>
                          <div className="pt-0.5">
                            <input type="checkbox" checked={selectedIds.includes(p.id)} onChange={() => handleToggle(p.id)} className="w-4 h-4 text-[#4a3b32] focus:ring-[#4a3b32] border-stone-300 rounded cursor-pointer" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className={`text-sm font-medium truncate ${selectedIds.includes(p.id) ? 'text-stone-900' : 'text-stone-500'}`}>{p.eventName}</p>
                            {viewMode === 'schedule' && (
                              <div className="flex items-center gap-2 mt-0.5">
                                <p className={`text-xs ${selectedIds.includes(p.id) ? 'text-stone-500' : 'text-stone-400'}`}>{displayTime}</p>
                                {p.type !== 'todo' && (
                                  <span className={`text-[8px] font-bold px-1.5 py-[2px] rounded-md border uppercase tracking-wider leading-none flex-shrink-0 ${
                                    p.priority === 'high' ? 'bg-red-50 text-red-600 border-red-100' : 
                                    p.priority === 'low' ? 'bg-green-50 text-green-700 border-green-200' : 
                                    'bg-amber-50 text-amber-700 border-amber-200'
                                  }`}>
                                    {p.priority || 'medium'} Priority
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        </label>
                      );
                    })}
                  </div>
                );
              })
            )}
          </div>
          
          <div className="flex gap-2">
            <button onClick={() => setStep('mode')} className="flex-1 py-3 bg-stone-100 text-stone-700 rounded-xl font-medium hover:bg-stone-200 transition-colors">Back</button>
            <button onClick={handlePrint} disabled={isExportingModal || selectedIds.length === 0} className="flex-1 py-3 bg-[#4a3b32] text-white rounded-xl font-medium hover:bg-[#3a2e26] transition-colors flex justify-center items-center gap-2 disabled:opacity-50">
              {isExportingModal ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <IconPrinter size={18} />}
              {isExportingModal ? 'Generating...' : `Print (${selectedIds.length})`}
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
};

const ProgramCard = ({ program }) => {
  const { permissions, deleteProgram, toggleCompletion, setEditProgram, togglePublish, toggleTentative } = useContext(AppContext);
  const isUnpublished = program.published !== true;
  const tentative = isTentative(program);
  const placeLabel = [program.constituency, program.district].filter(Boolean).join(', ');
  const [isUpdating, setIsUpdating] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const timerRef = useRef(null);

  const handlePointerDown = () => {
    if (!showOptions) {
      timerRef.current = setTimeout(() => {
        setShowOptions(true);
        if (window.navigator && window.navigator.vibrate) {
          window.navigator.vibrate(50);
        }
      }, 500);
    }
  };

  const handlePointerUp = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  };

  const handleToggle = async () => {
    if (!permissions.canComplete) return;
    setIsUpdating(true);
    await toggleCompletion(program.id, program.completed);
    setIsUpdating(false);
  };

  const handleDeleteClick = () => {
    if (window.confirm("Are you sure you want to delete this entry? This action cannot be undone.")) {
      deleteProgram(program.id);
    }
  };

  let displayTime = '—';
  let ampm = '';
  if (program.time && program.type !== 'todo') {
    const [h, m] = program.time.split(':');
    const hour = parseInt(h, 10);
    ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    displayTime = `${displayHour}:${m}`;
  }

  const priorityStyles = {
    high: 'bg-red-50 text-red-600 border-red-100',
    medium: 'bg-amber-50 text-amber-700 border-amber-200',
    low: 'bg-green-50 text-green-700 border-green-200'
  };

  const priorityName = program.priority || 'medium';
  const showPriority = permissions.canViewPriority && !program.completed;
  const isTodo = program.type === 'todo';

  return (
    <div 
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      onPointerCancel={handlePointerUp}
      style={{ WebkitTouchCallout: 'none', userSelect: 'none' }}
      className={`group bg-white rounded-2xl shadow-sm border transition-all duration-300 flex items-stretch relative overflow-hidden ${
        program.completed
          ? 'border-stone-100 bg-stone-50/50'
          : tentative
            ? '!bg-[#f7f5f2] border-dashed border-stone-300 shadow-none'
            : 'border-stone-200 hover:shadow-md hover:border-stone-300'
      }`}
    >
      
      {/* Priority Indicator background over the time area */}
      {permissions.canViewPriority && (
        <div className={`absolute left-0 top-0 bottom-0 w-[74px] sm:w-[88px] transition-colors ${tentative && !program.completed ? 'opacity-60 ' : ''}${
          program.completed ? 'bg-stone-200/50' :
          priorityName === 'high' ? 'bg-[#c24141]' :
          priorityName === 'medium' ? 'bg-[#d97706]' : 'bg-[#208f5a]'
        }`}></div>
      )}

      {/* Time / Type Column */}
      <div className="w-[74px] sm:w-[88px] flex-shrink-0 text-center sm:text-left flex flex-col justify-center items-center sm:items-start py-4 px-2 sm:px-4 sm:py-5 relative z-10">
        {isTodo ? (
          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${program.completed ? 'bg-stone-100 text-stone-300' : showPriority ? 'bg-white/20 text-white' : 'bg-amber-50 text-amber-700'}`}>
            <IconBookOpen size={16} />
          </div>
        ) : program.time ? (
          <>
            <span className={`text-[17px] sm:text-[19px] font-bold tracking-tight leading-none ${showPriority ? 'text-white' : program.completed ? 'text-stone-400' : 'text-stone-800'}`}>
              {displayTime}
            </span>
            <span className={`text-[11px] font-bold tracking-wider uppercase mt-1 ${showPriority ? 'text-white/80' : program.completed ? 'text-stone-400' : 'text-amber-800'}`}>
              {ampm}
            </span>
          </>
        ) : (
          <span className={`text-xl font-light pl-2 ${showPriority ? 'text-white/70' : 'text-stone-300'}`}>—</span>
        )}
      </div>

      {/* Main Content */}
      <div className="flex-1 min-w-0 py-4 sm:py-5 pl-3 pr-2 sm:pl-4 sm:pr-4 relative z-10 flex flex-col justify-center">
        
        {tentative && !program.completed && (
          <span className="self-start mb-1 text-[9px] font-semibold uppercase tracking-wider text-amber-700 bg-amber-50 border border-amber-200 rounded-md px-1.5 py-[1px] leading-tight">Tentative</span>
        )}
        <p className={`text-base sm:text-[17px] font-medium leading-snug whitespace-pre-wrap break-words ${
          program.completed ? 'text-stone-500 line-through decoration-stone-300' : 'text-stone-900'
        }`}>
          {program.eventName}
        </p>
        
        {program.coName && (
          <div className="mt-2 flex items-start text-sm">
            <IconUser size={14} className={`mr-1.5 flex-shrink-0 mt-[3px] ${program.completed ? 'text-stone-400' : 'text-[#4a3b32]'}`} />
            <span className={`font-medium break-words leading-tight ${program.completed ? 'text-stone-400' : 'text-[#4a3b32]'}`}>
              {program.coName}
            </span>
          </div>
        )}

        {program.contactNumber && (
          <div className="mt-2 flex items-center text-sm">
            <IconPhone size={14} className={`mr-1.5 flex-shrink-0 ${program.completed ? 'text-stone-400' : 'text-[#4a3b32]'}`} />
            <a 
              href={`tel:${program.contactNumber}`} 
              className={`truncate font-medium transition-colors ${program.completed ? 'text-stone-400 cursor-default pointer-events-none' : 'text-[#4a3b32] hover:text-[#2d241f] hover:underline'}`}
              onClick={(e) => program.completed && e.preventDefault()}
            >
              {program.contactNumber}
            </a>
          </div>
        )}



        {isTodo && program.link && (
          <div className="mt-1 flex items-center text-sm">
            <IconLink size={14} className={`mr-1.5 flex-shrink-0 ${program.completed ? 'text-stone-400' : 'text-blue-600'}`} />
            <a 
              href={program.link.startsWith('http') ? program.link : `https://${program.link}`} 
              target="_blank"
              rel="noopener noreferrer"
              className={`truncate font-medium transition-colors ${program.completed ? 'text-stone-400 cursor-default pointer-events-none' : 'text-blue-600 hover:text-blue-800 hover:underline'}`}
              onClick={(e) => program.completed && e.preventDefault()}
            >
              {program.link}
            </a>
          </div>
        )}

        {placeLabel && (
          <div className="mt-1.5 flex items-center text-[10px] text-stone-400 leading-none">
            <IconMapPin size={10} className="mr-1 flex-shrink-0" />
            <span className="truncate">{placeLabel}</span>
          </div>
        )}

        {(program.addedBy || program.requestedBy || program._pending || (permissions.seesAll && isUnpublished)) && (
          <div className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 leading-none whitespace-nowrap">
            {isPendingRequest(program) && (
              <span className="text-[8px] font-semibold uppercase tracking-wider text-sky-700 bg-sky-50 border border-sky-200 rounded px-1 py-[1px]">Awaiting approval</span>
            )}
            {permissions.seesAll && isUnpublished && !isPendingRequest(program) && (
              <span className="text-[8px] font-semibold uppercase tracking-wider text-stone-500 bg-stone-100 border border-stone-200 rounded px-1 py-[1px]">Not published</span>
            )}
            {program.addedBy && (
              <span className="text-[9px] font-light text-stone-400 tracking-wide">Added by {getAdminLabel(program.addedBy)}</span>
            )}
            {program.requestedBy && (
              <span className="text-[9px] font-light text-stone-400 tracking-wide">Requested by {program.requestedBy}</span>
            )}
            {program._pending && (
              <span className="text-[9px] font-light text-sky-600 tracking-wide">Syncing…</span>
            )}
          </div>
        )}
      </div>

      {/* Actions & Priority */}
      <div className="flex flex-col items-center justify-start gap-2 flex-shrink-0 relative py-4 pr-4 sm:py-5 sm:pr-5">
        {showPriority && (
          <span className={`text-[8px] font-bold px-1.5 py-[2px] rounded-md border uppercase tracking-wider leading-none ${priorityStyles[priorityName]}`}>
            {priorityName}
          </span>
        )}
        
        <div className="relative flex items-center justify-center mt-1">
          {showOptions && (
            <>
              <div 
                className="fixed inset-0 z-40" 
                onClick={(e) => { e.stopPropagation(); setShowOptions(false); }}
                onPointerDown={(e) => { e.stopPropagation(); setShowOptions(false); }}
              />
              <div className="absolute right-12 top-1/2 -translate-y-1/2 z-50 bg-white rounded-full shadow-lg border border-stone-200 p-1 flex items-center gap-1 animate-in fade-in zoom-in-95 duration-200">
                {permissions.canPublish && !isPendingRequest(program) && (
                  <button
                    onClick={(e) => { e.stopPropagation(); togglePublish(program); setShowOptions(false); }}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-full transition-colors whitespace-nowrap ${isUnpublished ? 'bg-green-600 text-white hover:bg-green-700' : 'text-stone-500 hover:bg-stone-100'}`}
                    aria-label={isUnpublished ? 'Publish' : 'Unpublish'}
                  >
                    {isUnpublished ? 'Publish' : 'Unpublish'}
                  </button>
                )}
                {permissions.canEdit && !isTodo && (
                  <button
                    onClick={(e) => { e.stopPropagation(); toggleTentative(program); setShowOptions(false); }}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-full transition-colors whitespace-nowrap ${tentative ? 'bg-[#4a3b32] text-white hover:bg-[#3a2e26]' : 'text-amber-700 hover:bg-amber-50'}`}
                    aria-label={tentative ? 'Confirm' : 'Mark tentative'}
                  >
                    {tentative ? 'Confirm' : 'Tentative'}
                  </button>
                )}
                {permissions.canEdit && (
                  <button 
                    onClick={(e) => { e.stopPropagation(); setEditProgram(program); setShowOptions(false); }}
                    className="p-2 text-stone-500 hover:text-amber-700 hover:bg-amber-50 rounded-full transition-colors"
                    aria-label="Edit"
                  >
                    <IconEdit2 size={18} />
                  </button>
                )}
                
                {permissions.canDelete && (
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleDeleteClick(); setShowOptions(false); }}
                    className="p-2 text-stone-500 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                    aria-label="Delete"
                  >
                    <IconTrash2 size={18} />
                  </button>
                )}
              </div>
            </>
          )}
          
          {isTodo ? (
            <>
              {permissions.canComplete && (
                <button 
                  onClick={handleToggle}
                  disabled={isUpdating}
                  className={`p-1.5 rounded-full transition-all focus:outline-none ${
                    program.completed 
                      ? 'text-green-600 hover:bg-green-50' 
                      : 'text-stone-300 hover:text-stone-500 hover:bg-stone-100'
                  }`}
                >
                  {isUpdating ? (
                    <div className="w-5 h-5 sm:w-6 sm:h-6 border-2 border-stone-300 border-t-stone-600 rounded-full animate-spin" />
                  ) : program.completed ? (
                    <IconCheckCircle size={22} className="sm:w-6 sm:h-6" />
                  ) : (
                    <IconCircle size={22} className="sm:w-6 sm:h-6" />
                  )}
                </button>
              )}
              {!permissions.canComplete && program.completed && (
                <div className="p-1.5">
                  <IconCheckCircle size={20} className="text-green-600" />
                </div>
              )}
            </>
          ) : (
            program.locationLink && (
              <a 
                href={program.locationLink}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 text-stone-700 hover:bg-stone-100 hover:text-stone-900 rounded-full transition-colors flex items-center justify-center"
              >
                <IconMapPin size={22} className="sm:w-6 sm:h-6" />
              </a>
            )
          )}
        </div>
      </div>
    </div>
  );
};

// Asked before every PDF export. Generate stays disabled until "Yes, I have" is chosen.
const ProtocolReminder = ({ onCancel, onGenerate }) => {
  const [answer, setAnswer] = useState(null); // 'yes' | 'no' | null

  return (
    <div className="fixed inset-0 z-[180] bg-black/40 flex items-end sm:items-center justify-center p-4 print:hidden" onClick={onCancel}>
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl p-6 animate-in fade-in slide-in-from-bottom-4 duration-300" style={{ marginBottom: 'env(safe-area-inset-bottom)' }} onClick={(e) => e.stopPropagation()}>
        <div className="w-12 h-12 bg-amber-50 border border-amber-200 rounded-full flex items-center justify-center mx-auto mb-3 text-amber-700 text-xl font-bold">!</div>
        <h3 className="text-base font-semibold text-[#3a2e26] text-center">Reminder before export</h3>
        <p className="text-sm text-stone-600 text-center mt-2 leading-relaxed">
          Have you informed the concerned authorities, party office-bearers and others about these programmes, as per protocol?
        </p>

        <div className="grid grid-cols-2 gap-2 mt-5">
          <button
            onClick={() => setAnswer('yes')}
            className={`py-3 rounded-xl text-sm font-semibold border transition-colors ${answer === 'yes' ? 'bg-green-600 border-green-600 text-white' : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-50'}`}
          >
            Yes, I have
          </button>
          <button
            onClick={() => setAnswer('no')}
            className={`py-3 rounded-xl text-sm font-semibold border transition-colors ${answer === 'no' ? 'bg-red-600 border-red-600 text-white' : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-50'}`}
          >
            No
          </button>
        </div>

        {answer === 'no' && (
          <p className="mt-4 text-xs text-red-700 bg-red-50 border border-red-100 rounded-xl px-3 py-2.5 leading-relaxed">
            Please inform the concerned authorities and party office-bearers as per protocol first. The PDF can be generated only after that.
          </p>
        )}

        <button
          onClick={onGenerate}
          disabled={answer !== 'yes'}
          className="w-full mt-4 py-3.5 bg-[#4a3b32] text-white rounded-xl font-semibold hover:bg-[#3a2e26] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Generate PDF
        </button>
        <button onClick={onCancel} className="w-full mt-1 py-2.5 text-sm text-stone-500 hover:text-stone-800">
          Cancel
        </button>
      </div>
    </div>
  );
};

// Shown after a PDF is built on a phone. The buttons are real taps, so iOS opens
// the share sheet / PDF viewer in front of the app instead of behind it.
const PdfReadySheet = ({ pdf, onClose }) => {
  const [busy, setBusy] = useState(false);
  const file = useMemo(() => {
    try { return new File([pdf.blob], pdf.filename, { type: 'application/pdf' }); } catch (e) { return null; }
  }, [pdf]);
  const url = useMemo(() => URL.createObjectURL(pdf.blob), [pdf]);
  useEffect(() => () => URL.revokeObjectURL(url), [url]);

  const canShareFile = !!(file && navigator.canShare && navigator.canShare({ files: [file] }));

  const handleOpen = () => {
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener';
    a.download = pdf.filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const handleShare = async () => {
    setBusy(true);
    try {
      await navigator.share({ files: [file], title: pdf.filename });
      onClose();
    } catch (e) {
      // AbortError = the person closed the sheet; keep this box open so they can try again.
      if (e && e.name !== 'AbortError') handleOpen();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[200] bg-black/40 flex items-end sm:items-center justify-center p-4 print:hidden" onClick={onClose}>
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl p-6 text-center animate-in fade-in slide-in-from-bottom-4 duration-300" style={{ marginBottom: 'env(safe-area-inset-bottom)' }} onClick={(e) => e.stopPropagation()}>
        <div className="w-14 h-14 bg-[#eae6e1] rounded-full flex items-center justify-center mx-auto mb-3 text-[#4a3b32]">
          <IconPrinter size={26} />
        </div>
        <h3 className="text-lg font-semibold text-[#3a2e26]">PDF ready</h3>
        <p className="text-xs text-stone-500 mt-1 mb-5 break-all">{pdf.filename}</p>
        <div className="space-y-2">
          {canShareFile && (
            <button onClick={handleShare} disabled={busy} className="w-full py-3.5 bg-[#4a3b32] text-white rounded-xl font-semibold hover:bg-[#3a2e26] transition-colors disabled:opacity-60">
              Share / Save PDF
            </button>
          )}
          <button onClick={handleOpen} className={`w-full py-3.5 rounded-xl font-semibold transition-colors ${canShareFile ? 'bg-[#eae6e1] text-[#4a3b32] hover:bg-[#dcd7d1]' : 'bg-[#4a3b32] text-white hover:bg-[#3a2e26]'}`}>
            Open PDF
          </button>
          <button onClick={onClose} className="w-full py-2.5 text-sm text-stone-500 hover:text-stone-800">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

const IconSearch = ({ size = 20, className = "" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
);

// Search every programme across all dates, filter by district / constituency, and export the ticked ones.
const GlobalSearchModal = ({ isOpen, onClose, onOpenDate, onPrint, isViewer }) => {
  const [allPrograms, setAllPrograms] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [text, setText] = useState('');
  const [district, setDistrict] = useState('');
  const [constituency, setConstituency] = useState('');
  const [excluded, setExcluded] = useState(new Set());

  useEffect(() => {
    if (!isOpen) return;
    setIsLoading(true);
    fastGetDocs(collection(db, 'programs')).then(snap => {
      setAllPrograms(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }).catch(err => {
      console.error('Search load error:', err);
    }).finally(() => setIsLoading(false));
  }, [isOpen]);

  useEffect(() => { setExcluded(new Set()); }, [text, district, constituency]);

  const hasFilter = text.trim() !== '' || district !== '';

  const results = useMemo(() => {
    if (!hasFilter) return [];
    const q = text.trim().toLowerCase();
    return allPrograms.filter(p => {
      if (!isInSchedule(p)) return false;
      if (isViewer && (!isVisibleToViewers(p) || p.type === 'todo')) return false;
      if (district && p.district !== district) return false;
      if (constituency && p.constituency !== constituency) return false;
      if (q) {
        const hay = [p.eventName, p.coName, p.contactNumber, p.district, p.constituency].filter(Boolean).join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }).sort((a, b) => (b.date || '').localeCompare(a.date || '') || (a.time || '').localeCompare(b.time || ''));
  }, [allPrograms, text, district, constituency, hasFilter, isViewer]);

  const selected = results.filter(p => !excluded.has(p.id));
  const toggle = (id) => setExcluded(prev => {
    const next = new Set(prev);
    next.has(id) ? next.delete(id) : next.add(id);
    return next;
  });
  const allSelected = results.length > 0 && excluded.size === 0;

  const handlePrint = () => {
    if (selected.length === 0) return;
    const grouped = {};
    selected.forEach(p => { (grouped[p.date] = grouped[p.date] || []).push(p); });
    const sortedDates = Object.keys(grouped).sort();
    sortedDates.forEach(d => grouped[d].sort((a, b) => (a.time || '').localeCompare(b.time || '')));
    const place = constituency ? `${constituency} Constituency` : district ? (district === OTHER_DISTRICT ? 'Other districts' : `${district} District`) : '';
    onPrint({
      groupedPrograms: grouped,
      inChargeByDate: {},
      sortedDates,
      viewMode: 'schedule',
      subtitle: place,
      fileLabel: (constituency || district || 'Search').replace(/\s+/g, '_')
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/30 flex items-start sm:items-center justify-center sm:p-4" onClick={onClose}>
      <div className="w-full h-full sm:h-auto sm:max-h-[85vh] sm:max-w-xl bg-white sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="p-4 border-b border-stone-100 space-y-3 flex-shrink-0" style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))' }}>
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <IconSearch size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
              <input
                type="search"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Search programmes, people, places..."
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-stone-200 focus:border-[#4a3b32] focus:ring-1 focus:ring-[#4a3b32] outline-none text-sm"
                autoFocus
              />
            </div>
            <button onClick={onClose} className="p-2.5 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-full flex-shrink-0" aria-label="Close">
              <IconX size={20} />
            </button>
          </div>
          <div className="flex gap-2">
            <SelectBox className="flex-1 min-w-0" value={district} onChange={(e) => { setDistrict(e.target.value); setConstituency(''); }}>
              <option value="">All districts</option>
              {KERALA_DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
              <option value={OTHER_DISTRICT}>Other</option>
            </SelectBox>
            <SelectBox className="flex-1 min-w-0" value={constituency} onChange={(e) => setConstituency(e.target.value)} disabled={!district || district === OTHER_DISTRICT}>
              <option value="">All constituencies</option>
              {(KERALA_CONSTITUENCIES[district] || []).map(c => <option key={c} value={c}>{c}</option>)}
            </SelectBox>
          </div>
        </div>

        {hasFilter && results.length > 0 && (
          <div className="px-4 py-2 flex items-center justify-between border-b border-stone-100 bg-stone-50/60 flex-shrink-0">
            <button
              onClick={() => setExcluded(allSelected ? new Set(results.map(p => p.id)) : new Set())}
              className="text-xs font-medium text-[#4a3b32]"
            >
              {allSelected ? 'Unselect all' : 'Select all'}
            </button>
            <span className="text-xs text-stone-500">{selected.length} of {results.length} selected</span>
          </div>
        )}

        <div className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="flex justify-center py-12">
              <div className="w-8 h-8 border-4 border-stone-200 border-t-[#4a3b32] rounded-full animate-spin"></div>
            </div>
          ) : !hasFilter ? (
            <p className="p-8 text-center text-sm text-stone-400">Type a word, or choose a district or constituency.</p>
          ) : results.length === 0 ? (
            <p className="p-8 text-center text-sm text-stone-400">No programmes found.</p>
          ) : (
            <div className="divide-y divide-stone-100">
              {results.map(p => {
                const checked = !excluded.has(p.id);
                const place = [p.constituency, p.district].filter(Boolean).join(', ');
                return (
                  <div key={p.id} className="flex items-start gap-3 px-4 py-3 hover:bg-stone-50">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggle(p.id)}
                      className="mt-1 w-4 h-4 rounded border-stone-300 text-[#4a3b32] focus:ring-[#4a3b32] flex-shrink-0 cursor-pointer"
                    />
                    <button onClick={() => { onClose(); onOpenDate(p.date); }} className="flex-1 min-w-0 text-left">
                      <p className="text-sm font-medium text-stone-900 leading-snug break-words line-clamp-2">{p.eventName}</p>
                      <p className="text-xs text-[#4a3b32] mt-1 font-medium">
                        {new Date(p.date + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                        {p.time && p.type !== 'todo' && <span> · {formatTime12(p.time)}</span>}
                        {p.type === 'todo' && <span className="text-stone-400"> · To-Do</span>}
                        {isTentative(p) && <span className="text-amber-700"> · Tentative</span>}
                      </p>
                      {place && <p className="text-[10px] text-stone-400 mt-0.5">{place}</p>}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {hasFilter && results.length > 0 && (
          <div className="p-4 border-t border-stone-100 flex-shrink-0">
            <button
              onClick={handlePrint}
              disabled={selected.length === 0}
              className="w-full py-3 bg-[#4a3b32] text-white rounded-xl font-medium hover:bg-[#3a2e26] transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <IconPrinter size={18} /> Export {selected.length} to PDF
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const IconInbox = ({ size = 20, className = "" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/></svg>
);

const usePendingRequests = () => {
  const [items, setItems] = useState([]);
  useEffect(() => {
    const q = query(collection(db, 'programs'), where('approvalStatus', '==', 'pending'));
    const unsub = onSnapshot(q, (snap) => {
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      list.sort((a, b) => (a.date || '').localeCompare(b.date || '') || (a.time || '').localeCompare(b.time || ''));
      setItems(list);
    }, (err) => console.error('Requests error:', err));
    return () => unsub();
  }, []);
  return items;
};

// Header button for admins: staff requests waiting for approval.
const RequestsButton = ({ onOpen }) => {
  const items = usePendingRequests();
  return (
    <button
      onClick={onOpen}
      className="relative p-2 text-[#7a6b63] hover:text-[#3a2e26] hover:bg-[#eae6e1] rounded-lg transition-colors"
      title="Requests"
    >
      <IconInbox size={18} />
      {items.length > 0 && (
        <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 bg-red-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white">
          {items.length > 9 ? '9+' : items.length}
        </span>
      )}
    </button>
  );
};

const RequestsPanel = ({ onClose, onApprove, onReject }) => {
  const items = usePendingRequests();
  const [confirmReject, setConfirmReject] = useState(null);
  return (
    <div className="fixed inset-0 z-50 bg-black/30 flex items-start sm:items-center justify-center sm:p-4" onClick={onClose}>
      <div className="w-full h-full sm:h-auto sm:max-h-[85vh] sm:max-w-xl bg-white sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-4 py-3 border-b border-stone-100 flex-shrink-0" style={{ paddingTop: 'max(0.75rem, env(safe-area-inset-top))' }}>
          <div>
            <h3 className="font-semibold text-[#3a2e26]">Programme requests</h3>
            <p className="text-[11px] text-stone-400">Approved requests are added as Tentative and not published</p>
          </div>
          <button onClick={onClose} className="p-2 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-full" aria-label="Close">
            <IconX size={20} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto divide-y divide-stone-100">
          {items.length === 0 ? (
            <p className="p-10 text-center text-sm text-stone-400">No pending requests.</p>
          ) : items.map(p => {
            const place = [p.constituency, p.district].filter(Boolean).join(', ');
            return (
              <div key={p.id} className="px-4 py-4">
                <p className="text-xs font-semibold text-[#4a3b32]">
                  {new Date(p.date + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                  {p.time && p.type !== 'todo' && <span> · {formatTime12(p.time)}</span>}
                </p>
                <p className="text-sm font-medium text-stone-900 mt-1 whitespace-pre-wrap break-words">{p.eventName}</p>
                <div className="mt-1.5 space-y-0.5 text-xs text-stone-500">
                  {p.coName && <p>C/o: {p.coName}</p>}
                  {p.contactNumber && <p>Ph: <a href={`tel:${p.contactNumber}`} className="text-[#4a3b32]">{p.contactNumber}</a></p>}
                  {place && <p>{place}</p>}
                  {p.locationLink && <p><a href={p.locationLink} target="_blank" rel="noopener noreferrer" className="text-blue-600">View location</a></p>}
                </div>
                <p className="text-[10px] text-stone-400 mt-1.5">Requested by {p.requestedBy || 'staff'}</p>
                {confirmReject === p.id ? (
                  <div className="mt-3 flex items-center gap-2">
                    <span className="text-xs text-stone-600 flex-1">Reject this request?</span>
                    <button onClick={() => setConfirmReject(null)} className="px-3 py-2 text-xs font-semibold rounded-xl bg-stone-100 text-stone-700">Cancel</button>
                    <button onClick={() => { onReject(p); setConfirmReject(null); }} className="px-3 py-2 text-xs font-semibold rounded-xl bg-red-600 text-white">Reject</button>
                  </div>
                ) : (
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <button onClick={() => setConfirmReject(p.id)} className="py-2.5 text-sm font-semibold rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-50">Reject</button>
                    <button onClick={() => onApprove(p)} className="py-2.5 text-sm font-semibold rounded-xl bg-green-600 text-white hover:bg-green-700">Approve</button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const IconBell = ({ size = 20, className = "" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>
);

// Header bell for View Only staff: the most recently published programmes, across all dates.
const NotificationBell = ({ userName, onOpenDate }) => {
  const seenKey = `shaji_notifSeen_${userName}`;
  const [items, setItems] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [lastSeen, setLastSeen] = useState(() => {
    try { return Number(localStorage.getItem(seenKey)) || 0; } catch (e) { return 0; }
  });

  useEffect(() => {
    const q = query(collection(db, 'programs'), where('publishedAt', '>', 0), orderBy('publishedAt', 'desc'), limit(25));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list = [];
      snapshot.forEach(d => {
        const data = { id: d.id, ...d.data() };
        if (data.published === true && data.type !== 'todo') list.push(data);
      });
      setItems(list.slice(0, 10));
    }, (err) => console.error('Notifications error:', err));
    return () => unsubscribe();
  }, []);

  const unreadCount = items.filter(p => p.publishedAt > lastSeen).length;

  // `openedAt` keeps the "new" highlight inside the popup while the badge clears.
  const [openedAt, setOpenedAt] = useState(lastSeen);
  const handleOpen = () => {
    const now = Date.now();
    setOpenedAt(lastSeen);
    setLastSeen(now);
    setIsOpen(true);
    try { localStorage.setItem(seenKey, String(now)); } catch (e) {}
  };

  return (
    <>
      <button
        onClick={handleOpen}
        className="relative p-2 text-[#7a6b63] hover:text-[#3a2e26] hover:bg-[#eae6e1] rounded-lg transition-colors"
        title="Notifications"
      >
        <IconBell size={18} />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 bg-red-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center sm:justify-end p-4 pt-20 bg-black/20" onClick={() => setIsOpen(false)}>
          <div className="w-full max-w-sm bg-white rounded-2xl shadow-2xl border border-stone-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-4 py-3 border-b border-stone-100">
              <h3 className="font-semibold text-[#3a2e26] text-sm">Recently added programmes</h3>
              <button onClick={() => setIsOpen(false)} className="p-1 text-stone-400 hover:text-stone-700 rounded-full">
                <IconX size={18} />
              </button>
            </div>
            <div className="max-h-[60vh] overflow-y-auto divide-y divide-stone-100">
              {items.length === 0 ? (
                <p className="p-6 text-center text-sm text-stone-400">No new programmes yet.</p>
              ) : items.map(p => {
                const isNew = p.publishedAt > openedAt;
                return (
                  <button
                    key={p.id}
                    onClick={() => { setIsOpen(false); onOpenDate(p.date); }}
                    className={`w-full text-left px-4 py-3 hover:bg-stone-50 transition-colors flex gap-3 ${isNew ? 'bg-red-50/40' : ''}`}
                  >
                    <span className={`mt-1.5 w-2 h-2 rounded-full flex-shrink-0 ${isNew ? 'bg-red-600' : 'bg-transparent'}`} />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-stone-900 leading-snug break-words line-clamp-2">{p.eventName}</p>
                      <p className="text-xs text-[#4a3b32] mt-1 font-medium">
                        {new Date(p.date + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}
                        {p.time && <span> · {formatTime12(p.time)}</span>}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

const SettingsModal = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState('staff');
  
  // Staff State
  const [staffList, setStaffList] = useState([]);
  const [newStaffName, setNewStaffName] = useState('');
  const [newStaffPassword, setNewStaffPassword] = useState('');
  const [newStaffSeesAll, setNewStaffSeesAll] = useState(false);
  const [newStaffCanAdd, setNewStaffCanAdd] = useState(false);
  const [isAddingStaff, setIsAddingStaff] = useState(false);
  const [loadingStaff, setLoadingStaff] = useState(false);

  // Backup State
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (isOpen && activeTab === 'staff') {
      fetchStaff();
    }
  }, [isOpen, activeTab]);

  const fetchStaff = async () => {
    setLoadingStaff(true);
    try {
      const q = query(collection(db, 'staff'));
      const snapshot = await getDocs(q);
      const list = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setStaffList(list);
    } catch (error) {
      console.error(error);
    }
    setLoadingStaff(false);
  };

  const handleAddStaff = async (e) => {
    e.preventDefault();
    if (!newStaffName.trim() || !newStaffPassword.trim()) return;
    setIsAddingStaff(true);
    try {
      await addDoc(collection(db, 'staff'), {
        name: newStaffName.trim(),
        password: newStaffPassword.trim(),
        isEnabled: true,
        canSeeAll: newStaffSeesAll,
        canAdd: newStaffCanAdd,
        createdAt: new Date().toISOString()
      });
      setNewStaffName('');
      setNewStaffPassword('');
      setNewStaffSeesAll(false);
      setNewStaffCanAdd(false);
      fetchStaff();
    } catch (error) {
      alert('Error adding staff: ' + error.message);
    }
    setIsAddingStaff(false);
  };

  const toggleStaffSeesAll = async (staff) => {
    const next = staff.canSeeAll !== true;
    try {
      await updateDoc(doc(db, 'staff', staff.id), { canSeeAll: next });
      setStaffList(prev => prev.map(s => s.id === staff.id ? { ...s, canSeeAll: next } : s));
    } catch (error) {
      alert('Error updating staff permission: ' + error.message);
    }
  };

  const toggleStaffCanAdd = async (staff) => {
    const next = staff.canAdd !== true;
    try {
      await updateDoc(doc(db, 'staff', staff.id), { canAdd: next });
      setStaffList(prev => prev.map(s => s.id === staff.id ? { ...s, canAdd: next } : s));
    } catch (error) {
      alert('Error updating staff permission: ' + error.message);
    }
  };

  const toggleStaffAccess = async (staff) => {
    try {
      await updateDoc(doc(db, 'staff', staff.id), {
        isEnabled: !staff.isEnabled
      });
      setStaffList(prev => prev.map(s => s.id === staff.id ? { ...s, isEnabled: !staff.isEnabled } : s));
    } catch (error) {
      alert('Error updating staff access: ' + error.message);
    }
  };

  const deleteStaff = async (staffId) => {
    if (!window.confirm("Are you sure you want to delete this staff member?")) return;
    try {
      await deleteDoc(doc(db, 'staff', staffId));
      setStaffList(prev => prev.filter(s => s.id !== staffId));
    } catch (error) {
      alert('Error deleting staff: ' + error.message);
    }
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const qPrograms = query(collection(db, 'programs'));
      const snapshotPrograms = await getDocs(qPrograms);
      const programsData = snapshotPrograms.docs.map(doc => {
        const d = doc.data();
        d.id = doc.id;
        return d;
      });

      const qStaff = query(collection(db, 'staff'));
      const snapshotStaff = await getDocs(qStaff);
      const staffData = snapshotStaff.docs.map(doc => {
        const d = doc.data();
        d.id = doc.id;
        return d;
      });
      
      const fullBackup = {
        programs: programsData,
        staff: staffData
      };
      
      const blob = new Blob([JSON.stringify(fullBackup, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `km-shaji-backup-${getLocalDateString(new Date())}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      alert('Export failed.');
    }
    setIsExporting(false);
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleImportFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    if (!window.confirm("WARNING: Importing data will OVERWRITE your entire existing database. Are you absolutely sure you want to proceed?")) {
      e.target.value = '';
      return;
    }

    setIsImporting(true);
    try {
      const text = await file.text();
      const importedData = JSON.parse(text);
      
      let programsToImport = [];
      let staffToImport = [];

      if (Array.isArray(importedData)) {
        // Old format (just programs array)
        programsToImport = importedData;
      } else if (importedData.programs && Array.isArray(importedData.programs)) {
        // New format (object with programs and staff)
        programsToImport = importedData.programs;
        if (importedData.staff) staffToImport = importedData.staff;
      } else {
        throw new Error("Invalid JSON format");
      }

      // Restore Programs
      const qPrograms = query(collection(db, 'programs'));
      const snapshotPrograms = await getDocs(qPrograms);
      for (const d of snapshotPrograms.docs) {
         await deleteDoc(doc(db, 'programs', d.id));
      }
      for (const item of programsToImport) {
        delete item.id;
        await addDoc(collection(db, 'programs'), item);
      }

      // Restore Staff (Only if new format was uploaded, to avoid wiping staff by accident with an old backup)
      if (staffToImport.length > 0 || importedData.staff) {
        const qStaff = query(collection(db, 'staff'));
        const snapshotStaff = await getDocs(qStaff);
        for (const d of snapshotStaff.docs) {
           await deleteDoc(doc(db, 'staff', d.id));
        }
        for (const item of staffToImport) {
          delete item.id;
          await addDoc(collection(db, 'staff'), item);
        }
      }
      
      alert("Database successfully imported! Please refresh the page.");
      window.location.reload();
    } catch (error) {
      console.error(error);
      alert("Import failed. Make sure the file is a valid JSON backup.");
    }
    setIsImporting(false);
    e.target.value = '';
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-stone-200 bg-stone-50/50">
          <h2 className="text-xl font-bold text-[#3a2e26] flex items-center gap-2">
            <IconSettings size={22} className="text-[#7a6b63]" /> Admin Settings
          </h2>
          <button onClick={onClose} className="p-2 bg-white text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-full transition-all border border-stone-200 shadow-sm"><IconX size={20} /></button>
        </div>

        <div className="flex border-b border-stone-200">
          <button onClick={() => setActiveTab('staff')} className={`flex-1 py-3 text-sm font-semibold transition-colors ${activeTab === 'staff' ? 'text-[#4a3b32] border-b-2 border-[#4a3b32]' : 'text-stone-500 hover:bg-stone-50'}`}>Staff Access</button>
          <button onClick={() => setActiveTab('backup')} className={`flex-1 py-3 text-sm font-semibold transition-colors ${activeTab === 'backup' ? 'text-[#4a3b32] border-b-2 border-[#4a3b32]' : 'text-stone-500 hover:bg-stone-50'}`}>Data Backup</button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto flex-1 bg-stone-50/30">
          {activeTab === 'staff' ? (
            <div className="space-y-6">
              <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm">
                <h3 className="text-sm font-bold text-[#3a2e26] mb-4">Add New Staff</h3>
                <form onSubmit={handleAddStaff} className="space-y-3">
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input type="text" placeholder="Staff Name" value={newStaffName} onChange={e => setNewStaffName(e.target.value)} className="flex-1 px-4 py-2.5 rounded-xl border border-stone-300 focus:border-[#4a3b32] outline-none text-sm" required />
                    <input type="text" placeholder="Password" value={newStaffPassword} onChange={e => setNewStaffPassword(e.target.value)} className="flex-1 px-4 py-2.5 rounded-xl border border-stone-300 focus:border-[#4a3b32] outline-none text-sm" required />
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                    <div className="flex-1 flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl border border-stone-200 bg-stone-50/60">
                      <div className="leading-tight">
                        <div className="text-sm font-medium text-stone-700">See all programmes</div>
                        <div className="text-[11px] text-stone-400">Off: sees only published. On: sees everything.</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setNewStaffSeesAll(v => !v)}
                        className={`w-10 h-6 flex items-center rounded-full p-1 transition-colors flex-shrink-0 ${newStaffSeesAll ? 'bg-[#4a3b32]' : 'bg-stone-300'}`}
                        aria-pressed={newStaffSeesAll}
                      >
                        <span className={`bg-white w-4 h-4 rounded-full shadow-sm transform transition-transform ${newStaffSeesAll ? 'translate-x-4' : 'translate-x-0'}`}></span>
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                    <div className="flex-1 flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl border border-stone-200 bg-stone-50/60">
                      <div className="leading-tight">
                        <div className="text-sm font-medium text-stone-700">Can add programmes</div>
                        <div className="text-[11px] text-stone-400">Sent as a request; added only after an admin approves.</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setNewStaffCanAdd(v => !v)}
                        className={`w-10 h-6 flex items-center rounded-full p-1 transition-colors flex-shrink-0 ${newStaffCanAdd ? 'bg-[#4a3b32]' : 'bg-stone-300'}`}
                        aria-pressed={newStaffCanAdd}
                      >
                        <span className={`bg-white w-4 h-4 rounded-full shadow-sm transform transition-transform ${newStaffCanAdd ? 'translate-x-4' : 'translate-x-0'}`}></span>
                      </button>
                    </div>
                    <button type="submit" disabled={isAddingStaff} className="px-6 py-2.5 bg-[#4a3b32] text-white font-semibold rounded-xl hover:bg-[#3a2e26] transition-colors shadow-md">{isAddingStaff ? 'Adding...' : 'Add'}</button>
                  </div>
                </form>
              </div>

              <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-stone-100 text-[10px] sm:text-xs text-stone-500 uppercase tracking-wider">
                      <th className="px-2 sm:px-4 py-2 sm:py-3 font-semibold">Name</th>
                      <th className="px-2 sm:px-4 py-2 sm:py-3 font-semibold">Password</th>
                      <th className="px-2 sm:px-4 py-2 sm:py-3 font-semibold text-center">See all</th>
                      <th className="px-2 sm:px-4 py-2 sm:py-3 font-semibold text-center">Can add</th>
                      <th className="px-2 sm:px-4 py-2 sm:py-3 font-semibold text-right">Access</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200">
                    {loadingStaff ? (
                      <tr><td colSpan="5" className="p-6 text-center text-sm text-stone-400">Loading staff...</td></tr>
                    ) : staffList.length === 0 ? (
                      <tr><td colSpan="5" className="p-6 text-center text-sm text-stone-400">No staff accounts found.</td></tr>
                    ) : (
                      staffList.map(staff => (
                        <tr key={staff.id} className="hover:bg-stone-50/50">
                          <td className="px-2 sm:px-4 py-2 sm:py-3 font-medium text-[#3a2e26] text-xs sm:text-sm">{staff.name}</td>
                          <td className="px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm text-stone-500">{staff.password}</td>
                          <td className="px-2 sm:px-4 py-2 sm:py-3 text-center">
                            <button
                              onClick={() => toggleStaffSeesAll(staff)}
                              className={`w-10 h-6 inline-flex items-center rounded-full p-1 transition-colors ${staff.canSeeAll ? 'bg-[#4a3b32]' : 'bg-stone-300'}`}
                              title={staff.canSeeAll ? 'Sees all programmes' : 'Sees only published programmes'}
                            >
                              <div className={`bg-white w-4 h-4 rounded-full shadow-sm transform transition-transform ${staff.canSeeAll ? 'translate-x-4' : 'translate-x-0'}`}></div>
                            </button>
                          </td>
                          <td className="px-2 sm:px-4 py-2 sm:py-3 text-center">
                            <button
                              onClick={() => toggleStaffCanAdd(staff)}
                              className={`w-10 h-6 inline-flex items-center rounded-full p-1 transition-colors ${staff.canAdd ? 'bg-[#4a3b32]' : 'bg-stone-300'}`}
                              title={staff.canAdd ? 'Can send programme requests' : 'View only'}
                            >
                              <div className={`bg-white w-4 h-4 rounded-full shadow-sm transform transition-transform ${staff.canAdd ? 'translate-x-4' : 'translate-x-0'}`}></div>
                            </button>
                          </td>
                          <td className="px-2 sm:px-4 py-2 sm:py-3 text-right">
                            <div className="flex justify-end items-center gap-2">
                              <button 
                                onClick={() => toggleStaffAccess(staff)} 
                                className={`w-10 h-6 flex items-center rounded-full p-1 transition-colors ${staff.isEnabled ? 'bg-green-500' : 'bg-stone-300'}`}
                                title={staff.isEnabled ? "Disable Staff" : "Enable Staff"}
                              >
                                <div className={`bg-white w-4 h-4 rounded-full shadow-sm transform transition-transform ${staff.isEnabled ? 'translate-x-4' : 'translate-x-0'}`}></div>
                              </button>
                              <button 
                                onClick={() => deleteStaff(staff.id)} 
                                className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                title="Delete Staff"
                              >
                                <IconTrash2 size={18} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-bold text-[#3a2e26] mb-1">Export Database</h3>
                  <p className="text-sm text-stone-500">Download a full JSON backup of all schedules and tasks.</p>
                </div>
                <button onClick={handleExport} disabled={isExporting} className="w-full sm:w-auto px-6 py-3 bg-stone-800 text-white font-semibold rounded-xl hover:bg-black transition-colors flex items-center justify-center gap-2 shadow-md whitespace-nowrap">
                  {isExporting ? 'Exporting...' : 'Export JSON Backup'}
                </button>
              </div>

              <div className="bg-red-50 p-6 rounded-2xl border border-red-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-bold text-red-800 mb-1">Import Database</h3>
                  <p className="text-sm text-red-600/80">Upload a JSON backup. <strong className="text-red-700">WARNING: This will completely overwrite existing data.</strong></p>
                </div>
                <input type="file" accept=".json" ref={fileInputRef} onChange={handleImportFile} className="hidden" />
                <button onClick={handleImportClick} disabled={isImporting} className="w-full sm:w-auto px-6 py-3 bg-red-600 text-white font-semibold rounded-xl hover:bg-red-700 transition-colors flex items-center justify-center gap-2 shadow-md whitespace-nowrap">
                  {isImporting ? 'Importing...' : 'Import JSON Backup'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const InChargeModal = ({ isOpen, onClose, inChargeInfo, dateStr }) => {
  const [localInfo, setLocalInfo] = useState(inChargeInfo);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isOpen) setLocalInfo(inChargeInfo);
  }, [isOpen, inChargeInfo]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      runInBackground(setDoc(doc(db, 'in_charge', dateStr), localInfo), 'Failed to save In Charge');
      onClose();
    } catch (e) {
      console.error(e);
      alert("Failed to save. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const updateField = (section, field, value) => {
    setLocalInfo(prev => ({
      ...prev,
      [section]: { ...prev[section], [field]: value }
    }));
  };

  const paOptions = [
    { label: 'Adv Hisham', name: 'Adv Hisham', phone: '9744660071' },
    { label: 'Other', name: '', phone: '' }
  ];

  const gunmanOptions = [
    { label: 'Yasar', name: 'Yasar', phone: '9947700895' },
    { label: 'Lineesh', name: 'Lineesh', phone: '9562640263' },
    { label: 'Shaji', name: 'Shaji', phone: '9495179483' },
    { label: 'Other', name: '', phone: '' }
  ];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="In Charge Details">
      <div className="space-y-6">
        {/* PA Section */}
        <div>
          <label className="block text-sm font-bold text-stone-700 mb-2">PA In Charge</label>
          <div className="grid grid-cols-2 gap-2 mb-3">
            {paOptions.map(opt => (
              <label key={opt.label} className={`flex items-center p-3 border rounded-xl cursor-pointer transition-all ${localInfo.pa.type === opt.label ? 'border-[#4a3b32] bg-stone-50' : 'border-stone-200'}`}>
                <input 
                  type="radio" 
                  checked={localInfo.pa.type === opt.label} 
                  onChange={() => setLocalInfo(prev => ({ ...prev, pa: { type: opt.label, name: opt.name, phone: opt.phone } }))}
                  className="w-4 h-4 text-[#4a3b32] focus:ring-[#4a3b32] border-stone-300 flex-shrink-0"
                />
                <div className="ml-3">
                  <span className={`text-sm font-medium block ${localInfo.pa.type === opt.label ? 'text-[#4a3b32]' : 'text-stone-700'}`}>{opt.label}</span>
                  {opt.phone && <span className={`text-[10px] block ${localInfo.pa.type === opt.label ? 'text-[#4a3b32]/80' : 'text-stone-500'}`}>{opt.phone}</span>}
                </div>
              </label>
            ))}
          </div>
          {localInfo.pa.type === 'Other' && (
            <div className="flex flex-col gap-2">
              <input type="text" placeholder="Name" value={localInfo.pa.name} onChange={e => updateField('pa', 'name', e.target.value)} className="w-full px-3 py-2 border border-stone-200 rounded-lg text-sm focus:border-[#4a3b32] outline-none" />
              <input type="tel" placeholder="Phone" value={localInfo.pa.phone} onChange={e => updateField('pa', 'phone', e.target.value)} className="w-full px-3 py-2 border border-stone-200 rounded-lg text-sm focus:border-[#4a3b32] outline-none" />
            </div>
          )}
        </div>

        {/* Gunman Section */}
        <div>
          <label className="block text-sm font-bold text-stone-700 mb-2">Gunman In Charge</label>
          <div className="grid grid-cols-2 gap-2 mb-3">
            {gunmanOptions.map(opt => (
              <label key={opt.label} className={`flex items-center p-3 border rounded-xl cursor-pointer transition-all ${localInfo.gunman.type === opt.label ? 'border-[#4a3b32] bg-stone-50' : 'border-stone-200'}`}>
                <input 
                  type="radio" 
                  checked={localInfo.gunman.type === opt.label} 
                  onChange={() => setLocalInfo(prev => ({ ...prev, gunman: { type: opt.label, name: opt.name, phone: opt.phone } }))}
                  className="w-4 h-4 text-[#4a3b32] focus:ring-[#4a3b32] border-stone-300 flex-shrink-0"
                />
                <div className="ml-3">
                  <span className={`text-sm font-medium block ${localInfo.gunman.type === opt.label ? 'text-[#4a3b32]' : 'text-stone-700'}`}>{opt.label}</span>
                  {opt.phone && <span className={`text-[10px] block ${localInfo.gunman.type === opt.label ? 'text-[#4a3b32]/80' : 'text-stone-500'}`}>{opt.phone}</span>}
                </div>
              </label>
            ))}
          </div>
          {localInfo.gunman.type === 'Other' && (
            <div className="flex flex-col gap-2">
              <input type="text" placeholder="Name" value={localInfo.gunman.name} onChange={e => updateField('gunman', 'name', e.target.value)} className="w-full px-3 py-2 border border-stone-200 rounded-lg text-sm focus:border-[#4a3b32] outline-none" />
              <input type="tel" placeholder="Phone" value={localInfo.gunman.phone} onChange={e => updateField('gunman', 'phone', e.target.value)} className="w-full px-3 py-2 border border-stone-200 rounded-lg text-sm focus:border-[#4a3b32] outline-none" />
            </div>
          )}
        </div>

        <button onClick={handleSave} disabled={isSaving} className="w-full py-3.5 bg-[#4a3b32] text-white rounded-xl font-medium hover:bg-[#3a2e26] transition-colors disabled:opacity-50">
          {isSaving ? 'Saving...' : 'Save Details'}
        </button>
      </div>
    </Modal>
  );
};

// A4 with 15 mm margins: the printable height in CSS pixels, as html2pdf slices it.
const PDF_PAGE_HEIGHT_PX = Math.floor((297 - 2 * 15) * 96 / 25.4);
const PDF_SAFETY_PX = 3;

// Copies the hidden PDF page and inserts spacers so that no programme (or a day that fits
// on one page) is ever cut across two pages. A programme that starts a new page gets its
// own top border. Works on a copy so React's page is never touched.
const paginateForPdf = (source) => {
  const host = document.createElement('div');
  host.className = 'pdf-paginate-host';
  Object.assign(host.style, { position: 'fixed', left: '-10000px', top: '0', width: source.offsetWidth + 'px', pointerEvents: 'none' });
  const clone = source.cloneNode(true);
  clone.removeAttribute('id');
  host.appendChild(clone);
  document.body.appendChild(host);

  const pageH = PDF_PAGE_HEIGHT_PX;
  const rootTop = () => clone.getBoundingClientRect().top;
  // Parents come before children in document order, so a whole day is placed first.
  clone.querySelectorAll('.pdf-day, .pdf-avoid').forEach(el => {
    const base = rootTop();
    const r = el.getBoundingClientRect();
    const top = r.top - base;
    const bottom = r.bottom - base;
    if (bottom - top > pageH - 2 * PDF_SAFETY_PX) return; // taller than a page: can't avoid a cut
    const startPage = Math.floor(top / pageH);
    const endPage = Math.floor((bottom + PDF_SAFETY_PX) / pageH);
    if (endPage === startPage) return;
    const spacer = document.createElement('div');
    spacer.style.height = ((startPage + 1) * pageH - top + PDF_SAFETY_PX) + 'px';
    el.parentNode.insertBefore(spacer, el);
    if (el.classList.contains('pdf-row')) el.classList.add('pdf-page-start');
  });
  return clone;
};

// Writes the footer into each page's bottom margin, so it never needs a page of its own.
const stampPdfFooter = (pdf) => {
  const total = pdf.internal.getNumberOfPages();
  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const generated = `GENERATED ON ${new Date().toLocaleString('en-IN')}`;
  for (let i = 1; i <= total; i++) {
    pdf.setPage(i);
    pdf.setDrawColor(231, 229, 228);
    pdf.setLineWidth(0.2);
    pdf.line(15, pageH - 11, pageW - 15, pageH - 11);
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(6.5);
    pdf.setTextColor(168, 162, 158);
    pdf.text('OFFICIAL SCHEDULE DOCUMENT', 15, pageH - 7);
    pdf.text(`PAGE ${i} OF ${total}`, pageW / 2, pageH - 7, { align: 'center' });
    pdf.text(generated, pageW - 15, pageH - 7, { align: 'right' });
  }
};

// The hidden page that becomes the PDF.
const PdfExportContent = ({ printConfig }) => (
  <>
        <div className="fixed top-0 left-0 w-full h-full pointer-events-none z-[-50] overflow-hidden">
          <div className="w-[640px] mx-auto bg-white text-black px-8 pt-8 pb-2 font-sans" id="pdf-export-content">
            {/* Main Header */}
            <div className="mb-4 flex flex-col items-center border-b border-stone-200 pb-4">
              <h1 className="text-3xl font-bold tracking-tight text-[#4a3b32] mb-1.5">KM Shaji</h1>
              <h2 className="text-base font-normal text-stone-600 mb-1">Hon. Minister of LSGD, Keralam</h2>
              <h3 className="text-lg font-bold text-stone-900">
                {printConfig.viewMode === 'todo' ? 'To-Do List' : 'Programme Schedule'}
              </h3>
              {printConfig.subtitle && (
                <p className="text-sm font-medium text-stone-600 mt-1">{printConfig.subtitle}</p>
              )}
            </div>

            {/* Iterate over selected dates */}
            {printConfig.sortedDates && printConfig.sortedDates.map((dateStr, index) => {
              const inCharge = printConfig.inChargeByDate?.[dateStr];
              const progs = printConfig.groupedPrograms?.[dateStr] || [];
              if (progs.length === 0) return null;
              const isSchedule = printConfig.viewMode === 'schedule';
              const cell = 'border-b border-r border-stone-400';

              // One programme = one small table. Separate blocks let the PDF engine move a whole
              // programme to the next page instead of cutting it in half.
              const renderRow = (p) => {
                let displayTime = "—";
                if (p.time && p.type !== 'todo') {
                  const [h, m] = p.time.split(':');
                  const hour = parseInt(h, 10);
                  const ampm = hour >= 12 ? 'PM' : 'AM';
                  const displayHour = hour % 12 || 12;
                  displayTime = `${displayHour}:${m} ${ampm}`;
                }
                return (
                  <table className="w-full border-separate border-spacing-0 bg-white" style={{ tableLayout: 'fixed' }}>
                    <colgroup>
                      {isSchedule && <col style={{ width: '112px' }} />}
                      <col />
                    </colgroup>
                    <tbody>
                      <tr>
                        {isSchedule && (
                          <td className={`pt-2 pb-4 px-4 font-bold text-base text-black ${cell} border-l align-middle text-left whitespace-nowrap`}>{displayTime}</td>
                        )}
                        <td className={`pt-2 pb-4 px-4 align-middle text-left text-base ${cell} ${isSchedule ? '' : 'border-l'} text-black`}>
                          {p.completed && (
                            <div className="mb-1.5">
                              <span className="text-[9px] bg-stone-100 text-stone-500 px-2 py-0.5 rounded uppercase font-bold tracking-wider">Completed</span>
                            </div>
                          )}
                          <div className="flex justify-between items-start gap-2">
                            <div className={p.completed ? "line-through text-stone-400 whitespace-pre-wrap leading-snug break-words min-w-0" : "font-normal leading-snug whitespace-pre-wrap break-words min-w-0"}>
                              {p.eventName}
                              {p.coName && `\nC/o: ${p.coName}`}
                              {p.contactNumber && (
                                <>
                                  <br />
                                  Mob: <a href={`tel:${p.contactNumber}`} className="text-blue-600 no-underline">{p.contactNumber}</a>
                                </>
                              )}
                            </div>
                            {p.locationLink && (
                              <a href={p.locationLink} target="_blank" rel="noopener noreferrer" className="flex-shrink-0 text-blue-600 text-[11px] font-medium leading-[14px] text-center mt-0.5" style={{ textDecoration: 'none', minWidth: '45px' }}>
                                View<br/>Location
                              </a>
                            )}
                          </div>
                          {p.type === 'todo' && p.link && <div className="font-normal break-all mt-1">{p.link}</div>}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                );
              };

              return (
                <div key={dateStr} className="pdf-day mb-8">
                  {/* Date header, in-charge, column titles and the first programme stay together */}
                  <div className="pdf-avoid">
                  {/* Date Header */}
                  <div style={{ textAlign: 'center', marginBottom: '8px' }}>
                    <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'stretch' }}>
                      <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#292524', marginBottom: '8px' }}>
                        {formatDate(new Date(dateStr))}
                      </span>
                      <div style={{ borderBottom: '1px solid #78716c' }}></div>
                    </div>
                  </div>

                  {/* PA and Gunman details */}
                  {printConfig.viewMode === 'schedule' && inCharge && (inCharge.pa?.name || inCharge.gunman?.name) && (
                    <div style={{ marginBottom: '16px' }}>
                      <table style={{ margin: '0 auto', textAlign: 'left', borderSpacing: '0', borderCollapse: 'separate' }}>
                        <tbody>
                          {inCharge.pa?.name && (
                            <tr>
                              <td style={{ paddingRight: '24px', verticalAlign: 'baseline', paddingBottom: '4px' }}>
                                <div style={{ display: 'flex', alignItems: 'baseline' }}>
                                  <span style={{ fontWeight: 'normal', color: '#292524', fontSize: '12px', marginRight: '4px' }}>PA in Charge : </span>
                                  <span style={{ fontWeight: 'bold', fontSize: '15px', color: '#44403c', lineHeight: 1 }}>{inCharge.pa.name}</span>
                                </div>
                              </td>
                              {inCharge.pa.phone && (
                                <td style={{ verticalAlign: 'baseline', paddingBottom: '4px' }}>
                                  <div style={{ display: 'flex', alignItems: 'baseline' }}>
                                    <span style={{ fontWeight: 'normal', color: '#292524', fontSize: '12px', marginRight: '4px' }}>Phone : </span>
                                    <a href={`tel:${inCharge.pa.phone}`} style={{ color: '#2563eb', textDecoration: 'none', fontWeight: 'bold', fontSize: '15px', lineHeight: 1 }}>{inCharge.pa.phone}</a>
                                  </div>
                                </td>
                              )}
                            </tr>
                          )}
                          {inCharge.gunman?.name && (
                            <tr>
                              <td style={{ paddingRight: '24px', verticalAlign: 'baseline' }}>
                                <div style={{ display: 'flex', alignItems: 'baseline' }}>
                                  <span style={{ fontWeight: 'normal', color: '#292524', fontSize: '12px', marginRight: '4px' }}>Gun man in Charge : </span>
                                  <span style={{ fontWeight: 'bold', fontSize: '15px', color: '#44403c', lineHeight: 1 }}>{inCharge.gunman.name}</span>
                                </div>
                              </td>
                              {inCharge.gunman.phone && (
                                <td style={{ verticalAlign: 'baseline' }}>
                                  <div style={{ display: 'flex', alignItems: 'baseline' }}>
                                    <span style={{ fontWeight: 'normal', color: '#292524', fontSize: '12px', marginRight: '4px' }}>Phone : </span>
                                    <a href={`tel:${inCharge.gunman.phone}`} style={{ color: '#2563eb', textDecoration: 'none', fontWeight: 'bold', fontSize: '15px', lineHeight: 1 }}>{inCharge.gunman.phone}</a>
                                  </div>
                                </td>
                              )}
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Column titles */}
                  <table className="w-full border-separate border-spacing-0 bg-white" style={{ tableLayout: 'fixed' }}>
                    <colgroup>
                      {isSchedule && <col style={{ width: '112px' }} />}
                      <col />
                    </colgroup>
                    <thead className="bg-[#4a3b32] text-white">
                      <tr>
                        {isSchedule && (
                          <th className="pt-1.5 pb-3 px-3 font-bold text-[12px] tracking-wide border border-stone-400 align-middle text-center">Time</th>
                        )}
                        <th className={`pt-1.5 pb-3 px-3 font-bold text-[12px] tracking-wide border-t border-b border-r ${isSchedule ? '' : 'border-l'} border-stone-400 align-middle text-center`}>
                          {isSchedule ? 'Programme' : 'Description'}
                        </th>
                      </tr>
                    </thead>
                  </table>
                  {renderRow(progs[0])}
                  </div>

                  {/* Remaining programmes: each one moves to the next page whole if it doesn't fit */}
                  {progs.slice(1).map(p => (
                    <div key={p.id} className="pdf-avoid pdf-row">
                      {renderRow(p)}
                    </div>
                  ))}
                </div>
              );
            })}

          </div>
        </div>

  </>
);

const MainApp = () => {
  const { user, logout } = useContext(AuthContext);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [programsCache, setProgramsCache] = useState({});
  const [inChargeCache, setInChargeCache] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  const [activeScreen, setActiveScreen] = useState(() => localStorage.getItem('shaji_activeScreen') || 'main');
  const [viewMode, setViewMode] = useState(() => localStorage.getItem('shaji_viewMode') || 'schedule'); // 'schedule' | 'todo'
  const [sortBy, setSortBy] = useState('time');
  
  useEffect(() => {
    localStorage.setItem('shaji_activeScreen', activeScreen);
  }, [activeScreen]);

  useEffect(() => {
    localStorage.setItem('shaji_viewMode', viewMode);
  }, [viewMode]);
  
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editProgram, setEditProgram] = useState(null);
  const [isPrintOpen, setIsPrintOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);
  
  const [isListening, setIsListening] = useState(false);
  const [isProcessingVoice, setIsProcessingVoice] = useState(false);
  const [voicePrefill, setVoicePrefill] = useState(null);
  const [isExporting, setIsExporting] = useState(false);
  const [pdfReady, setPdfReady] = useState(null);
  const [pendingExport, setPendingExport] = useState(null);
  
  const [isInChargeOpen, setIsInChargeOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isRequestsOpen, setIsRequestsOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);
  const showToast = (msg) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3500);
  };

  const recognitionRef = useRef(null);
  const transcriptRef = useRef('');
  const isPointerDownRef = useRef(false);
  
  const [printConfig, setPrintConfig] = useState({ timeFilter: 'all', priorityFilter: 'all', viewMode: 'schedule' });

  // View Only staff marked "See all" also see unpublished entries. Read live, so a change
  // in Settings applies without signing in again.
  const [staffSeesAll, setStaffSeesAll] = useState(false);
  const [staffCanRequest, setStaffCanRequest] = useState(false);
  useEffect(() => {
    if (user.role !== ROLES.PS_VIEW || !user.staffId) { setStaffSeesAll(false); setStaffCanRequest(false); return; }
    const unsub = onSnapshot(doc(db, 'staff', user.staffId), (snap) => {
      const d = snap.exists() ? snap.data() : {};
      setStaffSeesAll(d.canSeeAll === true);
      setStaffCanRequest(d.canAdd === true && d.isEnabled !== false);
    }, (err) => { console.error('Staff permission error:', err); setStaffSeesAll(false); setStaffCanRequest(false); });
    return () => unsub();
  }, [user.role, user.staffId]);

  const permissions = useMemo(() => {
    const base = getPermissions(user.role);
    return { ...base, seesAll: base.canPublish || staffSeesAll, canRequest: !base.canAdd && staffCanRequest };
  }, [user.role, staffSeesAll, staffCanRequest]);
  const dateStr = getLocalDateString(currentDate);

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash !== '#add' && isAddOpen) setIsAddOpen(false);
      if (hash !== '#edit' && editProgram) setEditProgram(null);
      if (hash !== '#calendar' && isCalendarOpen) setIsCalendarOpen(false);
      if (hash !== '#export' && isPrintOpen) setIsPrintOpen(false);
      if (hash !== '#incharge' && isInChargeOpen) setIsInChargeOpen(false);
      if (hash !== '#settings' && isSettingsOpen) setIsSettingsOpen(false);
      if (hash !== '#logout' && isLogoutConfirmOpen) setIsLogoutConfirmOpen(false);
      if (hash !== '#search' && isSearchOpen) setIsSearchOpen(false);
      if (hash !== '#requests' && isRequestsOpen) setIsRequestsOpen(false);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [isAddOpen, editProgram, isCalendarOpen, isPrintOpen, isInChargeOpen, isSettingsOpen, isLogoutConfirmOpen, isSearchOpen, isRequestsOpen]);

  const openModal = (hash, setter, value = true) => {
    setter(value);
    window.location.hash = hash;
  };

  const closeModal = (hash, setter) => {
    if (window.location.hash === hash) window.history.back();
    else setter(false);
  };
  const programs = programsCache[dateStr] || [];

  useEffect(() => {
    setIsLoading(true);
    const q = query(collection(db, 'programs'), where('date', '==', dateStr));
    // includeMetadataChanges: also tells us when a just-saved entry has reached the server.
    const unsubscribe = onSnapshot(q, { includeMetadataChanges: true }, (snapshot) => {
      const data = [];
      snapshot.forEach(doc => data.push({ id: doc.id, ...doc.data(), _pending: doc.metadata.hasPendingWrites }));
      setProgramsCache(prev => ({ ...prev, [dateStr]: data }));
    }, (err) => {
      console.error("Firestore programs error:", err);
    });

    const inChargeUnsubscribe = onSnapshot(doc(db, 'in_charge', dateStr), (docSnap) => {
      if (docSnap.exists()) {
        setInChargeCache(prev => ({ ...prev, [dateStr]: docSnap.data() }));
      } else {
        setInChargeCache(prev => ({ ...prev, [dateStr]: null }));
      }
      setIsLoading(false);
      setIsRefreshing(false);
    }, (err) => {
      console.error("Firestore in_charge error:", err);
      setIsLoading(false);
      setIsRefreshing(false);
    });
    
    return () => {
      unsubscribe();
      inChargeUnsubscribe();
    };
  }, [dateStr]);

  const fetchPrograms = (dateKey, forceRefresh = false) => {
    if (forceRefresh) {
      setIsRefreshing(true);
      setTimeout(() => setIsRefreshing(false), 500);
    }
  };

  const displayPrograms = useMemo(() => {
    // First filter by active view mode
    let filtered = programs.filter(p => {
      if (isRejectedRequest(p)) return false;
      // A pending request shows only to the staff member who sent it (admins see it under Requests).
      if (isPendingRequest(p)) return !!user.staffId && p.requestedByStaffId === user.staffId;
      if (!permissions.seesAll && !isVisibleToViewers(p)) return false;
      if (viewMode === 'schedule') return !p.type || p.type === 'schedule';
      return p.type === 'todo';
    });

    let sorted = [...filtered];

    if (sortBy === 'time' && viewMode === 'schedule') {
      sorted.sort((a, b) => {
        if (!a.time && !b.time) return a.createdAt - b.createdAt;
        if (!a.time) return 1;
        if (!b.time) return -1;
        return a.time.localeCompare(b.time);
      });
    } else if (sortBy === 'priority' && permissions.canViewPriority) {
      const weight = { high: 3, medium: 2, low: 1 };
      sorted.sort((a, b) => {
        const wA = weight[a.priority || 'medium'];
        const wB = weight[b.priority || 'medium'];
        if (wB !== wA) return wB - wA;
        
        if (!a.time && !b.time) return a.createdAt - b.createdAt;
        if (!a.time) return 1;
        if (!b.time) return -1;
        return (a.time || '').localeCompare(b.time || '');
      });
    } else if (viewMode === 'todo') {
      // Default sorting for To-Dos (Priority then Creation Date)
      const weight = { high: 3, medium: 2, low: 1 };
      sorted.sort((a, b) => {
        if (permissions.canViewPriority) {
          const wA = weight[a.priority || 'medium'];
          const wB = weight[b.priority || 'medium'];
          if (wB !== wA) return wB - wA;
        }
        return (a.createdAt || 0) - (b.createdAt || 0);
      });
    }
    
    return sorted;
  }, [programs, sortBy, permissions.canViewPriority, permissions.seesAll, viewMode, user.staffId]);

  const printPrograms = useMemo(() => {
    let filtered = programs.filter(p => {
      // Default fallback if selectedIds is somehow missing (e.g., initial state)
      if (!printConfig.selectedIds) {
        if (printConfig.viewMode === 'schedule') return !p.type || p.type === 'schedule';
        return p.type === 'todo';
      }
      return printConfig.selectedIds.includes(p.id);
    });

    // Sort chronologically for the printout
    filtered.sort((a, b) => {
      if (!a.time && !b.time) return (a.createdAt || 0) - (b.createdAt || 0);
      if (!a.time) return -1;
      if (!b.time) return 1;
      return (a.time || '').localeCompare(b.time || '');
    });

    return filtered;
  }, [programs, printConfig.selectedIds, printConfig.viewMode]);

  const navDate = (days) => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + days);
    setCurrentDate(newDate);
  };

  const handleAdd = async (data) => {
    setIsSaving(true);
    try {
      const isRequest = !permissions.canAdd && permissions.canRequest;
      if (!permissions.canAdd && !isRequest) return;
      const newDoc = isRequest
        ? {
            ...data,
            date: dateStr,
            completed: false,
            createdAt: Date.now(),
            addedBy: null,
            published: false,
            tentative: true,
            approvalStatus: 'pending',
            requestedBy: user.name,
            requestedByStaffId: user.staffId || null
          }
        : {
            ...data,
            date: dateStr,
            completed: false,
            createdAt: Date.now(),
            addedBy: user.adminType || null,
            published: false
          };
      runInBackground(addDoc(collection(db, 'programs'), newDoc), isRequest ? 'Could not send the request' : 'Could not save the entry');
      closeModal('#add', setIsAddOpen);
      if (isRequest) showToast('Request sent. It will be added after an admin approves it.');
    } catch (e) {
      console.error(e);
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = async (data) => {
    setIsSaving(true);
    try {
      runInBackground(updateDoc(doc(db, 'programs', editProgram.id), data), 'Could not save the changes');
      closeModal('#edit', setEditProgram);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSaving(false);
    }
  };

  const deleteProgram = async (id) => {
    try {
      runInBackground(deleteDoc(doc(db, 'programs', id)), 'Could not delete');
    } catch (e) {
      console.error(e);
    }
  };

  // Any of the three admins can approve or reject a staff request.
  const approveRequest = (program) => {
    runInBackground(updateDoc(doc(db, 'programs', program.id), {
      approvalStatus: 'approved',
      addedBy: user.adminType || null,
      approvedBy: user.adminType || null,
      approvedAt: Date.now(),
      tentative: true,
      published: false
    }), 'Could not approve');
  };
  const rejectRequest = (program) => {
    runInBackground(updateDoc(doc(db, 'programs', program.id), {
      approvalStatus: 'rejected',
      rejectedBy: user.adminType || null,
      rejectedAt: Date.now()
    }), 'Could not reject');
  };

  const toggleTentative = async (program) => {
    try {
      runInBackground(updateDoc(doc(db, 'programs', program.id), { tentative: !isTentative(program) }), 'Could not update');
    } catch (e) {
      console.error(e);
      alert('Could not update: ' + e.message);
    }
  };

  // Any of the three admins can publish (or unpublish) any entry.
  const togglePublish = async (program) => {
    try {
      const willPublish = program.published !== true;
      runInBackground(updateDoc(doc(db, 'programs', program.id), willPublish
        ? { published: true, publishedAt: Date.now(), publishedBy: user.adminType || null }
        : { published: false, publishedAt: null, publishedBy: null }), 'Could not update');
    } catch (e) {
      console.error(e);
      alert('Could not update: ' + e.message);
    }
  };

  const toggleCompletion = async (id, status) => {
    try {
      runInBackground(updateDoc(doc(db, 'programs', id), { completed: !status }), 'Could not update');
    } catch (e) {
      console.error(e);
    }
  };

  // Load the PDF tool in the background, so the first export doesn't wait for it.
  useEffect(() => {
    const t = setTimeout(() => { import('html2pdf.js').catch(() => {}); }, 3000);
    return () => clearTimeout(t);
  }, []);

  // Every export first asks whether the concerned people were informed as per protocol.
  const requestPdfExport = (config) => setPendingExport(config);

  const handlePdfExport = async (config) => {
    setPrintConfig(config);
    setIsExporting(true);
    
    setTimeout(async () => {
      try {
        const source = document.getElementById('pdf-export-content');
        if (!source) return;
        const element = paginateForPdf(source);

        
        const html2pdf = (await import('html2pdf.js')).default;
        
        const opt = {
          margin:       15,
          filename:     config.fileLabel ? `KM_Shaji_${config.fileLabel}_Programmes.pdf` : `KM_Shaji_${config.viewMode === 'todo' ? 'ToDo' : 'Schedule'}_${dateStr}.pdf`,
          image:        { type: 'jpeg', quality: 0.92 },
          // iPhones refuse very large drawings (about 16 million pixels): long exports get a
          // slightly lower scale instead of a blank or very slow PDF.
          html2canvas:  { scale: Math.max(1, Math.min(2, Math.sqrt(14000000 / (680 * Math.max(1, element.offsetHeight))))), useCORS: true, logging: false },
          jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' },
          pagebreak:    { mode: [] }, // page breaks are already placed by paginateForPdf
          enableLinks:  true
        };
        
        // Phones (iPhone especially) open a download that wasn't started by a tap behind the app.
        // So on phones we build the file first and let the person tap Share / Open in a sheet on top.
        const isPhone = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) ||
          (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
        const pdf = await html2pdf().from(element).set(opt).toPdf().get('pdf');
        stampPdfFooter(pdf);
        if (isPhone) {
          setPdfReady({ blob: pdf.output('blob'), filename: opt.filename });
        } else {
          pdf.save(opt.filename);
        }
      } catch (err) {
        console.error("PDF Export failed:", err);
        alert('PDF export failed. Please try again.');
      } finally {
        document.querySelectorAll('.pdf-paginate-host').forEach(n => n.remove());
        setIsExporting(false);
      }
    }, 400); // Give React time to render the hidden table with new config
  };

  const handlePointerDown = (e) => {
    e.preventDefault();
    if (isProcessingVoice) return;
    
    if (!recognitionRef.current) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SpeechRecognition) {
        alert("Your browser does not support voice input. Please use Google Chrome or Safari.");
        return;
      }
      
      const recognition = new SpeechRecognition();
      recognition.lang = 'ml-IN'; 
      recognition.continuous = true;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      
      recognition.onstart = () => {
        setIsListening(true);
        transcriptRef.current = '';
      };
      
      recognition.onresult = (event) => {
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            transcriptRef.current += event.results[i][0].transcript + ' ';
          }
        }
      };
      
      recognition.onend = () => {
        setIsListening(false);
        if (!isPointerDownRef.current) {
          const finalTranscript = transcriptRef.current.trim();
          if (finalTranscript !== '') {
            processVoiceWithGemini(finalTranscript);
          }
          transcriptRef.current = '';
        } else {
          // Browser stopped prematurely while holding. Try to restart it.
          try {
            recognitionRef.current.start();
          } catch (e) {}
        }
      };
      
      recognition.onerror = (event) => {
        console.error("Speech recognition error:", event.error);
        if (event.error !== 'aborted') {
          setIsListening(false);
        }
      };
      
      recognitionRef.current = recognition;
    }

    try {
      isPointerDownRef.current = true;
      transcriptRef.current = '';
      recognitionRef.current.start();
    } catch (err) {
      // already started
    }
  };

  const handlePointerUp = (e) => {
    e.preventDefault();
    isPointerDownRef.current = false;
    
    // If it's no longer listening (e.g. stopped prematurely and failed to restart), process immediately
    if (!isListening) {
      const finalTranscript = transcriptRef.current.trim();
      if (finalTranscript !== '') {
        processVoiceWithGemini(finalTranscript);
      }
      transcriptRef.current = '';
    } else {
      // Still listening, stop it (this will trigger onend, which will then process)
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (err) {}
      }
    }
  };

  const processVoiceWithGemini = async (transcript) => {
    setIsProcessingVoice(true);
    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
      if (!apiKey) {
        alert("Gemini API key is not configured. Please add VITE_GEMINI_API_KEY to your environment variables.");
        return;
      }
      
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `You are an AI assistant parsing voice commands into JSON for a schedule app.
The user is speaking naturally, so there may be filler words, hesitations, mistakes, or conversational context. 
Your job is to ignore the unwanted words and extract ONLY the refined, professional details into a clean diary note.
Return RAW JSON ONLY, no markdown formatting (\`\`\`json) or comments.
Fields to output:
- eventName: The name or description of the event. (e.g., "Meeting with Mayor", "Buy groceries")
- coName: A person's name mentioned as "Care of" or "C/o" if specified, else "".
- contactNumber: The phone number if mentioned, else "".
- type: "schedule" for time-specific events, "todo" for general tasks.
- link: Any URL or link mentioned.
- time: The time in 24-hour format "HH:MM" if mentioned (e.g., 11:00 AM -> 11:00, 2:00 PM -> 14:00), else "".
- date: The date in "YYYY-MM-DD" format if a specific date or day is mentioned (e.g., tomorrow, next saturday, 12th Aug). Today's date is ${getLocalDateString(new Date())}. If no date is mentioned, return "".

User said: "${transcript}"`
            }]
          }]
        })
      });
      
      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`API failed: ${response.status} ${errText}`);
      }
      
      const data = await response.json();
      if (!data.candidates || data.candidates.length === 0) {
        throw new Error("No response from AI.");
      }
      let jsonStr = data.candidates[0].content.parts[0].text;
      jsonStr = jsonStr.replace(/```json/g, '').replace(/```/g, '').trim();
      
      const parsedData = JSON.parse(jsonStr);
      
      // Auto-navigate to the date if AI detected one in the speech
      if (parsedData.date) {
        const [year, month, day] = parsedData.date.split('-');
        if (year && month && day) {
           setCurrentDate(new Date(year, month - 1, day));
        }
      }
      
      setVoicePrefill(parsedData);
      openModal('#add', setIsAddOpen);
    } catch (error) {
      console.error(error);
      alert("Voice Error: " + error.message + "\nPlease try speaking clearly or type instead.");
    } finally {
      setIsProcessingVoice(false);
    }
  };

  const contextValue = {
    programs, permissions, deleteProgram, toggleCompletion, setEditProgram, togglePublish, toggleTentative
  };

  return (
    <AppContext.Provider value={contextValue}>
      <div className="min-h-screen bg-stone-100 text-stone-900 font-sans flex flex-col pb-20 sm:pb-0">
        
        {/* Top Header */}
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-stone-200 print:hidden shadow-sm">
          <div className="max-w-4xl mx-auto px-4 h-[72px] flex items-center justify-between gap-2">
            
            {/* Identity (Left) */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full flex items-center justify-center shadow-inner overflow-hidden border-2 border-[#4a3b32]/20">
                <img src="/minister.png" alt="Minister" className="w-full h-full object-cover" />
              </div>
              <div className="leading-tight hidden md:block">
                <h1 className="font-semibold text-sm text-stone-900 tracking-tight">Minister's Day</h1>
                <p className="text-[10px] text-stone-500 font-medium">KM Shaji - LSGD</p>
              </div>
            </div>

            {/* Navigation & Toggle (Center) */}
            <div className="flex-1 flex flex-col sm:flex-row justify-center items-center gap-1 sm:gap-6">
               <div className="flex items-center gap-4">
                 <button 
                  onClick={() => navDate(-1)}
                  className="p-1.5 text-stone-400 hover:text-stone-900 transition-colors"
                >
                  <IconChevronLeft size={20} />
                </button>
                <button 
                  onClick={() => openModal('#calendar', setIsCalendarOpen)}
                  className="flex flex-col items-center group px-2"
                >
                   <span className="text-[10px] font-bold text-stone-400 uppercase tracking-widest group-hover:text-[#4a3b32] transition-colors">
                    {currentDate.toLocaleDateString('en-US', { weekday: 'long' })}
                  </span>
                  <span className="text-sm sm:text-base font-bold tracking-tight text-stone-800 group-hover:text-[#4a3b32] transition-colors">
                    {currentDate.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                </button>
                <button 
                  onClick={() => navDate(1)}
                  className="p-1.5 text-stone-400 hover:text-stone-900 transition-colors"
                >
                  <IconChevronRight size={20} />
                </button>
               </div>
               
               {/* View Toggle */}
               {user.role === ROLES.PS_EDIT && (
                 <div className="hidden sm:flex items-center bg-stone-100 p-1 rounded-full border border-stone-200">
                    <button 
                      onClick={() => { setActiveScreen('main'); setViewMode('schedule'); }} 
                      className={`px-3 py-1 text-[10px] sm:text-xs font-bold rounded-full transition-all ${viewMode === 'schedule' && activeScreen === 'main' ? 'bg-white shadow-sm text-[#4a3b32]' : 'text-stone-500 hover:text-stone-700'}`}
                    >
                      Schedule
                    </button>
                    <button 
                      onClick={() => { setActiveScreen('main'); setViewMode('todo'); }} 
                      className={`px-3 py-1 text-[10px] sm:text-xs font-bold rounded-full transition-all ${viewMode === 'todo' && activeScreen === 'main' ? 'bg-white shadow-sm text-[#4a3b32]' : 'text-stone-500 hover:text-stone-700'}`}
                    >
                      To Do
                    </button>
                    <button 
                      onClick={() => setActiveScreen('notes')} 
                      className={`px-3 py-1 text-[10px] sm:text-xs font-bold rounded-full transition-all ${activeScreen === 'notes' ? 'bg-white shadow-sm text-[#4a3b32]' : 'text-stone-500 hover:text-stone-700'}`}
                    >
                      Notes
                    </button>
                 </div>
               )}
            </div>
            
            {/* Actions (Right) */}
            <div className="flex items-center gap-1 sm:gap-2 justify-end">
              {user.role === ROLES.PS_VIEW && (
                <NotificationBell
                  userName={user.name}
                  onOpenDate={(d) => { setActiveScreen('main'); setViewMode('schedule'); setCurrentDate(new Date(d + 'T00:00:00')); window.scrollTo(0, 0); }}
                />
              )}
              {permissions.canPublish && (
                <RequestsButton onOpen={() => openModal('#requests', setIsRequestsOpen)} />
              )}
              <button
                onClick={() => openModal('#search', setIsSearchOpen)}
                className="p-2 text-[#7a6b63] hover:text-[#3a2e26] hover:bg-[#eae6e1] rounded-lg transition-colors"
                title="Search"
              >
                <IconSearch size={18} />
              </button>
              <button
                onClick={() => fetchPrograms(dateStr, true)}
                className={`p-2 text-[#7a6b63] hover:text-[#3a2e26] hover:bg-[#eae6e1] rounded-lg transition-all ${isRefreshing ? 'animate-spin text-[#4a3b32]' : ''}`}
                title="Refresh Data"
              >
                <IconRefresh size={18} />
              </button>
              <button 
                onClick={() => openModal('#export', setIsPrintOpen)}
                className="p-2 flex items-center gap-2 text-[#7a6b63] hover:text-[#3a2e26] hover:bg-[#eae6e1] rounded-lg transition-colors text-sm font-medium"
                title="Print Schedule"
              >
                <IconPrinter size={18} />
                <span className="hidden sm:inline">Export</span>
              </button>
              <div className="w-px h-5 bg-[#d6cfc7] mx-1 hidden sm:block"></div>
              {user.role === ROLES.PS_EDIT && (
                <>
                  <button 
                    onClick={() => openModal('#settings', setIsSettingsOpen)}
                    className="hidden sm:block p-2 text-[#7a6b63] hover:text-[#3a2e26] hover:bg-[#eae6e1] rounded-lg transition-colors"
                    title="Settings"
                  >
                    <IconSettings size={18} />
                  </button>
                </>
              )}
              <button 
                onClick={() => openModal('#logout', setIsLogoutConfirmOpen)}
                className="hidden sm:block p-2 text-[#7a6b63] hover:text-[#3a2e26] hover:bg-[#eae6e1] rounded-lg transition-colors"
                title="Logout"
              >
                <IconLogOut size={18} />
              </button>
            </div>
          </div>
        </header>

        {activeScreen === 'notes' ? (
          <main className="flex-1 w-full mx-auto print:hidden h-[calc(100vh-64px)] sm:h-auto overflow-hidden">
             <NotesApp />
          </main>
        ) : (
          <main className="flex-1 max-w-3xl w-full mx-auto px-4 pt-6 sm:pt-8 print:hidden">
          
          {/* Controls Bar */}
          <div className="flex justify-between items-center mb-4 h-10">
            <div className="flex items-center h-6 px-3 bg-white border border-stone-200 rounded-full shadow-sm text-[10px] font-medium text-stone-500">
              {displayPrograms.length} {viewMode === 'schedule' ? 'Programmes' : 'To-Dos'}
              {displayPrograms.length > 0 && <span className="ml-1 text-stone-400">({displayPrograms.filter(p => p.completed).length} completed)</span>}
            </div>

            <button
              onClick={() => openModal('#incharge', setIsInChargeOpen)}
              className="flex items-center h-6 px-3 bg-[#4a3b32]/10 border border-[#4a3b32]/20 rounded-full shadow-sm hover:bg-[#4a3b32]/20 transition-colors text-[10px] font-medium text-[#4a3b32] mx-auto"
            >
              <IconUser size={12} className="mr-1" />
              In Charge
            </button>

            {permissions.canViewPriority && displayPrograms.length > 0 && viewMode === 'schedule' && (
              <button
                onClick={() => setSortBy(prev => prev === 'time' ? 'priority' : 'time')}
                className="flex items-center h-6 px-3 bg-white border border-stone-200 rounded-full shadow-sm hover:bg-stone-50 transition-colors text-[10px] font-medium text-stone-500"
              >
                Sort: {sortBy === 'time' ? 'By Time' : 'By Priority'}
              </button>
            )}
          </div>

          {/* Diary / To-Do List */}
          <div className="space-y-3 sm:space-y-4 mb-24 relative min-h-[300px]">
            {isLoading ? (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-8 h-8 border-4 border-stone-200 border-t-[#4a3b32] rounded-full animate-spin"></div>
              </div>
            ) : displayPrograms.length > 0 ? (
              (() => {
                // Confirmed programmes on top; tentative ones below a divider.
                const confirmed = displayPrograms.filter(p => !isTentative(p));
                const tentativeList = displayPrograms.filter(p => isTentative(p));
                return (
                  <>
                    {confirmed.map((program) => (
                      <ProgramCard key={program.id} program={program} />
                    ))}
                    {tentativeList.length > 0 && (
                      <div className="flex items-center gap-3 pt-3 pb-1">
                        <div className="flex-1 h-px bg-stone-300" />
                        <span className="text-[10px] font-semibold uppercase tracking-widest text-stone-400">Tentative · {tentativeList.length}</span>
                        <div className="flex-1 h-px bg-stone-300" />
                      </div>
                    )}
                    {tentativeList.map((program) => (
                      <ProgramCard key={program.id} program={program} />
                    ))}
                  </>
                );
              })()
            ) : (
              <div className="flex flex-col items-center justify-center pt-16 pb-8 text-center animate-in fade-in duration-500">
                <div className="w-20 h-20 bg-stone-200/50 rounded-full flex items-center justify-center mb-4 text-stone-400">
                  <IconCalendar size={32} />
                </div>
                <h3 className="text-lg font-semibold text-stone-800 mb-1">
                  No {viewMode === 'todo' ? 'To-Dos' : 'programmes'} found
                </h3>
                <p className="text-stone-500 text-sm mb-6">There are no entries for this date.</p>
              </div>
            )}
          </div>
          </main>
        )}

        {/* Floating Action Buttons */}
        {(permissions.canAdd || permissions.canRequest) && activeScreen !== 'notes' && (
          <div className="fixed bottom-28 sm:bottom-8 right-4 sm:right-auto sm:left-1/2 sm:-translate-x-1/2 z-40 print:hidden flex flex-col sm:flex-row gap-3">
            <div className="relative flex items-center justify-center">
              {isListening && (
                <>
                  <div className="absolute w-14 h-14 bg-red-500 rounded-full animate-ripple opacity-80"></div>
                  <div className="absolute w-14 h-14 bg-red-500 rounded-full animate-ripple opacity-80" style={{ animationDelay: '0.4s' }}></div>
                  <div className="absolute w-14 h-14 bg-red-500 rounded-full animate-ripple opacity-80" style={{ animationDelay: '0.8s' }}></div>
                </>
              )}
              <button 
                onPointerDown={handlePointerDown}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerUp}
                disabled={isProcessingVoice}
                style={{ WebkitTouchCallout: 'none', userSelect: 'none' }}
                className={`relative z-10 flex items-center justify-center gap-2 text-white shadow-lg shadow-red-600/30 transition-all duration-300 w-14 h-14 sm:w-auto sm:h-12 sm:px-6 rounded-full select-none ${isListening ? 'bg-red-500 scale-110 animate-glow' : isProcessingVoice ? 'bg-amber-400' : 'bg-red-600 hover:bg-red-700 hover:-translate-y-1'}`}
              >
                {isProcessingVoice ? (
                  <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <IconMic size={24} className="sm:w-5 sm:h-5" />
                )}
                <span className="hidden sm:inline font-medium">{isListening ? 'Listening...' : isProcessingVoice ? 'Thinking...' : 'Hold to Speak'}</span>
              </button>
            </div>
            <button 
              onClick={() => { setVoicePrefill(null); openModal('#add', setIsAddOpen); }}
              className="flex items-center justify-center gap-2 bg-[#4a3b32] text-white shadow-lg shadow-[#4a3b32]/30 hover:shadow-xl hover:-translate-y-1 hover:bg-[#3a2e26] transition-all w-14 h-14 sm:w-auto sm:h-12 sm:px-6 rounded-full"
            >
              <IconPlus size={24} className="sm:w-5 sm:h-5" />
              <span className="hidden sm:inline font-medium">Add</span>
            </button>
          </div>
        )}

        {/* Mobile Bottom Navigation */}
        <nav className="fixed bottom-4 left-4 right-4 sm:hidden z-30 print:hidden pb-safe">
          <div className="bg-white/95 backdrop-blur-xl border border-stone-200/60 rounded-3xl shadow-[0_8px_30px_rgba(0,0,0,0.12)] p-2">
            <div className="flex justify-between items-center relative gap-1">
              
              {/* Left: Exit and Settings */}
              <div className="flex gap-1.5 flex-1 justify-start">
                <button onClick={() => openModal('#logout', setIsLogoutConfirmOpen)} className="flex flex-col items-center justify-center flex-1 aspect-square max-w-[60px] rounded-[18px] bg-stone-100/50 text-[#8a7f78] hover:text-[#3a2e26] hover:bg-stone-100 transition-colors">
                  <IconUser size={22} className="mb-0.5" />
                  <span className="text-[9px] font-semibold tracking-tight">Exit</span>
                </button>
                {user.role === ROLES.PS_EDIT && (
                  <button onClick={() => openModal('#settings', setIsSettingsOpen)} className="flex flex-col items-center justify-center flex-1 aspect-square max-w-[60px] rounded-[18px] bg-stone-100/50 text-[#8a7f78] hover:text-[#3a2e26] hover:bg-stone-100 transition-colors">
                    <IconSettings size={22} className="mb-0.5" />
                    <span className="text-[9px] font-semibold tracking-tight">Settings</span>
                  </button>
                )}
              </div>

              {/* Center: Schedule (Prominent) */}
              <div className="flex justify-center shrink-0 -mt-6 relative z-10">
                <button 
                  onClick={() => { window.scrollTo(0, 0); setActiveScreen('main'); setViewMode('schedule'); }} 
                  onDoubleClick={() => setCurrentDate(new Date())}
                  className={`flex flex-col items-center justify-center w-[72px] h-[72px] rounded-[24px] shadow-[0_12px_24px_-6px_rgba(74,59,50,0.4)] transition-transform active:scale-95 border-[3px] border-white ${viewMode === 'schedule' && activeScreen === 'main' ? 'bg-[#4a3b32] text-white' : 'bg-[#6b584a] text-white/90 hover:bg-[#5c4a3e]'}`}
                >
                  <IconBookOpen size={26} className="mb-1" strokeWidth={2.5} />
                  <span className="text-[10px] font-bold tracking-wide">Schedule</span>
                </button>
              </div>

              {/* Right: To Do and Notes (or Calendar) */}
              <div className="flex gap-1.5 flex-1 justify-end">
                {user.role === ROLES.PS_EDIT && (
                  <button onClick={() => { window.scrollTo(0, 0); setActiveScreen('main'); setViewMode('todo'); }} className={`flex flex-col items-center justify-center flex-1 aspect-square max-w-[60px] rounded-[18px] transition-colors ${viewMode === 'todo' && activeScreen === 'main' ? 'bg-stone-200/80 text-[#4a3b32]' : 'bg-stone-100/50 text-[#8a7f78] hover:text-[#3a2e26] hover:bg-stone-100'}`}>
                    <IconCheckCircle size={22} className="mb-0.5" />
                    <span className="text-[9px] font-semibold tracking-tight">To-Do</span>
                  </button>
                )}
                {user.role === ROLES.PS_EDIT ? (
                  <button onClick={() => setActiveScreen('notes')} className={`flex flex-col items-center justify-center flex-1 aspect-square max-w-[60px] rounded-[18px] transition-colors ${activeScreen === 'notes' ? 'bg-stone-200/80 text-[#4a3b32]' : 'bg-stone-100/50 text-[#8a7f78] hover:text-[#3a2e26] hover:bg-stone-100'}`}>
                    <IconPenTool size={22} className="mb-0.5" />
                    <span className="text-[9px] font-semibold tracking-tight">Notes</span>
                  </button>
                ) : (
                  <button onClick={() => openModal('#calendar', setIsCalendarOpen)} className="flex flex-col items-center justify-center flex-1 aspect-square max-w-[60px] rounded-[18px] bg-stone-100/50 text-[#8a7f78] hover:text-[#3a2e26] hover:bg-stone-100 transition-colors">
                    <IconCalendar size={22} className="mb-0.5" />
                    <span className="text-[9px] font-semibold tracking-tight">Calendar</span>
                  </button>
                )}
              </div>

            </div>
          </div>
        </nav>

        {/* Modals */}
        <Modal isOpen={isAddOpen} onClose={() => closeModal('#add', setIsAddOpen)} title={
          <div className="flex items-center gap-3">
            <span>{permissions.canAdd ? 'New Entry' : 'New Request'}</span>
            <span className="text-[13px] text-stone-500 font-medium px-2.5 py-1 bg-stone-100 rounded-lg">
              {currentDate.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric', weekday: 'long' })}
            </span>
          </div>
        }>
          <ProgramForm onSubmit={handleAdd} onCancel={() => closeModal('#add', setIsAddOpen)} isSaving={isSaving} initialData={voicePrefill} />
        </Modal>

        <Modal isOpen={!!editProgram} onClose={() => closeModal('#edit', setEditProgram)} title="Edit Entry">
          {editProgram && (
            <ProgramForm 
              initialData={editProgram} 
              onSubmit={handleEdit} 
              onCancel={() => closeModal('#edit', setEditProgram)} 
              isSaving={isSaving} 
            />
          )}
        </Modal>

        <PrintModal 
          isOpen={isPrintOpen} 
          onClose={() => closeModal('#export', setIsPrintOpen)}
          onPrint={requestPdfExport}
          viewMode={viewMode}
          currentDate={currentDate}
          programsCache={programsCache}
          inChargeCache={inChargeCache}
        />

        <InChargeModal 
          isOpen={isInChargeOpen}
          onClose={() => closeModal('#incharge', setIsInChargeOpen)}
          inChargeInfo={inChargeCache[dateStr] || {
            pa: { type: 'Adv Hisham', name: 'Adv Hisham', phone: '9744660071' },
            gunman: { type: 'Yasar', name: 'Yasar', phone: '9947700895' }
          }}
          dateStr={dateStr}
        />

        <CalendarModal 
          isOpen={isCalendarOpen} 
          onClose={() => closeModal('#calendar', setIsCalendarOpen)} 
          selectedDate={currentDate} 
          onSelectDate={setCurrentDate} 
        />

        <Modal isOpen={isLogoutConfirmOpen} onClose={() => closeModal('#logout', setIsLogoutConfirmOpen)} title="Confirm Logout">
          <div className="text-center py-4">
            <div className="w-16 h-16 bg-[#eae6e1] rounded-full flex items-center justify-center mx-auto mb-4 text-[#4a3b32]">
              <IconLogOut size={28} />
            </div>
            <h3 className="text-lg font-semibold text-[#3a2e26] mb-2">Are you sure you want to exit?</h3>
            <p className="text-[#7a6b63] text-sm mb-8">You will need to sign in again to access the schedule.</p>
            
            <div className="flex gap-3">
              <button 
                onClick={() => closeModal('#logout', setIsLogoutConfirmOpen)}
                className="flex-1 py-3 bg-[#eae6e1] text-[#4a3b32] rounded-xl font-medium hover:bg-[#dcd7d1] transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={logout}
                className="flex-1 py-3 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </Modal>

        {isRequestsOpen && (
          <RequestsPanel
            onClose={() => closeModal('#requests', setIsRequestsOpen)}
            onApprove={approveRequest}
            onReject={rejectRequest}
          />
        )}
        {toast && (
          <div className="fixed inset-x-0 bottom-32 sm:bottom-24 z-[150] flex justify-center px-4 pointer-events-none print:hidden">
            <div className="max-w-sm bg-[#3a2e26] text-white text-sm rounded-2xl shadow-xl px-4 py-3 text-center">{toast}</div>
          </div>
        )}

        <GlobalSearchModal
          isOpen={isSearchOpen}
          onClose={() => closeModal('#search', setIsSearchOpen)}
          isViewer={!permissions.seesAll}
          onOpenDate={(d) => { setActiveScreen('main'); setViewMode('schedule'); setCurrentDate(new Date(d + 'T00:00:00')); window.scrollTo(0, 0); }}
          onPrint={requestPdfExport}
        />

        {isExporting && (
          <div className="fixed inset-0 z-[190] bg-black/30 flex items-center justify-center print:hidden">
            <div className="bg-white rounded-2xl shadow-xl px-6 py-4 flex items-center gap-3">
              <div className="w-5 h-5 border-2 border-stone-200 border-t-[#4a3b32] rounded-full animate-spin" />
              <span className="text-sm font-medium text-[#3a2e26]">Preparing PDF…</span>
            </div>
          </div>
        )}
        {pendingExport && (
          <ProtocolReminder
            onCancel={() => { pendingExport.onCancelled?.(); setPendingExport(null); }}
            onGenerate={() => { const cfg = pendingExport; setPendingExport(null); cfg.onGenerated?.(); handlePdfExport(cfg); }}
          />
        )}
        {pdfReady && <PdfReadySheet pdf={pdfReady} onClose={() => setPdfReady(null)} />}

        <SettingsModal isOpen={isSettingsOpen} onClose={() => closeModal('#settings', setIsSettingsOpen)} />

        {/* PDF EXPORT CONTENT - HIDDEN BEHIND APP */}
        <PdfExportContent printConfig={printConfig} />

      </div>
    </AppContext.Provider>
  );
};

const UPDATE_ATTEMPT_KEY = 'shaji_updateAttempt';

// Shows "New update available" when a newer build is live (home-screen apps on iPhone
// don't reload on their own). Update refreshes the service worker and reloads.
const UpdateBanner = () => {
  const [newVersion, setNewVersion] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    if (typeof __APP_VERSION__ === 'undefined') return;

    const hardReset = async () => {
      try {
        const regs = await navigator.serviceWorker?.getRegistrations?.() || [];
        await Promise.all(regs.map(r => r.unregister()));
        if (window.caches) {
          const keys = await caches.keys();
          await Promise.all(keys.map(k => caches.delete(k)));
        }
      } catch (e) { console.error(e); }
      window.location.reload();
    };

    const check = async () => {
      try {
        const res = await fetch(`/version.json?t=${Date.now()}`, { cache: 'no-store' });
        if (!res.ok) return;
        const { version } = await res.json();
        if (!version || version === __APP_VERSION__) {
          localStorage.removeItem(UPDATE_ATTEMPT_KEY);
          setNewVersion(null);
          return;
        }
        // We already tried a normal update for this version and are still on the old one.
        if (localStorage.getItem(UPDATE_ATTEMPT_KEY) === `soft:${version}`) {
          localStorage.setItem(UPDATE_ATTEMPT_KEY, `hard:${version}`);
          hardReset();
          return;
        }
        setNewVersion(version);
      } catch (e) {
        // offline: ignore
      }
    };

    check();
    const onVisible = () => { if (document.visibilityState === 'visible') check(); };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', check);
    const interval = setInterval(check, 5 * 60 * 1000);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', check);
      clearInterval(interval);
    };
  }, []);

  const handleUpdate = async () => {
    setIsUpdating(true);
    try { localStorage.setItem(UPDATE_ATTEMPT_KEY, `soft:${newVersion}`); } catch (e) {}
    try {
      const reg = await navigator.serviceWorker?.getRegistration?.();
      if (reg) {
        await reg.update();
        const sw = reg.installing || reg.waiting;
        if (sw) {
          sw.postMessage({ type: 'SKIP_WAITING' });
          await new Promise(resolve => {
            const done = setTimeout(resolve, 8000);
            sw.addEventListener('statechange', () => {
              if (sw.state === 'activated') { clearTimeout(done); resolve(); }
            });
          });
        }
      }
    } catch (e) {
      console.error(e);
    }
    window.location.reload();
  };

  if (!newVersion) return null;

  return (
    <div className="fixed top-0 inset-x-0 z-[100] print:hidden" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
      <div className="mx-auto max-w-md m-2 flex items-center justify-between gap-3 bg-[#4a3b32] text-white rounded-2xl shadow-xl px-4 py-2.5">
        <span className="text-sm font-medium">New update available</span>
        <button
          onClick={handleUpdate}
          disabled={isUpdating}
          className="px-4 py-1.5 bg-white text-[#4a3b32] text-sm font-semibold rounded-full disabled:opacity-70 flex items-center gap-2"
        >
          {isUpdating && <span className="w-3.5 h-3.5 border-2 border-[#4a3b32]/30 border-t-[#4a3b32] rounded-full animate-spin" />}
          {isUpdating ? 'Updating' : 'Update'}
        </button>
      </div>
    </div>
  );
};

export default function App() {
  const [user, setUser] = useState(() => {
    try {
      // Check localStorage first (for remembered admin sessions)
      const rememberedUser = localStorage.getItem('appUser_remembered');
      // Then check sessionStorage (for current-tab sessions)
      const savedUser = sessionStorage.getItem('appUser');
      const parsed = rememberedUser ? JSON.parse(rememberedUser) : savedUser ? JSON.parse(savedUser) : null;
      // Admin sessions from before the Minister / PS / PA split don't say who is signed in,
      // so ask them to sign in again once.
      if (parsed && parsed.role === 'ps_edit' && !parsed.adminType) {
        localStorage.removeItem('appUser_remembered');
        sessionStorage.removeItem('appUser');
        return null;
      }
      return parsed;
    } catch (e) {
      return null;
    }
  });

  const login = (role, name = 'Admin', rememberMe = false, adminType = null, staffId = null) => {
    const newUser = { id: 'local-user', role, name, ...(adminType ? { adminType } : {}), ...(staffId ? { staffId } : {}) };
    setUser(newUser);
    sessionStorage.setItem('appUser', JSON.stringify(newUser));
    // Only persist to localStorage if admin chose "Stay logged in"
    if (rememberMe && role === 'ps_edit') {
      localStorage.setItem('appUser_remembered', JSON.stringify(newUser));
    }
  };

  const logout = () => {
    setUser(null);
    sessionStorage.removeItem('appUser');
    // Always clear remembered session on explicit logout
    localStorage.removeItem('appUser_remembered');
  };

  return (
    <>
      <style>{`
        /* Essential base styles */
        body { margin: 0; font-family: system-ui, -apple-system, sans-serif; -webkit-tap-highlight-color: transparent; }
        
        /* Safe area padding for mobile notches */
        .pb-safe { padding-bottom: env(safe-area-inset-bottom); }
        
        /* PRINT SPECIFIC CSS */
        @media print {
          @page { size: A4 portrait; margin: 20mm; }
          body { background: white !important; margin: 0; padding: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          
          /* Hide everything except print container */
          body > #root > div > :not(.print\\:block) { display: none !important; }
          
          /* Table styling */
          .print-table th { -webkit-print-color-adjust: exact; background-color: #f5f5f4 !important; }
          .page-break-inside-avoid { page-break-inside: avoid; }
        }
        /* A programme moved to a new PDF page gets its own top border */
        .pdf-page-start td { border-top: 1px solid #a8a29e; }
        @media print {
        }
      `}</style>
      <UpdateBanner />
      <AuthContext.Provider value={{ user, login, logout }}>
        {user ? <MainApp /> : <LoginCover />}
      </AuthContext.Provider>
    </>
  );
}