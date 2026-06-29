'use client';
import React, { useState } from 'react';
import { KeyRound, Copy, Check, ChevronDown, ChevronUp } from 'lucide-react';
import { DemoCredential } from './LoginContent';

interface DemoCredentialsProps {
  credentials: DemoCredential[];
  onSelect: (cred: DemoCredential) => void;
}

export default function DemoCredentials({
  credentials,
  onSelect,
}: DemoCredentialsProps) {
  const [expanded, setExpanded] = useState(true);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const handleCopy = (text: string, fieldKey: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedField(fieldKey);
      setTimeout(() => setCopiedField(null), 1800);
    });
  };

  return (
    <div className="mt-6 rounded-xl border border-border bg-muted/30 overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-muted/50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <KeyRound size={14} className="text-primary" />
          <span className="text-xs font-600 text-foreground">
            Demo Credentials
          </span>
          <span className="badge-base bg-secondary text-primary text-[10px] px-1.5">
            {credentials.length} accounts
          </span>
        </div>
        {expanded ? (
          <ChevronUp size={14} className="text-muted-foreground" />
        ) : (
          <ChevronDown size={14} className="text-muted-foreground" />
        )}
      </button>

      {expanded && (
        <div className="px-4 pb-4 space-y-3 fade-in">
          <p className="text-[11px] text-muted-foreground">
            Click a row to autofill the login form, or copy individual fields.
          </p>
          {credentials.map((cred) => (
            <div
              key={`demo-${cred.role}`}
              className="rounded-lg border border-border bg-card overflow-hidden"
            >
              {/* Role header — click to autofill */}
              <button
                type="button"
                onClick={() => onSelect(cred)}
                className="w-full flex items-center justify-between px-3 py-2 bg-secondary/50 hover:bg-secondary transition-colors text-left"
              >
                <div className="flex items-center gap-2">
                  <span className="badge-base bg-primary text-primary-foreground text-[10px] px-1.5">
                    {cred.role}
                  </span>
                  <span className="text-xs font-500 text-foreground">
                    {cred.label}
                  </span>
                </div>
                <span className="text-[10px] text-primary font-500">
                  Use →
                </span>
              </button>

              {/* Fields */}
              <div className="divide-y divide-border">
                {/* Email row */}
                <div className="flex items-center justify-between px-3 py-1.5">
                  <div>
                    <p className="text-[10px] text-muted-foreground">Email</p>
                    <p className="text-xs font-500 text-foreground font-tabular">
                      {cred.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(cred.email, `${cred.role}-email`)}
                    className="w-6 h-6 rounded-md flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                    aria-label={`Copy email for ${cred.label}`}
                  >
                    {copiedField === `${cred.role}-email` ? (
                      <Check size={11} className="text-green-600" />
                    ) : (
                      <Copy size={11} />
                    )}
                  </button>
                </div>

                {/* Password row */}
                <div className="flex items-center justify-between px-3 py-1.5">
                  <div>
                    <p className="text-[10px] text-muted-foreground">Password</p>
                    <p className="text-xs font-500 text-foreground font-tabular tracking-wider">
                      {'•'.repeat(cred.password.length)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopy(cred.password, `${cred.role}-password`)
                    }
                    className="w-6 h-6 rounded-md flex items-center justify-center text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                    aria-label={`Copy password for ${cred.label}`}
                  >
                    {copiedField === `${cred.role}-password` ? (
                      <Check size={11} className="text-green-600" />
                    ) : (
                      <Copy size={11} />
                    )}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}