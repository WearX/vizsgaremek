import { describe, it, expect } from 'vitest';

describe('barrel exports', () => {
  describe('components/index.js', () => {
    it('exports Header, Footer, Hero, Menu, Story, Contact, Login, MenuItem, ContactCard, DashboardLayout', async () => {
      const mod = await import('../../components/index.js');
      expect(mod.Header).toBeDefined();
      expect(mod.Footer).toBeDefined();
      expect(mod.Hero).toBeDefined();
      expect(mod.Menu).toBeDefined();
      expect(mod.Story).toBeDefined();
      expect(mod.Contact).toBeDefined();
      expect(mod.Login).toBeDefined();
      expect(mod.MenuItem).toBeDefined();
      expect(mod.ContactCard).toBeDefined();
      expect(mod.DashboardLayout).toBeDefined();
    });
  });

  describe('components/admin/index.js', () => {
    it('exports StatisticsView, OrdersView, StaffView', async () => {
      const mod = await import('../../components/admin/index.js');
      expect(mod.StatisticsView).toBeDefined();
      expect(mod.OrdersView).toBeDefined();
      expect(mod.StaffView).toBeDefined();
    });
  });
});
