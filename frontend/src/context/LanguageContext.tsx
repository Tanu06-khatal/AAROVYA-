import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';

export type AppLanguage = 'en' | 'hi' | 'mr';

interface LanguageContextType {
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => void;
  t: (key: TranslationKey) => string;
  tr: (englishText: string) => string;
}

const STORAGE_KEY = 'aarovya_language';

const TRANSLATIONS = {
  en: {
    home: 'Home',
    features: 'Features',
    userRoles: 'User Roles',
    howItWorks: 'How It Works',
    securityPrivacy: 'Security & Privacy',
    signIn: 'Sign In',
    createHealthLocker: 'Create Health Locker',
    choosePortalAccess: 'Choose Your Portal Access',
    chooseSignInSubtitle: 'Select how you want to sign in or create an account on AAROVYA.',
    roleBasedSelection: 'Role-Based Selection',
    continueRoleSelection: 'Continue to Role Selection',
    adminAccess: 'Administrator Access',
    continueAdmin: 'Continue as Administrator',
    selectHealthcareRole: 'Select Your Healthcare Role',
    backAccessSelection: 'Back to Access Selection',
    backRoleSelection: 'Go Back to Role Selection',
    createNewAccount: 'Create New Account',
    emergencyQr: 'Emergency QR',
    availability: 'Availability',
    uploadReport: 'Upload Report',
    verifications: 'Verifications',
    notifications: 'Notifications',
    signOut: 'Sign Out',
    myProfile: 'My Profile',
    accountSettings: 'Account Settings',
    languageLabel: 'Language',
    displayLanguageTitle: 'Display Language',
    displayLanguageDesc: 'Choose your preferred language across the AAROVYA platform.',
  },
  hi: {
    home: 'होम',
    features: 'सुविधाएँ',
    userRoles: 'उपयोगकर्ता भूमिकाएँ',
    howItWorks: 'यह कैसे काम करता है',
    securityPrivacy: 'सुरक्षा और गोपनीयता',
    signIn: 'साइन इन करें',
    createHealthLocker: 'हेल्थ लॉकर बनाएँ',
    choosePortalAccess: 'अपना पोर्टल एक्सेस चुनें',
    chooseSignInSubtitle: 'AAROVYA पर साइन इन करने या नया खाता बनाने का तरीका चुनें।',
    roleBasedSelection: 'भूमिका-आधारित चयन',
    continueRoleSelection: 'भूमिका चयन पर जाएँ',
    adminAccess: 'प्रशासक एक्सेस',
    continueAdmin: 'प्रशासक के रूप में जारी रखें',
    selectHealthcareRole: 'अपनी स्वास्थ्य सेवा भूमिका चुनें',
    backAccessSelection: 'एक्सेस चयन पर वापस जाएँ',
    backRoleSelection: 'भूमिका चयन पर वापस जाएँ',
    createNewAccount: 'नया खाता बनाएँ',
    emergencyQr: 'आपातकालीन QR',
    availability: 'उपलब्धता',
    uploadReport: 'रिपोर्ट अपलोड करें',
    verifications: 'सत्यापन',
    notifications: 'सूचनाएँ',
    signOut: 'साइन आउट',
    myProfile: 'मेरी प्रोफ़ाइल',
    accountSettings: 'खाता सेटिंग्स',
    languageLabel: 'भाषा',
    displayLanguageTitle: 'प्रदर्शन भाषा',
    displayLanguageDesc: 'AAROVYA प्लेटफ़ॉर्म के लिए अपनी पसंदीदा भाषा चुनें।',
  },
  mr: {
    home: 'मुख्यपृष्ठ',
    features: 'वैशिष्ट्ये',
    userRoles: 'वापरकर्ता भूमिका',
    howItWorks: 'हे कसे कार्य करते',
    securityPrivacy: 'सुरक्षा आणि गोपनीयता',
    signIn: 'साइन इन करा',
    createHealthLocker: 'हेल्थ लॉकर तयार करा',
    choosePortalAccess: 'तुमचा पोर्टल प्रवेश निवडा',
    chooseSignInSubtitle: 'AAROVYA वर साइन इन करण्यासाठी किंवा नवीन खाते तयार करण्यासाठी पर्याय निवडा.',
    roleBasedSelection: 'भूमिका-आधारित निवड',
    continueRoleSelection: 'भूमिका निवडीकडे जा',
    adminAccess: 'प्रशासक प्रवेश',
    continueAdmin: 'प्रशासक म्हणून पुढे जा',
    selectHealthcareRole: 'तुमची आरोग्यसेवा भूमिका निवडा',
    backAccessSelection: 'प्रवेश निवडीकडे परत जा',
    backRoleSelection: 'भूमिका निवडीकडे परत जा',
    createNewAccount: 'नवीन खाते तयार करा',
    emergencyQr: 'आपत्कालीन QR',
    availability: 'उपलब्धता',
    uploadReport: 'अहवाल अपलोड करा',
    verifications: 'पडताळणी',
    notifications: 'सूचना',
    signOut: 'साइन आउट',
    myProfile: 'माझे प्रोफाइल',
    accountSettings: 'खाते सेटिंग्ज',
    languageLabel: 'भाषा',
    displayLanguageTitle: 'प्रदर्शन भाषा',
    displayLanguageDesc: 'AAROVYA प्लॅटफॉर्मसाठी तुमची पसंतीची भाषा निवडा.',
  },
} as const;

/**
 * Full UI Phrase Dictionary for seamless EN / हिन्दी / मराठी switching
 * across Landing, Role Selection, Auth Pages, Sidebars, Navbars, and Dashboards.
 */
