"use client";

import React from "react";
import Image from "next/image";
import { Button } from "antd";
import { StarFilled, EyeOutlined, HeartOutlined } from "@ant-design/icons";
import { useRouter } from "next/navigation";

interface BookCardProps {
  id: string | number;
  bookName: string;
  bookCover: string;
  chapter: number;
  genres: string[];
  description: string;
  rating: number;
  views: number;
  followers: number;
  type: "truyen" | "sach";
  bookPrice?: string | number;
}

function BookCard({
  id,
  bookName,
  bookCover,
  chapter,
  genres,
  description,
  rating,
  views,
  followers,
  type,
  bookPrice,
}: BookCardProps) {
  const router = useRouter();
  const detailPath =
    type === "truyen" ? `/danh-sach/truyen/${id}` : `/danh-sach/sach/${id}`;

  const formatPrice = (price: string | number) => {
    if (typeof price === "number") {
      return `${price.toLocaleString("vi-VN")} ₫`;
    }
    const numeric = Number(price.replace(/[^0-9]/g, ""));
    if (!Number.isNaN(numeric) && numeric > 0 && !price.includes("₫") && !price.includes("VNĐ")) {
      return `${numeric.toLocaleString("vi-VN")} ₫`;
    }
    return price;
  };

  return (
    <div className="relative flex gap-4 p-4 rounded-xl bg-gray-800/90 border border-gray-700/80 transition-all duration-200 hover:border-red-500/60 hover:shadow-xl hover:shadow-black/30">
      <div className="absolute right-4 top-4 z-10">
        <span
          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
            type === "sach"
              ? "bg-amber-500/15 text-amber-400 border-amber-500/30"
              : "bg-red-500/15 text-red-400 border-red-500/30"
          }`}
        >
          {type === "sach" ? "Sách" : "Truyện"}
        </span>
      </div>

      {/* Cover Image */}
      <div
        className="shrink-0 cursor-pointer overflow-hidden rounded-lg"
        onClick={() => router.push(detailPath)}
      >
        <Image
          src={bookCover}
          alt={bookName}
          width={120}
          height={165}
          className="w-[120px] h-[165px] rounded-lg object-cover shadow-md transition-transform duration-300 hover:scale-105"
          priority={false}
        />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0 flex flex-col justify-between">
        {/* Header */}
        <div>
          {type === "truyen" && chapter > 0 && (
            <p className="text-xs font-semibold text-gray-400 mb-1">
              {chapter} Chương
            </p>
          )}

          <h3
            onClick={() => router.push(detailPath)}
            className="text-lg font-bold mb-2 pr-16 text-white hover:text-red-400 transition-colors cursor-pointer line-clamp-2"
          >
            {bookName}
          </h3>

          {/* Genres */}
          <div className="flex gap-1.5 mb-2.5 flex-wrap">
            {genres.map((genre) => (
              <span
                key={genre}
                className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-700/80 text-gray-200 border border-gray-600/60"
              >
                {genre}
              </span>
            ))}
          </div>

          {/* Description */}
          <p className="text-sm line-clamp-2 mb-3 text-gray-300 leading-relaxed">
            {description}
          </p>
        </div>

        {/* Stats & Button */}
        <div className="space-y-2.5">
          {type === "sach" && bookPrice && (
            <div className="text-lg font-bold text-red-400">
              {formatPrice(bookPrice)}
            </div>
          )}

          <div className="flex items-center gap-4 text-xs sm:text-sm text-gray-400">
            <span className="text-yellow-400 font-medium">
              <StarFilled className="mr-1" />
              {rating}
            </span>
            <span>
              <EyeOutlined className="mr-1" />
              {views.toLocaleString("vi-VN")}
            </span>
            <span>
              <HeartOutlined className="mr-1" />
              {followers.toLocaleString("vi-VN")}
            </span>
          </div>

          <Button
            type="primary"
            danger
            onClick={() => router.push(detailPath)}
            className="w-full font-semibold bg-[#E53E3E] border-[#E53E3E] hover:bg-[#c53030]"
          >
            {type === "truyen" ? "ĐỌC TRUYỆN" : "XEM SẢN PHẨM"}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default React.memo(BookCard);
