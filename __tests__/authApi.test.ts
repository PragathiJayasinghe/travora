import {
  AuthApiError,
  isUsernameAvailable,
  loginWithUsername,
  registerUserAccount,
  resolveUsername,
} from '@/features/auth/services/authApi';
import { EMILY_LOGIN_RESPONSE, mockResponse } from '../test/testUtils';

const fetchMock = jest.fn();

beforeEach(() => {
  fetchMock.mockReset();
  globalThis.fetch = fetchMock as unknown as typeof fetch;
});

describe('resolveUsername', () => {
  it('passes usernames through without a network call', async () => {
    await expect(resolveUsername('  emilys ')).resolves.toBe('emilys');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('resolves an email address to its DummyJSON username', async () => {
    fetchMock.mockResolvedValueOnce(
      mockResponse({
        body: {
          users: [{ id: 1, username: 'emilys', email: 'emily.johnson@x.dummyjson.com' }],
        },
      }),
    );

    await expect(resolveUsername('Emily.Johnson@x.dummyjson.com')).resolves.toBe(
      'emilys',
    );
    expect(fetchMock.mock.calls[0][0]).toContain(
      '/users/filter?key=email&value=emily.johnson%40x.dummyjson.com',
    );
  });

  it('fails clearly when no account matches the email', async () => {
    fetchMock.mockResolvedValueOnce(mockResponse({ body: { users: [] } }));

    await expect(resolveUsername('nobody@example.com')).rejects.toMatchObject({
      code: 'USER_NOT_FOUND',
    });
  });
});

describe('loginWithUsername', () => {
  it('posts credentials and returns the session', async () => {
    fetchMock.mockResolvedValueOnce(mockResponse({ body: EMILY_LOGIN_RESPONSE }));

    const session = await loginWithUsername('emilys', 'emilyspass');

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://dummyjson.com/auth/login');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body)).toMatchObject({
      username: 'emilys',
      password: 'emilyspass',
    });
    expect(session.accessToken).toBe('access-token-123');
    expect(session.user.firstName).toBe('Emily');
  });

  it('maps a 400 response to INVALID_CREDENTIALS', async () => {
    fetchMock.mockResolvedValueOnce(
      mockResponse({ status: 400, body: { message: 'Invalid credentials' } }),
    );

    await expect(loginWithUsername('emilys', 'wrong')).rejects.toMatchObject({
      code: 'INVALID_CREDENTIALS',
      message: 'Incorrect username or password. Please try again.',
    });
  });

  it('maps fetch failures to NETWORK_ERROR', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Network request failed'));

    const error = await loginWithUsername('emilys', 'emilyspass').catch(
      (e: unknown) => e,
    );
    expect(error).toBeInstanceOf(AuthApiError);
    expect((error as AuthApiError).code).toBe('NETWORK_ERROR');
  });
});

describe('registerUserAccount', () => {
  it('checks username availability and posts simulated registration to /users/add', async () => {
    fetchMock
      .mockResolvedValueOnce(mockResponse({ body: { users: [] } }))
      .mockResolvedValueOnce(
        mockResponse({
          body: {
            id: 209,
            firstName: 'Alex',
            lastName: 'Perera',
            username: 'alexperera',
          },
        }),
      );

    const result = await registerUserAccount({
      fullName: 'Alex Perera',
      username: 'alexperera',
      password: 'password123',
    });

    expect(fetchMock.mock.calls[0][0]).toContain(
      '/users/filter?key=username&value=alexperera',
    );
    const [url, init] = fetchMock.mock.calls[1];
    expect(url).toBe('https://dummyjson.com/users/add');
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body)).toEqual({
      firstName: 'Alex',
      lastName: 'Perera',
      username: 'alexperera',
      password: 'password123',
    });
    expect(result).toEqual({
      id: 209,
      firstName: 'Alex',
      lastName: 'Perera',
      username: 'alexperera',
    });
  });

  it('rejects when username is already taken', async () => {
    fetchMock.mockResolvedValueOnce(
      mockResponse({ body: { users: [{ username: 'emilys' }] } }),
    );

    await expect(
      registerUserAccount({
        fullName: 'Emily Smith',
        username: 'emilys',
        password: 'password123',
      }),
    ).rejects.toMatchObject({ code: 'USERNAME_TAKEN' });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('reports username availability cleanly', async () => {
    fetchMock.mockResolvedValueOnce(mockResponse({ body: { users: [] } }));
    await expect(isUsernameAvailable('newtraveller')).resolves.toBe(true);
  });
});
