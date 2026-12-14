"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { Dropdown, Badge } from "antd";
import {
  UserOutlined,
  MenuOutlined,
  CloseOutlined,
  LogoutOutlined,
  DashboardOutlined,
  ShoppingCartOutlined,
  BookOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { useAuth } from "@/context/auth";

export default function Navbar() {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { isAdmin, isLoggedIn, userName, logout } = useAuth();

  const [bookmarksCount, setBookmarksCount] = useState(0);
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    const syncCounts = () => {
      try {
        const bookmarks = JSON.parse(localStorage.getItem("bookmarks") || "{}");
        const cart = JSON.parse(localStorage.getItem("cart") || "{}");
        setBookmarksCount(Object.keys(bookmarks).length);
        const totalCartQty = Object.values(cart).reduce(
          (sum: number, item: unknown) => {
            const qty = (item as { quantity?: number })?.quantity || 1;
            return sum + qty;
          },
          0
        );
        setCartCount(totalCartQty);
      } catch {
        setBookmarksCount(0);
        setCartCount(0);
      }
    };

    syncCounts();
    window.addEventListener("storage", syncCounts);
    window.addEventListener("focus", syncCounts);
    window.addEventListener("dancomic:storage-updated", syncCounts);
    return () => {
      window.removeEventListener("storage", syncCounts);
      window.removeEventListener("focus", syncCounts);
      window.removeEventListener("dancomic:storage-updated", syncCounts);
    };
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    setMobileMenuOpen(false);
    router.push(`/danh-sach/truyen?q=${encodeURIComponent(trimmed)}`);
  };

  const danh_sachMenuItems = [
    {
      key: "sach",
      label: <Link href="/danh-sach/sach">Sách</Link>,
    },
    {
      key: "truyen",
      label: <Link href="/danh-sach/truyen">Truyện Online</Link>,
    },
  ];

  const userMenuItems = isAdmin
    ? [
        {
          key: "admin",
          icon: <DashboardOutlined />,
          label: <Link href="/admin">Dashboard Admin</Link>,
        },
        {
          key: "logout",
          icon: <LogoutOutlined />,
          label: <span onClick={logout}>Đăng xuất</span>,
        },
      ]
    : isLoggedIn && userName
    ? [
        {
          key: "cart",
          icon: <ShoppingCartOutlined />,
          label: <Link href="/gio-hang">Giỏ hàng ({cartCount})</Link>,
        },
        {
          key: "bookmarks",
          icon: <BookOutlined />,
          label: <Link href="/theo-doi/truyen">Truyện đã theo dõi ({bookmarksCount})</Link>,
        },
        {
          key: "logout",
          icon: <LogoutOutlined />,
          label: <span onClick={logout}>Đăng xuất</span>,
        },
      ]
    : [
        {
          key: "login",
          icon: <UserOutlined />,
          label: <Link href="/auth/login">Đăng nhập</Link>,
        },
      ];

  return (
    <nav className="bg-gray-950/95 backdrop-blur-md text-white border-b border-gray-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 gap-4">
          {/* Logo */}
          <Link href="/" className="text-2xl font-bold text-red-500 hover:text-red-400 transition-colors shrink-0">
            DanComic
          </Link>

          {/* Desktop Quick Search */}
          <form onSubmit={handleSearch} className="hidden lg:flex items-center flex-1 max-w-sm">
            <div className="relative w-full">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm kiếm truyện..."
                className="w-full bg-gray-900 text-sm text-white placeholder-gray-400 border border-gray-700 rounded-full pl-4 pr-10 py-1.5 focus:outline-none focus:border-red-500 transition-colors"
              />
              <button
                type="submit"
                aria-label="Tìm kiếm"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-400 transition-colors cursor-pointer"
              >
                <SearchOutlined />
              </button>
            </div>
          </form>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-6">
            <Link href="/" className="text-gray-200 hover:text-red-500 transition-colors text-sm font-medium">
              Trang chủ
            </Link>

            <Dropdown menu={{ items: danh_sachMenuItems }}>
              <a
                onClick={(e) => e.preventDefault()}
                className="text-gray-200 hover:text-red-500 transition-colors cursor-pointer text-sm font-medium"
              >
                Danh sách
              </a>
            </Dropdown>

            <Link href="/lien-he" className="text-gray-200 hover:text-red-500 transition-colors text-sm font-medium">
              Liên hệ
            </Link>

            {/* Quick Icons: Bookmarks & Cart */}
            <div className="flex items-center gap-4 border-l border-gray-800 pl-4">
              <Link
                href="/theo-doi/truyen"
                title="Truyện đã theo dõi"
                className="text-gray-300 hover:text-red-500 transition-colors"
              >
                <Badge count={bookmarksCount} size="small" color="#E53E3E">
                  <BookOutlined style={{ color: "#e5e7eb", fontSize: 18 }} />
                </Badge>
              </Link>

              <Link
                href="/gio-hang"
                title="Giỏ hàng"
                className="text-gray-300 hover:text-red-500 transition-colors"
              >
                <Badge count={cartCount} size="small" color="#E53E3E">
                  <ShoppingCartOutlined style={{ color: "#e5e7eb", fontSize: 18 }} />
                </Badge>
              </Link>
            </div>

            {isAdmin && (
              <Link
                href="/admin"
                className="text-yellow-400 text-xs font-bold px-2.5 py-1 rounded bg-yellow-500/10 border border-yellow-500/30 hover:bg-yellow-500/20 transition-colors"
              >
                ADMIN
              </Link>
            )}

            {!isAdmin && !isLoggedIn ? (
              <Link
                href="/auth/login"
                className="flex items-center gap-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 px-3.5 py-1.5 rounded-lg transition-colors"
              >
                <UserOutlined />
                Đăng nhập
              </Link>
            ) : (
              <Dropdown menu={{ items: userMenuItems }}>
                <a
                  onClick={(e) => e.preventDefault()}
                  className="flex items-center gap-2 text-sm font-medium text-gray-200 hover:text-red-400 transition-colors cursor-pointer"
                >
                  <UserOutlined />
                  {isLoggedIn && userName ? userName : isAdmin ? "Tài khoản" : "Đăng nhập"}
                </a>
              </Dropdown>
            )}
          </div>

          {/* Mobile Right Actions */}
          <div className="flex md:hidden items-center gap-4">
            <Link href="/gio-hang" title="Giỏ hàng" className="text-gray-200">
              <Badge count={cartCount} size="small" color="#E53E3E">
                <ShoppingCartOutlined style={{ color: "#e5e7eb", fontSize: 18 }} />
              </Badge>
            </Link>
            <button
              aria-label="Mở menu"
              className="text-gray-200 p-1"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <CloseOutlined className="text-lg" /> : <MenuOutlined className="text-lg" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden pb-4 pt-2 space-y-2 border-t border-gray-800">
            <form onSubmit={handleSearch} className="mb-3">
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm kiếm truyện..."
                  className="w-full bg-gray-900 text-sm text-white placeholder-gray-400 border border-gray-700 rounded-lg pl-3 pr-9 py-2 focus:outline-none focus:border-red-500"
                />
                <button
                  type="submit"
                  aria-label="Tìm kiếm"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                >
                  <SearchOutlined />
                </button>
              </div>
            </form>

            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-gray-200 hover:text-red-500 transition-colors py-2"
            >
              Trang chủ
            </Link>
            <Link
              href="/danh-sach/sach"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-gray-200 hover:text-red-500 transition-colors py-2"
            >
              Sách
            </Link>
            <Link
              href="/danh-sach/truyen"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-gray-200 hover:text-red-500 transition-colors py-2"
            >
              Truyện Online
            </Link>
            <Link
              href="/theo-doi/truyen"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-gray-200 hover:text-red-500 transition-colors py-2"
            >
              Truyện đã theo dõi ({bookmarksCount})
            </Link>
            <Link
              href="/gio-hang"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-gray-200 hover:text-red-500 transition-colors py-2"
            >
              Giỏ hàng ({cartCount})
            </Link>
            <Link
              href="/lien-he"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-gray-200 hover:text-red-500 transition-colors py-2"
            >
              Liên hệ
            </Link>

            {isAdmin && (
              <div className="border-t border-gray-800 pt-2 mt-2">
                <Link
                  href="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block text-yellow-400 hover:text-yellow-300 transition-colors py-2 font-semibold"
                >
                  Dashboard Admin
                </Link>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                  }}
                  className="block w-full text-left text-gray-200 hover:text-red-500 transition-colors py-2"
                >
                  Đăng xuất
                </button>
              </div>
            )}

            {isLoggedIn && userName && !isAdmin && (
              <div className="border-t border-gray-800 pt-2 mt-2">
                <p className="text-gray-400 text-sm py-1">Tài khoản: {userName}</p>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logout();
                  }}
                  className="block w-full text-left text-gray-200 hover:text-red-500 transition-colors py-2"
                >
                  Đăng xuất
                </button>
              </div>
            )}

            {!isAdmin && !isLoggedIn && (
              <Link
                href="/auth/login"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-center bg-red-600 text-white hover:bg-red-700 rounded-lg py-2 mt-2 font-medium"
              >
                Đăng nhập
              </Link>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
