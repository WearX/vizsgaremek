const mockPoolQuery = jest.fn();

jest.mock('../../src/db', () => ({
  __esModule: true,
  default: {
    query: (...args: any[]) => mockPoolQuery(...args),
    getConnection: jest.fn(),
  },
}));

import * as cartService from '../../src/services/cartService';

describe('cartService', () => {
  beforeEach(() => mockPoolQuery.mockReset());

  it('createCart: visszaadja az uj id-t', async () => {
    mockPoolQuery.mockResolvedValueOnce([{ insertId: 5 }, []]);
    const cart = await cartService.createCart(3, 1);
    expect(cart).toEqual({ id: 5, table_id: 3, waiter_id: 1 });
  });

  it('addItemToCart: nem letezo menunel 404', async () => {
    mockPoolQuery.mockResolvedValueOnce([[], []]);
    await expect(cartService.addItemToCart(10, 999, 1, null))
      .rejects.toMatchObject({ status: 404 });
  });

  it('addItemToCart: hianyzo quantity -> alapertek 1', async () => {
    mockPoolQuery.mockResolvedValueOnce([[{ price: 500 }], []]);
    mockPoolQuery.mockResolvedValueOnce([{ insertId: 7 }, []]);

    await cartService.addItemToCart(10, 4, undefined, null);
    expect(mockPoolQuery.mock.calls[1][1][2]).toBe(1);
  });

  it('updateCartItem: 404 ha nincs', async () => {
    mockPoolQuery.mockResolvedValueOnce([{ affectedRows: 0 }, []]);
    await expect(cartService.updateCartItem(5, 1, 2, ''))
      .rejects.toMatchObject({ status: 404 });
  });

  it('removeItemFromCart: sikeres', async () => {
    mockPoolQuery.mockResolvedValueOnce([{ affectedRows: 1 }, []]);
    await expect(cartService.removeItemFromCart(5, 1)).resolves.toBeUndefined();
  });

  it('deleteCart: elobb CART_ITEM, utana CART', async () => {
    mockPoolQuery.mockResolvedValueOnce([{ affectedRows: 2 }, []]);
    mockPoolQuery.mockResolvedValueOnce([{ affectedRows: 1 }, []]);

    await cartService.deleteCart(5);
    expect(mockPoolQuery.mock.calls[0][0]).toContain('DELETE FROM CART_ITEM');
    expect(mockPoolQuery.mock.calls[1][0]).toContain('DELETE FROM CART');
  });
});
