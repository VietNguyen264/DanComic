"use client";

import { useEffect, useState } from "react";
import { Button, Spin, message, Rate, Input } from "antd";
import { ArrowLeftOutlined, ShoppingCartOutlined, ThunderboltOutlined } from "@ant-design/icons";
import Link from "next/link";
import Image from "next/image";
import bookService, { BookType } from "@/services/book/book.service";
import { useParams, useRouter } from "next/navigation";

export default function BookDetailPage() {
  const params = useParams();
  const router = useRouter();
  const bookId = params.id as string;
  const [book, setBook] = useState<BookType | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [rating, setRating] = useState(4.5);

  useEffect(() => {
    const fetchBook = async () => {
      if (!bookId) return;
      setLoading(true);
      try {
        const data = await bookService.getBookById(bookId);
        if (data) {
          setBook(data);
        } else {
          message.error("Không tìm thấy sách");
        }
      } catch (error) {
        console.error("Error fetching book:", error);
        message.error("Lỗi khi tải sách");
      } finally {
        setLoading(false);
      }
    };

    fetchBook();
  }, [bookId]);

  const addItemToCart = () => {
    if (quantity <= 0) return false;
    const cart = JSON.parse(localStorage.getItem("cart") || "{}");
    if (cart[bookId]) {
      cart[bookId].quantity += quantity;
    } else {
      cart[bookId] = {
        bookId,
        quantity,
        addedDate: new Date().toISOString(),
      };
    }
    localStorage.setItem("cart", JSON.stringify(cart));
    window.dispatchEvent(new Event("dancomic:storage-updated"));
    return true;
  };

  const handleAddToCart = () => {
    if (addItemToCart()) {
      message.success(`Đã thêm ${quantity} cuốn sách vào giỏ hàng`);
      setQuantity(1);
    }
  };

  const handleBuyNow = () => {
    if (addItemToCart()) {
      router.push("/gio-hang");
    }
  };

  if (loading) {
    return (
      <div className="bg-gray-900 min-h-screen flex items-center justify-center">
        <Spin size="large" />
      </div>
    );
  }

  if (!book) {
    return (
      <div className="bg-gray-900 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Không tìm thấy sách</h1>
          <Link href="/danh-sach/sach">
            <Button type="primary" danger icon={<ArrowLeftOutlined />}>
              Quay lại danh sách
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const price = parseInt(book.bookPrice?.replace(/[^0-9]/g, "") || "0", 10);
  const inStock = true;

  return (
    <div className="bg-gray-900 min-h-screen py-8 text-white">
      {/* Header */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mb-6">
        <Link href="/danh-sach/sach">
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            style={{ color: "#e5e7eb" }}
            className="hover:text-white"
          >
            Quay lại danh sách sách
          </Button>
        </Link>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 bg-gray-800/60 border border-gray-700/80 rounded-2xl p-6 sm:p-8">
          {/* Book Image */}
          <div className="flex justify-center md:justify-start">
            <div className="relative w-full max-w-xs">
              <Image
                src={book.bookCover}
                alt={book.bookName}
                width={300}
                height={420}
                className="w-full rounded-xl shadow-2xl object-cover"
              />
              <div className="mt-4 text-center">
                <span className="inline-block bg-amber-500/15 text-amber-400 px-3.5 py-1 rounded-full text-sm font-medium border border-amber-500/30">
                  {book.bookGenre}
                </span>
              </div>
            </div>
          </div>

          {/* Book Details */}
          <div className="md:col-span-2">
            <h1 className="text-3xl sm:text-4xl font-bold text-white mb-3">
              {book.bookName}
            </h1>

            <div className="flex items-center gap-3 mb-6">
              <Rate value={rating} onChange={setRating} allowHalf />
              <span className="text-gray-400 text-sm">({rating.toFixed(1)}/5 sao)</span>
            </div>

            {/* Price and Stock */}
            <div className="bg-gray-900/80 border border-gray-700 rounded-xl p-5 mb-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-gray-400 text-sm mb-1">Giá bán</p>
                  <p className="text-3xl font-bold text-red-400">
                    {price.toLocaleString("vi-VN")} ₫
                  </p>
                </div>
                <div>
                  <p className="text-gray-400 text-sm mb-1">Tình trạng</p>
                  <p className="text-xl font-semibold">
                    <span className={inStock ? "text-emerald-400" : "text-red-500"}>
                      {inStock ? "✓ Còn hàng" : "Hết hàng"}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            {/* Quantity Selector */}
            <div className="mb-6">
              <p className="text-gray-300 font-medium mb-2 text-sm">Số lượng:</p>
              <div className="flex items-center gap-2">
                <Button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="bg-gray-800 border-gray-600 text-white"
                >
                  −
                </Button>
                <Input
                  type="number"
                  min={1}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value, 10) || 1))}
                  className="w-20 text-center bg-gray-900 border-gray-600 text-white"
                />
                <Button
                  onClick={() => setQuantity(quantity + 1)}
                  className="bg-gray-800 border-gray-600 text-white"
                >
                  +
                </Button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 mb-8">
              <Button
                type="primary"
                danger
                size="large"
                icon={<ShoppingCartOutlined />}
                onClick={handleAddToCart}
                disabled={!inStock}
                className="flex-1 bg-[#E53E3E] border-[#E53E3E] font-semibold"
              >
                Thêm vào giỏ hàng
              </Button>
              <Button
                size="large"
                icon={<ThunderboltOutlined />}
                onClick={handleBuyNow}
                disabled={!inStock}
                className="flex-1 bg-amber-500 border-amber-500 text-gray-950 font-semibold hover:bg-amber-400"
              >
                Mua ngay
              </Button>
            </div>

            {/* Book Description */}
            <div className="border-t border-gray-700 pt-6">
              <h3 className="text-lg font-bold text-white mb-3">Mô tả sản phẩm</h3>
              <p className="text-gray-300 leading-relaxed whitespace-pre-wrap text-sm sm:text-base">
                {book.bookDescription}
              </p>
            </div>

            {/* Additional Info */}
            <div className="border-t border-gray-700 mt-6 pt-6 grid grid-cols-2 gap-4">
              <div>
                <p className="text-gray-400 text-xs mb-1">Thể loại</p>
                <p className="font-semibold text-gray-200">{book.bookGenre}</p>
              </div>
              <div>
                <p className="text-gray-400 text-xs mb-1">Ngày cập nhật</p>
                <p className="font-semibold text-gray-200">
                  {book.updatedAt ? new Date(book.updatedAt).toLocaleDateString("vi-VN") : "Đang cập nhật"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
