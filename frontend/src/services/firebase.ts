/**
 * TissueWatch Firebase Integration Service
 * Configured for project: tissuewatch-ketos
 */

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSy_TissueWatch_DemoKey",
  authDomain: "tissuewatch-ketos.firebaseapp.com",
  projectId: "tissuewatch-ketos",
  storageBucket: "tissuewatch-ketos.appspot.com",
  messagingSenderId: "1084892842",
  appId: "1:1084892842:web:tissuewatch001"
};

export const getFirebaseStatus = () => {
  return {
    projectId: firebaseConfig.projectId,
    authDomain: firebaseConfig.authDomain,
    status: 'CONFIGURED'
  };
};
