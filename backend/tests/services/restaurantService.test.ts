const mockPoolQuery = jest.fn();

jest.mock('../../src/db', () => ({
  __esModule: true,
  default: {
    query: (...args: any[]) => mockPoolQuery(...args),
    getConnection: jest.fn(),
  },
}));

import * as restaurantService from '../../src/services/restaurantService';

describe('restaurantService', () => {
  beforeEach(() => mockPoolQuery.mockReset());

  it('getRestaurantInfo: 404 ha nincs', async () => {
    mockPoolQuery.mockResolvedValueOnce([[], []]);
    await expect(restaurantService.getRestaurantInfo()).rejects.toMatchObject({ status: 404 });
  });

  it('updateRestaurantInfo: 404 ha semmit nem modositott', async () => {
    mockPoolQuery.mockResolvedValueOnce([{ affectedRows: 0 }, []]);
    await expect(
      restaurantService.updateRestaurantInfo('a', 'p', 'e', 'h')
    ).rejects.toMatchObject({ status: 404 });
  });
});
