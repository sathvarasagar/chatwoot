import { mix, themeVars } from '../embedTheme';

describe('embedTheme', () => {
  const t = {
    mode: 'light',
    page: '243 245 249',
    sidebar: '255 255 255',
    card: '255 255 255',
    accent: '37 99 235',
    text: '16 24 40',
    border: '227 231 237',
    font: 'geist',
  };

  it('mixes colours', () => {
    expect(mix('0 0 0', '255 255 255', 0.5)).toBe('128 128 128');
  });

  it('maps the CRM theme onto Chatwoot variables', () => {
    const v = themeVars(t);
    expect(v['--blue-9']).toBe('37 99 235');
    expect(v['--surface-1']).toBe('243 245 249');
    expect(v['--background-color']).toBe('255 255 255');
  });

  it('rejects anything that is not a valid theme', () => {
    expect(themeVars({ ...t, accent: 'red' })).toBeNull();
    expect(themeVars({ ...t, mode: 'sepia' })).toBeNull();
  });
});
