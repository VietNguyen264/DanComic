"use client";

import { useState } from "react";
import BookCard from "./BookCard";

interface PaginatedBookGridProps {
  books: Array<{
    id: string | number;
    bookName: string;
    bookCover: string;
    chapter: number;
    genres: string[];
    description: string;
    rating: number;
    views: number;
    followers: number;
    bookPrice?: string | number;
  }>;
  type: "truyen" | "sach";
  title?: string;
  itemsPerPage?: number;
}

export default function PaginatedBookGrid({
  books,
  type,
  title,
  itemsPerPage = 4,
}: PaginatedBookGridProps) {
  const [currentPage, setCurrentPage] = useState(0);

  const startIndex = currentPage * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentBooks = books.slice(startIndex, endIndex);
  const totalPages = Math.ceil(books.length / itemsPerPage);

  const handlePageClick = (page: number) => {
    setCurrentPage(page);
  };

  const handlePrevious = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNext = () => {
    if (currentPage < totalPages - 1) {
      setCurrentPage(currentPage + 1);
    }
  };

  return (
    <div className="py-4">
      {title && (
        <h2 className="text-2xl font-bold mb-6 text-white">
          {title}
        </h2>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {currentBooks.map((book) => (
          <BookCard key={book.id} {...book} type={type} />
        ))}
      </div>

      {/* Pagination Buttons */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 mt-8">
          {currentPage > 0 && (
            <button
              onClick={handlePrevious}
              aria-label="Trang trước"
              className="px-3 py-2 rounded-lg bg-gray-800 border border-gray-700 text-gray-200 hover:bg-gray-700 transition-colors cursor-pointer"
            >
              ←
            </button>
          )}

          <div className="flex gap-1.5">
            {Array.from({ length: totalPages }).map((_, index) => (
              <button
                key={index}
                onClick={() => handlePageClick(index)}
                className={`w-10 h-10 rounded-lg flex items-center justify-center font-medium transition-colors cursor-pointer ${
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
              onClick={handleNext}
              aria-label="Trang sau"
              className="px-3 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors cursor-pointer"
            >
              →
            </button>
          )}
        </div>
      )}

      {/* Pagination Info */}
      {books.length > 0 && (
        <div className="text-center mt-4 text-sm text-gray-400">
          Hiển thị {startIndex + 1} - {Math.min(endIndex, books.length)} trong {books.length}
        </div>
      )}
    </div>
  );
}
