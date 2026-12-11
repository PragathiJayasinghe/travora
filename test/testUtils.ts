import ReactTestRenderer from 'react-test-renderer';

type MockResponseInit = { status?: number; body?: unknown };

/** Builds a minimal fetch Response stand-in. */
export function mockResponse({ status = 200, body = {} }: MockResponseInit = {}) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  } as unknown as Response;
}

export const EMILY_LOGIN_RESPONSE = {
  id: 1,
  username: 'emilys',
  email: 'emily.johnson@x.dummyjson.com',
  firstName: 'Emily',
  lastName: 'Johnson',
  gender: 'female',
  image: 'https://dummyjson.com/icon/emilys/128',
  accessToken: 'access-token-123',
  refreshToken: 'refresh-token-456',
};

/** Lets pending promises, timers and React updates settle. */
export async function flush(times = 3) {
  for (let i = 0; i < times; i += 1) {
    await ReactTestRenderer.act(async () => {
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
    });
  }
}

/** Returns the outermost element with the given testID (the composite component). */
export function byTestId(
  tree: ReactTestRenderer.ReactTestRenderer,
  testID: string,
): ReactTestRenderer.ReactTestInstance {
  const matches = tree.root.findAll((node) => node.props.testID === testID);
  if (matches.length === 0) {
    throw new Error(`No element found with testID "${testID}"`);
  }
  return matches[0];
}

export function queryByTestId(
  tree: ReactTestRenderer.ReactTestRenderer,
  testID: string,
): ReactTestRenderer.ReactTestInstance | null {
  const matches = tree.root.findAll((node) => node.props.testID === testID);
  return matches[0] ?? null;
}

export function hasText(
  tree: ReactTestRenderer.ReactTestRenderer,
  text: string,
): boolean {
  return tree.root
    .findAll((node) => typeof node.type === 'string')
    .some((node) =>
      node.children.some(
        (child) => typeof child === 'string' && child.includes(text),
      ),
    );
}
