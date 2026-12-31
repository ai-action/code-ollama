import { PACKAGE } from '@/constants';
import { renderWithTheme } from '@/utils/testing';

import { UpdateBanner } from './UpdateBanner';

const parts = PACKAGE.VERSION.split('.');
const newerVersion = [parts[0], parts[1], String(Number(parts[2]) + 1)].join(
  '.',
);

describe('UpdateBanner', () => {
  it('renders update available message with versions', () => {
    const { lastFrame } = renderWithTheme(
      <UpdateBanner latestVersion={newerVersion} />,
    );
    expect(lastFrame()).toContain('🚀 Update available!');
    expect(lastFrame()).toContain(PACKAGE.VERSION);
    expect(lastFrame()).toContain(newerVersion);
  });

  it('renders npm install command', () => {
    const { lastFrame } = renderWithTheme(
      <UpdateBanner latestVersion={newerVersion} />,
    );
    expect(lastFrame()).toContain(`npm i -g ${PACKAGE.NAME}`);
  });

  it('renders release notes URL', () => {
    const { lastFrame } = renderWithTheme(
      <UpdateBanner latestVersion={newerVersion} />,
    );
    expect(lastFrame()).toContain(
      `https://github.com/ai-action/${PACKAGE.NAME}/releases`,
    );
  });
});
