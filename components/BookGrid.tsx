"use client";

import BookCard from "./BookCard";

interface BookGridProps {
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
}

export default function BookGrid({ books, type, title }: BookGridProps) {
  return (
    <div className="py-2">
      {title && (
        <h2 className="text-2xl font-bold mb-6 text-white">
          {title}
        </h2>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {books.map((book) => (
          <BookCard
            key={book.id}
            {...book}
            type={type}
          />
        ))}
      </div>
    </div>
  );
}
