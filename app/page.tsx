"use client";

import { useState, useEffect } from "react";
import PaginatedBookGrid from "@/components/PaginatedBookGrid";
import ScrollToTop from "@/components/ScrollToTop";
import { Tabs, Button, Skeleton } from "antd";
import { SettingOutlined } from "@ant-design/icons";
import { useAuth } from "@/context/auth";
import Link from "next/link";
import bookService, { BookType } from "@/services/book/book.service";
import comicService, { ComicType } from "@/services/comic/comic.service";

interface DisplayItem {
  id: string;
  bookName: string;
  bookCover: string;
  chapter: number;
  genres: string[];
  description: string;
  rating: number;
  views: number;
  followers: number;
  bookPrice?: string;
}

type RawBook = BookType & { id?: string; chapter?: number; rating?: number; views?: number; followers?: number };
type RawComic = ComicType & { comicId?: string; chapter?: number };

export default function Home() {
  const [activeTab, setActiveTab] = useState("all");
  const { isAdmin } = useAuth();
  const [books, setBooks] = useState<DisplayItem[]>([]);
  const [comics, setComics] = useState<DisplayItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      const [booksData, comicsData] = await Promise.all([
        bookService.getAllBooks(),
        comicService.getAllComics(),
      ]);
      
      // Map dữ liệu từ API để có field `id` cho BookGrid
      const mappedBooks: DisplayItem[] = ((booksData || []) as RawBook[]).map((book) => ({
        id: book.bookId || book.id || "",
        bookName: book.bookName,
        bookCover: book.bookCover,
        chapter: book.chapter || 0,
        genres: book.bookGenre ? [book.bookGenre] : [],
        description: book.bookDescription,
        rating: book.rating || 4,
        views: book.views || 0,
        followers: book.followers || 0,
        bookPrice: book.bookPrice,
      }));

      const mappedComics: DisplayItem[] = ((comicsData || []) as RawComic[]).map((comic) => ({
        id: comic.comicId || comic.id || "",
        bookName: comic.comicName,
        bookCover: comic.comicCover,
        chapter: comic.chapter || 0,
        genres: comic.comicGenre ? [comic.comicGenre] : [],
        description: comic.comicDescription,
        rating: comic.rating || 4,
        views: comic.views || 0,
        followers: comic.followers || 0,
      }));

      setBooks(mappedBooks);
      setComics(mappedComics);
    } catch (error) {
      console.error("Failed to fetch data:", error);
      setBooks([]);
      setComics([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const tabItems = [
    {
      key: "all",
      label: "TẤT CẢ",
      children: loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 py-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-gray-800/80 border border-gray-700 rounded-xl p-4">
              <Skeleton active avatar={{ shape: "square", size: 96 }} paragraph={{ rows: 3 }} />
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-12">
          {books.length > 0 && <PaginatedBookGrid books={books} type="sach" title="📚 Tiểu thuyết - Truyện chữ" />}
          {books.length > 0 && <div className="border-t border-gray-700"></div>}
          {comics.length > 0 && <PaginatedBookGrid books={comics} type="truyen" title="🔥 Truyện Tranh HOT" />}
          {books.length === 0 && comics.length === 0 && (
            <div className="text-center text-gray-400 py-12">Không có dữ liệu</div>
          )}
        </div>
      ),
    },
    {
      key: "popular",
      label: "TRUYỆN HAY",
      children: loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 py-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-gray-800/80 border border-gray-700 rounded-xl p-4">
              <Skeleton active avatar={{ shape: "square", size: 96 }} paragraph={{ rows: 3 }} />
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-12">
          {comics.length > 0 && (
            <PaginatedBookGrid
              books={[...comics].sort((a, b) => (b.rating || 0) - (a.rating || 0))}
              type="truyen"
              title="⭐ Truyện hay của tuần"
            />
          )}
          {comics.length === 0 && <div className="text-center text-gray-400 py-12">Không có dữ liệu</div>}
        </div>
      ),
    },
    {
      key: "books",
      label: "SÁCH BÁN CHẠY",
      children: loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 py-6">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-gray-800/80 border border-gray-700 rounded-xl p-4">
              <Skeleton active avatar={{ shape: "square", size: 96 }} paragraph={{ rows: 3 }} />
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-12">
          {books.length > 0 && <PaginatedBookGrid books={books} type="sach" title="📚 Sách - Tiểu thuyết" />}
          {books.length === 0 && <div className="text-center text-gray-400 py-12">Không có dữ liệu</div>}
        </div>
      ),
    },
  ];

  return (
    <div className="bg-gray-900 min-h-screen">
      {/* Admin Quick Access Bar */}
      {isAdmin && (
        <div className="bg-yellow-500 p-2 text-center flex justify-center items-center gap-4">
          <span className="font-bold text-gray-900">Đang đăng nhập với quyền ADMIN</span>
          <Link href="/admin">
            <Button type="primary" size="small" icon={<SettingOutlined />} className="bg-gray-900 border-none">
              Vào Dashboard
            </Button>
          </Link>
        </div>
      )}

      {/* Header Section */}
      <div className="bg-linear-to-r from-red-600 to-red-800 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold mb-2">Chào mừng đến với DanComic</h1>
          <p className="text-lg text-red-100">
            Khám phá vô số truyện tranh online và tiểu thuyết đa thể loại.
          </p>
        </div>
      </div>

      {/* Tabs Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={tabItems}
          className="dancomic-tabs"
          tabBarStyle={{
            backgroundColor: "transparent",
            borderBottom: "2px solid #374151",
          }}
        />
      </div>
      <ScrollToTop />
    </div>
  );
}
