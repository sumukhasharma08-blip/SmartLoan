import React, { useState } from 'react';
import { SignInForm } from '../components/auth/SignInForm';
import { SignUpForm } from '../components/auth/SignUpForm';

export const AuthPage = () => {
  const [isSignIn, setIsSignIn] = useState(true);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      {isSignIn ? (
        <SignInForm onSwitchToSignUp={() => setIsSignIn(false)} />
      ) : (
        <SignUpForm onSwitchToSignIn={() => setIsSignIn(true)} />
      )}
    </div>
  );
};

export default AuthPage;
