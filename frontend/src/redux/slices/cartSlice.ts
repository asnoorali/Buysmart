import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import api, { getErrorMessage } from '@/lib/api';
import { Cart, CartTotals } from '@/types';

interface CartState {
  cart: Cart | null;
  totals: CartTotals | null;
  status: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
}

const initialState: CartState = {
  cart: null,
  totals: null,
  status: 'idle',
  error: null,
};

export const fetchCart = createAsyncThunk('cart/fetch', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/cart');
    return data.data;
  } catch (err) {
    return rejectWithValue(getErrorMessage(err));
  }
});

export const addToCart = createAsyncThunk(
  'cart/addItem',
  async (payload: { productId: string; variantId: string; quantity?: number }, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/cart/items', payload);
      return data.data;
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  }
);

export const updateCartItem = createAsyncThunk(
  'cart/updateItem',
  async (payload: { itemId: string; quantity: number }, { rejectWithValue }) => {
    try {
      const { data } = await api.patch(`/cart/items/${payload.itemId}`, { quantity: payload.quantity });
      return data.data;
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  }
);

export const removeCartItem = createAsyncThunk(
  'cart/removeItem',
  async (itemId: string, { rejectWithValue }) => {
    try {
      const { data } = await api.delete(`/cart/items/${itemId}`);
      return data.data;
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  }
);

export const applyCoupon = createAsyncThunk(
  'cart/applyCoupon',
  async (code: string, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/cart/coupon', { code });
      return data.data;
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  }
);

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    clearCartState(state) {
      state.cart = null;
      state.totals = null;
    },
  },
  extraReducers: (builder) => {
    const setSuccess = (state: CartState, action: PayloadAction<any>) => {
      state.status = 'succeeded';
      state.cart = action.payload.cart;
      state.totals = action.payload.totals;
    };
    builder
      .addCase(fetchCart.pending, (state) => {
        state.status = 'loading';
      })
      .addCase(fetchCart.fulfilled, setSuccess)
      .addCase(addToCart.fulfilled, setSuccess)
      .addCase(updateCartItem.fulfilled, setSuccess)
      .addCase(removeCartItem.fulfilled, setSuccess)
      .addCase(applyCoupon.fulfilled, setSuccess)
      .addMatcher(
        (action) => action.type.startsWith('cart/') && action.type.endsWith('/rejected'),
        (state, action: any) => {
          state.status = 'failed';
          state.error = action.payload;
        }
      );
  },
});

export const { clearCartState } = cartSlice.actions;
export default cartSlice.reducer;
