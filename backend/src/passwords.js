// Salted password hashing (data dictionary: password_hash is "encoded salted
// password hash; never plaintext"). bcrypt stores the salt inside the hash.

import bcrypt from "bcryptjs";

const ROUNDS = 12;

export const hashPassword = (password) => bcrypt.hash(password, ROUNDS);
export const checkPassword = (password, hash) => bcrypt.compare(password, hash);
