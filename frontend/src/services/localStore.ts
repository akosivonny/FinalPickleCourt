import type { AuthUser } from './api';
import type { User } from '../types';

const usersKey = 'pickleballLocalUsers';
const courtsKey = 'pickleballLocalCourts';
const bookingsKey = 'pickleballLocalBookings';
const passwordIterations = 120000;
export const defaultAdminEmail = 'admin@pickleball.com';

export interface LocalAccount extends User {
  passwordSalt: string;
  passwordHash: string;
  passwordSetupRequired?: boolean;
}

export const readLocalCollection = <T>(key: string, label: string): T[] => {
  const raw = localStorage.getItem(key);
  if (!raw) return [];

  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Invalid JSON';
    throw new Error(`Could not read saved ${label}: ${message}`);
  }

  if (!Array.isArray(value)) {
    throw new Error(`Could not read saved ${label}: the stored data is not a list.`);
  }

  return value as T[];
};

export const writeLocalCollection = <T>(key: string, values: T[]) => {
  localStorage.setItem(key, JSON.stringify(values));
};

const readAccounts = () => readLocalCollection<LocalAccount>(usersKey, 'accounts');

export const ensureDefaultAdmin = () => {
  const accounts = readAccounts();
  const existingAdmin = accounts.find((account) => account.email.toLowerCase() === defaultAdminEmail);

  if (existingAdmin) {
    if (existingAdmin.role !== 'admin') {
      writeLocalCollection(
        usersKey,
        accounts.map((account) => account.id === existingAdmin.id
          ? { ...account, role: 'admin' }
          : account),
      );
    }
    return;
  }

  const now = new Date().toISOString();
  const account: LocalAccount = {
    id: 'local-default-admin',
    name: 'Administrator',
    email: defaultAdminEmail,
    role: 'admin',
    status: 'active',
    joinDate: now,
    lastLogin: now,
    passwordSalt: '',
    passwordHash: '',
    passwordSetupRequired: true,
  };
  writeLocalCollection(usersKey, [...accounts, account]);
};

export const isDefaultAdminSetupPending = () =>
  readAccounts().some((account) => (
    account.email.toLowerCase() === defaultAdminEmail
    && (account.passwordSetupRequired || !account.passwordHash || !account.passwordSalt)
  ));

const toAuthUser = (account: LocalAccount): AuthUser => ({
  id: account.id,
  name: account.name,
  email: account.email,
  role: account.role,
});

const toUser = (account: LocalAccount): User => ({
  id: account.id,
  name: account.name,
  email: account.email,
  role: account.role,
  status: account.status,
  joinDate: account.joinDate,
  lastLogin: account.lastLogin,
  phone: account.phone,
  address: account.address,
});

const toBase64 = (bytes: Uint8Array) => btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(''));

const fromBase64 = (value: string) => Uint8Array.from(atob(value), (character) => character.charCodeAt(0));

const hashPassword = async (password: string, salt: Uint8Array) => {
  if (!globalThis.crypto?.subtle) {
    throw new Error('Secure browser cryptography is unavailable. Use this app over HTTPS or localhost.');
  }

  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const hash = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: passwordIterations },
    key,
    256,
  );

  return toBase64(new Uint8Array(hash));
};

const passwordsMatch = (actual: string, expected: string) => {
  if (actual.length !== expected.length) return false;
  let difference = 0;
  for (let index = 0; index < actual.length; index += 1) {
    difference |= actual.charCodeAt(index) ^ expected.charCodeAt(index);
  }
  return difference === 0;
};

export const getLocalUser = (id: string) => {
  const account = readAccounts().find((item) => item.id === id);
  return account ? toUser(account) : undefined;
};

export const getLocalUsers = () =>
  readAccounts()
    .map(toUser)
    .sort((a, b) => new Date(b.joinDate).getTime() - new Date(a.joinDate).getTime());

