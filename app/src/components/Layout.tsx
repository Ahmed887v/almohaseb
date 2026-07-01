import { NavLink, Outlet } from 'react-router';
import { BookOpen, LayoutDashboard, Users, LogOut } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

export default function Layout() {
  const { user, isAuthenticated, isLoading, logout } = useAuth({
    redirectOnUnauthenticated: true,
    redirectPath: '/login',
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F5F0EB] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-[#2D5A3D] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return (
    <div dir="rtl" className="min-h-screen bg-[#F5F0EB]">
      {/* Top Navigation */}
      <nav className="sticky top-0 z-50 bg-white border-b border-[#D9D3CC] shadow-sm">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
          {/* Logo + Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#2D5A3D] rounded-lg flex items-center justify-center shadow-md">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#1A1A1A]">
                المحاسب
              </h1>
              <p className="text-xs text-[#8A8A8A]">
                نظام إدارة الأقساط
              </p>
            </div>
          </div>

          {/* Center: Nav Links */}
          <div className="flex items-center gap-1">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `px-3 md:px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150 flex items-center gap-2 ${
                  isActive
                    ? 'bg-[#E8F0EC] text-[#2D5A3D] shadow-sm'
                    : 'text-[#5C5C5C] hover:bg-[#F5F0EB] hover:text-[#1A1A1A]'
                }`
              }
            >
              <LayoutDashboard className="w-4 h-4" />
              <span className="hidden md:inline">الرئيسية</span>
            </NavLink>
            <NavLink
              to="/customers"
              className={({ isActive }) =>
                `px-3 md:px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150 flex items-center gap-2 ${
                  isActive
                    ? 'bg-[#E8F0EC] text-[#2D5A3D] shadow-sm'
                    : 'text-[#5C5C5C] hover:bg-[#F5F0EB] hover:text-[#1A1A1A]'
                }`
              }
            >
              <Users className="w-4 h-4" />
              <span className="hidden md:inline">العملاء</span>
            </NavLink>
          </div>

          {/* Right: User info + Logout */}
          <div className="flex items-center gap-3">
            <span className="hidden md:block text-sm text-[#5C5C5C] max-w-[120px] truncate">
              {user?.name || 'مستخدم'}
            </span>
            <button
              onClick={logout}
              className="p-2 rounded-lg text-[#8A8A8A] hover:bg-[#FCEAE7] hover:text-[#B8321A] transition-colors"
              title="تسجيل الخروج"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </nav>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-8">
        <Outlet />
      </main>
    </div>
  );
}
