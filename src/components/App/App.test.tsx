import { Text } from 'ink';
import type { ComponentProps } from 'react';

import { TURN_ABORTED_MESSAGE } from '@/components/Messages/constants';
import { time } from '@/utils';
import type { OllamaCallStats } from '@/utils/ollama';
import { renderWithTheme } from '@/utils/testing';

const { mockExit } = vi.hoisted(() => ({
  mockExit: vi.fn(),
}));

vi.mock('ink', async () => ({
  ...(await vi.importActual('ink')),
  useApp: vi.fn(() => ({
    exit: mockExit,
  })),
}));

const resetSystemMessage = vi.hoisted(() => vi.fn());
const clearScreen = vi.hoisted(() => vi.fn());
const colorTerminal = vi.hoisted(() =>
  vi.fn((text: string, color: string) => `colored(${color}):${text}`),
);
const writeTerminal = vi.hoisted(() => vi.fn());
const createSession = vi.hoisted(() => vi.fn());
const loadSession = vi.hoisted(() => vi.fn());
const listSessions = vi.hoisted(() => vi.fn());
const deleteSession = vi.hoisted(() => vi.fn());
const deleteSessionIfEmpty = vi.hoisted(() => vi.fn());
const appendMessage = vi.hoisted(() => vi.fn());
const replaceMessages = vi.hoisted(() => vi.fn());
const updateSessionModel = vi.hoisted(() => vi.fn());
const recordModelCall = vi.hoisted(() => vi.fn());
const saveConfig = vi.hoisted(() => vi.fn());
const loadHostConfig = vi.hoisted(() => vi.fn());
const configureHost = vi.hoisted(() => vi.fn());
const checkHealth = vi.hoisted(() => vi.fn());
const listModels = vi.hoisted(() => vi.fn());
const checkForUpdate = vi.hoisted(() => vi.fn());

vi.mock('@/utils', async () => ({
  ...(await vi.importActual('@/utils')),
  agents: {
    resetSystemMessage,
  },
  config: {
    loadConfig: vi.fn(() => ({
      host: 'http://localhost:11434',
      model: 'gemma4',
      searxngBaseUrl: undefined,
      theme: 'github-dark',
    })),
    loadHostConfig,
    saveConfig,
  },
  ollama: {
    checkHealth,
    configureHost,
    listModels,
  },
  screen: {
    clear: clearScreen,
  },
  session: {
    appendMessage,
    createSession,
    deleteSession,
    deleteSessionIfEmpty,
    listSessions,
    loadSession,
    replaceMessages,
    recordModelCall,
    updateSessionModel,
  },
  terminal: {
    color: colorTerminal,
    write: writeTerminal,
  },
  update: {
    checkForUpdate,
  },
}));

const capturedCallbacks = vi.hoisted(() => ({
  onCommand: null as ((command: string) => void) | null,
  onModeChange: null as ((mode: string) => void) | null,
  onSelect: null as ((update: { model: string }) => void) | null,
  onSaveSearch: null as ((update: { searxngBaseUrl?: string }) => void) | null,
  onSaveHost: null as ((host?: string) => void) | null,
  onSaveSkills: null as ((update: { disabledSkills: string[] }) => void) | null,
  onPreviewTheme: null as ((themeId: string) => void) | null,
  onSaveTheme: null as ((themeId: string) => void) | null,
  onClose: null as (() => void) | null,
  onToggleMode: null as (() => void) | null,
  onOpenSession: null as ((sessionId: string) => void) | null,
  onDeleteSession: null as ((sessionId: string) => void) | null,
  onNewSession: null as (() => void) | null,
  onMessagesChange: null as
    ((messages: { role: string; content: string }[]) => void) | null,
  onMessagesReplace: null as
    ((messages: { role: string; content: string }[]) => void) | null,
  onModelCall: null as
    | ((stats: {
        model: string;
        promptTokens: number;
        outputTokens: number;
        totalDurationNs: number;
        loadDurationNs: number;
        promptEvalDurationNs: number;
        evalDurationNs: number;
      }) => void)
    | null,
}));

vi.mock('@/components/Header', () => ({
  Header: ({ model }: { model: string }) => (
    <Text>Code Ollama model: {model}</Text>
  ),
}));

