"use client";

import { useState, useEffect, useMemo } from "react";
import BookGrid from "@/components/BookGrid";
import ScrollToTop from "@/components/ScrollToTop";
import { Select, Input, Skeleton } from "antd";
import { SearchOutlined } from "@ant-design/icons";
import bookService, { BookType } from "@/services/book/book.service";

const ITEMS_PER_PAGE = 12;

interface DisplayBook {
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
  priceNum: number;
}

type RawBook = BookType & { id?: string; chapter?: number; rating?: number; views?: number; followers?: number };

export default function SachPage() {
  const [books, setBooks] = useState<DisplayBook[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<string>("default");
  const [currentPage, setCurrentPage] = useState(0);

  useEffect(() => {
    const fetchBooks = async () => {
      try {
        setLoading(true);
        const booksData = await bookService.getAllBooks();

        const mappedBooks: DisplayBook[] = ((booksData || []) as RawBook[]).map((book) => ({
          id: book.bookId || book.id || "",
          bookName: book.bookName,
          bookCover: book.bookCover,
          chapter: book.chapter || 0,
          genres: book.bookGenre ? [book.bookGenre] : [],
          description: book.bookDescription,
          rating: book.rating || 4.5,
          views: book.views || 0,
          followers: book.followers || 0,
          bookPrice: book.bookPrice,
          priceNum: parseInt((book.bookPrice || "0").replace(/[^0-9]/g, ""), 10) || 0,
        }));

        setBooks(mappedBooks);
      } catch (error) {
        console.error("Failed to fetch books:", error);
        setBooks([]);
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, []);

  const genres = useMemo(
    () => Array.from(new Set(books.flatMap((book) => book.genres))).sort(),
    [books]
  );

  const filteredBooks = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();
    let result = books.filter((book) => {
      const matchGenre = !selectedGenre || book.genres.includes(selectedGenre);
      const matchSearch =
        !keyword ||
        book.bookName.toLowerCase().includes(keyword) ||
        book.description.toLowerCase().includes(keyword);
      return matchGenre && matchSearch;
    });

    if (sortBy === "price-asc") {
      result = [...result].sort((a, b) => a.priceNum - b.priceNum);
    } else if (sortBy === "price-desc") {
      result = [...result].sort((a, b) => b.priceNum - a.priceNum);
    } else if (sortBy === "rating") {
      result = [...result].sort((a, b) => b.rating - a.rating);
    } else if (sortBy === "name") {
      result = [...result].sort((a, b) => a.bookName.localeCompare(b.bookName, "vi"));
    }

    return result;
  }, [books, selectedGenre, searchTerm, sortBy]);

  const totalPages = Math.ceil(filteredBooks.length / ITEMS_PER_PAGE);
  const startIndex = currentPage * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const displayedBooks = filteredBooks.slice(startIndex, endIndex);

  return (
    <div className="bg-gray-900 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">
            📚 Danh sách Sách & Tiểu thuyết
          </h1>
          <p className="text-gray-400">
            Khám phá và chọn mua những đầu sách, tiểu thuyết nổi bật tại DanComic
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-gray-800/80 border border-gray-700 rounded-xl p-4 mb-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input
            size="large"
            allowClear
            prefix={<SearchOutlined className="text-gray-400" />}
            placeholder="Tìm theo tên sách hoặc mô tả..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(0);
            }}
          />

          <Select
            size="large"
            allowClear
            placeholder="Lọc theo thể loại"
            value={selectedGenre}
            onChange={(val) => {
              setSelectedGenre(val || null);
              setCurrentPage(0);
            }}
            options={genres.map((g) => ({ label: g, value: g }))}
            className="w-full"
          />

          <Select
            size="large"
            value={sortBy}
            onChange={(val) => {
              setSortBy(val);
              setCurrentPage(0);
            }}
            options={[
              { label: "Sắp xếp: Mặc định", value: "default" },
              { label: "Giá: Thấp đến cao", value: "price-asc" },
              { label: "Giá: Cao đến thấp", value: "price-desc" },
              { label: "Đánh giá cao nhất", value: "rating" },
              { label: "Tên A → Z", value: "name" },
            ]}
            className="w-full"
          />
        </div>

        {/* Content */}
        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-gray-800/80 border border-gray-700 rounded-xl p-4">
                <Skeleton active avatar={{ shape: "square", size: 96 }} paragraph={{ rows: 3 }} />
              </div>
            ))}
          </div>
        ) : displayedBooks.length > 0 ? (
          <>
            <BookGrid books={displayedBooks} type="sach" />

            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-8">
                {currentPage > 0 && (
                  <button
                    onClick={() => setCurrentPage(currentPage - 1)}
                    className="px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-gray-200 hover:bg-gray-700 cursor-pointer"
                  >
                    ←
                  </button>
                )}

                <div className="flex gap-1.5">
                  {Array.from({ length: totalPages }).map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentPage(index)}
                      className={`w-10 h-10 rounded-lg font-medium cursor-pointer ${
                        index === currentPage
                          ? "bg-red-600 text-white"
                          : "bg-gray-800 border border-gray-700 text-gray-300 hover:bg-gray-700"
                      }`}
                    >
                      {index + 1}
                    </button>
                  ))}
                </div>

                {currentPage < totalPages - 1 && (
                  <button
                    onClick={() => setCurrentPage(currentPage + 1)}
                    className="px-3 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 cursor-pointer"
                  >
                    →
                  </button>
                )}
              </div>
            )}

            <div className="text-center mt-4 text-sm text-gray-400">
              Hiển thị {startIndex + 1} - {Math.min(endIndex, filteredBooks.length)} trong {filteredBooks.length} sách
            </div>
          </>
        ) : (
          <div className="text-center py-16 bg-gray-800/50 border border-gray-700 rounded-xl">
            <p className="text-gray-400 text-lg">Không tìm thấy sách phù hợp.</p>
          </div>
        )}
      </div>
      <ScrollToTop />
    </div>
  );
}
