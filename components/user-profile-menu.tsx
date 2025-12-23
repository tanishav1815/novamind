import React, { useState } from 'react';
import { User, Settings, LogOut, ChevronUp, Moon, Sun, Volume2, VolumeX } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTheme } from 'next-themes';

interface UserProfileMenuProps {
  userEmail?: string | null;
  userName?: string | null;
  onLogout?: () => void;
  onSoundToggle?: () => void;
  isSoundEnabled?: boolean;
}

export const UserProfileMenu: React.FC<UserProfileMenuProps> = ({
  userEmail,
  userName,
  onLogout,
  onSoundToggle,
  isSoundEnabled = true,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const { theme, setTheme } = useTheme();

  const getInitials = (name: string | null | undefined, email: string | null | undefined) => {
    if (name) {
      const names = name.split(' ');
      if (names.length >= 2) {
        return `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase();
      }
      return name[0].toUpperCase();
    }
    if (email) {
      return email[0].toUpperCase();
    }
    return 'U';
  };

  const displayName = userName || userEmail?.split('@')[0] || 'User';
  const initials = getInitials(userName, userEmail);

  return (
    <div className="relative">
      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute bottom-full left-0 right-0 mb-2 bg-white dark:bg-slate-800 rounded-lg shadow-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
          {/* Theme Toggle */}
          <button
            onClick={() => {
              setTheme(theme === 'dark' ? 'light' : 'dark');
              setIsOpen(false);
            }}
            className="w-full px-4 py-3 flex items-center gap-3 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors text-left"
          >
            {theme === 'dark' ? (
              <Sun className="w-5 h-5" />
            ) : (
              <Moon className="w-5 h-5" />
            )}
            <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
          </button>

          {/* Sound Toggle */}
          {onSoundToggle && (
            <button
              onClick={() => {
                onSoundToggle();
                setIsOpen(false);
              }}
              className="w-full px-4 py-3 flex items-center gap-3 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors text-left"
            >
              {isSoundEnabled ? (
                <Volume2 className="w-5 h-5" />
              ) : (
                <VolumeX className="w-5 h-5" />
              )}
              <span>{isSoundEnabled ? 'Mute Sounds' : 'Enable Sounds'}</span>
            </button>
          )}

          {/* Settings */}
          <button
            onClick={() => setIsOpen(false)}
            className="w-full px-4 py-3 flex items-center gap-3 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors text-left"
          >
            <Settings className="w-5 h-5" />
            <span>Settings</span>
          </button>

          {/* Divider */}
          <div className="border-t border-slate-200 dark:border-slate-700" />

          {/* Logout */}
          {onLogout && (
            <button
              onClick={() => {
                onLogout();
                setIsOpen(false);
              }}
              className="w-full px-4 py-3 flex items-center gap-3 hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600 dark:text-red-400 transition-colors text-left"
            >
              <LogOut className="w-5 h-5" />
              <span>Log out</span>
            </button>
          )}
        </div>
      )}

      {/* Profile Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'w-full px-3 py-2 flex items-center gap-3 rounded-lg transition-colors',
          isOpen
            ? 'bg-slate-100 dark:bg-slate-800'
            : 'hover:bg-slate-100 dark:hover:bg-slate-800'
        )}
      >
        {/* Avatar */}
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white font-semibold text-sm">
          {initials}
        </div>

        {/* User Info */}
        <div className="flex-1 text-left overflow-hidden">
          <p className="text-sm font-medium truncate">{displayName}</p>
          {userEmail && (
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {userEmail}
            </p>
          )}
        </div>

        {/* Chevron */}
        <ChevronUp
          className={cn(
            'w-4 h-4 transition-transform',
            isOpen ? 'rotate-180' : ''
          )}
        />
      </button>
    </div>
  );
};
