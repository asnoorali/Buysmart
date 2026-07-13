import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import api, { getErrorMessage } from '@/lib/api';
import { Product } from '@/types';

interface ProductState {
  list: Product[];
  total: number;
  totalPages: number;
  recommendations: Product[];
  recentlyViewed: Product[];
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: ProductState = {
  list: [],
  total: 0,
  totalPages: 0,
  recommendations: [],
  recentlyViewed: [],
  status: 'idle',
  error: null,
};

export const fetchProducts = createAsyncThunk(
  'products/fetch',
  async (params: Record<string, string | undefined>, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/products', { params });
      return data;
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  }
);

export const fetchRecommendations = createAsyncThunk(
  'products/recommendations',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/products/recommendations');
      return data.data.recommendations as Product[];
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  }
);

export const fetchRecentlyViewed = createAsyncThunk(
  'products/recentlyViewed',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/products/recently-viewed');
      return data.data.products as Product[];
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  }
);

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchProducts.fulfilled, (state, action: PayloadAction<any>) => {
        state.status = 'succeeded';
        state.list = action.payload.data.products;
        state.total = action.payload.total;
        state.totalPages = action.payload.totalPages;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload as string;
      })
      .addCase(fetchRecommendations.fulfilled, (state, action) => {
        state.recommendations = action.payload;
      })
      .addCase(fetchRecentlyViewed.fulfilled, (state, action) => {
        state.recentlyViewed = action.payload;
      });
  },
});

export default productSlice.reducer;
