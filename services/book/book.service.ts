import axios from "axios";
import axiosInstance from "@/utils/axios";

// Simple cache mechanism
const bookCache: {
  data: BookType[] | null;
  timestamp: number;
  duration: number;
} = {
  data: null,
  timestamp: 0,
  duration: 30000, // 30 seconds cache
};

const clearBookCache = () => {
  bookCache.data = null;
  bookCache.timestamp = 0;
};

export type BookType = {
  bookId: string;
  bookName: string;
  bookCover: string;
  bookDescription: string;
  bookPrice: string;
  bookGenre: string;
  createdAt: string;
  updatedAt: string;
};

export type CreateBookType = {
  bookName: string;
  bookCover: string;
  bookDescription: string;
  bookPrice: string;
  bookGenre: string;
};

export type UpdateBookType = {
  bookName?: string;
  bookCover?: string;
  bookDescription?: string;
  bookPrice?: string;
  bookGenre?: string;
};

// Khai báo các dịch vụ CRUD (Create, Read, Update, Delete) - xem, thêm, sửa, xóa dữ liệu
const bookService = {

  getAllBooks: async (): Promise<BookType[]> => {
    const now = Date.now();
    // Return cached data if still valid
    if (bookCache.data && now - bookCache.timestamp < bookCache.duration) {
      return bookCache.data;
    }
    // Fetch new data and update cache
    const response = await axiosInstance.get("book");
    bookCache.data = response.data;
    bookCache.timestamp = now;
    return response.data;
  },

  getBookById: async (id: string): Promise<BookType | null> => {
    try {
      const response = await axiosInstance.get(`book/${id}`);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch book:', error);
      return null;
    }
  },

  addBook: async (bookPayload: CreateBookType): Promise<BookType> => {
    const response = await axios.post('/api/books/add', bookPayload);
    clearBookCache();
    return response.data.data;
  },

  updateBook: async (id: string, bookPayload: UpdateBookType): Promise<BookType> => {
    const response = await axios.put('/api/books/update', { id, ...bookPayload });
    clearBookCache();
    return response.data.data;
  },

  deleteBook: async (id: string): Promise<void> => {
    await axios.delete('/api/books/delete', {
      data: { id },
    });
    clearBookCache();
  },
};

export default bookService;
