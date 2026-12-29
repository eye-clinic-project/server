import { AuthenticationStorage } from '@nestjs/authentication';
import { authenticationStoreContract } from '@nestjs/authentication/testing';
import mongoose, { type Connection } from 'mongoose';

import { RefreshToken, RefreshTokenRevocation, RefreshTokenRevocationSchema, RefreshTokenSchema } from '../source/database/model/refresh-token.model.js';
import { RefreshTokenRevocationRepository } from '../source/database/repository/refresh-token-revocation.repository.js';
import { RefreshTokenRepository } from '../source/database/repository/refresh-token.repository.js';
import type { IRefreshToken, IRefreshTokenRevocation } from '../source/dependencies/interface/database.interface.js';
import { RefreshTokenService } from '../source/dependencies/service/refresh-token.service.js';

// Needs a local MongoDB. Uses its own throwaway database.
const MONGO_SERVER = process.env.TEST_MONGO_SERVER ?? 'mongodb://127.0.0.1:27017';

describe('RefreshTokenService', () => {
  let connection: Connection;

  const createStore = () =>
    new RefreshTokenService(
      new RefreshTokenRepository(connection.model<IRefreshToken>(RefreshToken.name)),
      new RefreshTokenRevocationRepository(connection.model<IRefreshTokenRevocation>(RefreshTokenRevocation.name)),
      new AuthenticationStorage(),
    );

  beforeAll(async () => {
    connection = await mongoose.createConnection(`${MONGO_SERVER}/retinacare_e2e_${process.pid}_${Date.now()}`).asPromise();
    connection.model(RefreshToken.name, RefreshTokenSchema);
    connection.model(RefreshTokenRevocation.name, RefreshTokenRevocationSchema);
  });

  afterAll(async () => {
    await connection?.dropDatabase();
    await connection?.close();
  });

  const cases = authenticationStoreContract(() => ({ refreshTokens: createStore() }), { contracts: ['refreshTokens'], concurrent: true });
  it.each(cases)('$name', (contractCase) => contractCase.run());
});