const PHRASE_TRANSLATIONS: Record<string, { hi: string; mr: string }> = {
  // Common / Shared
  'AAROVYA — Digital Health Locker & Care Coordination Platform': {
    hi: 'AAROVYA — डिजिटल हेल्थ लॉकर और केयर कोऑर्डिनेशन प्लेटफ़ॉर्म',
    mr: 'AAROVYA — डिजिटल हेल्थ लॉकर आणि केअर कोऑर्डिनेशन प्लॅटफॉर्म',
  },
  'Unified Digital Health Locker & Healthcare Coordination Platform': {
    hi: 'एकीकृत डिजिटल हेल्थ लॉकर और स्वास्थ्य समन्वय प्लेटफ़ॉर्म',
    mr: 'एकत्रित डिजिटल हेल्थ लॉकर आणि आरोग्यसेवा समन्वय प्लॅटफॉर्म',
  },
  'Unified Digital Health Locker & Care Coordination': {
    hi: 'एकीकृत डिजिटल हेल्थ लॉकर और केयर कोऑर्डिनेशन',
    mr: 'एकत्रित डिजिटल हेल्थ लॉकर आणि केअर कोऑर्डिनेशन',
  },
  'AAROVYA Healthcare Platform': {
    hi: 'AAROVYA स्वास्थ्य सेवा प्लेटफ़ॉर्म',
    mr: 'AAROVYA आरोग्यसेवा प्लॅटफॉर्म',
  },
  'Good morning': { hi: 'सुप्रभात', mr: 'सुप्रभात' },
  'Good afternoon': { hi: 'नमस्कार', mr: 'शुभ दुपार' },
  'Good evening': { hi: 'शुभ संध्या', mr: 'शुभ संध्याकाळ' },
  'View all': { hi: 'सभी देखें', mr: 'सर्व पहा' },
  'Manage': { hi: 'प्रबंधित करें', mr: 'व्यवस्थापित करा' },
  'Cancel': { hi: 'रद्द करें', mr: 'रद्द करा' },
  'Close': { hi: 'बंद करें', mr: 'बंद करा' },
  'Save': { hi: 'सहेजें', mr: 'जतन करा' },
  'Approve': { hi: 'स्वीकृत करें', mr: 'मंजूर करा' },
  'Reject': { hi: 'अस्वीकार करें', mr: 'नाकारा' },
  'Review': { hi: 'समीक्षा करें', mr: 'तपासणी करा' },
  'History': { hi: 'इतिहास', mr: 'इतिहास' },
  'Dashboard': { hi: 'डैशबोर्ड', mr: 'डॅशबोर्ड' },
  'All': { hi: 'सभी', mr: 'सर्व' },

  // Landing Page
  'Your Complete Health History.': {
    hi: 'आपका पूरा स्वास्थ्य इतिहास।',
    mr: 'तुमचा संपूर्ण आरोग्य इतिहास.',
  },
  'One Unified Digital Locker.': {
    hi: 'एक एकीकृत डिजिटल लॉकर।',
    mr: 'एक एकत्रित डिजिटल लॉकर.',
  },
  'AAROVYA connects patients, doctors, and diagnostic laboratories in one clear healthcare platform. Organize medical records, book appointments, view lab reports, and control record sharing.': {
    hi: 'AAROVYA रोगियों, डॉक्टरों और डायग्नोस्टिक प्रयोगशालाओं को एक स्वच्छ स्वास्थ्य प्लेटफ़ॉर्म से जोड़ता है। मेडिकल रिकॉर्ड व्यवस्थित करें, अपॉइंटमेंट बुक करें, लैब रिपोर्ट देखें और रिकॉर्ड साझाकरण नियंत्रित करें।',
    mr: 'AAROVYA रुग्ण, डॉक्टर आणि निदान प्रयोगशाळांना एका स्वच्छ आरोग्य प्लॅटफॉर्मवर जोडते. वैद्यकीय नोंदी व्यवस्थित करा, अपॉइंटमेंट बुक करा, लॅब अहवाल पहा आणि डेटा शेअरिंग नियंत्रित करा.',
  },
  'Explore Features': { hi: 'सुविधाएँ देखें', mr: 'वैशिष्ट्ये पहा' },
  'Role-based portal access': { hi: 'भूमिका-आधारित पोर्टल एक्सेस', mr: 'भूमिका-आधारित पोर्टल प्रवेश' },
  'Patient-controlled consent': { hi: 'रोगी-नियंत्रित सहमति', mr: 'रुग्ण-नियंत्रित संमती' },
  'Revocable sharing links': { hi: 'रद्द करने योग्य शेयरिंग लिंक', mr: 'रद्द करण्यायोग्य शेअरिंग लिंक' },
  'Patient View': { hi: 'रोगी दृश्य', mr: 'रुग्ण दृश्य' },
  'Doctor View': { hi: 'डॉक्टर दृश्य', mr: 'डॉक्टर दृश्य' },
  'Lab View': { hi: 'लैब दृश्य', mr: 'लॅब दृश्य' },
  'Live Health Sync': { hi: 'लाइव हेल्थ सिंक', mr: 'लाइव्ह हेल्थ सिंक' },
  'Core Platform Capabilities': { hi: 'मुख्य प्लेटफ़ॉर्म क्षमताएँ', mr: 'मुख्य प्लॅटफॉर्म क्षमता' },
  'Structured tools for organizing health documents and coordinating care across portals.': {
    hi: 'स्वास्थ्य दस्तावेज़ व्यवस्थित करने और पोर्टलों के बीच देखभाल समन्वय के लिए संरचित उपकरण।',
    mr: 'आरोग्य दस्तऐवज व्यवस्थित करण्यासाठी आणि पोर्टलदरम्यान सेवा समन्वयासाठी सुसंघटित साधने.',
  },
  'Digital Health Locker': { hi: 'डिजिटल हेल्थ लॉकर', mr: 'डिजिटल हेल्थ लॉकर' },
  'Store lab reports, prescriptions, discharge summaries, and vaccination records in categorized folders.': {
    hi: 'लैब रिपोर्ट, प्रिस्क्रिप्शन, डिस्चार्ज सारांश और टीकाकरण रिकॉर्ड व्यवस्थित फ़ोल्डरों में सहेजें।',
    mr: 'लॅब अहवाल, प्रिस्क्रिप्शन, डिस्चार्ज सारांश आणि लसीकरण नोंदी सुसंघटित फोल्डरमध्ये जतन करा.',
  },
  'Document Upload & OCR': { hi: 'दस्तावेज़ अपलोड और OCR', mr: 'दस्तऐवज अपलोड आणि OCR' },
  'Upload medical PDFs and images with structured text extraction and timeline indexing.': {
    hi: 'संरचित टेक्स्ट एक्सट्रैक्शन और टाइमलाइन इंडेक्सिंग के साथ मेडिकल PDF और इमेज अपलोड करें।',
    mr: 'संरचित मजकूर संकलन आणि टाइमलाइन अनुक्रमणिकेसह वैद्यकीय PDF व प्रतिमा अपलोड करा.',
  },
  'Consent-Based Sharing': { hi: 'सहमति-आधारित साझाकरण', mr: 'संमती-आधारित शेअरिंग' },
  'Grant doctors time-bound access to selected records and revoke permissions anytime.': {
    hi: 'डॉक्टरों को चयनित रिकॉर्ड का समय-सीमित एक्सेस दें और कभी भी अनुमति रद्द करें।',
    mr: 'डॉक्टरांना निवडलेल्या नोंदींसाठी मर्यादित कालावधीचा प्रवेश द्या आणि कधीही परवानगी रद्द करा.',
  },
  'Doctor & Lab Coordination': { hi: 'डॉक्टर और लैब समन्वय', mr: 'डॉक्टर आणि लॅब समन्वय' },
  'Connect appointments, clinical notes, prescriptions, and laboratory test orders seamlessly.': {
    hi: 'अपॉइंटमेंट, क्लिनिकल नोट्स, प्रिस्क्रिप्शन और लैब टेस्ट ऑर्डर को सहजता से जोड़ें।',
    mr: 'अपॉइंटमेंट्स, क्लिनिकल नोट्स, प्रिस्क्रिप्शन आणि लॅब चाचणी ऑर्डर सहजपणे जोडा.',
  },
  'Emergency Profile & QR': { hi: 'आपातकालीन प्रोफ़ाइल और QR', mr: 'आपत्कालीन प्रोफाइल आणि QR' },
  'Configure essential emergency contacts, allergies, and blood group details for urgent access.': {
    hi: 'आपातकालीन स्थिति के लिए आवश्यक संपर्क, एलर्जी और ब्लड ग्रुप विवरण सेट करें।',
    mr: 'तातडीच्या वापरासाठी आवश्यक संपर्क, ॲलर्जी आणि रक्तगट तपशील सेट करा.',
  },
  'Auditable Access History': { hi: 'ऑडिट करने योग्य एक्सेस इतिहास', mr: 'ऑडिट करण्यायोग्य प्रवेश इतिहास' },
  'Track record views, consent approvals, and administrative verification events transparently.': {
    hi: 'रिकॉर्ड व्यू, सहमति अनुमोदन और प्रशासनिक सत्यापन घटनाओं को पारदर्शी रूप से ट्रैक करें।',
    mr: 'नोंदी पाहणे, संमती मंजुरी आणि प्रशासकीय पडताळणी नोंदी पारदर्शकपणे तपासा.',
  },
  'Designed for Every Healthcare Role': {
    hi: 'हर स्वास्थ्य सेवा भूमिका के लिए डिज़ाइन किया गया',
    mr: 'प्रत्येक आरोग्यसेवा भूमिकेसाठी डिझाइन केलेले',
  },
  'Dedicated portals with tailored workflows for patients, physicians, and diagnostic laboratories.': {
    hi: 'रोगियों, चिकित्सकों और डायग्नोस्टिक प्रयोगशालाओं के लिए समर्पित पोर्टल और कार्यप्रवाह।',
    mr: 'रुग्ण, डॉक्टर आणि निदान प्रयोगशाळांसाठी स्वतंत्र पोर्टल आणि कार्यप्रणाली.',
  },
  'How AAROVYA Works': { hi: 'AAROVYA कैसे काम करता है', mr: 'AAROVYA कसे कार्य करते' },
  'A clear, four-step workflow to organize and share healthcare records safely.': {
    hi: 'स्वास्थ्य रिकॉर्ड को सुरक्षित रूप से व्यवस्थित और साझा करने की चार-चरणीय प्रक्रिया।',
    mr: 'आरोग्य नोंदी सुरक्षितपणे व्यवस्थित आणि शेअर करण्याची चार-टप्प्यांची प्रक्रिया.',
  },
  'Step 1': { hi: 'चरण 1', mr: 'टप्पा 1' },
  'Step 2': { hi: 'चरण 2', mr: 'टप्पा 2' },
  'Step 3': { hi: 'चरण 3', mr: 'टप्पा 3' },
  'Step 4': { hi: 'चरण 4', mr: 'टप्पा 4' },
  'Create Your Account': { hi: 'अपना खाता बनाएँ', mr: 'तुमचे खाते तयार करा' },
  'Register with your email and mobile number under your healthcare role.': {
    hi: 'अपनी भूमिका के अंतर्गत ईमेल और मोबाइल नंबर से पंजीकरण करें।',
    mr: 'तुमच्या भूमिकेअंतर्गत ईमेल आणि मोबाईल नंबरसह नोंदणी करा.',
  },
  'Complete Your Profile': { hi: 'अपनी प्रोफ़ाइल पूरी करें', mr: 'तुमचे प्रोफाइल पूर्ण करा' },
  'Add demographic details, emergency contacts, or clinical credentials.': {
    hi: 'व्यक्तिगत विवरण, आपातकालीन संपर्क या क्लिनिकल क्रेडेंशियल जोड़ें।',
    mr: 'वैयक्तिक तपशील, आपत्कालीन संपर्क किंवा क्लिनिकल प्रमाणपत्रे जोडा.',
  },
  'Organize Records': { hi: 'रिकॉर्ड व्यवस्थित करें', mr: 'नोंदी व्यवस्थित करा' },
  'Upload prescriptions and lab reports into categorized health folders.': {
    hi: 'प्रिस्क्रिप्शन और लैब रिपोर्ट को वर्गीकृत स्वास्थ्य फ़ोल्डरों में अपलोड करें।',
    mr: 'प्रिस्क्रिप्शन आणि लॅब अहवाल वर्गीकृत आरोग्य फोल्डरमध्ये अपलोड करा.',
  },
  'Share With Consent': { hi: 'सहमति से साझा करें', mr: 'संमतीने शेअर करा' },
  'Grant time-limited permissions to authorized doctors and track access.': {
    hi: 'अधिकृत डॉक्टरों को समय-सीमित अनुमति दें और एक्सेस ट्रैक करें।',
    mr: 'अधिकृत डॉक्टरांना मर्यादित कालावधीची परवानगी द्या आणि प्रवेश तपासा.',
  },
  'Security & Privacy Controls': { hi: 'सुरक्षा और गोपनीयता नियंत्रण', mr: 'सुरक्षा आणि गोपनीयता नियंत्रणे' },
  'Built around role separation, explicit patient consent, and traceable access.': {
    hi: 'भूमिका पृथक्करण, स्पष्ट रोगी सहमति और ट्रेस करने योग्य एक्सेस पर आधारित।',
    mr: 'भूमिका विभाजन, स्पष्ट रुग्ण संमती आणि ट्रॅक करण्यायोग्य प्रवेशावर आधारित.',
  },
  'Consent-Based Access': { hi: 'सहमति-आधारित एक्सेस', mr: 'संमती-आधारित प्रवेश' },
  'Clinicians only view patient records when an active patient consent grant is in place.': {
    hi: 'चिकित्सक केवल सक्रिय रोगी सहमति होने पर ही रोगी के रिकॉर्ड देख सकते हैं।',
    mr: 'सक्रिय रुग्ण संमती असल्यासच डॉक्टर रुग्णांच्या नोंदी पाहू शकतात.',
  },
  'Time-Bound Permissions': { hi: 'समय-सीमित अनुमतियाँ', mr: 'वेळ-मर्यादित परवानग्या' },
  'Configure expiration dates and view or download permissions for every shared record.': {
    hi: 'प्रत्येक साझा रिकॉर्ड के लिए समाप्ति तिथि और देखने या डाउनलोड की अनुमति सेट करें।',
    mr: 'प्रत्येक शेअर केलेल्या नोंदीसाठी मुदत समाप्ती तारीख आणि पाहणे किंवा डाउनलोड परवानगी सेट करा.',
  },
  'Access Audit Trail': { hi: 'एक्सेस ऑडिट ट्रेल', mr: 'प्रवेश ऑडिट ट्रेल' },
  'Every record access, sharing action, and verification change is logged for accountability.': {
    hi: 'जवाबदेही के लिए प्रत्येक रिकॉर्ड एक्सेस, साझाकरण और सत्यापन लॉग किया जाता है।',
    mr: 'उत्तरदायित्वासाठी प्रत्येक नोंद प्रवेश, शेअरिंग आणि पडताळणी कृती लॉग केली जाते.',
  },
  'Organize Your Healthcare Records with AAROVYA': {
    hi: 'AAROVYA के साथ अपने स्वास्थ्य रिकॉर्ड व्यवस्थित करें',
    mr: 'AAROVYA सह तुमच्या आरोग्य नोंदी व्यवस्थित करा',
  },
  'Create your account or sign in to access your role-specific healthcare portal.': {
    hi: 'अपने भूमिका-विशिष्ट स्वास्थ्य पोर्टल तक पहुँचने के लिए खाता बनाएँ या साइन इन करें।',
    mr: 'तुमच्या भूमिकेनुसार आरोग्य पोर्टल वापरण्यासाठी खाते तयार करा किंवा साइन इन करा.',
  },
  'Admin Portal': { hi: 'प्रशासक पोर्टल', mr: 'प्रशासक पोर्टल' },

  // Access & Role Selection
  'AAROVYA Access Gateway': { hi: 'AAROVYA एक्सेस गेटवे', mr: 'AAROVYA प्रवेश गेटवे' },
  'Digital Health Locker & Care Platform': {
    hi: 'डिजिटल हेल्थ लॉकर और केयर प्लेटफ़ॉर्म',
    mr: 'डिजिटल हेल्थ लॉकर आणि केअर प्लॅटफॉर्म',
  },
  'Choose Your Sign-In Portal': { hi: 'अपना साइन-इन पोर्टल चुनें', mr: 'तुमचे साइन-इन पोर्टल निवडा' },
  'Healthcare Portals': { hi: 'स्वास्थ्य पोर्टल', mr: 'आरोग्य पोर्टल्स' },
  'Authorized Staff Only': { hi: 'केवल अधिकृत कर्मचारी', mr: 'केवळ अधिकृत कर्मचारी' },
  'Select Patient, Doctor, or Laboratory Staff to open your dedicated portal sign-in and account registration.': {
    hi: 'अपना समर्पित पोर्टल साइन-इन और पंजीकरण खोलने के लिए रोगी, डॉक्टर या प्रयोगशाला कर्मचारी चुनें।',
    mr: 'तुमचे स्वतंत्र पोर्टल साइन-इन आणि नोंदणी उघडण्यासाठी रुग्ण, डॉक्टर किंवा प्रयोगशाळा कर्मचारी निवडा.',
  },
  'Sign in to manage user accounts, approve doctors and laboratories, and review system activity.': {
    hi: 'उपयोगकर्ता खातों का प्रबंधन करने, डॉक्टरों व प्रयोगशालाओं को स्वीकृत करने और सिस्टम गतिविधि देखने के लिए साइन इन करें।',
    mr: 'वापरकर्ता खाती व्यवस्थापित करण्यासाठी, डॉक्टर व प्रयोगशाळांना मंजुरी देण्यासाठी आणि सिस्टम कृती तपासण्यासाठी साइन इन करा.',
  },
  'Role Selection': { hi: 'भूमिका चयन', mr: 'भूमिका निवड' },
  'Choose your healthcare portal': { hi: 'अपना स्वास्थ्य पोर्टल चुनें', mr: 'तुमचे आरोग्य पोर्टल निवडा' },
  'AAROVYA Healthcare Access Portals': {
    hi: 'AAROVYA स्वास्थ्य सेवा एक्सेस पोर्टल',
    mr: 'AAROVYA आरोग्यसेवा प्रवेश पोर्टल्स',
  },
  'Choose your portal below to open your dedicated sign-in screen and workspace.': {
    hi: 'अपना समर्पित साइन-इन स्क्रीन और कार्यक्षेत्र खोलने के लिए नीचे अपना पोर्टल चुनें।',
    mr: 'तुमचे स्वतंत्र साइन-इन स्क्रीन आणि कार्यक्षेत्र उघडण्यासाठी खालील पोर्टल निवडा.',
  },
  'Each role opens a separate workspace tailored to its permissions and daily tasks.': {
    hi: 'प्रत्येक भूमिका अपनी अनुमतियों और दैनिक कार्यों के अनुसार एक अलग कार्यक्षेत्र खोलती है।',
    mr: 'प्रत्येक भूमिका तिच्या परवानग्या आणि दैनंदिन कामांनुसार स्वतंत्र कार्यक्षेत्र उघडते.',
  },
  'Patient': { hi: 'रोगी', mr: 'रुग्ण' },
  'Doctor': { hi: 'डॉक्टर', mr: 'डॉक्टर' },
  'Laboratory Staff': { hi: 'प्रयोगशाला कर्मचारी', mr: 'प्रयोगशाळा कर्मचारी' },
  'Administrator': { hi: 'प्रशासक', mr: 'प्रशासक' },
  'Continue as Patient': { hi: 'रोगी के रूप में जारी रखें', mr: 'रुग्ण म्हणून पुढे जा' },
  'Continue as Doctor': { hi: 'डॉक्टर के रूप में जारी रखें', mr: 'डॉक्टर म्हणून पुढे जा' },
  'Continue as Laboratory Staff': {
    hi: 'प्रयोगशाला कर्मचारी के रूप में जारी रखें',
    mr: 'प्रयोगशाळा कर्मचारी म्हणून पुढे जा',
  },
  'Personal Health Locker': { hi: 'व्यक्तिगत हेल्थ लॉकर', mr: 'वैयक्तिक हेल्थ लॉकर' },
  'Clinical Workspace': { hi: 'क्लिनिकल कार्यक्षेत्र', mr: 'क्लिनिकल कार्यक्षेत्र' },
  'Diagnostic Operations': { hi: 'डायग्नोस्टिक संचालन', mr: 'निदान कार्यप्रणाली' },

  // Auth Pages & Form Labels / Validation Messages
  'Patient Sign In': { hi: 'रोगी साइन इन', mr: 'रुग्ण साइन इन' },
  'Doctor Sign In': { hi: 'डॉक्टर साइन इन', mr: 'डॉक्टर साइन इन' },
  'Laboratory Staff Sign In': { hi: 'प्रयोगशाला कर्मचारी साइन इन', mr: 'प्रयोगशाळा कर्मचारी साइन इन' },
  'Administrator Sign In': { hi: 'प्रशासक साइन इन', mr: 'प्रशासक साइन इन' },
  'Sign in to access your personal health records, appointments, and sharing controls.': {
    hi: 'अपने व्यक्तिगत स्वास्थ्य रिकॉर्ड, अपॉइंटमेंट और साझाकरण नियंत्रण देखने के लिए साइन इन करें।',
    mr: 'तुमच्या वैयक्तिक आरोग्य नोंदी, अपॉइंटमेंट्स आणि शेअरिंग नियंत्रणे पाहण्यासाठी साइन इन करा.',
  },
  'Sign in to review authorized patient records, manage appointments, and issue prescriptions.': {
    hi: 'अधिकृत रोगी रिकॉर्ड की समीक्षा करने, अपॉइंटमेंट प्रबंधित करने और प्रिस्क्रिप्शन जारी करने के लिए साइन इन करें।',
    mr: 'अधिकृत रुग्ण नोंदी तपासण्यासाठी, अपॉइंटमेंट्स व्यवस्थापित करण्यासाठी आणि प्रिस्क्रिप्शन देण्यासाठी साइन इन करा.',
  },
  'Sign in to manage diagnostic orders, track tests in progress, and publish verified lab reports.': {
    hi: 'डायग्नोस्टिक ऑर्डर प्रबंधित करने, चल रहे परीक्षणों को ट्रैक करने और सत्यापित लैब रिपोर्ट प्रकाशित करने के लिए साइन इन करें।',
    mr: 'निदान ऑर्डर व्यवस्थापित करण्यासाठी, सुरू असलेल्या चाचण्या ट्रॅक करण्यासाठी आणि सत्यापित अहवाल प्रकाशित करण्यासाठी साइन इन करा.',
  },
  'Restricted access for authorized platform administrators. Public registration is not permitted.': {
    hi: 'केवल अधिकृत प्लेटफ़ॉर्म प्रशासकों के लिए प्रतिबंधित प्रवेश। सार्वजनिक पंजीकरण की अनुमति नहीं है।',
    mr: 'केवळ अधिकृत प्लॅटफॉर्म प्रशासकांसाठी मर्यादित प्रवेश. सार्वजनिक नोंदणीस परवानगी नाही.',
  },
  'Your Personal Digital Health Locker': {
    hi: 'आपका व्यक्तिगत डिजिटल हेल्थ लॉकर',
    mr: 'तुमचे वैयक्तिक डिजिटल हेल्थ लॉकर',
  },
  'Organize medical records, manage appointments, and control who can view your health information.': {
    hi: 'मेडिकल रिकॉर्ड व्यवस्थित करें, अपॉइंटमेंट प्रबंधित करें और नियंत्रित करें कि आपकी स्वास्थ्य जानकारी कौन देख सकता है।',
    mr: 'वैद्यकीय नोंदी व्यवस्थित करा, अपॉइंटमेंट्स व्यवस्थापित करा आणि तुमची आरोग्य माहिती कोण पाहू शकते ते नियंत्रित करा.',
  },
  'Organized Clinical Workspace': {
    hi: 'संगठित क्लिनिकल कार्यक्षेत्र',
    mr: 'सुसंघटित क्लिनिकल कार्यक्षेत्र',
  },
  'Manage daily appointments, asynchronous consultations, clinical documentation, and diagnostic orders.': {
    hi: 'दैनिक अपॉइंटमेंट, परामर्श, क्लिनिकल दस्तावेज़ और डायग्नोस्टिक ऑर्डर प्रबंधित करें।',
    mr: 'दैनंदिन अपॉइंटमेंट्स, सल्लामसलत, क्लिनिकल दस्तऐवज आणि निदान ऑर्डर व्यवस्थापित करा.',
  },
  'Diagnostic Operations & Reporting': {
    hi: 'डायग्नोस्टिक संचालन और रिपोर्टिंग',
    mr: 'निदान कार्यप्रणाली आणि अहवाल',
  },
  'Coordinate assigned diagnostic requisitions, specimen tracking, result validation, and report delivery.': {
    hi: 'निर्धारित जांच अनुरोध, नमूना ट्रैकिंग, परिणाम सत्यापन और रिपोर्ट डिलीवरी का समन्वय करें।',
    mr: 'नेमलेल्या निदान मागण्या, नमुना ट्रॅकिंग, निकाल पडताळणी आणि अहवाल वितरण यांचे समन्वय साधा.',
  },
  'Platform Governance & Verification Console': {
    hi: 'प्लेटफ़ॉर्म प्रशासन और सत्यापन कंसोल',
    mr: 'प्लॅटफॉर्म प्रशासन आणि पडताळणी कंसोल',
  },
  'Manage user accounts, verify doctor and laboratory registrations, review audit logs, and configure platform settings.': {
    hi: 'उपयोगकर्ता खातों का प्रबंधन करें, डॉक्टर व प्रयोगशाला पंजीकरण सत्यापित करें, ऑडिट लॉग देखें और सेटिंग्स कॉन्फ़िगर करें।',
    mr: 'वापरकर्ता खाती व्यवस्थापित करा, डॉक्टर व प्रयोगशाळा नोंदणी सत्यापित करा, ऑडिट लॉग पहा आणि सेटिंग्ज कॉन्फिगर करा.',
  },
  'AAROVYA Live Care Pulse': { hi: 'AAROVYA लाइव केयर पल्स', mr: 'AAROVYA लाइव्ह केअर पल्स' },
  'Pause AAROVYA Live Care Pulse': {
    hi: 'AAROVYA लाइव केयर पल्स रोकें',
    mr: 'AAROVYA लाइव्ह केअर पल्स थांबवा',
  },
  'Resume AAROVYA Live Care Pulse': {
    hi: 'AAROVYA लाइव केयर पल्स फिर से शुरू करें',
    mr: 'AAROVYA लाइव्ह केअर पल्स पुन्हा सुरू करा',
  },
  'Active heartbeat · Click to pause': {
    hi: 'सक्रिय धड़कन · रोकने के लिए क्लिक करें',
    mr: 'सक्रिय हृदयाचे ठोके · थांबवण्यासाठी क्लिक करा',
  },
  'Paused · Click to resume': {
    hi: 'रुका हुआ · फिर से शुरू करने के लिए क्लिक करें',
    mr: 'थांबलेले · पुन्हा सुरू करण्यासाठी क्लिक करा',
  },
  'Live': { hi: 'लाइव', mr: 'लाइव्ह' },
  'Paused': { hi: 'रुका हुआ', mr: 'थांबलेले' },
  'Email Address': { hi: 'ईमेल पता', mr: 'ईमेल पत्ता' },
  'Password': { hi: 'पासवर्ड', mr: 'पासवर्ड' },
  'Forgot password?': { hi: 'पासवर्ड भूल गए?', mr: 'पासवर्ड विसरलात?' },
  'Remember me': { hi: 'मुझे याद रखें', mr: 'मला लक्षात ठेवा' },
  'Signing In...': { hi: 'साइन इन हो रहा है...', mr: 'साइन इन होत आहे...' },
  'Enter your email address': { hi: 'अपना ईमेल पता दर्ज करें', mr: 'तुमचा ईमेल पत्ता प्रविष्ट करा' },
  'Enter your password': { hi: 'अपना पासवर्ड दर्ज करें', mr: 'तुमचा पासवर्ड प्रविष्ट करा' },
  'Enter administrator email': { hi: 'प्रशासक ईमेल दर्ज करें', mr: 'प्रशासक ईमेल प्रविष्ट करा' },
  'Enter administrator password': { hi: 'प्रशासक पासवर्ड दर्ज करें', mr: 'प्रशासक पासवर्ड प्रविष्ट करा' },
  'Caps Lock is on.': { hi: 'कैप्स लॉक चालू है।', mr: 'कॅप्स लॉक सुरू आहे.' },
  'Email address is required.': { hi: 'ईमेल पता आवश्यक है।', mr: 'ईमेल पत्ता आवश्यक आहे.' },
  'Enter a valid email address.': { hi: 'एक मान्य ईमेल पता दर्ज करें।', mr: 'वैध ईमेल पत्ता प्रविष्ट करा.' },
  'Email address must not exceed 150 characters.': {
    hi: 'ईमेल पता 150 अक्षरों से अधिक नहीं होना चाहिए।',
    mr: 'ईमेल पत्ता 150 अक्षरांपेक्षा जास्त नसावा.',
  },
  'Password is required.': { hi: 'पासवर्ड आवश्यक है।', mr: 'पासवर्ड आवश्यक आहे.' },
  'Password must not exceed 128 characters.': {
    hi: 'पासवर्ड 128 अक्षरों से अधिक नहीं होना चाहिए।',
    mr: 'पासवर्ड 128 अक्षरांपेक्षा जास्त नसावा.',
  },
  'Invalid email address or password.': {
    hi: 'अमान्य ईमेल पता या पासवर्ड।',
    mr: 'अवैध ईमेल पत्ता किंवा पासवर्ड.',
  },
  'Invalid administrator credentials.': {
    hi: 'अमान्य प्रशासक विवरण।',
    mr: 'अवैध प्रशासक तपशील.',
  },
  'Invalid administrator email address or password.': {
    hi: 'अमान्य प्रशासक ईमेल पता या पासवर्ड।',
    mr: 'अवैध प्रशासक ईमेल पत्ता किंवा पासवर्ड.',
  },
  'Show password': { hi: 'पासवर्ड दिखाएँ', mr: 'पासवर्ड दाखवा' },
  'Hide password': { hi: 'पासवर्ड छिपाएँ', mr: 'पासवर्ड लपवा' },

  // Navigation / Sidebars / Portals
  'Patient Portal': { hi: 'रोगी पोर्टल', mr: 'रुग्ण पोर्टल' },
  'Doctor Workspace': { hi: 'डॉक्टर कार्यक्षेत्र', mr: 'डॉक्टर कार्यक्षेत्र' },
  'Laboratory Portal': { hi: 'प्रयोगशाला पोर्टल', mr: 'प्रयोगशाळा पोर्टल' },
  'Administrator Console': { hi: 'प्रशासक कंसोल', mr: 'प्रशासक कंसोल' },
  'Admin Console': { hi: 'प्रशासक कंसोल', mr: 'प्रशासक कंसोल' },
  'Search patient portal...': { hi: 'रोगी पोर्टल खोजें...', mr: 'रुग्ण पोर्टल शोधा...' },
  'Search doctor workspace...': { hi: 'डॉक्टर कार्यक्षेत्र खोजें...', mr: 'डॉक्टर कार्यक्षेत्र शोधा...' },
  'Search laboratory portal...': { hi: 'प्रयोगशाला पोर्टल खोजें...', mr: 'प्रयोगशाळा पोर्टल शोधा...' },
  'Search administrator console...': { hi: 'प्रशासक कंसोल खोजें...', mr: 'प्रशासक कंसोल शोधा...' },
  'Privacy & Security': { hi: 'गोपनीयता और सुरक्षा', mr: 'गोपनीयता आणि सुरक्षा' },
  'Change Password': { hi: 'पासवर्ड बदलें', mr: 'पासवर्ड बदला' },
  'Mark all read': { hi: 'सभी पढ़ा हुआ मानें', mr: 'सर्व वाचलेले म्हणून चिन्हांकित करा' },
  'No notifications': { hi: 'कोई सूचना नहीं', mr: 'कोणत्याही सूचना नाहीत' },
  'No matching pages found.': { hi: 'कोई संबंधित पृष्ठ नहीं मिला।', mr: 'जुळणारी पृष्ठे सापडली नाहीत.' },

  // Sidebar Groups & Items
  'Overview': { hi: 'अवलोकन', mr: 'आढावा' },
  'Health Records': { hi: 'स्वास्थ्य रिकॉर्ड', mr: 'आरोग्य नोंदी' },
  'Healthcare Services': { hi: 'स्वास्थ्य सेवाएँ', mr: 'आरोग्यसेवा' },
  'Privacy & Emergency': { hi: 'गोपनीयता और आपातकाल', mr: 'गोपनीयता आणि आणीबाणी' },
  'Clinical Services': { hi: 'क्लिनिकल सेवाएँ', mr: 'क्लिनिकल सेवा' },
  'Medical Records': { hi: 'मेडिकल रिकॉर्ड', mr: 'वैद्यकीय नोंदी' },
  'Communication & Access': { hi: 'संचार और एक्सेस', mr: 'संपर्क आणि प्रवेश' },
  'Laboratory Operations': { hi: 'प्रयोगशाला संचालन', mr: 'प्रयोगशाळा कार्यप्रणाली' },
  'Reports & Verification': { hi: 'रिपोर्ट और सत्यापन', mr: 'अहवाल आणि पडताळणी' },
  'Compliance & Account': { hi: 'अनुपालन और खाता', mr: 'अनुपालन आणि खाते' },
  'Overview & Users': { hi: 'अवलोकन और उपयोगकर्ता', mr: 'आढावा आणि वापरकर्ते' },
  'Provider Verification': { hi: 'प्रदाता सत्यापन', mr: 'प्रदाता पडताळणी' },
  'Security & Governance': { hi: 'सुरक्षा और प्रशासन', mr: 'सुरक्षा आणि प्रशासन' },

  'My Health Profile': { hi: 'मेरी स्वास्थ्य प्रोफ़ाइल', mr: 'माझे आरोग्य प्रोफाइल' },
  'Health Locker': { hi: 'हेल्थ लॉकर', mr: 'हेल्थ लॉकर' },
  'Upload Documents': { hi: 'दस्तावेज़ अपलोड करें', mr: 'दस्तऐवज अपलोड करा' },
  'Medical Timeline': { hi: 'मेडिकल टाइमलाइन', mr: 'वैद्यकीय टाइमलाइन' },
  'Lab Reports': { hi: 'लैब रिपोर्ट', mr: 'लॅब अहवाल' },
  'Medications': { hi: 'दवाइयाँ', mr: 'औषधे' },
  'Appointments': { hi: 'अपॉइंटमेंट्स', mr: 'अपॉइंटमेंट्स' },
  'Doctor Access': { hi: 'डॉक्टर एक्सेस', mr: 'डॉक्टर प्रवेश' },
  'AI Assistant': { hi: 'AI सहायक', mr: 'AI सहाय्यक' },
  'Medicine Reminders': { hi: 'दवा अनुस्मारक', mr: 'औषध स्मरणपत्र' },
  'Sharing & Consent': { hi: 'साझाकरण और सहमति', mr: 'शेअरिंग आणि संमती' },
  'Emergency QR & SOS': { hi: 'आपातकालीन QR और SOS', mr: 'आपत्कालीन QR आणि SOS' },

  'My Profile': { hi: 'मेरी प्रोफ़ाइल', mr: 'माझे प्रोफाइल' },
  'Schedule & Availability': { hi: 'समय और उपलब्धता', mr: 'वेळापत्रक आणि उपलब्धता' },
  'Consultations': { hi: 'परामर्श', mr: 'सल्लामसलत' },
  'Authorized Patients': { hi: 'अधिकृत रोगी', mr: 'अधिकृत रुग्ण' },
  'Patient Records': { hi: 'रोगी रिकॉर्ड', mr: 'रुग्ण नोंदी' },
  'Clinical Documentation': { hi: 'क्लिनिकल दस्तावेज़', mr: 'क्लिनिकल दस्तऐवज' },
  'Prescriptions': { hi: 'प्रिस्क्रिप्शन', mr: 'प्रिस्क्रिप्शन' },
  'Diagnostic Orders': { hi: 'डायग्नोस्टिक ऑर्डर', mr: 'निदान ऑर्डर' },
  'Messages': { hi: 'संदेश', mr: 'संदेश' },
  'Consent Requests': { hi: 'सहमति अनुरोध', mr: 'संमती विनंत्या' },
  'Verification & Settings': { hi: 'सत्यापन और सेटिंग्स', mr: 'पडताळणी आणि सेटिंग्ज' },

  'Laboratory Profile': { hi: 'प्रयोगशाला प्रोफ़ाइल', mr: 'प्रयोगशाळा प्रोफाइल' },
  'Pending Tests': { hi: 'लंबित परीक्षण', mr: 'प्रलंबित चाचण्या' },
  'Tests in Progress': { hi: 'प्रगति पर परीक्षण', mr: 'सुरू असलेल्या चाचण्या' },
  'Upload Reports': { hi: 'रिपोर्ट अपलोड करें', mr: 'अहवाल अपलोड करा' },
  'Report Verification': { hi: 'रिपोर्ट सत्यापन', mr: 'अहवाल पडताळणी' },
  'Completed Reports': { hi: 'पूर्ण रिपोर्ट', mr: 'पूर्ण झालेले अहवाल' },
  'Verification Status': { hi: 'सत्यापन स्थिति', mr: 'पडताळणी स्थिती' },

  'User Management': { hi: 'उपयोगकर्ता प्रबंधन', mr: 'वापरकर्ता व्यवस्थापन' },
  'Patient Accounts': { hi: 'रोगी खाते', mr: 'रुग्ण खाती' },
  'Doctor Accounts': { hi: 'डॉक्टर खाते', mr: 'डॉक्टर खाती' },
  'Laboratory Accounts': { hi: 'प्रयोगशाला खाते', mr: 'प्रयोगशाळा खाती' },
  'Doctor Verification': { hi: 'डॉक्टर सत्यापन', mr: 'डॉक्टर पडताळणी' },
  'Laboratory Verification': { hi: 'प्रयोगशाला सत्यापन', mr: 'प्रयोगशाळा पडताळणी' },
  'Account Management': { hi: 'खाता प्रबंधन', mr: 'खाते व्यवस्थापन' },
  'Audit Logs': { hi: 'ऑडिट लॉग', mr: 'ऑडिट लॉग' },
  'Security Monitoring': { hi: 'सुरक्षा निगरानी', mr: 'सुरक्षा देखरेख' },
  'System Settings': { hi: 'सिस्टम सेटिंग्स', mr: 'सिस्टम सेटिंग्ज' },
  'Administrator Profile': { hi: 'प्रशासक प्रोफ़ाइल', mr: 'प्रशासक प्रोफाइल' },

  // Dashboards (Patient / Doctor / Lab / Admin)
  'Total Documents': { hi: 'कुल दस्तावेज़', mr: 'एकूण दस्तऐवज' },
  'Verified Records': { hi: 'सत्यापित रिकॉर्ड', mr: 'सत्यापित नोंदी' },
  'Pending Verification': { hi: 'लंबित सत्यापन', mr: 'प्रलंबित पडताळणी' },
  'Upcoming Visits': { hi: 'आगामी विज़िट', mr: 'आगामी भेटी' },
  'Verified Share': { hi: 'सत्यापित अनुपात', mr: 'सत्यापित प्रमाण' },
  'Records by Category': { hi: 'श्रेणी के अनुसार रिकॉर्ड', mr: 'प्रकारानुसार नोंदी' },
  'Next Appointment': { hi: 'अगला अपॉइंटमेंट', mr: 'पुढील अपॉइंटमेंट' },
  'Locker Activity Overview': { hi: 'लॉकर गतिविधि अवलोकन', mr: 'लॉकर कार्यप्रणाली आढावा' },
  'Quick Actions': { hi: 'त्वरित कार्य', mr: 'त्वरित कृती' },
  'Upload Document': { hi: 'दस्तावेज़ अपलोड करें', mr: 'दस्तऐवज अपलोड करा' },
  'Book Appointment': { hi: 'अपॉइंटमेंट बुक करें', mr: 'अपॉइंटमेंट बुक करा' },
  'Share Records': { hi: 'रिकॉर्ड साझा करें', mr: 'नोंदी शेअर करा' },
  'Recent Documents': { hi: 'हाल के दस्तावेज़', mr: 'अलीकडील दस्तऐवज' },
  'Active Sharing Consents': { hi: 'सक्रिय साझाकरण सहमतियाँ', mr: 'सक्रिय शेअरिंग संमती' },
  'Manage your personal health documents, appointments, and consent permissions from your Health Locker.': {
    hi: 'अपने हेल्थ लॉकर से व्यक्तिगत स्वास्थ्य दस्तावेज़, अपॉइंटमेंट और सहमति अनुमतियाँ प्रबंधित करें।',
    mr: 'तुमच्या हेल्थ लॉकरमधून वैयक्तिक आरोग्य दस्तऐवज, अपॉइंटमेंट्स आणि संमती परवानग्या व्यवस्थापित करा.',
  },

  'Manage Availability': { hi: 'उपलब्धता प्रबंधित करें', mr: 'उपलब्धता व्यवस्थापित करा' },
  'New Prescription': { hi: 'नया प्रिस्क्रिप्शन', mr: 'नवीन प्रिस्क्रिप्शन' },
  'Completed Orders': { hi: 'पूर्ण ऑर्डर', mr: 'पूर्ण ऑर्डर्स' },
  'Clinical Queue Mix': { hi: 'क्लिनिकल कतार विवरण', mr: 'क्लिनिकल रांग मिश्रण' },
  'Next Patient Consultation': { hi: 'अगला रोगी परामर्श', mr: 'पुढील रुग्ण सल्लामसलत' },
  'Workspace Overview': { hi: 'कार्यक्षेत्र अवलोकन', mr: 'कार्यक्षेत्र आढावा' },
  'Appointment Queue': { hi: 'अपॉइंटमेंट कतार', mr: 'अपॉइंटमेंट रांग' },
  'Consultation Queue': { hi: 'परामर्श कतार', mr: 'सल्लामसलत रांग' },
  'Recent Diagnostic Orders': { hi: 'हाल के डायग्नोस्टिक ऑर्डर', mr: 'अलीकडील निदान ऑर्डर' },

  'Lab Credentials': { hi: 'लैब क्रेडेंशियल', mr: 'लॅब प्रमाणपत्रे' },
  'Publish Rate': { hi: 'प्रकाशन दर', mr: 'प्रकाशन दर' },
  'Diagnostic Workload Mix': { hi: 'डायग्नोस्टिक कार्यभार', mr: 'निदान कार्यभार मिश्रण' },
  'Next Requisition': { hi: 'अगला जांच अनुरोध', mr: 'पुढील चाचणी विनंती' },
  'Operations Breakdown': { hi: 'संचालन विवरण', mr: 'कार्यप्रणाली विवरण' },
  'Diagnostic Order Queue': { hi: 'डायग्नोस्टिक ऑर्डर कतार', mr: 'निदान ऑर्डर रांग' },
  'Recent Laboratory Reports': { hi: 'हाल की लैब रिपोर्ट', mr: 'अलीकडील लॅब अहवाल' },

  'Administrator Governance Console': { hi: 'प्रशासक प्रशासन कंसोल', mr: 'प्रशासक प्रशासन कंसोल' },
  'Total Registered Users': { hi: 'कुल पंजीकृत उपयोगकर्ता', mr: 'एकूण नोंदणीकृत वापरकर्ते' },
  'Pending Verifications': { hi: 'लंबित सत्यापन', mr: 'प्रलंबित पडताळणी' },
  'Doctors & Labs': { hi: 'डॉक्टर और लैब', mr: 'डॉक्टर आणि लॅब' },
  'Active Account Rate': { hi: 'सक्रिय खाता दर', mr: 'सक्रिय खाते दर' },
  'Account Distribution': { hi: 'खाता वितरण', mr: 'खाते वितरण' },
  'Next Provider Review': { hi: 'अगली प्रदाता समीक्षा', mr: 'पुढील प्रदाता तपासणी' },
  'Portal Breakdown': { hi: 'पोर्टल विवरण', mr: 'पोर्टल विवरण' },
  'Provider Verification Queue': { hi: 'प्रदाता सत्यापन कतार', mr: 'प्रदाता पडताळणी रांग' },
  'Recent Audit Activity': { hi: 'हाल की ऑडिट गतिविधि', mr: 'अलीकडील ऑडिट कृती' },
  'Review Verifications': { hi: 'सत्यापन समीक्षा', mr: 'पडताळणी तपासा' },
  'Manage all': { hi: 'सभी प्रबंधित करें', mr: 'सर्व व्यवस्थापित करा' },
  'View directory': { hi: 'निर्देशिका देखें', mr: 'निर्देशिका पहा' },
  'Full log': { hi: 'पूर्ण लॉग', mr: 'संपूर्ण लॉग' },
  'Welcome': { hi: 'स्वागत है', mr: 'स्वागत आहे' },
};

export type TranslationKey = keyof typeof TRANSLATIONS.en;

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<AppLanguage>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'hi' || saved === 'mr') {
        return saved;
      }
    } catch {
      // Ignore storage access errors
    }
    return 'en';
  });

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = (nextLang: AppLanguage) => {
    setLanguageState(nextLang);
    try {
      localStorage.setItem(STORAGE_KEY, nextLang);
    } catch {
      // Ignore storage write errors
    }
  };

  const t = useCallback(
    (key: TranslationKey): string => TRANSLATIONS[language][key] || TRANSLATIONS.en[key],
    [language]
  );

  const tr = useCallback(
    (englishText: string): string => {
      if (language === 'en') return englishText;
      const entry = PHRASE_TRANSLATIONS[englishText];
      if (!entry) return englishText;
      return entry[language] || englishText;
    },
    [language]
  );

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, tr }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
};
