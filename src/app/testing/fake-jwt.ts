export function fakeJwt(payload: object): string {
  const encode = (value: object) => btoa(JSON.stringify(value)).replace(/=+$/, '');
  return `${encode({ alg: 'HS256', typ: 'JWT' })}.${encode(payload)}.signature`;
}

export const userToken = (id: number) => fakeJwt({ username: id, role: 'user' });
export const adminToken = (id = 1) => fakeJwt({ username: id, role: 'admin' });