vi.mock('@/components/Chat', () => ({
  Chat: ({
    onCommand,
    onMessagesChange,
    onMessagesReplace,
    onModelCall,
    onModeChange,
    sessionId,
  }: {
    onCommand: (command: string) => void;
    onMessagesChange?: (messages: { role: string; content: string }[]) => void;
    onMessagesReplace?: (messages: { role: string; content: string }[]) => void;
    onModelCall?: (stats: {
      model: string;
      promptTokens: number;
      outputTokens: number;
      totalDurationNs: number;
      loadDurationNs: number;
      promptEvalDurationNs: number;
      evalDurationNs: number;
    }) => void;
    onModeChange: (mode: string) => void;
    sessionId: string;
  }) => {
    capturedCallbacks.onCommand = onCommand;
    capturedCallbacks.onMessagesChange = onMessagesChange ?? null;
    capturedCallbacks.onMessagesReplace = onMessagesReplace ?? null;
    capturedCallbacks.onModelCall = onModelCall ?? null;
    capturedCallbacks.onModeChange = onModeChange;
    return <Text>{`> session:${sessionId}`}</Text>;
  },
}));

vi.mock('@/components/McpStatus', () => ({
  McpStatus: ({ onClose }: { onClose: () => void }) => {
    capturedCallbacks.onClose = onClose;
    return <Text>McpStatus</Text>;
  },
}));

vi.mock('@/components/MemoryManager', () => ({
  MemoryManager: ({ onClose }: { onClose: () => void }) => {
    capturedCallbacks.onClose = onClose;
    return <Text>MemoryManager</Text>;
  },
}));

vi.mock('@/components/HostSettings', () => ({
  HostSettings: ({
    onClose,
    onSave,
  }: {
    onClose: () => void;
    onSave: (host?: string) => void;
  }) => {
    capturedCallbacks.onClose = onClose;
    capturedCallbacks.onSaveHost = onSave;
    return <Text>HostSettings</Text>;
  },
}));

vi.mock('@/components/ModelManager', () => ({
  ModelManager: ({
    onSelect,
    onClose,
  }: {
    onSelect: (update: { model: string }) => void;
    onClose: () => void;
  }) => {
    capturedCallbacks.onSelect = onSelect;
    capturedCallbacks.onClose = onClose;
    return <Text>ModelManager</Text>;
  },
}));

vi.mock('@/components/SearchSettings', () => ({
  SearchSettings: ({
    onSave,
    onClose,
  }: {
    onSave: (update: { searxngBaseUrl?: string }) => void;
    onClose: () => void;
  }) => {
    capturedCallbacks.onSaveSearch = onSave;
    capturedCallbacks.onClose = onClose;
    return <Text>SearchSettings</Text>;
  },
}));

vi.mock('@/components/Skills', () => ({
  Skills: ({
    onClose,
    onSave,
  }: {
    onClose: () => void;
    onSave: (update: { disabledSkills: string[] }) => void;
  }) => {
    capturedCallbacks.onClose = onClose;
    capturedCallbacks.onSaveSkills = onSave;
    return <Text>Skills</Text>;
  },
}));

vi.mock('@/components/ThemeSettings', () => ({
  ThemeSettings: ({
    onClose,
    onPreview,
    onSave,
  }: {
    onClose: () => void;
    onPreview: (themeId: string) => void;
    onSave: (themeId: string) => void;
  }) => {
    capturedCallbacks.onClose = onClose;
    capturedCallbacks.onPreviewTheme = onPreview;
    capturedCallbacks.onSaveTheme = onSave;
    return <Text>ThemeSettings</Text>;
  },
}));

vi.mock('@/components/UpdateBanner', () => ({
  UpdateBanner: ({ latestVersion }: { latestVersion: string }) => (
    <Text>Update available: {latestVersion}</Text>
  ),
}));

vi.mock('@/components/Footer', () => ({
  Footer: ({
    mode,
    model,
    onToggleMode,
  }: {
    mode: string;
    model: string;
    onToggleMode: () => void;
  }) => {
    capturedCallbacks.onToggleMode = onToggleMode;
    const modeLabel = mode.charAt(0).toUpperCase() + mode.slice(1);
    return (
      <Text>
        Mode: {modeLabel} Model: {model}
      </Text>
    );
  },
}));

