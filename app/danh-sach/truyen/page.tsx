"use client";

import { useState, useEffect, useMemo, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import BookGrid from "@/components/BookGrid";
import ScrollToTop from "@/components/ScrollToTop";
import { Select, Input, Skeleton } from "antd";
import { SearchOutlined } from "@ant-design/icons";
import comicService, { ComicType } from "@/services/comic/comic.service";

const ITEMS_PER_PAGE = 12;

interface DisplayComic {
  id: string;
  bookName: string;
  bookCover: string;
  chapter: number;
  genres: string[];
  description: string;
  rating: number;
  views: number;
  followers: number;
}

type RawComic = ComicType & { comicId?: string; chapter?: number };

function TruyenListContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";

  const [comics, setComics] = useState<DisplayComic[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<string>("default");
  const [currentPage, setCurrentPage] = useState(0);

  useEffect(() => {
    setSearchTerm(searchParams.get("q") || "");
    setCurrentPage(0);
  }, [searchParams]);

  useEffect(() => {
    const fetchComics = async () => {
      try {
        setLoading(true);
        const comicsData = await comicService.getAllComics();

        const mappedComics: DisplayComic[] = ((comicsData || []) as RawComic[]).map((comic) => ({
          id: comic.comicId || comic.id || "",
          bookName: comic.comicName,
          bookCover: comic.comicCover,
          chapter: comic.chapter || 50,
          genres: comic.comicGenre ? [comic.comicGenre] : [],
          description: comic.comicDescription,
          rating: comic.rating || 4.5,
          views: comic.views || 0,
          followers: comic.followers || 0,
        }));

        setComics(mappedComics);
      } catch (error) {
        console.error("Failed to fetch comics:", error);
        setComics([]);
      } finally {
        setLoading(false);
      }
    };

    fetchComics();
  }, []);

  const genres = useMemo(
    () => Array.from(new Set(comics.flatMap((comic) => comic.genres))).sort(),
    [comics]
  );

  const filteredComics = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();
    let result = comics.filter((comic) => {
      const matchGenre = !selectedGenre || comic.genres.includes(selectedGenre);
      const matchSearch =
        !keyword ||
        comic.bookName.toLowerCase().includes(keyword) ||
        comic.description.toLowerCase().includes(keyword);
      return matchGenre && matchSearch;
    });

    if (sortBy === "rating") {
      result = [...result].sort((a, b) => b.rating - a.rating);
    } else if (sortBy === "views") {
      result = [...result].sort((a, b) => b.views - a.views);
    } else if (sortBy === "name") {
      result = [...result].sort((a, b) => a.bookName.localeCompare(b.bookName, "vi"));
    }

    return result;
  }, [comics, selectedGenre, searchTerm, sortBy]);

  const totalPages = Math.ceil(filteredComics.length / ITEMS_PER_PAGE);
  const startIndex = currentPage * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const displayedComics = filteredComics.slice(startIndex, endIndex);

  return (
    <div className="bg-gray-900 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">
            🔥 Danh sách Truyện Tranh Online
          </h1>
          <p className="text-gray-400">
            Cập nhật liên tục các bộ truyện tranh hấp dẫn thuộc nhiều thể loại
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-gray-800/80 border border-gray-700 rounded-xl p-4 mb-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          <Input
            size="large"
            allowClear
            prefix={<SearchOutlined className="text-gray-400" />}
            placeholder="Tìm theo tên truyện hoặc mô tả..."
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
              { label: "Đánh giá cao nhất", value: "rating" },
              { label: "Lượt xem nhiều nhất", value: "views" },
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
        ) : displayedComics.length > 0 ? (
          <>
            <BookGrid books={displayedComics} type="truyen" />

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
              Hiển thị {startIndex + 1} - {Math.min(endIndex, filteredComics.length)} trong {filteredComics.length} truyện
            </div>
          </>
        ) : (
          <div className="text-center py-16 bg-gray-800/50 border border-gray-700 rounded-xl">
            <p className="text-gray-400 text-lg">Không tìm thấy truyện phù hợp.</p>
          </div>
        )}
      </div>
      <ScrollToTop />
    </div>
  );
}

export default function TruyenPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-gray-900 min-h-screen py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Skeleton active paragraph={{ rows: 6 }} />
          </div>
        </div>
      }
    >
      <TruyenListContent />
    </Suspense>
  );
}
