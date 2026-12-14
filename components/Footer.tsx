"use client";

import Link from "next/link";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-950 text-white py-10 border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {/* About Section */}
          <div>
            <h3 className="text-xl font-bold text-red-500 mb-3">DanComic</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Nền tảng đọc truyện tranh online và mua bán sách truyện uy tín, tin cậy.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-base font-semibold text-white mb-3">Liên kết nhanh</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>
                <Link href="/" className="text-gray-400 hover:text-red-500 transition-colors">
                  Trang chủ
                </Link>
              </li>
              <li>
                <Link href="/danh-sach/truyen" className="text-gray-400 hover:text-red-500 transition-colors">
                  Truyện Online
                </Link>
              </li>
              <li>
                <Link href="/danh-sach/sach" className="text-gray-400 hover:text-red-500 transition-colors">
                  Sách
                </Link>
              </li>
              <li>
                <Link href="/lien-he" className="text-gray-400 hover:text-red-500 transition-colors">
                  Liên hệ
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-base font-semibold text-white mb-3">Liên hệ</h4>
            <p className="text-gray-400 text-sm mb-2">Email: contact@dancomic.com</p>
            <p className="text-gray-400 text-sm">Điện thoại: +84 (0) 123 456 789</p>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-6">
          <p className="text-center text-gray-400 text-sm">
            Copyright © {currentYear} DanComic. All rights reserved.
          </p>
          <p className="text-center text-gray-500 text-xs mt-1.5">
            Designed and developed by Nguyễn Quốc Việt
          </p>
        </div>
      </div>
    </footer>
  );
}
