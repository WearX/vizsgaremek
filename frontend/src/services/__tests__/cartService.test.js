import { vi } from 'vitest';

const mockApi = vi.hoisted(() => ({
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  patch: vi.fn(),
  delete: vi.fn(),
}));

vi.mock('../api', () => ({ default: mockApi }));

import {
  createCart,
  getCartContent,
  addItemToCart,
  updateCartItem,
  removeItemFromCart,
  deleteCart,
} from '../cartService';

describe('cartService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('createCart', () => {
    it('should call api.post with "/cart" and data, return response.data', async () => {
      const cartData = { table_id: 1, waiter_id: 2 };
      const expectedData = { id: 1, ...cartData };
      mockApi.post.mockResolvedValue({ data: expectedData });

      const result = await createCart(cartData);

      expect(mockApi.post).toHaveBeenCalledWith('/cart', cartData);
      expect(result).toEqual(expectedData);
    });
  });

  describe('getCartContent', () => {
    it('should call api.get with "/cart/1" and return response.data', async () => {
      const expectedData = { id: 1, items: [] };
      mockApi.get.mockResolvedValue({ data: expectedData });

      const result = await getCartContent(1);

      expect(mockApi.get).toHaveBeenCalledWith('/cart/1');
      expect(result).toEqual(expectedData);
    });
  });

  describe('addItemToCart', () => {
    it('should call api.post with "/cart/1/items" and item data', async () => {
      const itemData = { menu_item_id: 5, quantity: 2, unit_price: 1200 };
      const expectedData = { id: 10, ...itemData };
      mockApi.post.mockResolvedValue({ data: expectedData });

      const result = await addItemToCart(1, itemData);

      expect(mockApi.post).toHaveBeenCalledWith('/cart/1/items', itemData);
      expect(result).toEqual(expectedData);
    });
  });

  describe('updateCartItem', () => {
    it('should call api.put with "/cart/1/items/2" and item data', async () => {
      const itemData = { quantity: 3, note: 'extra sauce' };
      const expectedData = { id: 2, ...itemData };
      mockApi.put.mockResolvedValue({ data: expectedData });

      const result = await updateCartItem(1, 2, itemData);

      expect(mockApi.put).toHaveBeenCalledWith('/cart/1/items/2', itemData);
      expect(result).toEqual(expectedData);
    });
  });

  describe('removeItemFromCart', () => {
    it('should call api.delete with "/cart/1/items/2" and return response.data', async () => {
      const expectedData = { message: 'Removed' };
      mockApi.delete.mockResolvedValue({ data: expectedData });

      const result = await removeItemFromCart(1, 2);

      expect(mockApi.delete).toHaveBeenCalledWith('/cart/1/items/2');
      expect(result).toEqual(expectedData);
    });
  });

  describe('deleteCart', () => {
    it('should call api.delete with "/cart/1" and return response.data', async () => {
      const expectedData = { message: 'Deleted' };
      mockApi.delete.mockResolvedValue({ data: expectedData });

      const result = await deleteCart(1);

      expect(mockApi.delete).toHaveBeenCalledWith('/cart/1');
      expect(result).toEqual(expectedData);
    });
  });
});
