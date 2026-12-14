import axios from "axios";
import axiosInstance from "@/utils/axios";

// Simple cache mechanism
const comicCache: {
  data: ComicType[] | null;
  timestamp: number;
  duration: number;
} = {
  data: null,
  timestamp: 0,
  duration: 30000, // 30 seconds cache
};

const clearComicCache = () => {
  comicCache.data = null;
  comicCache.timestamp = 0;
};

export type ComicType = {
  id: string;
  comicName: string;
  comicCover: string;
  comicDescription: string;
  comicAuthor: string;
  comicGenre: string;
  views?: number;
  followers?: number;
  rating?: number;
  createdAt: string;
  updatedAt: string;
};

export type CreateComicType = {
  comicName: string;
  comicCover: string;
  comicDescription: string;
  comicAuthor: string;
  comicGenre: string;
};

export type UpdateComicType = {
  comicName?: string;
  comicCover?: string;
  comicDescription?: string;
  comicAuthor?: string;
  comicGenre?: string;
};

// Khai báo các dịch vụ CRUD (Create, Read, Update, Delete) - xem, thêm, sửa, xóa dữ liệu
const comicService = {

  getAllComics: async (): Promise<ComicType[]> => {
    const now = Date.now();
    // Return cached data if still valid
    if (comicCache.data && now - comicCache.timestamp < comicCache.duration) {
      return comicCache.data;
    }
    // Fetch new data and update cache
    const response = await axiosInstance.get("comic");
    comicCache.data = response.data;
    comicCache.timestamp = now;
    return response.data;
  },

  getComicById: async (id: string): Promise<ComicType | null> => {
    try {
      const response = await axiosInstance.get(`comic/${id}`);
      return response.data;
    } catch (error) {
      console.error('Failed to fetch comic:', error);
      return null;
    }
  },

  addComic: async (comicPayload: CreateComicType): Promise<ComicType> => {
    const response = await axios.post('/api/comics/add', comicPayload);
    clearComicCache();
    return response.data.data;
  },

  updateComic: async (id: string, comicPayload: UpdateComicType): Promise<ComicType> => {
    const response = await axios.put('/api/comics/update', { id, ...comicPayload });
    clearComicCache();
    return response.data.data;
  },

  deleteComic: async (id: string): Promise<void> => {
    await axios.delete('/api/comics/delete', {
      data: { id },
    });
    clearComicCache();
  },
};

export default comicService;
