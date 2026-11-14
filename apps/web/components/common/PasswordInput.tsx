'use client';

import React, { useState } from 'react';
import { Lock, Eye, EyeOff } from 'lucide-react';

interface PasswordInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  minLength?: number;
  autoComplete?: string;
  disabled?: boolean;
  id?: string;
  name?: string;
  className?: string;
}

export default function PasswordInput({
  value,
  onChange,
  placeholder = 'Mật khẩu...',
  required = false,
  minLength,
  autoComplete,
  disabled = false,
  id,
  name,
  className = '',
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative flex items-center min-w-0">
      <div className="absolute left-4 text-amber-500 pointer-events-none z-10">
        <Lock className="w-4 h-4" />
      </div>
      <input
        id={id}
        name={name}
        type={visible ? 'text' : 'password'}
        required={required}
        minLength={minLength}
        autoComplete={autoComplete}
        disabled={disabled}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full min-w-0 appearance-none pl-11 pr-12 py-3.5 bg-[#eef2f7] rounded-xl text-slate-800 text-sm placeholder-slate-400 focus:outline-none shadow-[inset_3px_3px_7px_#d1d9e6,inset_-3px_-3px_7px_#ffffff] transition-all font-mono disabled:opacity-60 ${className}`}
      />
      <button
        type="button"
        disabled={disabled}
        onClick={() => setVisible((prev) => !prev)}
        aria-label={visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
        title={visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
        className="absolute right-3 z-10 w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-amber-600 focus:outline-none transition-colors disabled:opacity-40"
      >
        {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
    </div>
  );
}
