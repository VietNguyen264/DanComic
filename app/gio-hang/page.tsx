"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Button,
  Empty,
  Spin,
  message,
  Popconfirm,
  InputNumber,
  Row,
  Col,
  Modal,
  Form,
  Input,
} from "antd";
import {
  ArrowLeftOutlined,
  DeleteOutlined,
  ShoppingOutlined,
  CheckCircleOutlined,
} from "@ant-design/icons";
import ScrollToTop from "@/components/ScrollToTop";
import bookService, { BookType } from "@/services/book/book.service";

interface CartItem {
  bookId: string;
  quantity: number;
  addedDate: string;
}

interface CartBookDetail {
  bookId: string;
  bookName: string;
  bookCover: string;
  bookPrice: string;
  quantity: number;
  addedDate: string;
  genres: string[];
}

interface CheckoutFormValues {
  fullName: string;
  phone: string;
  address: string;
  note?: string;
}

type RawBook = BookType & { id?: string };

export default function GioHangPage() {
  const [cartBooksWithDetails, setCartBooksWithDetails] = useState<CartBookDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState<string | null>(null);
  const [form] = Form.useForm<CheckoutFormValues>();

  useEffect(() => {
    const loadCart = async () => {
      try {
        setLoading(true);
        const cart = JSON.parse(localStorage.getItem("cart") || "{}") as Record<string, CartItem>;

        if (Object.keys(cart).length === 0) {
          setCartBooksWithDetails([]);
          return;
        }

        const allBooks = (await bookService.getAllBooks()) as RawBook[];
        const cartItemsArray = Object.values(cart);
        const mapped = cartItemsArray
          .map((cartItem) => {
            const book = (allBooks || []).find(
              (b) => (b.bookId || b.id) === cartItem.bookId
            );
            if (!book) return null;

            return {
              bookId: cartItem.bookId,
              bookName: book.bookName,
              bookCover: book.bookCover,
              bookPrice: book.bookPrice,
              quantity: cartItem.quantity,
              addedDate: cartItem.addedDate,
              genres: book.bookGenre ? [book.bookGenre] : [],
            };
          })
          .filter((item): item is CartBookDetail => item !== null)
          .sort(
            (a, b) =>
              new Date(b.addedDate).getTime() - new Date(a.addedDate).getTime()
          );

        setCartBooksWithDetails(mapped);
      } catch (error) {
        console.error("Failed to load cart:", error);
        message.error("Lỗi khi tải giỏ hàng");
      } finally {
        setLoading(false);
      }
    };

    loadCart();
  }, []);

  const handleRemoveItem = (bookId: string) => {
    const cart = JSON.parse(localStorage.getItem("cart") || "{}");
    delete cart[bookId];
    localStorage.setItem("cart", JSON.stringify(cart));
    window.dispatchEvent(new Event("dancomic:storage-updated"));
    setCartBooksWithDetails((prev) => prev.filter((item) => item.bookId !== bookId));
    message.success("Đã xóa khỏi giỏ hàng");
  };

  const handleQuantityChange = (bookId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      handleRemoveItem(bookId);
      return;
    }

    const cart = JSON.parse(localStorage.getItem("cart") || "{}");
    if (cart[bookId]) {
      cart[bookId].quantity = newQuantity;
      localStorage.setItem("cart", JSON.stringify(cart));
      window.dispatchEvent(new Event("dancomic:storage-updated"));
      setCartBooksWithDetails((prev) =>
        prev.map((item) =>
          item.bookId === bookId ? { ...item, quantity: newQuantity } : item
        )
      );
    }
  };

  const calculatePrice = (price: string | number, quantity: number) => {
    const priceNum =
      typeof price === "string"
        ? parseInt(price.replace(/[^0-9]/g, ""), 10) || 0
        : price;
    return priceNum * quantity;
  };

  const totalPrice = cartBooksWithDetails.reduce(
    (sum, item) => sum + calculatePrice(item.bookPrice, item.quantity),
    0
  );

  const handleConfirmOrder = async (values: CheckoutFormValues) => {
    setSubmitting(true);
    try {
      const orderCode = `DC-${Date.now().toString().slice(-6)}`;
      const orders = JSON.parse(localStorage.getItem("orders") || "[]");
      orders.unshift({
        orderCode,
        customer: values,
        items: cartBooksWithDetails,
        totalPrice,
        createdAt: new Date().toISOString(),
      });
      localStorage.setItem("orders", JSON.stringify(orders));
      localStorage.removeItem("cart");
      window.dispatchEvent(new Event("dancomic:storage-updated"));

      setCartBooksWithDetails([]);
      setCheckoutOpen(false);
      setOrderSuccess(orderCode);
      form.resetFields();
      message.success(`Đặt hàng thành công! Mã đơn: ${orderCode}`);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="bg-gray-900 min-h-screen flex items-center justify-center">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className="bg-gray-900 min-h-screen text-white">
      {/* Header */}
      <div className="bg-linear-to-r from-red-600 to-red-800 text-white py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-4">
            <Link href="/danh-sach/sach">
              <Button
                icon={<ArrowLeftOutlined />}
                className="bg-gray-900/40 text-white border-white/30 hover:bg-gray-900/70"
              >
                Tiếp tục xem sách
              </Button>
            </Link>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold mb-1">Giỏ Hàng</h1>
          <p className="text-red-100">
            {cartBooksWithDetails.length > 0
              ? `${cartBooksWithDetails.length} sản phẩm trong giỏ hàng`
              : "Quản lý các sách bạn muốn mua"}
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {orderSuccess ? (
          <div className="max-w-lg mx-auto bg-gray-800/80 border border-gray-700 rounded-2xl p-8 text-center">
            <CheckCircleOutlined className="text-5xl text-emerald-400 mb-4" />
            <h2 className="text-2xl font-bold text-white mb-2">Đặt hàng thành công!</h2>
            <p className="text-gray-300 mb-2">
              Mã đơn hàng của bạn là <span className="font-bold text-amber-400">{orderSuccess}</span>.
            </p>
            <p className="text-gray-400 text-sm mb-6">
              DanComic sẽ liên hệ xác nhận và giao hàng trong thời gian sớm nhất.
            </p>
            <Link href="/danh-sach/sach">
              <Button type="primary" danger size="large" className="bg-[#E53E3E] border-[#E53E3E]">
                Tiếp tục mua sắm
              </Button>
            </Link>
          </div>
        ) : cartBooksWithDetails.length === 0 ? (
          <div className="py-16 bg-gray-800/50 border border-gray-700 rounded-2xl">
            <Empty
              description={<span className="text-gray-400">Giỏ hàng của bạn đang trống</span>}
            >
              <Link href="/danh-sach/sach">
                <Button type="primary" danger className="bg-[#E53E3E] border-[#E53E3E]">
                  Khám phá danh sách sách
                </Button>
              </Link>
            </Empty>
          </div>
        ) : (
          <Row gutter={[24, 24]}>
            {/* Cart Items */}
            <Col xs={24} lg={16}>
              <div className="bg-gray-800/70 border border-gray-700 rounded-2xl p-5 sm:p-6">
                <h2 className="text-xl font-bold text-white mb-5">Sản phẩm</h2>
                <div className="space-y-4">
                  {cartBooksWithDetails.map((item) => (
                    <div
                      key={item.bookId}
                      className="bg-gray-900/80 p-4 rounded-xl border border-gray-700/80 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between"
                    >
                      <div className="flex items-center gap-4 flex-1 min-w-0">
                        <Image
                          src={item.bookCover}
                          alt={item.bookName}
                          width={56}
                          height={76}
                          className="w-14 h-[76px] object-cover rounded-md shrink-0"
                        />
                        <div className="min-w-0">
                          <Link
                            href={`/danh-sach/sach/${item.bookId}`}
                            className="font-semibold text-white hover:text-red-400 line-clamp-2"
                          >
                            {item.bookName}
                          </Link>
                          <p className="text-xs text-gray-400 mt-1">
                            {item.genres.join(", ")}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 sm:gap-5 w-full sm:w-auto justify-between sm:justify-end">
                        <InputNumber
                          min={1}
                          value={item.quantity}
                          onChange={(val) =>
                            handleQuantityChange(item.bookId, val || 1)
                          }
                          style={{ width: 68 }}
                        />

                        <div className="text-right min-w-[110px]">
                          <p className="text-xs text-gray-400">Thành tiền</p>
                          <p className="text-base font-bold text-red-400">
                            {calculatePrice(item.bookPrice, item.quantity).toLocaleString("vi-VN")} ₫
                          </p>
                        </div>

                        <Popconfirm
                          title="Xóa khỏi giỏ hàng"
                          description="Bạn có chắc chắn muốn xóa sản phẩm này?"
                          onConfirm={() => handleRemoveItem(item.bookId)}
                          okText="Xóa"
                          cancelText="Hủy"
                        >
                          <Button danger icon={<DeleteOutlined />} />
                        </Popconfirm>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Col>

            {/* Order Summary */}
            <Col xs={24} lg={8}>
              <div className="bg-gray-800/70 border border-gray-700 rounded-2xl p-6 sticky top-20">
                <h2 className="text-xl font-bold text-white mb-5">Tóm tắt đơn hàng</h2>

                <div className="space-y-3 mb-5 pb-5 border-b border-gray-700 text-sm">
                  <div className="flex justify-between text-gray-300">
                    <span>Tạm tính:</span>
                    <span>{totalPrice.toLocaleString("vi-VN")} ₫</span>
                  </div>
                  <div className="flex justify-between text-gray-300">
                    <span>Phí vận chuyển:</span>
                    <span className="text-emerald-400">Miễn phí</span>
                  </div>
                </div>

                <div className="flex justify-between text-xl font-bold text-white mb-6">
                  <span>Tổng cộng:</span>
                  <span className="text-red-400">{totalPrice.toLocaleString("vi-VN")} ₫</span>
                </div>

                <Button
                  type="primary"
                  size="large"
                  danger
                  block
                  icon={<ShoppingOutlined />}
                  onClick={() => setCheckoutOpen(true)}
                  className="bg-[#E53E3E] border-[#E53E3E] font-semibold"
                >
                  Đặt hàng ngay
                </Button>

                <Link href="/danh-sach/sach" className="block mt-3">
                  <Button size="large" block>
                    Tiếp tục mua sắm
                  </Button>
                </Link>
              </div>
            </Col>
          </Row>
        )}
      </div>

      {/* Checkout Modal */}
      <Modal
        title="Thông tin đặt hàng"
        open={checkoutOpen}
        onCancel={() => setCheckoutOpen(false)}
        footer={null}
        centered
      >
        <Form form={form} layout="vertical" onFinish={handleConfirmOrder} className="mt-4">
          <Form.Item
            label="Họ và tên người nhận"
            name="fullName"
            rules={[{ required: true, message: "Vui lòng nhập họ tên" }]}
          >
            <Input placeholder="Nguyễn Văn A" size="large" />
          </Form.Item>

          <Form.Item
            label="Số điện thoại"
            name="phone"
            rules={[
              { required: true, message: "Vui lòng nhập số điện thoại" },
              { pattern: /^[0-9+\-\s]{9,15}$/, message: "Số điện thoại không hợp lệ" },
            ]}
          >
            <Input placeholder="0912 345 678" size="large" />
          </Form.Item>

          <Form.Item
            label="Địa chỉ giao hàng"
            name="address"
            rules={[{ required: true, message: "Vui lòng nhập địa chỉ giao hàng" }]}
          >
            <Input.TextArea rows={2} placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố" />
          </Form.Item>

          <Form.Item label="Ghi chú (không bắt buộc)" name="note">
            <Input placeholder="Giao giờ hành chính..." />
          </Form.Item>

          <div className="flex justify-between items-center py-3 border-t border-gray-200 mb-4">
            <span className="font-medium text-gray-600">Tổng thanh toán:</span>
            <span className="text-xl font-bold text-red-600">
              {totalPrice.toLocaleString("vi-VN")} ₫
            </span>
          </div>

          <div className="flex justify-end gap-2">
            <Button onClick={() => setCheckoutOpen(false)}>Hủy</Button>
            <Button
              type="primary"
              danger
              htmlType="submit"
              loading={submitting}
              className="bg-[#E53E3E] border-[#E53E3E]"
            >
              Xác nhận đặt hàng
            </Button>
          </div>
        </Form>
      </Modal>

      <ScrollToTop />
    </div>
  );
}
