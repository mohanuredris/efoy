import React, { useState, useEffect } from 'react';
import { 
  MapPin, 
  ShoppingBag, 
  User, 
  Search, 
  Star, 
  Clock, 
  ChevronLeft, 
  Plus, 
  Minus, 
  Bike, 
  Store, 
  CheckCircle, 
  XCircle,
  Menu as MenuIcon,
  Globe,
  DollarSign,
  Navigation,
  Utensils,
  AlertCircle,
  TrendingUp,
  Ban,
  History,
  FileText,
  Truck,
  Camera,
  Edit,
  Save,
  Trash,
  LocateFixed,
  Upload,
  Image as ImageIcon,
  Archive, // Changed from Package to Archive to avoid conflicts
  Settings,
  LogOut,
  ChevronRight,
  Lock,
  Eye,
  EyeOff,
  Phone,
  Loader,
  Send,
  MessageSquare,
  Mail,
  Home
} from 'lucide-react';

// --- FIREBASE IMPORTS ---
import { initializeApp } from "firebase/app";
import { getAuth, RecaptchaVerifier, signInWithPhoneNumber } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

// --- FIREBASE CONFIGURATION (LIVE) ---
const firebaseConfig = {
  apiKey: "AIzaSyCx4mo2wheVzfruCy3bXqkBq_bXmTp4ge8",
  authDomain: "efoy-app-5d944.firebaseapp.com",
  projectId: "efoy-app-5d944",
  storageBucket: "efoy-app-5d944.firebasestorage.app",
  messagingSenderId: "285379143146",
  appId: "1:285379143146:web:75150a4f788a609cdefe93",
  measurementId: "G-J3D80ZZXCP"
};

// Initialize Firebase Services
let auth;
let db;
let analytics;

try {
    const app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    analytics = getAnalytics(app);
    // auth.languageCode = 'ti'; // Optional: Set SMS language to Tigrinya if supported
} catch (error) {
    console.error("Firebase initialization failed:", error);
}

/**
 * MOCK DATA & CONSTANTS
 */
const CATEGORIES = [
  { id: 'all', label_en: 'All', label_ti: 'ኩሉ', icon: <MenuIcon size={24} /> },
  { id: 'restaurant', label_en: 'Food', label_ti: 'ምግቢ', icon: <Utensils size={24} /> },
  { id: 'pharmacy', label_en: 'Pharmacy', label_ti: 'ፋርማሲ', icon: <Plus size={24} /> },
  { id: 'grocery', label_en: 'Grocery', label_ti: 'ግሮሰሪ', icon: <ShoppingBag size={24} /> }, 
  { id: 'hotel', label_en: 'Hotels', label_ti: 'ሆቴል', icon: <Home size={24} /> },
  { id: 'cosmetics', label_en: 'Cosmetics', label_ti: 'ኮስሞቲክስ', icon: <Star size={24} /> },
];

