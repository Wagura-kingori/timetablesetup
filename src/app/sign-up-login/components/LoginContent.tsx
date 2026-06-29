'use client';
import React, { useState } from 'react';
import LoginForm from './LoginForm';
import DemoCredentials from './DemoCredentials';
import LoginBrandPanel from './LoginBrandPanel';

export type DemoCredential = {
  role: string;
  email: string;
  password: string;
  label: string;
};

export const demoCredentials: DemoCredential[] = [
  {
    role: 'Admin',
    email: 'admin@oakridge.edu',
    password: 'OakAdmin2026',
    label: 'School Administrator',
  },
  {
    role: 'Teacher',
    email: 'p.okonkwo@oakridge.edu',
    password: 'Teacher2026',
    label: 'Class Teacher',
  },
];

export default function LoginContent() {
  const [prefillEmail, setPrefillEmail] = useState('');
  const [prefillPassword, setPrefillPassword] = useState('');

  const handleCredentialSelect = (cred: DemoCredential) => {
    setPrefillEmail(cred.email);
    setPrefillPassword(cred.password);
  };

  return (
    <div className="min-h-screen flex">
      {/* Brand panel */}
      <LoginBrandPanel />

      {/* Form panel */}
      <div className="flex-1 flex flex-col justify-center items-center px-6 py-10 bg-background min-h-screen">
        <div className="w-full max-w-md fade-in">
          <div className="mb-8">
            <h1 className="text-2xl font-700 text-foreground tracking-tight">
              Sign in to TimetableSetup
            </h1>
            <p className="text-sm text-muted-foreground mt-1.5">
              Internal tool for school administrators and class teachers.
            </p>
          </div>

          <LoginForm
            prefillEmail={prefillEmail}
            prefillPassword={prefillPassword}
          />

          <DemoCredentials
            credentials={demoCredentials}
            onSelect={handleCredentialSelect}
          />

          <p className="text-center text-xs text-muted-foreground mt-6">
            Account access is provisioned by the school administrator.{' '}
            <a href="#" className="text-primary hover:underline font-500">
              Contact IT support
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}