vi.mock('@/components/SessionManager', () => ({
  SessionManager: ({
    error,
    onClose,
    onDelete,
    onNew,
    onOpen,
  }: {
    error?: string;
    onClose: () => void;
    onDelete: (sessionId: string) => void;
    onNew: () => void;
    onOpen: (sessionId: string) => void;
  }) => {
    capturedCallbacks.onClose = onClose;
    capturedCallbacks.onDeleteSession = onDelete;
    capturedCallbacks.onNewSession = onNew;
    capturedCallbacks.onOpenSession = onOpen;
    return <Text>{error ? `SessionManager ${error}` : 'SessionManager'}</Text>;
  },
}));

vi.mock('./ReadinessCheck', async () => {
  const actual =
    await vi.importActual<typeof import('./ReadinessCheck')>(
      './ReadinessCheck',
    );

  return {
    ...actual,
    ReadinessCheck: (props: {
      errorMessage?: string | null;
      onCommand: (command: string) => void;
      setupState: string;
    }) => {
      const { errorMessage, onCommand, setupState } = props;
      capturedCallbacks.onCommand = onCommand;
      const message =
        setupState === 'missing-model-config'
          ? 'Select or download a model'
          : setupState === 'no-installed-models'
            ? 'Download a model'
            : setupState === 'server-unavailable'
              ? 'Run ollama serve'
              : errorMessage
                ? `Unable to load models: ${errorMessage}`
                : setupState;
      return <Text>{`Setup Required ${message}`}</Text>;
    },
  };
});

import { App } from './App';

async function renderApp(props?: ComponentProps<typeof App>) {
  const app = renderWithTheme(<App {...props} />);
  await vi.waitFor(() => {
    app.rerender(<App {...props} />);
    expect(capturedCallbacks.onCommand).not.toBeNull();
  });
  return app;
}

