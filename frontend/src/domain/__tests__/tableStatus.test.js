import { describe, it, expect } from 'vitest';
import { getTableStatusConfig, TABLE_STATUS_CONFIG } from '../tableStatus';

describe('tableStatus.getTableStatusConfig', () => {
  it('az ismert statuszokra a megfelelo configot adja', () => {
    expect(getTableStatusConfig('available').label).toBe('Szabad');
    expect(getTableStatusConfig('occupied').label).toBe('Foglalt');
    expect(getTableStatusConfig('reserved').label).toBe('Foglalva');
    expect(getTableStatusConfig('out_of_service').label).toBe('Nem elérhető');
  });

  it('ismeretlen statuszra a "szabad" configot adja', () => {
    expect(getTableStatusConfig('unknown').label).toBe('Szabad');
    expect(getTableStatusConfig(undefined).label).toBe('Szabad');
  });

  it('minden configban van szin info', () => {
    for (const cfg of Object.values(TABLE_STATUS_CONFIG)) {
      expect(cfg.bgColor).toBeTruthy();
      expect(cfg.borderColor).toBeTruthy();
      expect(cfg.textColor).toBeTruthy();
    }
  });
});