export const registerLocalUser = async (details: {
  name: string;
  email: string;
  password: string;
  passwordConfirmation: string;
}) => {
  const name = details.name.trim();
  const email = details.email.trim().toLowerCase();
  if (!name || !email || !email.includes('@')) {
    throw new Error('Enter a name and a valid email address.');
  }
  if (details.password.length < 6) {
    throw new Error('Password must be at least 6 characters long.');
  }
  if (details.password !== details.passwordConfirmation) {
    throw new Error('Passwords do not match.');
  }
  if (!globalThis.crypto?.getRandomValues) {
    throw new Error('Secure browser cryptography is unavailable. Use this app over HTTPS or localhost.');
  }

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const passwordSalt = toBase64(salt);
  const passwordHash = await hashPassword(details.password, salt);
  const accounts = readAccounts();
  const defaultAdmin = accounts.find((account) => account.email.toLowerCase() === email);

  if (email === defaultAdminEmail && defaultAdmin && (
    defaultAdmin.passwordSetupRequired || !defaultAdmin.passwordHash || !defaultAdmin.passwordSalt
  )) {
    const updatedAdmin: LocalAccount = {
      ...defaultAdmin,
      name,
      passwordSalt,
      passwordHash,
      passwordSetupRequired: false,
      lastLogin: new Date().toISOString(),
    };
    writeLocalCollection(
      usersKey,
      accounts.map((account) => account.id === defaultAdmin.id ? updatedAdmin : account),
    );
    return 'admin';
  }

  if (defaultAdmin || accounts.some((account) => account.email.toLowerCase() === email)) {
    throw new Error('An account with this email address already exists in this browser.');
  }

  const now = new Date().toISOString();
  const account: LocalAccount = {
    id: crypto.randomUUID(),
    name,
    email,
    role: 'customer',
    status: 'active',
    joinDate: now,
    lastLogin: now,
    passwordSalt,
    passwordHash,
    passwordSetupRequired: false,
  };

  writeLocalCollection(usersKey, [...accounts, account]);
  return 'customer';
};

export const loginLocalUser = async (email: string, password: string) => {
  const normalizedEmail = email.trim().toLowerCase();
  const accounts = readAccounts();
  const account = accounts.find((item) => item.email.toLowerCase() === normalizedEmail);

  if (account && (
    account.passwordSetupRequired || !account.passwordHash || !account.passwordSalt
  )) {
    throw new Error('Set up the default admin password from the registration page first.');
  }
  if (!account || !passwordsMatch(
    await hashPassword(password, fromBase64(account.passwordSalt)),
    account.passwordHash,
  )) {
    throw new Error('Invalid email or password.');
  }
  if (account.status !== 'active') {
    throw new Error('This account is inactive. Contact an administrator using this browser.');
  }

  const updatedAccount = { ...account, lastLogin: new Date().toISOString() };
  writeLocalCollection(
    usersKey,
    accounts.map((item) => item.id === account.id ? updatedAccount : item),
  );

  return toAuthUser(updatedAccount);
};

export const updateLocalUser = (id: string, updates: Partial<User>) => {
  const accounts = readAccounts();
  const account = accounts.find((item) => item.id === id);
  if (!account) throw new Error('The selected account no longer exists in this browser.');

  const email = updates.email?.trim().toLowerCase();
  if (updates.name !== undefined && !updates.name.trim()) {
    throw new Error('Name cannot be empty.');
  }
  if (updates.email !== undefined && (!email || !email.includes('@'))) {
    throw new Error('Enter a valid email address.');
  }
  if (email && accounts.some((item) => item.id !== id && item.email.toLowerCase() === email)) {
    throw new Error('An account with this email address already exists in this browser.');
  }

  const updatedAccount = {
    ...account,
    ...updates,
    ...(updates.name !== undefined ? { name: updates.name.trim() } : {}),
    ...(email ? { email } : {}),
  };
  writeLocalCollection(
    usersKey,
    accounts.map((item) => item.id === id ? updatedAccount : item),
  );
  return toUser(updatedAccount);
};

export const deleteLocalUser = (id: string) => {
  const accounts = readAccounts();
  if (!accounts.some((item) => item.id === id)) {
    throw new Error('The selected account no longer exists in this browser.');
  }
  writeLocalCollection(usersKey, accounts.filter((item) => item.id !== id));
};

export const localCollectionKeys = {
  courts: courtsKey,
  bookings: bookingsKey,
};
