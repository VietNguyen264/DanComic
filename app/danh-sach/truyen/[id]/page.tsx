"use client";

import { useEffect, useState } from "react";
import { Button, Spin, message, Rate, Modal, Divider, Select } from "antd";
import {
  ArrowLeftOutlined,
  HeartOutlined,
  HeartFilled,
  EyeOutlined,
  BookOutlined,
  StarFilled,
  LeftOutlined,
  RightOutlined,
} from "@ant-design/icons";
import Link from "next/link";
import Image from "next/image";
import comicService, { ComicType } from "@/services/comic/comic.service";
import { useParams } from "next/navigation";
import { useAuth } from "@/context/auth";

interface ChapterItem {
  id: string;
  number: number;
  title: string;
  date: string;
}

const generateMockChapters = (): ChapterItem[] => {
  const chapters: ChapterItem[] = [];
  const now = Date.now();
  for (let i = 1; i <= 50; i++) {
    chapters.push({
      id: i.toString(),
      number: i,
      title: `Chương ${i}`,
      date: new Date(now - (50 - i) * 24 * 60 * 60 * 1000).toLocaleDateString("vi-VN"),
    });
  }
  return chapters.reverse();
};

export default function ComicDetailPage() {
  const params = useParams();
  const comicId = params.id as string;
  const { isLoggedIn } = useAuth();
  const [comic, setComic] = useState<ComicType | null>(null);
  const [loading, setLoading] = useState(true);
  const [chapters, setChapters] = useState<ChapterItem[]>([]);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [userRating, setUserRating] = useState(0);
  const [readingChapter, setReadingChapter] = useState<number | null>(null);
  const [lastReadChapter, setLastReadChapter] = useState<number | null>(null);

  useEffect(() => {
    const fetchComic = async () => {
      if (!comicId) return;
      setLoading(true);
      try {
        const data = await comicService.getComicById(comicId);
        if (data) {
          setComic(data);
          setChapters(generateMockChapters());

          const bookmarks = JSON.parse(localStorage.getItem("bookmarks") || "{}");
          setIsBookmarked(!!bookmarks[comicId]);

          const ratings = JSON.parse(localStorage.getItem("comicRatings") || "{}");
          setUserRating(ratings[comicId] || 0);

          const history = JSON.parse(localStorage.getItem("readingHistory") || "{}");
          if (history[comicId]) {
            setLastReadChapter(history[comicId]);
          }
        } else {
          message.error("Không tìm thấy truyện");
        }
      } catch (error) {
        console.error("Error fetching comic:", error);
        message.error("Lỗi khi tải truyện");
      } finally {
        setLoading(false);
      }
    };

    fetchComic();
  }, [comicId]);

  const handleBookmark = () => {
    const bookmarks = JSON.parse(localStorage.getItem("bookmarks") || "{}");
    if (isBookmarked) {
      delete bookmarks[comicId];
      message.success("Đã bỏ theo dõi truyện");
    } else {
      bookmarks[comicId] = {
        id: comicId,
        name: comic?.comicName,
        date: new Date().toISOString(),
      };
      message.success("Đã thêm vào danh sách theo dõi");
    }
    localStorage.setItem("bookmarks", JSON.stringify(bookmarks));
    window.dispatchEvent(new Event("dancomic:storage-updated"));
    setIsBookmarked(!isBookmarked);
  };

  const handleRating = (value: number) => {
    if (!isLoggedIn) {
      message.warning("Vui lòng đăng nhập để đánh giá");
      return;
    }

    const ratings = JSON.parse(localStorage.getItem("comicRatings") || "{}");
    ratings[comicId] = value;
    localStorage.setItem("comicRatings", JSON.stringify(ratings));
    setUserRating(value);
    message.success(`Bạn đã đánh giá ${value} sao`);
  };

  const handleReadChapter = (chapterNumber: number) => {
    setReadingChapter(chapterNumber);
    setLastReadChapter(chapterNumber);
    const history = JSON.parse(localStorage.getItem("readingHistory") || "{}");
    history[comicId] = chapterNumber;
    localStorage.setItem("readingHistory", JSON.stringify(history));
  };

  if (loading) {
    return (
      <div className="bg-gray-900 min-h-screen flex items-center justify-center">
        <Spin size="large" />
      </div>
    );
  }

  if (!comic) {
    return (
      <div className="bg-gray-900 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">Không tìm thấy truyện</h1>
          <Link href="/danh-sach/truyen">
            <Button type="primary" danger icon={<ArrowLeftOutlined />}>
              Quay lại danh sách
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 min-h-screen text-white py-8">
      {/* Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6">
        <Link href="/danh-sach/truyen">
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            style={{ color: "#e5e7eb" }}
            className="hover:text-white"
          >
            Quay lại danh sách truyện
          </Button>
        </Link>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Title and Genre */}
        <h1 className="text-3xl sm:text-4xl font-bold mb-3">{comic.comicName}</h1>
        <div className="flex gap-2 mb-6 flex-wrap">
          <span className="bg-red-600/20 text-red-400 border border-red-500/30 px-3 py-1 rounded-full text-sm font-medium">
            {comic.comicGenre}
          </span>
          {comic.comicAuthor && (
            <span className="bg-gray-800 text-gray-300 border border-gray-700 px-3 py-1 rounded-full text-sm">
              Tác giả: {comic.comicAuthor}
            </span>
          )}
        </div>

        {/* Stats Bar */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-gray-800/80 border border-gray-700 p-4 rounded-xl">
            <div className="flex items-center gap-2 text-gray-400 text-sm mb-1">
              <StarFilled className="text-yellow-400" /> Đánh giá
            </div>
            <p className="text-2xl font-bold text-yellow-400">{comic.rating || 4.5}/5</p>
          </div>
          <div className="bg-gray-800/80 border border-gray-700 p-4 rounded-xl">
            <div className="flex items-center gap-2 text-gray-400 text-sm mb-1">
              <EyeOutlined /> Lượt xem
            </div>
            <p className="text-2xl font-bold">{comic.views?.toLocaleString("vi-VN") || "0"}</p>
          </div>
          <div className="bg-gray-800/80 border border-gray-700 p-4 rounded-xl">
            <div className="flex items-center gap-2 text-gray-400 text-sm mb-1">
              <HeartFilled className="text-red-400" /> Theo dõi
            </div>
            <p className="text-2xl font-bold">{comic.followers?.toLocaleString("vi-VN") || "0"}</p>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 mb-10">
          {/* Cover Image */}
          <div className="lg:col-span-1 flex justify-center">
            <div className="relative w-full max-w-xs">
              <Image
                src={comic.comicCover}
                alt={comic.comicName}
                width={250}
                height={350}
                className="w-full rounded-xl shadow-2xl object-cover"
              />
            </div>
          </div>

          {/* Details */}
          <div className="lg:col-span-3">
            <h3 className="text-xl font-bold mb-3">Giới thiệu nội dung</h3>
            <p className="text-gray-300 mb-6 leading-relaxed whitespace-pre-wrap">
              {comic.comicDescription}
            </p>

            <Divider className="border-gray-700" />

            {/* Rating Section */}
            <div className="mb-6">
              <p className="text-base font-semibold mb-2">Đánh giá của bạn</p>
              <Rate
                value={userRating}
                onChange={handleRating}
                disabled={!isLoggedIn}
                className="text-yellow-400"
              />
              {!isLoggedIn && (
                <p className="text-gray-400 text-xs mt-1.5">
                  Đăng nhập để gửi đánh giá cho bộ truyện này
                </p>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 flex-wrap">
              <Button
                type="primary"
                danger
                size="large"
                icon={<BookOutlined />}
                onClick={() => handleReadChapter(lastReadChapter || 1)}
                className="bg-[#E53E3E] border-[#E53E3E] font-semibold"
              >
                {lastReadChapter ? `Đọc tiếp Chương ${lastReadChapter}` : "Đọc từ Chương 1"}
              </Button>

              <Button
                size="large"
                icon={<BookOutlined />}
                onClick={() => {
                  if (chapters.length > 0) {
                    handleReadChapter(chapters[0].number);
                  }
                }}
              >
                Đọc chương mới nhất
              </Button>

              <Button
                size="large"
                icon={isBookmarked ? <HeartFilled className="text-red-500" /> : <HeartOutlined />}
                onClick={handleBookmark}
                className={isBookmarked ? "border-red-500 text-red-400" : ""}
              >
                {isBookmarked ? "Đã theo dõi" : "Theo dõi"}
              </Button>
            </div>
          </div>
        </div>

        {/* Chapters Section */}
        <div className="mb-8">
          <h3 className="text-2xl font-bold mb-4">Danh sách chương ({chapters.length})</h3>

          <div className="bg-gray-800/80 border border-gray-700 rounded-xl overflow-hidden">
            <div className="max-h-96 overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 p-4">
                {chapters.map((chapter) => {
                  const isLastRead = lastReadChapter === chapter.number;
                  return (
                    <button
                      key={chapter.id}
                      onClick={() => handleReadChapter(chapter.number)}
                      className={`p-3 rounded-lg text-left transition duration-200 cursor-pointer border ${
                        isLastRead
                          ? "bg-red-600/20 border-red-500 text-white"
                          : "bg-gray-700/70 border-gray-600/50 hover:bg-red-700/80 hover:border-red-500 text-gray-100"
                      }`}
                    >
                      <div className="font-semibold flex items-center justify-between">
                        <span>{chapter.title}</span>
                        {isLastRead && (
                          <span className="text-[11px] bg-red-600 text-white px-2 py-0.5 rounded-full">
                            Đang đọc
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-gray-400 mt-0.5">{chapter.date}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Chapter Reader Modal */}
      <Modal
        open={readingChapter !== null}
        onCancel={() => setReadingChapter(null)}
        footer={null}
        width={820}
        centered
        title={
          <div className="flex items-center justify-between pr-8 gap-3 flex-wrap">
            <span className="font-bold text-base">
              {comic.comicName} — Chương {readingChapter}
            </span>
            <Select
              size="small"
              value={readingChapter ?? undefined}
              onChange={(val) => handleReadChapter(val)}
              style={{ width: 140 }}
              options={chapters.map((ch) => ({
                label: ch.title,
                value: ch.number,
              }))}
            />
          </div>
        }
      >
        <div className="space-y-4">
          <div className="bg-gray-900 text-gray-200 rounded-xl p-6 max-h-[60vh] overflow-y-auto space-y-4">
            <div className="text-center border-b border-gray-800 pb-4">
              <h4 className="text-xl font-bold text-white mb-1">
                Chương {readingChapter}: Khởi đầu hành trình mới
              </h4>
              <p className="text-xs text-gray-400">
                {comic.comicName} • Tác giả: {comic.comicAuthor || "Đang cập nhật"}
              </p>
            </div>
            <div className="flex justify-center">
              <Image
                src={comic.comicCover}
                alt={`${comic.comicName} - Chương ${readingChapter}`}
                width={420}
                height={580}
                className="rounded-lg shadow-lg object-cover"
              />
            </div>
            <p className="text-sm text-gray-300 leading-relaxed text-center max-w-xl mx-auto">
              Nội dung trang truyện mẫu cho Chương {readingChapter}. Bạn có thể chuyển nhanh giữa các chương bằng thanh điều hướng bên dưới; hệ thống tự động lưu vị trí chương đang đọc.
            </p>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2">
            <Button
              icon={<LeftOutlined />}
              disabled={!readingChapter || readingChapter <= 1}
              onClick={() => readingChapter && handleReadChapter(readingChapter - 1)}
            >
              Chương trước
            </Button>
            <Button onClick={() => setReadingChapter(null)}>Đóng</Button>
            <Button
              type="primary"
              danger
              icon={<RightOutlined />}
              iconPlacement="end"
              disabled={!readingChapter || readingChapter >= chapters.length}
              onClick={() => readingChapter && handleReadChapter(readingChapter + 1)}
            >
              Chương sau
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