describe('App', () => {
  beforeEach(() => {
    capturedCallbacks.onCommand = null;
    capturedCallbacks.onModeChange = null;
    capturedCallbacks.onSelect = null;
    capturedCallbacks.onSaveHost = null;
    capturedCallbacks.onSaveSearch = null;
    capturedCallbacks.onSaveSkills = null;
    capturedCallbacks.onPreviewTheme = null;
    capturedCallbacks.onSaveTheme = null;
    capturedCallbacks.onClose = null;
    capturedCallbacks.onToggleMode = null;
    capturedCallbacks.onOpenSession = null;
    capturedCallbacks.onDeleteSession = null;
    capturedCallbacks.onNewSession = null;
    capturedCallbacks.onMessagesChange = null;
    capturedCallbacks.onMessagesReplace = null;
    capturedCallbacks.onModelCall = null;

    resetSystemMessage.mockClear();
    clearScreen.mockClear();
    colorTerminal.mockClear();
    writeTerminal.mockClear();
    mockExit.mockReset();
    createSession.mockReset();
    loadSession.mockReset();
    listSessions.mockReset();
    deleteSession.mockReset();
    deleteSessionIfEmpty.mockReset();
    appendMessage.mockReset();
    replaceMessages.mockReset();
    updateSessionModel.mockReset();
    recordModelCall.mockReset();
    saveConfig.mockReset();
    configureHost.mockReset();
    loadHostConfig.mockReset();
    loadHostConfig.mockReturnValue({
      configuredHost: undefined,
      effectiveHost: 'http://localhost:11434',
      source: 'default',
    });
    checkHealth.mockReset();
    listModels.mockReset();
    checkForUpdate.mockReset();
    checkHealth.mockResolvedValue(true);
    listModels.mockResolvedValue(['gemma4']);
    checkForUpdate.mockResolvedValue(undefined);

    let counter = 0;
    createSession.mockImplementation((model: string) => ({
      metadata: {
        id: `session-${String(counter++)}`,
        createdAt: '2026-05-11T00:00:00.000Z',
        updatedAt: '2026-05-11T00:00:00.000Z',
        title: 'New session',
        model,
        directory: process.cwd(),
      },
      messages: [],
      stats: {
        modelCalls: 0,
        promptTokens: 0,
        outputTokens: 0,
        totalDurationNs: 0,
        loadDurationNs: 0,
        promptEvalDurationNs: 0,
        evalDurationNs: 0,
        models: {},
      },
    }));

    loadSession.mockImplementation((sessionId: string) => ({
      metadata: {
        id: sessionId,
        createdAt: '2026-05-11T00:00:00.000Z',
        updatedAt: '2026-05-11T00:00:00.000Z',
        title: sessionId,
        model: 'gemma4',
        directory: process.cwd(),
      },
      messages: [],
      stats: {
        modelCalls: 0,
        promptTokens: 0,
        outputTokens: 0,
        totalDurationNs: 0,
        loadDurationNs: 0,
        promptEvalDurationNs: 0,
        evalDurationNs: 0,
        models: {},
      },
    }));

    listSessions.mockReturnValue([
      {
        id: 'session-0',
        createdAt: '2026-05-11T00:00:00.000Z',
        updatedAt: '2026-05-11T00:00:00.000Z',
        title: 'Session 0',
        model: 'gemma4',
      },
    ]);

    appendMessage.mockImplementation((_sessionId, _message, model: string) => ({
      id: 'session-0',
      createdAt: '2026-05-11T00:00:00.000Z',
      updatedAt: '2026-05-11T00:00:01.000Z',
      title: 'Session 0',
      model,
      directory: process.cwd(),
    }));

    replaceMessages.mockImplementation(
      (_sessionId, _messages, model: string) => ({
        id: 'session-0',
        createdAt: '2026-05-11T00:00:00.000Z',
        updatedAt: '2026-05-11T00:00:01.000Z',
        title: 'Session 0',
        model,
        directory: process.cwd(),
      }),
    );

    updateSessionModel.mockImplementation(
      (sessionId: string, model: string) => ({
        id: sessionId,
        createdAt: '2026-05-11T00:00:00.000Z',
        updatedAt: '2026-05-11T00:00:00.000Z',
        title: sessionId,
        model,
        directory: process.cwd(),
      }),
    );
    recordModelCall.mockImplementation(
      (_sessionId: string, call: OllamaCallStats) => ({
        modelCalls: 1,
        promptTokens: call.promptTokens,
        outputTokens: call.outputTokens,
        totalDurationNs: call.totalDurationNs,
        loadDurationNs: call.loadDurationNs,
        promptEvalDurationNs: call.promptEvalDurationNs,
        evalDurationNs: call.evalDurationNs,
        models: {},
        lastCall: call,
      }),
    );
  });

  it('renders title', () => {
    // stderr | src/components/App.test.tsx > App > renders title
    // Cannot update a component (`App`) while rendering a different component (`Header`). To locate the bad setState() call inside `Header`, follow the stack trace as described in https://react.dev/link/setstate-in-render
    vi.spyOn(console, 'error').mockImplementation(
      (msg: unknown, ...args: unknown[]) => {
        if (
          typeof msg === 'string' &&
          msg.includes('Cannot update a component')
        ) {
          return;
        }
        process.stderr.write([msg, ...args].join(' ') + '\n');
      },
    );
    const { lastFrame } = renderWithTheme(<App />);
    expect(lastFrame()).toContain('Code Ollama');
    vi.restoreAllMocks();
  });

  it('shows ModelManager when /models command is issued', async () => {
    const { lastFrame, rerender } = await renderApp();
    capturedCallbacks.onCommand?.('/models');
    rerender(<App />);
    await time.tick();
    expect(lastFrame()).toContain('ModelManager');
  });

  it('shows McpStatus when /mcp command is issued', async () => {
    const { lastFrame, rerender } = await renderApp();
    capturedCallbacks.onCommand?.('/mcp');
    rerender(<App />);
    await time.tick();
    expect(lastFrame()).toContain('McpStatus');
  });

  it('shows MemoryManager when /memory command is issued', async () => {
    const { lastFrame, rerender } = await renderApp();
    capturedCallbacks.onCommand?.('/memory');
    rerender(<App />);
    await time.tick();
    expect(lastFrame()).toContain('MemoryManager');
  });

  it('shows HostSettings when /host command is issued', async () => {
    const { lastFrame, rerender } = await renderApp();
    capturedCallbacks.onCommand?.('/host');
    rerender(<App />);
    await time.tick();
    expect(lastFrame()).toContain('HostSettings');
  });

  it('saves and applies a host before returning to chat', async () => {
    const { lastFrame, rerender } = await renderApp();
    capturedCallbacks.onCommand?.('/host');
    rerender(<App />);
    await time.tick();

    loadHostConfig.mockReturnValue({
      configuredHost: 'http://remote:11434',
      effectiveHost: 'http://remote:11434',
      source: 'file',
    });
    capturedCallbacks.onSaveHost?.('http://remote:11434');
    rerender(<App />);
    await time.tick();

    expect(saveConfig).toHaveBeenCalledWith({ host: 'http://remote:11434' });
    expect(configureHost).toHaveBeenCalledWith('http://remote:11434');
    expect(lastFrame()).not.toContain('HostSettings');
    expect(lastFrame()).toContain('>');
  });

  it('returns to chat and updates model when onSelect is called', async () => {
    const { lastFrame, rerender } = await renderApp();
    capturedCallbacks.onCommand?.('/models');
    rerender(<App />);
    await time.tick();
    capturedCallbacks.onSelect?.({ model: 'llama3' });
    rerender(<App />);
    await time.tick();
    expect(lastFrame()).toContain('llama3');
    expect(lastFrame()).not.toContain('ModelManager');
  });

  it('returns to chat when onClose is called', async () => {
    const { lastFrame, rerender } = await renderApp();
    capturedCallbacks.onCommand?.('/models');
    rerender(<App />);
    await time.tick();
    capturedCallbacks.onClose?.();
    rerender(<App />);
    await time.tick();
    expect(lastFrame()).not.toContain('ModelManager');
    expect(lastFrame()).toContain('>');
  });

  it('shows SearchSettings when /search command is issued', async () => {
    const { lastFrame, rerender } = await renderApp();
    capturedCallbacks.onCommand?.('/search');
    rerender(<App />);
    await time.tick();
    expect(lastFrame()).toContain('SearchSettings');
  });

  it('shows Skills when /skills command is issued', async () => {
    const { lastFrame, rerender } = await renderApp();
    capturedCallbacks.onCommand?.('/skills');
    rerender(<App />);
    await time.tick();
    expect(lastFrame()).toContain('Skills');
  });

  it('saves skills config and resets system message', async () => {
    const { rerender } = await renderApp();
    capturedCallbacks.onCommand?.('/skills');
    rerender(<App />);
    await time.tick();

    capturedCallbacks.onSaveSkills?.({ disabledSkills: ['/some/skill'] });
    rerender(<App />);
    await time.tick();

    expect(resetSystemMessage).toHaveBeenCalledOnce();
  });

  it('shows ThemeSettings when /theme command is issued', async () => {
    const { lastFrame, rerender } = await renderApp();
    capturedCallbacks.onCommand?.('/theme');
    rerender(<App />);
    await time.tick();
    expect(lastFrame()).toContain('ThemeSettings');
  });

  it('returns to chat when search settings are saved', async () => {
    const { lastFrame, rerender } = await renderApp();
    capturedCallbacks.onCommand?.('/search');
    rerender(<App />);
    await time.tick();
    capturedCallbacks.onSaveSearch?.({
      searxngBaseUrl: 'https://search.example.com',
    });
    rerender(<App />);
    await time.tick();
    expect(lastFrame()).not.toContain('SearchSettings');
    expect(lastFrame()).toContain('>');
  });

  it('does not open ModelManager for unknown commands', async () => {
    const { lastFrame, rerender } = await renderApp();
    capturedCallbacks.onCommand?.('/unknown');
    rerender(<App />);
    await time.tick();
    expect(lastFrame()).not.toContain('ModelManager');
  });

  it('previews and saves a theme', async () => {
    const { lastFrame, rerender } = await renderApp();
    capturedCallbacks.onCommand?.('/theme');
    rerender(<App />);
    await time.tick();

    capturedCallbacks.onPreviewTheme?.('dracula');
    capturedCallbacks.onSaveTheme?.('dracula');
    rerender(<App />);
    await time.tick();

    expect(saveConfig).toHaveBeenCalledWith({ theme: 'dracula' });
    expect(lastFrame()).not.toContain('ThemeSettings');
  });

  it('restores chat without saving when theme settings close', async () => {
    const { lastFrame, rerender } = await renderApp();
    capturedCallbacks.onCommand?.('/theme');
    rerender(<App />);
    await time.tick();

    capturedCallbacks.onPreviewTheme?.('nord');
    capturedCallbacks.onClose?.();
    rerender(<App />);
    await time.tick();

    expect(saveConfig).not.toHaveBeenCalled();
    expect(lastFrame()).not.toContain('ThemeSettings');
    expect(lastFrame()).toContain('>');
  });

  it('calls exit when /exit command is issued', async () => {
    await renderApp();
    capturedCallbacks.onCommand?.('/exit');
    expect(mockExit).toHaveBeenCalledOnce();
  });

  it('deletes an empty active session when the app exits', () => {
    const { unmount } = renderWithTheme(<App />);

    unmount();

    expect(deleteSessionIfEmpty).toHaveBeenCalledWith('session-0');
    expect(writeTerminal).not.toHaveBeenCalled();
  });

  it('prints a resume command when the app exits with session messages', async () => {
    deleteSessionIfEmpty.mockReturnValue(false);
    const { unmount, rerender } = await renderApp();

    capturedCallbacks.onMessagesChange?.([
      { role: 'user', content: 'saved message' },
      { role: 'assistant', content: 'saved reply' },
    ]);
    rerender(<App />);
    await time.tick();
    unmount();

    expect(writeTerminal).toHaveBeenCalledWith(
      'Resume session: colored(cyan):code-ollama resume session-0\n',
    );
    expect(colorTerminal).toHaveBeenCalledWith(
      'code-ollama resume session-0',
      'cyan',
    );
  });

  it('persists completed model call stats for the active session', async () => {
    const call = {
      model: 'gemma4',
      promptTokens: 100,
      outputTokens: 20,
      totalDurationNs: 5_000_000_000,
      loadDurationNs: 100_000_000,
      promptEvalDurationNs: 900_000_000,
      evalDurationNs: 3_500_000_000,
    };
    await renderApp();
    await vi.waitFor(() => {
      expect(capturedCallbacks.onModelCall).not.toBeNull();
    });

    capturedCallbacks.onModelCall?.(call);

    await vi.waitFor(() => {
      expect(recordModelCall).toHaveBeenCalledWith('session-0', call);
    });
  });

  it('resets the chat session when /clear is issued', async () => {
    const { lastFrame, rerender } = await renderApp();

    expect(lastFrame()).toContain('session:session-0');

    capturedCallbacks.onCommand?.('/clear');
    rerender(<App />);
    await time.tick();

    expect(resetSystemMessage).toHaveBeenCalledOnce();
    expect(clearScreen).toHaveBeenCalledWith('session-1');
    expect(deleteSessionIfEmpty).toHaveBeenCalledWith('session-0');
    expect(lastFrame()).toContain('session:session-1');
    expect(lastFrame()).not.toContain('ModelManager');
  });

  it('shows SessionManager when /sessions command is issued', async () => {
    const { lastFrame, rerender } = await renderApp();
    capturedCallbacks.onCommand?.('/sessions');
    rerender(<App />);
    await time.tick();
    expect(lastFrame()).toContain('SessionManager');
  });

  it('opens a selected saved session', async () => {
    const { lastFrame, rerender } = await renderApp();
    capturedCallbacks.onCommand?.('/sessions');
    rerender(<App />);
    await time.tick();

    capturedCallbacks.onOpenSession?.('saved-session');
    rerender(<App />);
    await time.tick();

    expect(clearScreen).toHaveBeenCalledWith('saved-session');
    expect(deleteSessionIfEmpty).toHaveBeenCalledWith('session-0');
    expect(lastFrame()).toContain('session:saved-session');
    expect(lastFrame()).not.toContain('SessionManager');
  });

  it('returns to chat when the current session is selected', async () => {
    const { lastFrame, rerender } = await renderApp();
    capturedCallbacks.onCommand?.('/sessions');
    rerender(<App />);
    await time.tick();

    capturedCallbacks.onOpenSession?.('session-0');
    rerender(<App />);
    await time.tick();

    expect(loadSession).not.toHaveBeenCalledWith('session-0');
    expect(clearScreen).not.toHaveBeenCalledWith('session-0');
    expect(deleteSessionIfEmpty).not.toHaveBeenCalledWith('session-0');
    expect(lastFrame()).toContain('session:session-0');
    expect(lastFrame()).not.toContain('SessionManager');
  });

  it('loads the initial session when a resume id is provided', () => {
    renderWithTheme(<App sessionId="resumed-session" />);
    expect(loadSession).toHaveBeenCalledWith('resumed-session');
  });

  it('renders setup-needed content when no model is configured', async () => {
    const { config } = await import('@/utils');
    vi.mocked(config.loadConfig).mockReturnValueOnce({
      host: 'http://localhost:11434',
      model: undefined,
      searxngBaseUrl: undefined,
      theme: 'github-dark',
    });

    const { lastFrame, rerender } = renderWithTheme(<App />);
    await vi.waitFor(() => {
      rerender(<App />);
      expect(lastFrame()).toContain('Setup Required');
      expect(lastFrame()).toContain('Select or download a model');
    });

    expect(lastFrame()).toContain('Setup Required');
    expect(lastFrame()).toContain('Select or download a model');
    expect(lastFrame()).not.toContain('session:');
    expect(checkHealth).not.toHaveBeenCalled();
    expect(listModels).not.toHaveBeenCalled();
  });

  it('renders setup-needed content when no models are installed', async () => {
    listModels.mockResolvedValueOnce([]);

    const { lastFrame, rerender } = renderWithTheme(<App />);
    await vi.waitFor(() => {
      rerender(<App />);
      expect(lastFrame()).toContain('Setup Required');
      expect(lastFrame()).toContain('Download a model');
    });

    expect(lastFrame()).toContain('Setup Required');
    expect(lastFrame()).toContain('Download a model');
    expect(lastFrame()).not.toContain('session:');
  });

  it('renders setup-needed content when Ollama is unreachable', async () => {
    checkHealth.mockResolvedValueOnce(false);

    const { lastFrame, rerender } = renderWithTheme(<App />);
    await vi.waitFor(() => {
      rerender(<App />);
      expect(lastFrame()).toContain('Setup Required');
      expect(lastFrame()).toContain('Run ollama serve');
    });

    expect(lastFrame()).toContain('Setup Required');
    expect(lastFrame()).toContain('Run ollama serve');
    expect(lastFrame()).not.toContain('session:');
    expect(listModels).not.toHaveBeenCalled();
  });

  it('renders model-load error content when listing models fails', async () => {
    listModels.mockRejectedValueOnce(new Error('boom'));

    const { lastFrame, rerender } = renderWithTheme(<App />);
    await vi.waitFor(() => {
      rerender(<App />);
      expect(lastFrame()).toContain('Setup Required');
      expect(lastFrame()).toContain('Unable to load models: boom');
    });

    expect(lastFrame()).toContain('Setup Required');
    expect(lastFrame()).toContain('Unable to load models: boom');
    expect(lastFrame()).not.toContain('session:');
  });

  it('routes to ModelManager from setup-needed state', async () => {
    const { config } = await import('@/utils');
    vi.mocked(config.loadConfig).mockReturnValueOnce({
      host: 'http://localhost:11434',
      model: undefined,
      searxngBaseUrl: undefined,
      theme: 'github-dark',
    });

    const { lastFrame, rerender } = await renderApp();

    capturedCallbacks.onCommand?.('/models');
    rerender(<App />);
    await time.tick();

    expect(lastFrame()).toContain('ModelManager');
  });

  it('creates a new session from SessionManager', async () => {
    const { lastFrame, rerender } = await renderApp();
    capturedCallbacks.onCommand?.('/sessions');
    rerender(<App />);
    await time.tick();

    capturedCallbacks.onNewSession?.();
    rerender(<App />);
    await time.tick();

    expect(clearScreen).toHaveBeenCalledWith('session-1');
    expect(deleteSessionIfEmpty).toHaveBeenCalledWith('session-0');
    expect(lastFrame()).toContain('session:session-1');
  });

  it('deletes the active session and starts a new one', async () => {
    const { lastFrame, rerender } = await renderApp();
    capturedCallbacks.onCommand?.('/sessions');
    rerender(<App />);
    await time.tick();

    capturedCallbacks.onDeleteSession?.('session-0');
    rerender(<App />);
    await time.tick();

    expect(deleteSession).toHaveBeenCalledWith('session-0');
    expect(clearScreen).toHaveBeenCalledWith('session-1');
    expect(lastFrame()).toContain('session:session-1');
    expect(lastFrame()).not.toContain('SessionManager');
  });

  it('keeps the active session when deleting a different saved session', async () => {
    const { lastFrame, rerender } = await renderApp();

    capturedCallbacks.onCommand?.('/sessions');
    rerender(<App />);
    await time.tick();

    capturedCallbacks.onDeleteSession?.('other-session');
    rerender(<App />);
    await time.tick();

    expect(deleteSession).toHaveBeenCalledWith('other-session');
    expect(lastFrame()).toContain('SessionManager');
  });

  it('persists newly committed messages and skips turn_aborted markers', async () => {
    await renderApp();
    appendMessage.mockClear();

    capturedCallbacks.onMessagesChange?.([
      { role: 'user', content: 'saved message' },
      { role: 'user', content: TURN_ABORTED_MESSAGE },
      { role: 'assistant', content: 'saved reply' },
    ]);

    await time.tick();

    expect(appendMessage).toHaveBeenCalledTimes(2);
    expect(appendMessage).toHaveBeenNthCalledWith(
      1,
      'session-0',
      { role: 'user', content: 'saved message' },
      'gemma4',
    );
    expect(appendMessage).toHaveBeenNthCalledWith(
      2,
      'session-0',
      { role: 'assistant', content: 'saved reply' },
      'gemma4',
    );
  });

  it('does not append when transcript length does not grow', async () => {
    const { rerender } = await renderApp();

    capturedCallbacks.onMessagesChange?.([{ role: 'user', content: 'saved' }]);
    rerender(<App />);
    await time.tick();
    appendMessage.mockClear();

    capturedCallbacks.onMessagesChange?.([{ role: 'user', content: 'saved' }]);
    rerender(<App />);
    await time.tick();

    expect(appendMessage).not.toHaveBeenCalled();
  });

  it('replaces persisted session messages when chat compacts history', async () => {
    await renderApp();

    capturedCallbacks.onMessagesReplace?.([
      { role: 'system', content: 'Compacted conversation context' },
      { role: 'user', content: TURN_ABORTED_MESSAGE },
      { role: 'assistant', content: 'latest reply' },
    ]);

    await time.tick();

    expect(replaceMessages).toHaveBeenCalledWith(
      'session-0',
      [
        { role: 'system', content: 'Compacted conversation context' },
        { role: 'assistant', content: 'latest reply' },
      ],
      'gemma4',
    );
  });

  it('updates the active session model when the manager saves one', async () => {
    const { rerender } = await renderApp();
    capturedCallbacks.onCommand?.('/models');
    rerender(<App />);
    await time.tick();

    capturedCallbacks.onSelect?.({ model: 'llama3' });
    rerender(<App />);
    await time.tick();

    expect(updateSessionModel).toHaveBeenCalledWith('session-0', 'llama3');
  });

  it('toggles mode via Footer onToggleMode callback (3-state cycle)', async () => {
    const { lastFrame, rerender } = renderWithTheme(<App />);

    // Initial state: Safe
    expect(lastFrame()).toContain('Mode: Safe');

    // Call the callback passed to Footer - cycles to Auto
    capturedCallbacks.onToggleMode?.();
    rerender(<App />);
    await time.tick();
    expect(lastFrame()).toContain('Mode: Auto');

    // Call again - cycles to Plan
    capturedCallbacks.onToggleMode?.();
    rerender(<App />);
    await time.tick();
    expect(lastFrame()).toContain('Mode: Plan');

    // Call again - cycles back to Safe
    capturedCallbacks.onToggleMode?.();
    rerender(<App />);
    await time.tick();
    expect(lastFrame()).toContain('Mode: Safe');
  });

  it('updates footer mode when Chat changes execution mode', async () => {
    const { lastFrame, rerender } = await renderApp();

    expect(lastFrame()).toContain('Mode: Safe');

    capturedCallbacks.onModeChange?.('auto');
    rerender(<App />);
    await time.tick();
    expect(lastFrame()).toContain('Mode: Auto');

    capturedCallbacks.onModeChange?.('safe');
    rerender(<App />);
    await time.tick();
    expect(lastFrame()).toContain('Mode: Safe');
  });

  it('renders UpdateBanner when a newer version is available', async () => {
    checkForUpdate.mockResolvedValue('9.9.9');
    const { lastFrame } = await renderApp();

    expect(lastFrame()).toContain('Update available: 9.9.9');
  });
});
