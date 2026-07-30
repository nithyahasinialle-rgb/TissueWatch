import React, { createContext, useContext, useState, useEffect } from 'react';

export type UserRole = 'DOCTOR' | 'MANAGEMENT' | 'PATIENT';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department?: string;
  hospital?: string;
  patientId?: string;
  avatarUrl?: string;
}

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  role: UserRole;
  login: (role: UserRole, customName?: string, emailInput?: string, passwordInput?: string) => Promise<boolean>;
  register: (name: string, email: string, role: UserRole, hospital: string) => Promise<boolean>;
  logout: () => void;
}

const STORAGE_KEY = 'tissuewatch_auth_user';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {}
    // Default initial user for instant preview
    return {
      id: 'DOC-108',
      name: 'Dr. Rajesh Sharma, MD',
      email: 'dr.sharma@apollo.org',
      role: 'DOCTOR',
      department: 'Microvascular Surgery',
      hospital: 'Apollo Medical Center, Mumbai'
    };
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [user]);

  const login = async (selectedRole: UserRole, customName?: string, emailInput?: string): Promise<boolean> => {
    let profile: UserProfile;

    switch (selectedRole) {
      case 'DOCTOR':
        profile = {
          id: 'DOC-108',
          name: customName || 'Dr. Rajesh Sharma, MD',
          email: emailInput || 'dr.sharma@apollo.org',
          role: 'DOCTOR',
          department: 'Microvascular Surgery',
          hospital: 'Apollo Medical Center, Mumbai'
        };
        break;
      case 'MANAGEMENT':
        profile = {
          id: 'ADM-404',
          name: customName || 'Rajesh K. Menon',
          email: emailInput || 'admin.menon@fortis.org',
          role: 'MANAGEMENT',
          department: 'Clinical Operations & IoT Hardware',
          hospital: 'Fortis Biomedical Research Institute'
        };
        break;
      case 'PATIENT':
        profile = {
          id: 'PAT-8842',
          name: customName || 'Priya Sharma',
          email: emailInput || 'priya.sharma@gmail.com',
          role: 'PATIENT',
          patientId: 'PAT-8842',
          hospital: 'Apollo Medical Center, Mumbai'
        };
        break;
    }

    setUser(profile);
    return true;
  };

  const register = async (name: string, email: string, role: UserRole, hospital: string): Promise<boolean> => {
    const newProfile: UserProfile = {
      id: `USR-${Math.floor(100 + Math.random() * 900)}`,
      name,
      email,
      role,
      department: role === 'DOCTOR' ? 'Surgical Oncology & Reconstruction' : 'Biomedical Operations',
      hospital: hospital || 'Apollo Medical Center, Mumbai',
      patientId: role === 'PATIENT' ? 'PAT-8842' : undefined
    };
    setUser(newProfile);
    return true;
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        role: user?.role || 'DOCTOR',
        login,
        register,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
