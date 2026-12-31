import { Box, Text } from 'ink';

import { Link } from '@/components/Link';
import { PACKAGE } from '@/constants';
import { useTheme } from '@/contexts';

interface Props {
  latestVersion: string;
}

const RELEASES_URL = `https://github.com/ai-action/${PACKAGE.NAME}/releases`;

export function UpdateBanner({ latestVersion }: Props) {
  const theme = useTheme();

  return (
    <Box borderStyle="bold" flexDirection="column" paddingX={1}>
      <Text>
        <Text italic>🚀 Update available! </Text>
        <Text color={theme.colors.secondary}>{PACKAGE.VERSION}</Text> →{' '}
        <Text color={theme.colors.secondary}>{latestVersion}</Text>
      </Text>

      <Box marginBottom={1}>
        <Text>
          Run to update:{' '}
          <Text color={theme.colors.command}>npm i -g {PACKAGE.NAME}</Text>
        </Text>
      </Box>

      <Text>See release notes:</Text>
      <Link href={RELEASES_URL} dimColor />
    </Box>
  );
}
