import { civilDay, dateErrors, dayString, localCivilDay } from './planned-dates';

describe('datas civis', () => {
  it('aceita dia bissexto e período de um dia', () => {
    expect(civilDay('2024-02-29')).not.toBeNull();
    expect(dayString(civilDay('2024-02-29')!)).toBe('2024-02-29');
    expect(dateErrors('2024-02-29', '2024-02-29')).toEqual({});
  });

  it('rejeita dias inexistentes, texto parcial e período invertido', () => {
    expect(civilDay('2025-02-29')).toBeNull();
    expect(civilDay('2025-4-01')).toBeNull();
    expect(dateErrors('2025-02-29', '').start).toBeTruthy();
    expect(dateErrors('2025-04-03', '2025-04-02').end).toContain('anterior');
  });

  it('usa o dia local perto da meia-noite em São Paulo', () => {
    vi.stubEnv('TZ', 'America/Sao_Paulo');
    try {
      expect(dayString(localCivilDay(new Date('2026-12-11T02:30:00Z')))).toBe('2026-12-10');
      expect(dayString(localCivilDay(new Date('2026-12-11T03:00:00Z')))).toBe('2026-12-11');
    } finally {
      vi.unstubAllEnvs();
    }
  });
});