const INITIAL_SUPPLIERS = [
  {
    id: 1,
    name: 'Geza Gerlase',
    rating: 4.8,
    reviewCount: 124,
    time: '20-30 min',
    deliveryFee: 20,
    category: 'restaurant',
    image: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&q=80&w=800',
    menu: [
      { id: 101, name_en: 'Special Tibs', name_ti: 'ፍሉይ ጥብስ', price: 350, desc_en: 'Grilled beef with rosemary', desc_ti: 'ብሮዝመሪ እተጠብሰ ስጋ', available: true, image: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?auto=format&fit=crop&w=200' },
      { id: 102, name_en: 'Tihlo', name_ti: 'ጥሕሎ', price: 280, desc_en: 'Barley dough with meat sauce', desc_ti: 'ብዳሬ ዝተሰርሐ ምስ ጸብሒ ስጋ', available: true, image: 'https://images.unsplash.com/photo-1541544741938-0af808871cc0?auto=format&fit=crop&w=200' },
    ]
  },
  {
    id: 2,
    name: 'Red Cross Pharmacy',
    rating: 4.9,
    reviewCount: 45,
    time: '15-25 min',
    deliveryFee: 15,
    category: 'pharmacy',
    image: 'https://images.unsplash.com/photo-1631549916768-4119b2e5f926?auto=format&fit=crop&q=80&w=800',
    menu: [
      { id: 201, name_en: 'Paracetamol', name_ti: 'ፓራሲታሞል', price: 50, desc_en: 'Pain reliever 500mg', desc_ti: 'መታገሲ ቃንዛ 500mg', available: true, image: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=200' },
      { id: 202, name_en: 'Surgical Mask', name_ti: 'ማስኬራ', price: 10, desc_en: 'Disposable face mask', desc_ti: 'ናይ ገጽ ማስኬራ', available: true, image: 'https://images.unsplash.com/photo-1584634731339-252c581abfc5?auto=format&fit=crop&w=200' },
    ]
  },
  {
    id: 3,
    name: 'Shoa Supermarket',
    rating: 4.5,
    reviewCount: 89,
    time: '40-60 min',
    deliveryFee: 30,
    category: 'grocery',
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=800',
    menu: [
      { id: 301, name_en: 'Milk', name_ti: 'ጸባ', price: 80, desc_en: 'Fresh Cow Milk 1L', desc_ti: '1 ሊትሮ ጸባ ላም', available: true, image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=200' },
      { id: 302, name_en: 'Bread', name_ti: 'ባኒ', price: 15, desc_en: 'Fresh baked bread', desc_ti: 'ሓዲሽ ባኒ', available: true, image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=200' },
    ]
  }
];

/**
 * TRANSLATIONS
 */
const TRANSLATIONS = {
  en: {
    welcome: "Welcome to Efoy",
    selectRole: "Select Your Role",
    customer: "Customer",
    supplier: "Partner/Seller",
    driver: "Delivery Driver",
    searchPlaceholder: "Search for items...",
    categories: "Services",
    popular: "Top Suppliers",
    addToCart: "Add",
    cart: "Cart",
    total: "Total",
    checkout: "Request Order",
    orders: "Orders",
    active: "Tracking",
    history: "History",
    status_pending_availability: "Waiting for Confirmation",
    status_awaiting_payment: "Awaiting Payment",
    status_payment_review: "Verifying Payment",
    status_cooking: "Preparing",
    status_ready_for_pickup: "Ready for Pickup",
    status_driver_accepted: "Driver Assigned",
    status_picked_up: "Heading to you",
    status_completed: "Delivered",
    supplierDash: "Partner Dashboard",
    newOrders: "Requests",
    accept: "Confirm Availability",
    reject: "Reject",
    driverDash: "Driver Dashboard",
    availableJobs: "New Requests",
    myJobs: "My Jobs",
    acceptJob: "Accept Job",
    confirmPickup: "Confirm Pickup",
    completeDelivery: "Confirm Delivery",
    noOrders: "No active orders",
    noHistory: "No past orders",
    back: "Back",
    deliveryFee: "Fee",
    mins: "min",
    currency: "ETB",
    manageMenu: "Products",
    inStock: "Active",
    outOfStock: "Sold Out",
    earnings: "Earnings",
    noResults: "No suppliers found",
    itemAdded: "added to cart",
    orderPlaced: "Order requested! Waiting for confirmation.",
    online: "Online",
    offline: "Offline",
    goOffline: "Go Offline",
    goOnline: "Go Online",
    register: "Register",
    fullName: "Full Name",
    phone: "Phone Number",
    password: "Password",
    login: "Log In",
    signup: "Sign Up",
    needAccount: "Don't have an account?",
    haveAccount: "Already have an account?",
    address: "Location",
    useCurrentLoc: "Use Current Location",
    locPermDenied: "Location permission denied. Please allow in browser settings.",
    locFetched: "Location updated!",
    supplierName: "Business Name",
    supplierType: "Business Type",
    businessImage: "Business Logo/Image",
    vehicleType: "Vehicle Type",
    license: "License Plate",
    start: "Get Started",
    addItem: "Add New Product",
    editItem: "Edit Product",
    prodNameEn: "Name (English)",
    prodNameTi: "Name (Tigrigna)",
    prodPrice: "Price",
    prodDesc: "Description",
    prodImg: "Product Image",
    save: "Save Item",
    cancel: "Cancel",
    delete: "Delete",
    attachReceipt: "Attach Payment Screenshot",
    uploadReq: "Payment screenshot required",
    viewReceipt: "View Payment",
    rateOrder: "Rate Order",
    rateStore: "Rate Store",
    rateDriver: "Rate Driver",
    submitRating: "Submit Rating",
    ratingThanks: "Thanks for rating!",
    finishJobFirst: "Finish Current Job First",
    myAccount: "My Account",
    profile: "Profile",
    language: "Language",
    changeLang: "Change Language",
    logout: "Log Out",
    accountDetails: "Account Details",
    activeOrders: "Active",
    pastOrders: "History",
    home: "Home",
    authError: "Invalid phone or password",
    userExists: "User already exists!",
    uploadClick: "Click to upload image",
    verifyOtp: "Verify OTP",
    otpSent: "OTP Sent to",
    enterOtp: "Enter Code",
    resendOtp: "Resend Code",
    sendPackage: "Send Package / Documents",
    pickupLoc: "Pickup Location",
    dropoffLoc: "Drop-off Location",
    receiverName: "Receiver Name",
    receiverPhone: "Receiver Phone",
    packageDesc: "What are you sending?",
    docExample: "e.g., Documents, Keys, Small Parcel",
    estPrice: "Estimated Price",
    bookCourier: "Book Courier",
    uploadPayment: "Upload Payment",
    paymentUploaded: "Payment Uploaded",
    verifyPayment: "Verify Payment",
    payments: "Payments",
    driverId: "Driver ID",
    otpError: "Invalid Code",
    recaptchaError: "Verify you are human",
    demoFallback: "SMS failed (Domain restricted). Using simulation."
  },
  ti: {
    welcome: "እንቋዕ ናብ እፎይ ብደሓን መጻኹም",
    selectRole: "ግደይኩም ይምረጹ",
    customer: "ተጠቃሚ",
    supplier: "ሸቃላይ/ኣቅራቢ",
    driver: "ኣድራሲ",
    searchPlaceholder: "ድለይ...",
    categories: "ዓይነት ኣገልግሎት",
    popular: "ፍሉጣት ኣቅረብቲ",
    addToCart: "ወሰኽ",
    cart: "ዘንቢል",
    total: "ድምር",
    checkout: "ምላሽ ጠይቕ",
    orders: "ትልሂት",
    active: "ንጡፍ",
    history: "ታሪኽ",
    status_pending_availability: "ምላሽ ይጽበ ኣሎ",
    status_awaiting_payment: "ክፍሊት ይጽበ ኣሎ",
    status_payment_review: "ክፍሊት ይረጋገጽ ኣሎ",
    status_cooking: "ይዳሎ ኣሎ",
    status_ready_for_pickup: "ንልኡኽ ድሉው",
    status_driver_accepted: "ኣድራሲ ተመዲቡ",
    status_picked_up: "ናብኻ ይመጽእ ኣሎ",
    status_completed: "ተረኺቡ",
    supplierDash: "ናይ ኣቅራቢ ዳሽቦርድ",
    newOrders: "ሓደሽቲ",
    accept: "ኣረጋግጽ",
    reject: "ኣይቀበልን",
    driverDash: "ናይ ኣድራሲ ዳሽቦርድ",
    availableJobs: "ሓደሽቲ ስራሕቲ",
    myJobs: "ናተይ ስራሕቲ",
    acceptJob: "ስራሕ ተቀበል",
    confirmPickup: "ንብረት ተረከብ",
    completeDelivery: "ብትኽክል ኣብጽሕ",
    noOrders: "ትልሂት የለን",
    noHistory: "ታሪኽ የለን",
    back: "ተመለስ",
    deliveryFee: "መጎዓዝያ",
    mins: "ደቒቕ",
    currency: "ብር",
    manageMenu: "ምርቶች",
    inStock: "ኣሎ",
    outOfStock: "ተወዲኡ",
    earnings: "ኣታዊ",
    noResults: "ዝርከብ የለን",
    itemAdded: "ናብ ዘንቢል ኣትዩ",
    orderPlaced: "ትልሂት ተላኢኹ! መልሲ ተጸበዩ።",
    online: "Online",
    offline: "Offline",
    goOffline: "ዕጸው",
    goOnline: "ጀምር",
    register: "ምዝገባ",
    fullName: "ሙሉእ ሽም",
    phone: "ቁጽሪ ስልኪ",
    password: "ፓስወርድ",
    login: "እተዉ",
    signup: "ምዝገባ",
    needAccount: "ኣካውንት የብልኩምን?",
    haveAccount: "ኣካውንት ኣለኩም?",
    address: "ቦታ",
    useCurrentLoc: "ዘለኹዎ ቦታ ተጠቅም",
    locPermDenied: "ፈቃድ የለን",
    locFetched: "ቦታ ተረኺቡ!",
    supplierName: "ሽም ድኳን",
    supplierType: "ዓይነት ስራሕ",
    businessImage: "ናይ ድኳን ሎጎ/ስእሊ",
    vehicleType: "ዓይነት መኪና",
    license: "ሰሌዳ ቁጽሪ",
    start: "ጀምር",
    addItem: "ሓዲሽ ንብረት ወስኽ",
    editItem: "ኣስተኻኽል",
    prodNameEn: "ሽም (እንግሊዝኛ)",
    prodNameTi: "ሽም (ትግርኛ)",
    prodPrice: "ዋጋ",
    prodDesc: "መብርሂ",
    prodImg: "ናይ ንብረት ስእሊ",
    save: "መዝግብ",
    cancel: "ሰርዝ",
    delete: "ደምስስ",
    attachReceipt: "ናይ ክፍሊት ደረሰኝ ኣተሓሕዝ",
    uploadReq: "ደረሰኝ የድሊ",
    viewReceipt: "ደረሰኝ ሪኢ",
    rateOrder: "ደረጃ ሃብ",
    rateStore: "ንቲ ድኳን",
    rateDriver: "ንቲ ኣድራሲ",
    submitRating: "ደረጃ መዝግብ",
    ratingThanks: "ዘመዝገብኩምዎ ደረጃ ተረኺቡ!",
    finishJobFirst: "መጀመርያ ዘለካ ስራሕ ወዳእ",
    myAccount: "ናተይ ኣካውንት",
    profile: "ፕሮፋይል",
    language: "ቋንቋ",
    changeLang: "ቋንቋ ቀይር",
    logout: "ውጻእ",
    accountDetails: "ናይ ኣካውንት ሓበሬታ",
    activeOrders: "ንጡፍ",
    pastOrders: "ታሪኽ",
    home: "ዋና",
    authError: "ቁጽሪ ስልኪ ወይ ፓስወርድ ተጋግዩ",
    userExists: "ተጠቃሚ ኣቐዲሙ ተመዝጊቡ እዩ",
    uploadClick: "ስእሊ ኣእትው",
    verifyOtp: "ኮድ ኣረጋግጽ",
    otpSent: "ኮድ ተላኢኹ ናብ",
    enterOtp: "ኮድ ኣእትው",
    resendOtp: "ኮድ እንደገና ስደድ",
    sendPackage: "ፖስ/ዶክመንት ስደድ",
    pickupLoc: "መበገሲ ቦታ",
    dropoffLoc: "መብጽሒ ቦታ",
    receiverName: "ሽም ተቀባላይ",
    receiverPhone: "ስልኪ ተቀባላይ",
    packageDesc: "እንታይ ትሰድዱ ኣለኹም?",
    docExample: "ንኣብነት: ዶክመንት፣ ቁልፊ፣ ንኡስ ፓርሰል",
    estPrice: "ዝግመት ዋጋ",
    bookCourier: "ልኡኽ ኣዝዝ",
    uploadPayment: "ክፍሊት ኣተሓሕዝ",
    paymentUploaded: "ክፍሊት ተላኢኹ",
    verifyPayment: "ክፍሊት ኣረጋግጽ",
    payments: "ክፍሊታት",
    driverId: "ናይ ኣድራሲ መለለዪ",
    otpError: "ቁጽሪ ተጋግዩ",
    recaptchaError: "ሰብ ምዃንኩም ኣረጋግጹ",
    demoFallback: "ኤስኤምኤስ ኣይሰርሐን። ብሲሙሌሽን ንቀጽል።"
  }
};

// --- SUB-COMPONENTS ---

const ToastContainer = ({ notifications }) => (
  <div className="fixed top-4 left-0 right-0 z-[100] flex flex-col items-center gap-2 pointer-events-none px-4">
    {notifications.map(n => (
      <div key={n.id} className="animate-in fade-in slide-in-from-top-4 bg-gray-900 text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 min-w-[200px] justify-center">
        {n.type === 'success' ? <CheckCircle size={18} className="text-green-400" /> : <AlertCircle size={18} className="text-red-400" />}
        <span className="font-medium text-sm">{n.message}</span>
      </div>
    ))}
  </div>
);

const RatingModal = ({ ratingOrder, setRatingOrder, submitRating, t }) => {
  if (!ratingOrder) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 animate-in fade-in">
      <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl scale-100">
        <h3 className="text-xl font-bold text-center mb-1">{t('rateOrder')}</h3>
        <p className="text-center text-gray-500 text-sm mb-6">Order #{ratingOrder.id}</p>
        
        <div className="space-y-6">
          {!ratingOrder.isCourier && (
            <div className="text-center">
              <div className="text-sm font-bold text-gray-700 mb-2 flex items-center justify-center gap-2">
                <Store size={16} /> {t('rateStore')}
              </div>
              <div className="flex justify-center gap-2">
                {[1, 2, 3, 4, 5].map(star => (
                  <button key={star} onClick={() => setRatingOrder(prev => ({...prev, storeRating: star}))} className="transition-transform active:scale-90">
                    <Star size={28} className={star <= ratingOrder.storeRating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"} />
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="text-center">
             <div className="text-sm font-bold text-gray-700 mb-2 flex items-center justify-center gap-2">
              <Bike size={16} /> {t('rateDriver')}
            </div>
            <div className="flex justify-center gap-2">
              {[1, 2, 3, 4, 5].map(star => (
                <button key={star} onClick={() => setRatingOrder(prev => ({...prev, driverRating: star}))} className="transition-transform active:scale-90">
                  <Star size={28} className={star <= ratingOrder.driverRating ? "fill-blue-400 text-blue-400" : "text-gray-300"} />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex gap-3 mt-8">
          <button onClick={() => setRatingOrder(null)} className="flex-1 py-3 text-gray-500 font-bold bg-gray-100 rounded-xl">Cancel</button>
          <button 
            onClick={submitRating}
            disabled={(!ratingOrder.isCourier && ratingOrder.storeRating === 0) || ratingOrder.driverRating === 0}
            className="flex-1 py-3 bg-green-600 text-white font-bold rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {t('submitRating')}
          </button>
        </div>
      </div>
    </div>
  );
};

const AuthScreen = ({ t, lang, setLang, onLogin, onRegister, showNotification }) => {
  const [showLogin, setShowLogin] = useState(true);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [regRole, setRegRole] = useState('customer');
  const [address, setAddress] = useState('');
  const [loadingLoc, setLoadingLoc] = useState(false);
  const [businessImage, setBusinessImage] = useState(null); 
  const [otpStep, setOtpStep] = useState(false); 
  const [otp, setOtp] = useState('');
  const [tempRegData, setTempRegData] = useState(null);
  const [confirmationResult, setConfirmationResult] = useState(null); // Firebase Auth Result

  const setupRecaptcha = async () => {
    if (!auth) return;
    
    // Ensure element exists before initializing
    const container = document.getElementById('recaptcha-container');
    if (!container) return;

    try {
        if (!window.recaptchaVerifier) {
            window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
                'size': 'invisible',
                'callback': (response) => {
                  // reCAPTCHA solved
                }
            });
        }
    } catch (e) {
        console.warn("Recaptcha setup failed (likely already initialized):", e);
    }
  };

  useEffect(() => {
    if (!showLogin && !otpStep) {
        // Setup Recaptcha when switching to registration view
        // Small timeout to ensure DOM element exists and avoid rapid re-init
        setTimeout(() => setupRecaptcha(), 500);
    }
    return () => {
        // Cleanup verifier on unmount to prevent "Auth/internal-error" on re-render
        if (window.recaptchaVerifier) {
            try {
                window.recaptchaVerifier.clear();
            } catch(e) {}
            window.recaptchaVerifier = null;
        }
    }
  }, [showLogin, otpStep]);

  const fetchLocation = () => {
    setLoadingLoc(true);
    if (!navigator.geolocation) {
      showNotification("Geolocation not supported", 'error');
      setLoadingLoc(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setAddress(`Mekelle, Lat:${latitude.toFixed(4)}, Lon:${longitude.toFixed(4)}`);
        showNotification(t('locFetched'));
        setLoadingLoc(false);
      },
      (err) => {
        console.error(err);
        if (err.code === 1) showNotification(t('locPermDenied'), 'error'); 
        else showNotification("Location error", 'error');
        setLoadingLoc(false);
      },
      { enableHighAccuracy: true }
    );
  }

  const handleBusinessImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setBusinessImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const initiateRegistration = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData.entries());
    if (businessImage) data.businessImage = businessImage;
    
    // FORMAT PHONE NUMBER FOR FIREBASE (Must be E.164 format e.g., +251...)
    const phoneNumber = data.phone.startsWith('+') ? data.phone : `+251${data.phone.replace(/^0+/, '')}`;

    // CHECK FOR PREVIEW ENV OR MISSING AUTH
    // If in blob environment or auth not set up, skip straight to demo mode to avoid crashes
    if (!auth || window.location.protocol === 'blob:') {
        console.warn("Skipping Firebase Auth in preview/blob environment.");
        setTempRegData(data);
        setOtpStep(true);
        showNotification(`${t('otpSent')} ${phoneNumber} (DEMO MODE)`);
        return;
    }

    try {
        if (!window.recaptchaVerifier) {
           await setupRecaptcha();
        }
        
        const appVerifier = window.recaptchaVerifier;
        if (!appVerifier) throw new Error("Recaptcha not ready");

        const confirmation = await signInWithPhoneNumber(auth, phoneNumber, appVerifier);
        setConfirmationResult(confirmation);
        setTempRegData(data);
        setOtpStep(true);
        showNotification(`${t('otpSent')} ${phoneNumber}`);
    } catch (error) {
        console.error("SMS Error:", error);
        
        // GRACEFUL FALLBACK FOR PREVIEW ENVIRONMENTS
        setTempRegData(data);
        setOtpStep(true);
        showNotification(t('demoFallback'));
        
        if (window.recaptchaVerifier) {
             try { window.recaptchaVerifier.clear(); } catch(e){}
             window.recaptchaVerifier = null;
        }
    }
  };

  const finalizeRegistration = async (e) => {
    e.preventDefault();
    
    // MOCK MODE or FALLBACK MODE
    if (!confirmationResult) {
        if (otp === '1234') { 
             onRegister(tempRegData);
        } else {
             showNotification(t('otpError'), 'error');
        }
        return;
    }

    // REAL FIREBASE MODE
    try {
        await confirmationResult.confirm(otp);
        // User is now signed in with Firebase
        onRegister(tempRegData); // Create local profile with form data
    } catch (error) {
        showNotification(t('otpError'), 'error');
        console.error(error);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-6 space-y-6">
      <div className="text-center space-y-2">
        <div className="bg-green-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto shadow-lg mb-4">
          <Bike className="text-white w-8 h-8" />
        </div>
        <h1 className="text-2xl font-bold text-gray-800">Efoy - እፎይ</h1>
        <p className="text-gray-500">{t('welcome')}</p>
      </div>

      <div className="flex gap-2 bg-gray-200 p-1 rounded-lg mb-4">
        <button 
          onClick={() => setLang('en')} 
          className={`px-4 py-1 rounded-md text-sm font-medium transition-all ${lang === 'en' ? 'bg-white shadow text-green-700' : 'text-gray-600'}`}
        >
          English
        </button>
        <button 
          onClick={() => setLang('ti')} 
          className={`px-4 py-1 rounded-md text-sm font-medium transition-all ${lang === 'ti' ? 'bg-white shadow text-green-700' : 'text-gray-600'}`}
        >
          ትግርኛ
        </button>
      </div>

      <div className="w-full max-w-sm bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        {!otpStep ? (
          <>
            <div className="flex border-b border-gray-100 mb-6">
              <button onClick={() => setShowLogin(true)} className={`flex-1 pb-3 font-bold text-sm ${showLogin ? 'text-green-600 border-b-2 border-green-600' : 'text-gray-400'}`}>
                {t('login')}
              </button>
              <button onClick={() => setShowLogin(false)} className={`flex-1 pb-3 font-bold text-sm ${!showLogin ? 'text-green-600 border-b-2 border-green-600' : 'text-gray-400'}`}>
                {t('signup')}
              </button>
            </div>

            {showLogin ? (
              <form onSubmit={onLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">{t('phone')}</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 text-gray-400" size={18} />
                    <input name="phone" type="tel" required className="w-full bg-gray-50 border border-gray-200 p-3 pl-10 rounded-xl outline-none focus:border-green-500" placeholder="+251..." />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">{t('password')}</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 text-gray-400" size={18} />
                    <input name="password" type="password" required className="w-full bg-gray-50 border border-gray-200 p-3 pl-10 pr-10 rounded-xl outline-none focus:border-green-500" placeholder="••••••" />
                    <button type="button" onClick={() => setPasswordVisible(!passwordVisible)} className="absolute right-3 top-3 text-gray-400">
                      {passwordVisible ? <EyeOff size={18}/> : <Eye size={18}/>}
                    </button>
                  </div>
                </div>
                <button className="w-full bg-green-600 text-white p-3 rounded-xl font-bold shadow-lg hover:bg-green-700 transition-colors">
                  {t('login')}
                </button>
              </form>
            ) : (
              <form onSubmit={initiateRegistration} className="space-y-4">
                {/* INVISIBLE RECAPTCHA CONTAINER */}
                <div id="recaptcha-container"></div>
                
                <div className="flex gap-2 mb-4">
                  <button type="button" onClick={() => setRegRole('customer')} className={`flex-1 py-2 text-xs font-bold rounded-lg border ${regRole === 'customer' ? 'bg-green-50 border-green-500 text-green-700' : 'border-gray-200 text-gray-500'}`}>{t('customer')}</button>
                  <button type="button" onClick={() => setRegRole('supplier')} className={`flex-1 py-2 text-xs font-bold rounded-lg border ${regRole === 'supplier' ? 'bg-orange-50 border-orange-500 text-orange-700' : 'border-gray-200 text-gray-500'}`}>{t('supplier')}</button>
                  <button type="button" onClick={() => setRegRole('driver')} className={`flex-1 py-2 text-xs font-bold rounded-lg border ${regRole === 'driver' ? 'bg-blue-50 border-blue-500 text-blue-700' : 'border-gray-200 text-gray-500'}`}>{t('driver')}</button>
                </div>
                <input type="hidden" name="role" value={regRole} />
                
                {regRole === 'supplier' && (
                  <div className="mb-4">
                    <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">{t('businessImage')}</label>
                    <div className="relative h-32 w-full border-2 border-dashed border-gray-300 rounded-xl overflow-hidden flex items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors">
                      <input 
                        type="file" 
                        accept="image/*"
                        onChange={handleBusinessImageUpload}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      />
                      {businessImage ? (
                        <img src={businessImage} alt="Business Preview" className="w-full h-full object-cover" />
                      ) : (
                        <div className="text-gray-400 text-center text-xs flex flex-col items-center gap-1">
                          <ImageIcon size={24} />
                          <span>{t('uploadClick')}</span>
                        </div>
                      )}
                    </div>
                    <input type="hidden" name="businessImage" value={businessImage || ''} />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">{t('fullName')}</label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 text-gray-400" size={18} />
                    <input name="name" required className="w-full bg-gray-50 border border-gray-200 p-3 pl-10 rounded-xl outline-none focus:border-green-500" placeholder="Abebe..." />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">{t('phone')}</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 text-gray-400" size={18} />
                    <input name="phone" type="tel" required className="w-full bg-gray-50 border border-gray-200 p-3 pl-10 rounded-xl outline-none focus:border-green-500" placeholder="+251..." />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">{t('password')}</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 text-gray-400" size={18} />
                    <input name="password" type="password" required className="w-full bg-gray-50 border border-gray-200 p-3 pl-10 rounded-xl outline-none focus:border-green-500" placeholder="••••••" />
                  </div>
                </div>

                {regRole !== 'driver' && (
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">{t('address')}</label>
                    <div className="flex gap-2">
                        <div className="relative flex-1">
                          <MapPin className="absolute left-3 top-3 text-gray-400" size={18} />
                          <input 
                            name="address" 
                            required 
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            placeholder="Mekelle..." 
                            className="w-full bg-gray-50 border border-gray-200 p-3 pl-10 rounded-xl outline-none focus:border-green-500" 
                          />
                        </div>
                        <button 
                          type="button" 
                          onClick={fetchLocation} 
                          disabled={loadingLoc}
                          className="bg-blue-50 text-blue-600 p-3 rounded-xl hover:bg-blue-100 disabled:opacity-50"
                        >
                          {loadingLoc ? <Loader className="animate-spin" size={18} /> : <LocateFixed size={18} />}
                        </button>
                    </div>
                  </div>
                )}

                {regRole === 'supplier' && (
                  <>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">{t('supplierName')}</label>
                      <input name="supplierName" required className="w-full bg-gray-50 border border-gray-200 p-3 rounded-xl outline-none focus:border-green-500" placeholder="Business Name" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">{t('supplierType')}</label>
                      <select name="supplierType" className="w-full bg-gray-50 border border-gray-200 p-3 rounded-xl outline-none">
                        {CATEGORIES.filter(c => c.id !== 'all').map(cat => (
                          <option key={cat.id} value={cat.id}>{lang === 'en' ? cat.label_en : cat.label_ti}</option>
                        ))}
                      </select>
                    </div>
                  </>
                )}

                {regRole === 'driver' && (
                  <>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">{t('vehicleType')}</label>
                        <select name="vehicle" className="w-full bg-gray-50 border border-gray-200 p-3 rounded-xl outline-none">
                          <option value="bike">Bicycle</option>
                          <option value="motor">Motorcycle</option>
                          <option value="car">Car/Van</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">{t('license')}</label>
                        <input name="license" required className="w-full bg-gray-50 border border-gray-200 p-3 rounded-xl outline-none" placeholder="Code 3..." />
                      </div>
                    </div>
                  </>
                )}

                <button className="w-full bg-green-600 text-white p-3 rounded-xl font-bold shadow-lg hover:bg-green-700 transition-colors mt-2">
                  {t('signup')}
                </button>
              </form>
            )}
          </>
        ) : (
          <div className="space-y-6">
            <div className="text-center">
              <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <MessageSquare className="text-green-600" size={32} />
              </div>
              <h3 className="text-lg font-bold">{t('verifyOtp')}</h3>
              <p className="text-gray-500 text-sm mt-1">{t('otpSent')} {tempRegData?.phone}</p>
            </div>
            
            <div className="flex justify-center gap-2">
              <div className="flex gap-4 text-gray-400 justify-center mb-4">
                 <Mail size={20} title="Email" />
                 <MessageSquare size={20} title="SMS" />
                 <Send size={20} title="Telegram" />
              </div>
            </div>

            <input 
              type="text" 
              inputMode="numeric"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              className="w-full text-center text-2xl tracking-widest font-bold bg-gray-50 border border-gray-200 p-4 rounded-xl outline-none focus:border-green-500" 
              placeholder="1 2 3 4"
              maxLength={4}
            />
            <p className="text-center text-xs text-gray-400">Mock Code: 1234</p>

            <button onClick={finalizeRegistration} className="w-full bg-green-600 text-white p-3 rounded-xl font-bold shadow-lg hover:bg-green-700 transition-colors">
              {t('verifyOtp')}
            </button>
            <button onClick={() => setOtpStep(false)} className="w-full text-gray-500 font-bold text-sm mt-2">
              {t('back')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const CustomerApp = ({ 
  t, user, lang, setLang, logout, 
  suppliers, filteredSuppliers, activeCategory, setActiveCategory, searchQuery, setSearchQuery, 
  view, setView, 
  cart, addToCart, removeFromCart, 
  activeOrders, placeOrder, updateOrderStatus,
  placeCustomDelivery, 
  handleUseCurrentLocation, 
  handleFileUpload, paymentScreenshot, 
  handleRateOrder, getStatusLabel,
  setSelectedSupplier,
  selectedSupplier,
  onPaymentUpload 
}) => {
  const totalCartPrice = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const [uploadingForOrderId, setUploadingForOrderId] = useState(null);

  // Function to handle payment upload for a specific order
  const handlePaymentUpload = (e) => {
    const file = e.target.files[0];
    if (file && uploadingForOrderId) {
      const reader = new FileReader();
      reader.onloadend = () => {
         onPaymentUpload(uploadingForOrderId, reader.result);
         setUploadingForOrderId(null);
      };
      reader.readAsDataURL(file);
    }
  };

  if (view === 'courier') {
    return (
      <div className="min-h-screen bg-gray-50 pb-24">
        <div className="bg-white p-5 shadow-sm sticky top-0 z-10 flex items-center gap-4">
          <button onClick={() => setView('home')}><ChevronLeft size={24} /></button>
          <h2 className="text-xl font-bold">{t('sendPackage')}</h2>
        </div>

        <form 
          className="p-5 space-y-4"
          onSubmit={(e) => { e.preventDefault(); placeCustomDelivery(new FormData(e.target)); }}
        >
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">{t('pickupLoc')}</label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <MapPin className="absolute left-3 top-3 text-gray-400" size={18} />
                <input name="pickup" required defaultValue={user.address} className="w-full bg-white border border-gray-200 p-3 pl-10 rounded-xl outline-none" />
              </div>
              <button type="button" onClick={handleUseCurrentLocation} className="bg-blue-50 text-blue-600 p-3 rounded-xl"><LocateFixed size={18} /></button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">{t('dropoffLoc')}</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-3 text-red-400" size={18} />
              <input name="dropoff" required placeholder="Where to?" className="w-full bg-white border border-gray-200 p-3 pl-10 rounded-xl outline-none" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">{t('receiverName')}</label>
              <input name="receiverName" required className="w-full bg-white border border-gray-200 p-3 rounded-xl outline-none" />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">{t('receiverPhone')}</label>
              <input name="receiverPhone" required type="tel" className="w-full bg-white border border-gray-200 p-3 rounded-xl outline-none" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">{t('packageDesc')}</label>
            <textarea name="description" required placeholder={t('docExample')} className="w-full bg-white border border-gray-200 p-3 rounded-xl outline-none" rows="3" />
          </div>

          <div className="bg-green-50 p-4 rounded-xl flex justify-between items-center">
            <span className="font-bold text-green-800">{t('estPrice')}</span>
            <span className="font-bold text-xl text-green-700">150 {t('currency')}</span>
          </div>

          <button className="w-full bg-black text-white py-4 rounded-xl font-bold text-lg shadow-lg active:scale-95 transition-transform">
            {t('bookCourier')}
          </button>
        </form>
      </div>
    );
  }

  if (view === 'account') {
    return (
      <div className="min-h-screen bg-gray-50 pb-24">
        <div className="bg-white p-5 shadow-sm sticky top-0 z-10 flex items-center justify-between">
          <h2 className="text-xl font-bold">{t('myAccount')}</h2>
          <button onClick={logout} className="text-red-500"><LogOut size={20}/></button>
        </div>

        <div className="p-5 space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center text-green-600 font-bold text-2xl">
              {user.name ? user.name.charAt(0) : 'U'}
            </div>
            <div>
              <h3 className="font-bold text-lg">{user.name}</h3>
              <p className="text-gray-500 text-sm">+251 {user.phone}</p>
              <span className="text-xs bg-gray-100 px-2 py-1 rounded text-gray-500 uppercase font-bold mt-1 inline-block">{user.role}</span>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-4 border-b border-gray-50 font-bold text-gray-700">{t('accountDetails')}</div>
            
            <div className="p-4 flex items-center gap-4 border-b border-gray-50">
              <div className="bg-blue-50 p-2 rounded-lg text-blue-500"><MapPin size={20} /></div>
              <div className="flex-1">
                <div className="text-xs text-gray-400 uppercase">{t('address')}</div>
                <div className="text-sm font-medium">{user.address || 'N/A'}</div>
              </div>
            </div>

            <div className="p-4 flex items-center gap-4">
              <div className="bg-purple-50 p-2 rounded-lg text-purple-500"><Globe size={20} /></div>
              <div className="flex-1">
                <div className="text-xs text-gray-400 uppercase">{t('language')}</div>
                <div className="text-sm font-medium">{lang === 'en' ? 'English' : 'ትግርኛ'}</div>
              </div>
              <button 
                onClick={() => setLang(l => l === 'en' ? 'ti' : 'en')}
                className="text-green-600 text-sm font-bold bg-green-50 px-3 py-1 rounded-lg"
              >
                {t('changeLang')}
              </button>
            </div>
          </div>
        </div>
        
        <div className="fixed bottom-0 w-full bg-white border-t border-gray-100 flex justify-around p-3 z-50 text-gray-400">
          <button onClick={() => setView('home')} className={`flex flex-col items-center gap-1 hover:text-green-600`}>
            <Store size={24} />
            <span className="text-[10px]">{t('home')}</span>
          </button>
          <button onClick={() => setView('tracking')} className={`flex flex-col items-center gap-1 hover:text-green-600`}>
            <ShoppingBag size={24} />
            <span className="text-[10px]">{t('activeOrders')}</span>
          </button>
          <button onClick={() => setView('history')} className={`flex flex-col items-center gap-1 hover:text-green-600`}>
            <History size={24} />
            <span className="text-[10px]">{t('pastOrders')}</span>
          </button>
          <button onClick={() => setView('account')} className={`text-green-600 flex flex-col items-center gap-1`}>
            <User size={24} />
            <span className="text-[10px]">{t('profile')}</span>
          </button>
        </div>
      </div>
    );
  }

  if (view === 'supplier') {
    return (
      <div className="min-h-screen bg-white pb-24">
        <div className="relative h-48 bg-gray-200">
          <img src={selectedSupplier.image} alt={selectedSupplier.name} className="w-full h-full object-cover" />
          <button onClick={() => setView('home')} className="absolute top-4 left-4 bg-white/90 p-2 rounded-full shadow-lg text-gray-800">
            <ChevronLeft size={24} />
          </button>
        </div>

        <div className="px-5 py-6 -mt-6 relative bg-white rounded-t-3xl border-b border-gray-100">
          <div className="flex justify-between items-start">
            <h2 className="text-2xl font-bold text-gray-900">{selectedSupplier.name}</h2>
            <div className="bg-green-100 text-green-700 px-2 py-1 rounded-lg text-sm font-bold flex items-center gap-1">
              <Star size={14} fill="currentColor" /> {selectedSupplier.rating}
            </div>
          </div>
          <div className="flex gap-4 mt-2 text-gray-500 text-sm">
            <span className="flex items-center gap-1"><Clock size={14}/> {selectedSupplier.time}</span>
            <span className="flex items-center gap-1"><Bike size={14}/> {selectedSupplier.deliveryFee} {t('currency')}</span>
            <span className="capitalize bg-gray-100 px-2 rounded">{selectedSupplier.category}</span>
          </div>
        </div>

        <div className="p-5 space-y-6">
          <h3 className="font-bold text-lg text-gray-800">{t('manageMenu')}</h3>
          {selectedSupplier.menu.length === 0 ? <p className="text-gray-400 italic">No items available.</p> : 
           selectedSupplier.menu.map(item => (
            <div key={item.id} className={`flex gap-4 border-b border-gray-50 pb-4 ${!item.available ? 'opacity-50 grayscale' : ''}`}>
               <img src={item.image || 'https://via.placeholder.com/80'} className="w-20 h-20 rounded-xl object-cover bg-gray-100" />
              <div className="flex-1">
                <div className="flex justify-between">
                  <h4 className="font-semibold text-gray-800">{lang === 'en' ? item.name_en : item.name_ti}</h4>
                  {!item.available && <span className="text-red-500 text-xs font-bold border border-red-200 px-2 py-0.5 rounded bg-red-50">{t('outOfStock')}</span>}
                </div>
                <p className="text-gray-500 text-sm mt-1 line-clamp-2">{lang === 'en' ? item.desc_en : item.desc_ti}</p>
                <div className="mt-2 font-medium text-green-700">{item.price} {t('currency')}</div>
              </div>
              <button 
                disabled={!item.available}
                onClick={() => addToCart(item, selectedSupplier)}
                className={`h-10 w-10 flex items-center justify-center rounded-lg self-end transition-colors ${item.available ? 'bg-green-50 text-green-600 hover:bg-green-600 hover:text-white' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
              >
                <Plus size={20} />
              </button>
            </div>
          ))}
        </div>

        {cart.length > 0 && (
          <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-100 shadow-xl z-20">
            <div className="max-w-md mx-auto flex items-center justify-between">
              <div>
                <div className="text-xs text-gray-500">{t('total')}</div>
                <div className="text-xl font-bold text-gray-900">{totalCartPrice} {t('currency')}</div>
              </div>
              <button 
                onClick={() => setView('cart')}
                className="bg-green-600 text-white px-8 py-3 rounded-xl font-semibold shadow-lg shadow-green-200"
              >
                {t('cart')} ({cart.length})
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (view === 'cart') {
    const delivery = cart.length > 0 ? (suppliers.find(r => r.id === cart[0].supplierId)?.deliveryFee || 0) : 0;
    return (
      <div className="min-h-screen bg-gray-50 pb-32">
        <div className="bg-white p-4 shadow-sm sticky top-0 z-10 flex items-center gap-4">
          <button onClick={() => setView('home')}><ChevronLeft size={24} /></button>
          <h2 className="text-lg font-bold">{t('cart')}</h2>
        </div>

        <div className="p-4 space-y-4">
          {cart.map(item => (
            <div key={item.id} className="bg-white p-4 rounded-xl shadow-sm flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="bg-green-50 w-8 h-8 rounded-full flex items-center justify-center text-green-700 font-bold text-sm">
                  {item.qty}x
                </div>
                <div>
                  <h4 className="font-semibold">{lang === 'en' ? item.name_en : item.name_ti}</h4>
                  <div className="text-sm text-gray-500">{item.price * item.qty} {t('currency')}</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => removeFromCart(item.id)} className="p-1 text-gray-400 hover:text-red-500"><Minus size={18} /></button>
                <button onClick={() => addToCart(item, {id: item.supplierId})} className="p-1 text-green-600"><Plus size={18} /></button>
              </div>
            </div>
          ))}

          {cart.length > 0 ? (
            <div className="bg-white p-4 rounded-xl shadow-sm space-y-2 mt-4">
               <div className="flex justify-between text-sm text-gray-600">
                <span>Subtotal</span>
                <span>{totalCartPrice} {t('currency')}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600">
                <span>{t('deliveryFee')}</span>
                <span>{delivery} {t('currency')}</span>
              </div>
              <div className="border-t pt-2 mt-2 flex justify-between font-bold text-lg">
                <span>{t('total')}</span>
                <span>{totalCartPrice + delivery} {t('currency')}</span>
              </div>
              
              <div className="bg-gray-50 p-3 rounded-lg flex items-center gap-3 text-sm mt-4">
                <MapPin className="text-gray-400" size={16} />
                <div>
                  <div className="font-semibold text-gray-700">Delivering to:</div>
                  <div className="text-gray-500">{user.address || 'Mekelle'}</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-20 text-gray-400 flex flex-col items-center gap-4">
               <ShoppingBag size={48} className="opacity-20" />
               {t('noOrders')}
            </div>
          )}
        </div>

        {cart.length > 0 && (
          <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-100">
            <button 
              onClick={placeOrder}
              className="w-full bg-black text-white py-4 rounded-xl font-bold text-lg shadow-lg active:scale-95 transition-transform"
            >
              {t('checkout')}
            </button>
          </div>
        )}
      </div>
    );
  }

  if (view === 'tracking' || view === 'history') {
    const isHistoryView = view === 'history';
    const activeList = activeOrders.filter(o => o.status !== 'completed');
    const historyList = activeOrders.filter(o => o.status === 'completed');
    const displayOrders = isHistoryView ? historyList : activeList;

    return (
      <div className="min-h-screen bg-gray-50 pb-20">
        <div className="bg-white p-4 shadow-sm flex items-center gap-4 sticky top-0 z-10">
          <button onClick={() => setView('home')}><ChevronLeft size={24} /></button>
          <h2 className="text-lg font-bold">{isHistoryView ? t('pastOrders') : t('activeOrders')}</h2>
        </div>

        <div className="flex bg-white border-b border-gray-100 px-4">
           <button onClick={() => setView('tracking')} className={`flex-1 py-3 text-sm font-semibold border-b-2 ${!isHistoryView ? 'border-green-600 text-green-600' : 'border-transparent text-gray-500'}`}>{t('activeOrders')} ({activeList.length})</button>
           <button onClick={() => setView('history')} className={`flex-1 py-3 text-sm font-semibold border-b-2 ${isHistoryView ? 'border-green-600 text-green-600' : 'border-transparent text-gray-500'}`}>{t('pastOrders')} ({historyList.length})</button>
        </div>
        
        <div className="p-4 space-y-4">
          {displayOrders.map(order => (
            <div key={order.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-bold text-lg">Order #{order.id}</h3>
                  <p className="text-sm text-gray-500">{order.supplierName} • {order.timestamp}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide
                  ${order.status === 'pending_availability' ? 'bg-yellow-100 text-yellow-700' : 
                    order.status === 'awaiting_payment' ? 'bg-orange-100 text-orange-700' :
                    order.status === 'completed' ? 'bg-gray-100 text-gray-600' :
                    'bg-green-100 text-green-700'}`}>
                  {getStatusLabel(order.status, order.supplierType)}
                </span>
              </div>
              
              {/* UPLOAD PAYMENT BUTTON for awaiting_payment orders */}
              {order.status === 'awaiting_payment' && (
                <div className="mt-3 mb-4">
                  <div className="relative">
                    <input 
                      type="file" 
                      accept="image/*"
                      onChange={handlePaymentUpload} // Uses closure scope
                      onClick={() => setUploadingForOrderId(order.id)} // Track which order
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    <button className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-blue-700">
                      <DollarSign size={18} /> {t('uploadPayment')}
                    </button>
                  </div>
                </div>
              )}

              {/* Map only for active orders in progress */}
              {!isHistoryView && ['driver_accepted', 'picked_up'].includes(order.status) && (
                <div className="h-32 bg-blue-50 rounded-lg mb-4 flex items-center justify-center border-2 border-blue-100 border-dashed text-blue-300 relative overflow-hidden group">
                  <div className="absolute inset-0 bg-[url('https://www.google.com/maps/d/thumbnail?mid=1vX6q1q1q1q1q1q1q1q1q1q1q1q1')] bg-cover opacity-20 group-hover:opacity-30 transition-opacity"></div>
                  <MapPin className="text-blue-500 animate-bounce relative z-10" size={32} />
                  <div className="absolute bottom-2 text-xs font-medium text-blue-500 bg-white/80 px-2 py-0.5 rounded-full z-10">Driver is near {user.address}</div>
                </div>
              )}

              <div className="space-y-2 border-t pt-3">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-sm">
                    <span className="text-gray-600">{item.qty}x {lang === 'en' ? item.name_en : item.name_ti}</span>
                    <span>{item.price * item.qty}</span>
                  </div>
                ))}
                <div className="flex justify-between font-bold pt-2 border-t border-gray-50 mt-2">
                  <span>{t('total')}</span>
                  <span>{order.total} {t('currency')}</span>
                </div>

                {isHistoryView && !order.rated && (
                  <button 
                    onClick={() => handleRateOrder(order)}
                    className="w-full mt-2 py-2.5 flex items-center justify-center gap-2 bg-yellow-50 text-yellow-700 rounded-lg font-bold text-sm hover:bg-yellow-100"
                  >
                    <Star size={16} /> {t('rateOrder')}
                  </button>
                )}
                {isHistoryView && order.rated && (
                  <div className="w-full mt-2 py-2 text-center text-gray-400 text-xs font-medium flex items-center justify-center gap-1">
                    <CheckCircle size={12} /> Rated
                  </div>
                )}
              </div>
            </div>
          ))}
          {displayOrders.length === 0 && (
            <div className="text-center py-20 text-gray-400 flex flex-col items-center gap-4">
               {isHistoryView ? <History size={48} className="opacity-20" /> : <ShoppingBag size={48} className="opacity-20" />}
               {isHistoryView ? t('noHistory') : t('noOrders')}
            </div>
          )}
        </div>

        <div className="fixed bottom-0 w-full bg-white border-t border-gray-100 flex justify-around p-3 z-50 text-gray-400">
          <button onClick={() => setView('home')} className={`${view === 'home' ? 'text-green-600' : ''} flex flex-col items-center gap-1 hover:text-green-600`}>
            <Store size={24} />
            <span className="text-[10px]">{t('home')}</span>
          </button>
          <button onClick={() => setView('tracking')} className={`${view === 'tracking' ? 'text-green-600' : ''} flex flex-col items-center gap-1 hover:text-green-600`}>
             <div className="relative">
                <ShoppingBag size={24} />
                {activeOrders.filter(o => o.status !== 'completed').length > 0 && <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white"></span>}
             </div>
            <span className="text-[10px]">{t('activeOrders')}</span>
          </button>
          <button onClick={() => setView('history')} className={`${view === 'history' ? 'text-green-600' : ''} flex flex-col items-center gap-1 hover:text-green-600`}>
            <History size={24} />
            <span className="text-[10px]">{t('pastOrders')}</span>
          </button>
          <button onClick={() => setView('account')} className={`flex flex-col items-center gap-1 hover:text-green-600`}>
            <User size={24} />
            <span className="text-[10px]">{t('profile')}</span>
          </button>
        </div>
      </div>
    );
  }

  // HOME VIEW
  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="bg-white p-5 pb-2">
        <div className="flex justify-between items-center mb-4">
          <div>
            <div className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Delivering to</div>
            <div className="flex items-center gap-1 font-bold text-green-700 truncate max-w-[200px]">
              {user.address || 'Mekelle'} <MapPin size={16} />
            </div>
          </div>
          <button onClick={() => setView('account')} className="p-2 bg-gray-100 rounded-full flex items-center gap-2 px-3 hover:bg-gray-200">
            <span className="text-xs font-bold text-gray-600">{user.name}</span>
            <User size={20} className="text-gray-600" />
          </button>
        </div>
        
        <div className="relative">
          <Search className="absolute left-3 top-3 text-gray-400" size={20} />
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('searchPlaceholder')}
            className="w-full bg-gray-100 p-3 pl-10 rounded-xl outline-none focus:ring-2 focus:ring-green-500/20 transition-all"
          />
        </div>
      </div>

      {/* COURIER BANNER */}
      <div className="px-5 mt-4">
        <button 
          onClick={() => setView('courier')}
          className="w-full bg-blue-600 text-white p-4 rounded-2xl flex items-center justify-between shadow-lg shadow-blue-200 active:scale-95 transition-transform"
        >
          <div className="flex items-center gap-4">
            <div className="bg-white/20 p-2 rounded-xl">
              <Send size={24} />
            </div>
            <div className="text-left">
              <h3 className="font-bold">{t('sendPackage')}</h3>
              <p className="text-blue-100 text-xs">{t('docExample')}</p>
            </div>
          </div>
          <ChevronRight size={20} />
        </button>
      </div>

      <div className="py-4">
        <div className="grid grid-cols-4 gap-4 px-4">
          {CATEGORIES.map(cat => (
            <button 
              key={cat.id} 
              onClick={() => setActiveCategory(cat.id)}
              className={`flex flex-col items-center gap-2 transition-all ${activeCategory === cat.id ? 'scale-105' : 'opacity-80'}`}
            >
              <div className={`w-14 h-14 rounded-2xl shadow-sm flex items-center justify-center border ${activeCategory === cat.id ? 'bg-green-600 border-green-600 text-white' : 'bg-white border-gray-100 text-gray-700'}`}>
                {cat.icon}
              </div>
              <span className={`text-[10px] font-bold text-center leading-tight ${activeCategory === cat.id ? 'text-green-700' : 'text-gray-600'}`}>
                {lang === 'en' ? cat.label_en : cat.label_ti}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="px-5 space-y-6">
        <h3 className="font-bold text-lg text-gray-800">{t('popular')}</h3>
        {filteredSuppliers.length > 0 ? (
          filteredSuppliers.map(sup => (
            <div 
              key={sup.id} 
              onClick={() => { 
                setSelectedSupplier(sup); 
                setView('supplier'); 
              }}
              className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100 active:scale-[0.98] transition-transform cursor-pointer group"
            >
              <div className="h-40 relative overflow-hidden">
                <img src={sup.image} alt={sup.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute bottom-3 right-3 bg-white px-2 py-1 rounded-lg text-xs font-bold shadow-sm">
                  {sup.time}
                </div>
                <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg text-xs font-bold shadow-sm capitalize">
                  {sup.category}
                </div>
              </div>
              <div className="p-4">
                <div className="flex justify-between items-start">
                  <h4 className="font-bold text-lg">{sup.name}</h4>
                  <div className="bg-green-100 text-green-700 px-1.5 py-0.5 rounded text-xs font-bold flex items-center gap-1">
                    {sup.rating} <Star size={10} fill="currentColor" />
                  </div>
                </div>
                <div className="text-sm text-gray-500 mt-1 flex gap-3">
                  <span>{t('deliveryFee')}: {sup.deliveryFee} {t('currency')}</span>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="py-10 text-center text-gray-400">
             <AlertCircle className="mx-auto mb-2 opacity-50" size={32} />
             <p>{t('noResults')}</p>
          </div>
        )}
      </div>

      <div className="fixed bottom-0 w-full bg-white border-t border-gray-100 flex justify-around p-3 z-50 text-gray-400">
        <button onClick={() => setView('home')} className={`${view === 'home' ? 'text-green-600' : ''} flex flex-col items-center gap-1 hover:text-green-600`}>
          <Store size={24} />
          <span className="text-[10px]">{t('home')}</span>
        </button>
        <button onClick={() => setView('tracking')} className={`${view === 'tracking' ? 'text-green-600' : ''} flex flex-col items-center gap-1 hover:text-green-600`}>
           <div className="relative">
              <ShoppingBag size={24} />
              {activeOrders.filter(o => o.status !== 'completed').length > 0 && <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full border-2 border-white"></span>}
           </div>
          <span className="text-[10px]">{t('activeOrders')}</span>
        </button>
        <button onClick={() => setView('history')} className={`${view === 'history' ? 'text-green-600' : ''} flex flex-col items-center gap-1 hover:text-green-600`}>
          <History size={24} />
          <span className="text-[10px]">{t('pastOrders')}</span>
        </button>
        <button onClick={() => setView('account')} className={`flex flex-col items-center gap-1 hover:text-green-600`}>
          <User size={24} />
          <span className="text-[10px]">{t('profile')}</span>
        </button>
      </div>
    </div>
  );
};

const SupplierApp = ({
  t, user, lang, setLang, logout, 
  suppliers, activeOrders, updateOrderStatus, 
  saveProduct, deleteProduct, toggleItemAvailability,
  getStatusLabel
}) => {
  const [supplierTab, setSupplierTab] = useState('requests'); 
  const [isEditingItem, setIsEditingItem] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [viewingReceipt, setViewingReceipt] = useState(null); 
  const [productImage, setProductImage] = useState(null); 

  const myId = user.supplierId || 1;
  const mySupplier = suppliers.find(s => s.id === myId) || suppliers[0];
  
  // Categorize orders - Ensure filtering by supplier ID to avoid cross-user data leak
  const availabilityRequests = activeOrders.filter(o => o.status === 'pending_availability' && (o.supplierId === myId || o.supplierType === 'courier'));
  const paymentReviews = activeOrders.filter(o => o.status === 'payment_review' && (o.supplierId === myId || o.supplierType === 'courier'));
  const processingOrders = activeOrders.filter(o => o.status === 'cooking' && (o.supplierId === myId || o.supplierType === 'courier'));

  useEffect(() => {
    if (editingProduct) {
      setProductImage(editingProduct.image);
    } else {
      setProductImage(null);
    }
  }, [editingProduct]);

  const handleProductImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProductImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleProductSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const product = Object.fromEntries(formData.entries());
    
    saveProduct(myId, {
      id: editingProduct ? editingProduct.id : Date.now(),
      name_en: product.name_en,
      name_ti: product.name_ti,
      price: Number(product.price),
      desc_en: product.desc_en,
      desc_ti: product.desc_en, 
      image: productImage || 'https://via.placeholder.com/200', 
      available: true
    });
    setIsEditingItem(false);
    setEditingProduct(null);
    setProductImage(null);
  };

  if (viewingReceipt) {
    const order = paymentReviews.find(o => o.id === viewingReceipt);
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick={() => setViewingReceipt(null)}>
        <div className="bg-white rounded-xl overflow-hidden max-w-sm w-full" onClick={e => e.stopPropagation()}>
           <img src={order?.paymentImage} className="w-full h-auto max-h-[70vh] object-contain bg-gray-100" />
           <div className="p-4">
             <div className="font-bold text-lg mb-2">Order #{order?.id} Payment</div>
             <div className="flex gap-2">
               <button onClick={() => { updateOrderStatus(order.id, 'cooking'); setViewingReceipt(null); }} className="flex-1 bg-green-600 text-white py-3 rounded-lg font-bold">{t('verifyPayment')}</button>
               <button onClick={() => setViewingReceipt(null)} className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-lg font-bold">Close</button>
             </div>
           </div>
        </div>
      </div>
    );
  }

  if (isEditingItem) {
    // ... (Keep existing product editing UI - same as before)
    return (
      <div className="min-h-screen bg-white p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">{editingProduct ? t('editItem') : t('addItem')}</h2>
          <button onClick={() => { setIsEditingItem(false); setEditingProduct(null); }} className="text-gray-500"><XCircle /></button>
        </div>
        <form onSubmit={handleProductSubmit} className="space-y-4">
           {/* ... Input fields (name, price, etc.) ... */}
           <div>
             <label className="block text-sm font-medium mb-1">{t('prodNameEn')}</label>
             <input name="name_en" required defaultValue={editingProduct?.name_en} className="w-full bg-gray-50 p-3 rounded-lg border border-gray-200" />
           </div>
           
           <div>
             <label className="block text-sm font-medium mb-1">{t('prodNameTi')}</label>
             <input name="name_ti" required defaultValue={editingProduct?.name_ti} className="w-full bg-gray-50 p-3 rounded-lg border border-gray-200" />
           </div>

           <div>
             <label className="block text-sm font-medium mb-1">{t('prodPrice')}</label>
             <input name="price" type="number" required defaultValue={editingProduct?.price} className="w-full bg-gray-50 p-3 rounded-lg border border-gray-200" />
           </div>
           
           <div>
             <label className="block text-sm font-medium mb-1">{t('prodDesc')}</label>
             <textarea name="desc_en" required defaultValue={editingProduct?.desc_en} className="w-full bg-gray-50 p-3 rounded-lg border border-gray-200" rows="3" />
           </div>
           
           {/* PRODUCT IMAGE UPLOAD */}
           <div>
               <label className="block text-sm font-medium mb-1">{t('prodImg')}</label>
               <div className="relative h-40 w-full border-2 border-dashed border-gray-300 rounded-xl overflow-hidden flex items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors group">
                  <input 
                    type="file" 
                    accept="image/*"
                    onChange={handleProductImageUpload}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  />
                  {productImage ? (
                    <>
                      <img src={productImage} alt="Product Preview" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity">
                        <Camera size={24} />
                      </div>
                    </>
                  ) : (
                    <div className="text-gray-400 text-center text-xs flex flex-col items-center gap-1">
                      <Camera size={24} />
                      <span>{t('uploadClick')}</span>
                    </div>
                  )}
               </div>
             </div>

           <div className="flex gap-3 pt-4">
             <button type="button" onClick={() => { setIsEditingItem(false); setEditingProduct(null); }} className="flex-1 py-3 bg-gray-100 rounded-xl font-bold text-gray-600">{t('cancel')}</button>
             <button type="submit" className="flex-1 py-3 bg-green-600 text-white rounded-xl font-bold shadow-lg">{t('save')}</button>
           </div>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="bg-white p-4 shadow-sm flex justify-between items-center sticky top-0 z-10">
        <div className="flex items-center gap-2">
           <Store className="text-orange-600" />
           <div>
             <h2 className="font-bold text-lg text-gray-800">{mySupplier.name}</h2>
             <div className="text-xs text-gray-500 capitalize">{mySupplier.category}</div>
           </div>
        </div>
        <button onClick={logout}><XCircle className="text-gray-400" /></button>
      </div>

      <div className="flex bg-white border-b border-gray-100">
         <button onClick={() => setSupplierTab('requests')} className={`flex-1 py-3 text-sm font-semibold border-b-2 ${supplierTab === 'requests' ? 'border-orange-500 text-orange-600' : 'border-transparent text-gray-500'}`}>{t('newOrders')} ({availabilityRequests.length})</button>
         <button onClick={() => setSupplierTab('payments')} className={`flex-1 py-3 text-sm font-semibold border-b-2 ${supplierTab === 'payments' ? 'border-orange-500 text-orange-600' : 'border-transparent text-gray-500'}`}>{t('payments')} ({paymentReviews.length})</button>
         <button onClick={() => setSupplierTab('menu')} className={`flex-1 py-3 text-sm font-semibold border-b-2 ${supplierTab === 'menu' ? 'border-orange-500 text-orange-600' : 'border-transparent text-gray-500'}`}>{t('manageMenu')}</button>
      </div>

      <div className="p-4 space-y-6">
        {supplierTab === 'requests' && (
            <div>
              <h3 className="text-gray-500 font-bold mb-3 uppercase text-xs tracking-wider flex items-center gap-2">
                <AlertCircle size={14} /> Availability Check
              </h3>
              {availabilityRequests.length === 0 ? <p className="text-gray-400 italic text-sm text-center py-4">{t('noOrders')}</p> : 
                availabilityRequests.map(order => (
                  <div key={order.id} className="bg-white p-4 rounded-xl shadow-sm mb-3 border-l-4 border-yellow-500">
                    <div className="flex justify-between mb-2">
                      <span className="font-bold text-lg">#{order.id}</span>
                      <span className="text-gray-500 text-sm">{order.timestamp}</span>
                    </div>
                    <div className="text-xs text-gray-500 mb-2 flex items-center gap-1">
                      <User size={12} /> {order.customerLocation}
                    </div>
                    <div className="space-y-1 mb-4 bg-gray-50 p-2 rounded-lg">
                      {order.items.map((i, idx) => (
                        <div key={idx} className="text-sm text-gray-700 flex justify-between">
                          <span>{i.qty}x {lang === 'en' ? i.name_en : i.name_ti}</span>
                          <span className="font-mono text-xs">{i.price * i.qty}</span>
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => updateOrderStatus(order.id, 'awaiting_payment')} className="flex-1 bg-green-600 text-white py-3 rounded-xl font-medium text-sm hover:bg-green-700">{t('accept')}</button>
                      <button className="px-4 py-3 border border-red-200 text-red-600 rounded-xl font-medium text-sm hover:bg-red-50">{t('reject')}</button>
                    </div>
                  </div>
                ))
              }
            </div>
        )}

        {supplierTab === 'payments' && (
            <div>
              <h3 className="text-gray-500 font-bold mb-3 uppercase text-xs tracking-wider flex items-center gap-2">
                <DollarSign size={14} /> Verify Payments
              </h3>
              {paymentReviews.length === 0 ? <p className="text-gray-400 italic text-sm text-center py-4">{t('noOrders')}</p> : 
                paymentReviews.map(order => (
                  <div key={order.id} className="bg-white p-4 rounded-xl shadow-sm mb-3 border-l-4 border-blue-500">
                    <div className="flex justify-between mb-2">
                      <span className="font-bold text-lg">#{order.id}</span>
                      <span className="text-gray-500 text-sm">{order.timestamp}</span>
                    </div>
                    <button 
                      onClick={() => setViewingReceipt(order.id)}
                      className="w-full mb-3 py-2 bg-blue-50 text-blue-600 rounded-lg text-sm font-bold flex items-center justify-center gap-2 hover:bg-blue-100"
                    >
                      <ImageIcon size={16} /> {t('viewReceipt')}
                    </button>
                    <div className="text-center text-xs text-gray-500">Total: {order.total} {t('currency')}</div>
                  </div>
                ))
              }
              
              <h3 className="text-gray-500 font-bold mb-3 mt-6 uppercase text-xs tracking-wider flex items-center gap-2">
                <Utensils size={14} /> Processing
              </h3>
              {processingOrders.map(order => (
                  <div key={order.id} className="bg-white p-4 rounded-xl shadow-sm mb-3 border-l-4 border-green-500 opacity-90">
                    <div className="flex justify-between">
                      <span className="font-bold">#{order.id}</span>
                      <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-xs font-bold animate-pulse">{getStatusLabel('cooking', mySupplier.category)}...</span>
                    </div>
                    <button onClick={() => updateOrderStatus(order.id, 'ready_for_pickup')} className="mt-3 w-full border-2 border-blue-100 text-blue-600 py-2 rounded-xl text-sm font-bold hover:bg-blue-50">Ready for Pickup</button>
                  </div>
                ))
              }
            </div>
        )}

        {supplierTab === 'menu' && (
          <div className="space-y-4">
            <button 
              onClick={() => { setEditingProduct(null); setIsEditingItem(true); }}
              className="w-full py-4 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 font-bold flex items-center justify-center gap-2 hover:bg-gray-50"
            >
              <Plus /> {t('addItem')}
            </button>
            
            {mySupplier.menu.map(item => (
              <div key={item.id} className="bg-white p-3 rounded-xl shadow-sm flex items-start gap-3">
                <img src={item.image || 'https://via.placeholder.com/80'} className="w-20 h-20 rounded-lg object-cover bg-gray-100" />
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <h4 className="font-semibold text-gray-800">{lang === 'en' ? item.name_en : item.name_ti}</h4>
                    <div className="flex gap-1">
                      <button onClick={() => { setEditingProduct(item); setIsEditingItem(true); }} className="p-1.5 bg-gray-100 text-blue-600 rounded-lg"><Edit size={16}/></button>
                      <button onClick={() => deleteProduct(myId, item.id)} className="p-1.5 bg-red-50 text-red-600 rounded-lg"><Trash size={16}/></button>
                    </div>
                  </div>
                  <p className="text-sm text-gray-500">{item.price} {t('currency')}</p>
                  <button 
                    onClick={() => toggleItemAvailability(myId, item.id)}
                    className={`mt-2 px-3 py-1 rounded-md text-xs font-bold ${item.available ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}
                  >
                    {item.available ? t('inStock') : t('outOfStock')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const DriverApp = ({
  t, user, lang, setLang, logout, 
  activeOrders, updateOrderStatus,
  getStatusLabel, showNotification
}) => {
  const [driverTab, setDriverTab] = useState('available'); 
  const [driverOnline, setDriverOnline] = useState(true);
  
  // Separate jobs
  const availableJobs = activeOrders.filter(o => o.status === 'ready_for_pickup');
  const myJobs = activeOrders.filter(o => (o.status === 'driver_accepted' || o.status === 'picked_up') && o.driverId === user.driverId); // Correctly filter by driver ID
  
  // Check if driver has any active job
  const hasActiveJob = myJobs.length > 0;

  // Calculate simulated earnings
  const earnings = activeOrders
    .filter(o => o.status === 'completed' && o.driverId === user.driverId)
    .reduce((sum, o) => sum + 25 + (o.deliveryFee * 0.8), 0); // Base pay + portion of fee

  const activeList = driverTab === 'available' ? availableJobs : myJobs;

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100">
      <div className="bg-gray-800 p-4 shadow-sm flex justify-between items-center sticky top-0 z-10">
        <div className="flex items-center gap-3">
           <div className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center font-bold text-blue-400 border border-gray-600">
             {user.name ? user.name.charAt(0) : 'D'}
           </div>
           <div>
              <h2 className="font-bold text-lg text-blue-400">{t('driverDash')}</h2>
              <div className="flex flex-col">
                 <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-400 uppercase">{user.vehicle} • {user.license}</span>
                 </div>
                 <div className="flex items-center gap-1 mt-0.5">
                    <FileText size={10} className="text-blue-500"/>
                    <span className="text-[10px] text-blue-400 font-mono">ID: {user.driverId}</span>
                 </div>
              </div>
           </div>
        </div>
        <button onClick={logout}><XCircle className="text-gray-500" /></button>
      </div>

      {/* Driver Tabs */}
      <div className="flex bg-gray-800 border-b border-gray-700 mb-4">
         <button onClick={() => setDriverTab('available')} className={`flex-1 py-3 text-sm font-semibold border-b-2 ${driverTab === 'available' ? 'border-blue-500 text-blue-400' : 'border-transparent text-gray-500'}`}>{t('availableJobs')} ({availableJobs.length})</button>
         <button onClick={() => setDriverTab('active')} className={`flex-1 py-3 text-sm font-semibold border-b-2 ${driverTab === 'active' ? 'border-blue-500 text-blue-400' : 'border-transparent text-gray-500'}`}>{t('myJobs')} ({myJobs.length})</button>
      </div>

      <div className="px-4 pb-4">
         {/* Online Toggle & Earnings */}
         {driverTab === 'available' && (
           <div className="grid grid-cols-2 gap-3 mb-6">
              <div onClick={() => setDriverOnline(!driverOnline)} className={`cursor-pointer rounded-xl p-4 border transition-all ${driverOnline ? 'bg-green-500/10 border-green-500/30' : 'bg-red-500/10 border-red-500/30'}`}>
                <div className="flex items-center gap-2 mb-1">
                  <div className={`w-2 h-2 rounded-full ${driverOnline ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
                  <span className={`text-xs font-bold ${driverOnline ? 'text-green-400' : 'text-red-400'}`}>{driverOnline ? t('online') : t('offline')}</span>
                </div>
                <div className="text-sm text-gray-400">{driverOnline ? t('goOffline') : t('goOnline')}</div>
              </div>

              <div className="bg-gray-800 rounded-xl p-4 border border-gray-700">
                <div className="flex items-center gap-2 mb-1 text-yellow-500">
                  <TrendingUp size={14} />
                  <span className="text-xs font-bold">{t('earnings')}</span>
                </div>
                <div className="text-xl font-bold text-white">{earnings.toFixed(0)} {t('currency')}</div>
              </div>
            </div>
         )}

        {activeList.length === 0 ? 
          <div className="text-center py-10 opacity-30 flex flex-col items-center">
            <Box size={48} className="mb-4 text-gray-600" />
            <p>{t('noOrders')}</p>
          </div> 
        : 
          activeList.map(order => (
            <div key={order.id} className="bg-gray-800 p-5 rounded-2xl border border-gray-700 animate-in slide-in-from-bottom-4 mb-4">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <div className="text-2xl font-bold text-white">{(25 + order.deliveryFee).toFixed(0)} {t('currency')}</div>
                  <div className="text-xs text-gray-400 flex items-center gap-1"><Store size={10} /> {order.supplierType}</div>
                </div>
                <div className="bg-blue-500/20 p-2 rounded-lg">
                  <Navigation className="text-blue-400" size={20} />
                </div>
              </div>

              <div className="space-y-4 relative">
                <div className="absolute left-[7px] top-2 bottom-6 w-0.5 bg-gray-600"></div>

                <div className="flex items-start gap-4">
                  <div className="w-4 h-4 rounded-full bg-blue-500 mt-1 relative z-10 ring-4 ring-gray-800"></div>
                  <div>
                    <div className="text-sm text-gray-400">{t('pickUp')}</div>
                    <div className="font-semibold">{order.supplierName || "Store"}</div>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-4 h-4 rounded-full bg-green-500 mt-1 relative z-10 ring-4 ring-gray-800"></div>
                  <div>
                    <div className="text-sm text-gray-400">Drop off</div>
                    <div className="font-semibold">{order.customerLocation}</div>
                  </div>
                </div>
              </div>
              
              {/* ACTION BUTTONS BASED ON STATUS */}
              {order.status === 'ready_for_pickup' && (
                 <button 
                  onClick={() => {
                      if (hasActiveJob) {
                          showNotification(t('finishJobFirst'), 'error');
                          return;
                      }
                      updateOrderStatus(order.id, 'driver_accepted', { driverId: user.driverId });
                  }}
                  disabled={hasActiveJob}
                  className={`w-full mt-6 py-3 rounded-xl font-bold transition-colors shadow-lg ${hasActiveJob ? 'bg-gray-700 text-gray-500 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-900/20'}`}
                >
                  {hasActiveJob ? t('finishJobFirst') : t('acceptJob')}
                </button>
              )}

              {order.status === 'driver_accepted' && (
                 <button 
                  onClick={() => updateOrderStatus(order.id, 'picked_up')}
                  className="w-full mt-6 bg-orange-600 hover:bg-orange-500 text-white py-3 rounded-xl font-bold transition-colors shadow-lg"
                >
                  {t('confirmPickup')}
                </button>
              )}

              {order.status === 'picked_up' && (
                <button 
                  onClick={() => updateOrderStatus(order.id, 'completed')}
                  className="w-full mt-6 bg-green-600 hover:bg-green-500 text-white py-3 rounded-xl font-bold transition-colors shadow-lg shadow-green-900/20"
                >
                  {t('completeDelivery')}
                </button>
              )}
            </div>
          ))
        }
      </div>
    </div>
  );
};

export default function EfoyApp() {
  const [lang, setLang] = useState('en');
  const [user, setUser] = useState(null); 
  const [view, setView] = useState('home'); 

  const [suppliers, setSuppliers] = useState(INITIAL_SUPPLIERS);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [cart, setCart] = useState([]);
  const [paymentScreenshot, setPaymentScreenshot] = useState(null);
  const [activeOrders, setActiveOrders] = useState([]);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [notifications, setNotifications] = useState([]);

  // Rating Modal State
  const [ratingOrder, setRatingOrder] = useState(null);

  const t = (key) => TRANSLATIONS[lang][key] || key;

  // --- INITIAL LOAD ---
  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('efoy_current_user');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (e) {
      console.error("Auth load error", e);
    }
  }, []);

  // --- NOTIFICATION SYSTEM ---
  const showNotification = (message, type = 'success') => {
    const id = Date.now();
    setNotifications(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 3000);
  };

  // --- LOCATION HELPER ---
  const handleUseCurrentLocation = (e) => {
    e.preventDefault();
    if (!navigator.geolocation) {
      showNotification("Geolocation not supported", 'error');
      return;
    }
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const mockAddress = `Mekelle, Lat:${latitude.toFixed(2)}, Lon:${longitude.toFixed(2)}`;
        
        // Hack for inputs
        const addressInput = document.querySelector('input[name="address"]');
        const pickupInput = document.querySelector('input[name="pickup"]'); 
        
        if (addressInput) {
          addressInput.value = mockAddress;
          const event = new Event('input', { bubbles: true });
          addressInput.dispatchEvent(event);
        }
        if (pickupInput) {
           pickupInput.value = mockAddress;
        }
        
        showNotification(t('locFetched'));
      },
      (error) => {
        showNotification(t('locPermDenied'), 'error');
      }
    );
  };

  // --- AUTH ACTIONS ---

  const handleLogin = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const { phone, password } = Object.fromEntries(formData.entries());

    const allUsers = JSON.parse(localStorage.getItem('efoy_users') || '[]');
    const foundUser = allUsers.find(u => u.phone === phone && u.password === password);

    if (foundUser) {
      setUser(foundUser);
      localStorage.setItem('efoy_current_user', JSON.stringify(foundUser));
      showNotification(`${t('welcome')}, ${foundUser.name}!`);
    } else {
      showNotification(t('authError'), 'error');
    }
  };

  const handleRegistration = (data) => {
    const allUsers = JSON.parse(localStorage.getItem('efoy_users') || '[]');
    if (allUsers.some(u => u.phone === data.phone)) {
      showNotification(t('userExists'), 'error');
      return;
    }

    const newUser = { ...data, id: Date.now() };
    
    if (data.role === 'supplier') {
      newUser.supplierId = Math.floor(Math.random() * 10000);
      const newSupplier = {
        id: newUser.supplierId,
        name: data.supplierName,
        rating: 5.0,
        reviewCount: 0,
        time: '20-40 min',
        deliveryFee: 15,
        category: data.supplierType,
        image: data.businessImage || 'https://images.unsplash.com/photo-1556910103-1c02745a30bf?auto=format&fit=crop&q=80&w=800',
        menu: [] 
      };
      setSuppliers(prev => [...prev, newSupplier]);
    }

    // ADDED DRIVER ID LOGIC
    if (data.role === 'driver') {
        newUser.driverId = Math.floor(Math.random() * 10000);
    }

    allUsers.push(newUser);
    localStorage.setItem('efoy_users', JSON.stringify(allUsers));
    localStorage.setItem('efoy_current_user', JSON.stringify(newUser));
    setUser(newUser);
    showNotification(`${t('welcome')}, ${newUser.name}!`);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('efoy_current_user');
    setView('home');
    setCart([]);
  };

  // --- APP ACTIONS ---

  const addToCart = (item, supplier) => {
    if (!item.available) return;

    if (cart.length > 0 && cart[0].supplierId !== supplier.id) {
      if (!window.confirm(lang === 'en' ? "Start new basket? This will clear your current cart." : "ሓዲሽ ዘንቢል ክጅምር?")) {
        return;
      }
      setCart([]);
      setPaymentScreenshot(null);
    }

    setCart(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i => i.id === item.id ? { ...i, qty: i.qty + 1 } : i);
      }
      return [...prev, { ...item, qty: 1, supplierId: supplier.id, supplierName: supplier.name, supplierType: supplier.category }];
    });
    
    showNotification(t('itemAdded'));
  };

  const removeFromCart = (itemId) => {
    setCart(prev => prev.reduce((acc, item) => {
      if (item.id === itemId) {
        if (item.qty > 1) return [...acc, { ...item, qty: item.qty - 1 }];
        return acc;
      }
      return [...acc, item];
    }, []));
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPaymentScreenshot(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const placeOrder = () => {
    if (cart.length === 0) return;
    
    const currentSup = suppliers.find(r => r.id === cart[0].supplierId);
    const deliveryCost = currentSup ? currentSup.deliveryFee : 0;
    
    const newOrder = {
      id: Math.floor(Math.random() * 10000),
      items: cart,
      subtotal: cart.reduce((sum, i) => sum + (i.price * i.qty), 0),
      deliveryFee: deliveryCost,
      total: cart.reduce((sum, i) => sum + (i.price * i.qty), 0) + deliveryCost,
      status: 'pending_availability', 
      supplierId: cart[0].supplierId,
      supplierName: cart[0].supplierName,
      supplierType: cart[0].supplierType,
      customerLocation: user.address || 'Mekelle, Kebelle 16',
      timestamp: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
      rated: false,
      userId: user.id 
    };
    setActiveOrders(prev => [...prev, newOrder]);
    setCart([]);
    setView('tracking');
    showNotification(t('orderPlaced'), 'success');
  };
  
  const handlePaymentUploadForOrder = (orderId, imageData) => {
    setActiveOrders(prev => prev.map(o => o.id === orderId ? { ...o, paymentImage: imageData, status: 'payment_review' } : o));
    showNotification(t('paymentUploaded'), 'success');
  };

  const placeCustomDelivery = (formData) => {
    const newOrder = {
      id: Math.floor(Math.random() * 10000),
      isCourier: true,
      items: [{ name_en: formData.get('description'), qty: 1, price: 0 }],
      total: 150, 
      deliveryFee: 150,
      status: 'ready_for_pickup', // Modified as requested: Courier jobs start ready
      supplierName: 'Custom Courier', 
      supplierType: 'courier',
      pickupLocation: formData.get('pickup'),
      customerLocation: formData.get('dropoff'),
      receiverPhone: formData.get('receiverPhone'),
      timestamp: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
      rated: false,
      userId: user.id 
    };
    
    setActiveOrders(prev => [...prev, newOrder]);
    setView('tracking');
    showNotification('Courier requested!', 'success');
  };

  const updateOrderStatus = (orderId, status, extraData = {}) => {
    setActiveOrders(prev => prev.map(o => o.id === orderId ? { ...o, status, ...extraData } : o));
    
    if (status === 'awaiting_payment') showNotification(`Availability Confirmed`, 'success');
    if (status === 'cooking') showNotification(`Payment Verified & Processing`, 'success');
    if (status === 'ready_for_pickup') showNotification(`Order ready for driver`, 'success');
    if (status === 'driver_accepted') showNotification(`Job Accepted`, 'success');
    if (status === 'picked_up') showNotification(`Order Picked Up`, 'success');
    if (status === 'completed') showNotification(`Order Delivered!`, 'success');
  };

  const handleRateOrder = (order) => {
    setRatingOrder({ ...order, storeRating: 0, driverRating: 0 });
  };

  const submitRating = () => {
    if (!ratingOrder) return;
    
    if (!ratingOrder.isCourier) {
      setSuppliers(prev => prev.map(s => {
        if (s.id === ratingOrder.supplierId) {
          const totalScore = (s.rating * s.reviewCount) + ratingOrder.storeRating;
          const newCount = s.reviewCount + 1;
          return { ...s, rating: Number((totalScore / newCount).toFixed(1)), reviewCount: newCount };
        }
        return s;
      }));
    }

    setActiveOrders(prev => prev.map(o => o.id === ratingOrder.id ? { ...o, rated: true } : o));
    
    setRatingOrder(null);
    showNotification(t('ratingThanks'), 'success');
  };

  const saveProduct = (supplierId, product) => {
    setSuppliers(prev => prev.map(s => {
      if (s.id === supplierId) {
        const exists = s.menu.find(m => m.id === product.id);
        let newMenu;
        if (exists) {
          newMenu = s.menu.map(m => m.id === product.id ? { ...m, ...product } : m);
        } else {
          newMenu = [...s.menu, { ...product, id: Date.now(), available: true }];
        }
        return { ...s, menu: newMenu };
      }
      return s;
    }));
    showNotification('Product saved!');
  };

  const deleteProduct = (supplierId, productId) => {
    if(!window.confirm("Delete this item?")) return;
    setSuppliers(prev => prev.map(s => {
      if (s.id === supplierId) {
        return { ...s, menu: s.menu.filter(m => m.id !== productId) };
      }
      return s;
    }));
  };

  const toggleItemAvailability = (supplierId, itemId) => {
    setSuppliers(prev => prev.map(rest => {
      if (rest.id === supplierId) {
        return {
          ...rest,
          menu: rest.menu.map(item => 
            item.id === itemId ? { ...item, available: !item.available } : item
          )
        };
      }
      return rest;
    }));
  };

  const getStatusLabel = (status, type = 'restaurant') => {
    if (status === 'pending') return t('status_pending');
    if (status === 'pending_availability') return t('status_pending_availability');
    if (status === 'awaiting_payment') return t('status_awaiting_payment');
    if (status === 'payment_review') return t('status_payment_review');
    if (status === 'ready_for_pickup') return t('status_ready_for_pickup');
    if (status === 'driver_accepted') return t('status_driver_accepted');
    if (status === 'picked_up') return t('status_picked_up');
    if (status === 'completed') return t('status_completed');
    
    if (status === 'cooking') {
      if (type === 'restaurant') return t('status_cooking');
      if (type === 'pharmacy' || type === 'grocery') return "Processing"; 
      if (type === 'hotel') return "Confirming";
      return "Preparing";
    }
    return status;
  };

  return (
    <div className="font-sans text-gray-900 max-w-md mx-auto shadow-2xl min-h-screen bg-white relative">
      <ToastContainer notifications={notifications} />
      <RatingModal ratingOrder={ratingOrder} setRatingOrder={setRatingOrder} submitRating={submitRating} t={t} />
      
      {!user ? (
        <AuthScreen 
          t={t} 
          lang={lang} 
          setLang={setLang} 
          onLogin={handleLogin} 
          onRegister={handleRegistration} 
          showNotification={showNotification}
        />
      ) : (
        <>
          {user.role === 'customer' && 
            <CustomerApp 
              t={t} user={user} lang={lang} setLang={setLang} logout={logout}
              suppliers={suppliers} filteredSuppliers={suppliers} 
              activeCategory={activeCategory} setActiveCategory={setActiveCategory}
              searchQuery={searchQuery} setSearchQuery={setSearchQuery}
              view={view} setView={setView}
              cart={cart} addToCart={addToCart} removeFromCart={removeFromCart}
              activeOrders={activeOrders} placeOrder={placeOrder}
              placeCustomDelivery={placeCustomDelivery}
              handleUseCurrentLocation={handleUseCurrentLocation}
              handleFileUpload={handleFileUpload} paymentScreenshot={paymentScreenshot}
              handleRateOrder={handleRateOrder} getStatusLabel={getStatusLabel}
              setSelectedSupplier={setSelectedSupplier}
              selectedSupplier={selectedSupplier}
              onPaymentUpload={handlePaymentUploadForOrder}
            />
          }
          {user.role === 'supplier' && 
            <SupplierApp 
              t={t} user={user} lang={lang} setLang={setLang} logout={logout}
              suppliers={suppliers} activeOrders={activeOrders} updateOrderStatus={updateOrderStatus}
              saveProduct={saveProduct} deleteProduct={deleteProduct} toggleItemAvailability={toggleItemAvailability}
              getStatusLabel={getStatusLabel}
            />
          }
          {user.role === 'driver' && 
            <DriverApp 
              t={t} user={user} lang={lang} setLang={setLang} logout={logout}
              activeOrders={activeOrders} updateOrderStatus={updateOrderStatus}
              getStatusLabel={getStatusLabel} showNotification={showNotification}
            />
          }
        </>
      )}
    </div>
  );
}