import { Injectable } from '@nestjs/common';
import { AuthenticationStorage, type RefreshTokenRecord, type RefreshTokenStore } from '@nestjs/authentication';

import { RefreshTokenRevocationRepository } from '../../database/repository/refresh-token-revocation.repository.js';
import { RefreshTokenRepository } from '../../database/repository/refresh-token.repository.js';
import type { IRefreshToken } from '../interface/database.interface.js';

/** Longest a sign-in can live (the library's default `absoluteTtl`). Only used for a family with no stored token. */
const FAMILY_MAX_AGE_MS = 90 * 24 * 60 * 60 * 1000;

/**
 * Saves the library's refresh tokens in MongoDB. Without it they are kept in memory, so every server
 * restart signs all users out, and the app refuses to start in production.
 * Expired documents are removed by the TTL indexes in `refresh-token.model.ts`.
 */
@Injectable()
export class RefreshTokenService implements RefreshTokenStore {
  constructor(
    private readonly refreshTokenRepository: RefreshTokenRepository,
    private readonly revocationRepository: RefreshTokenRevocationRepository,
    storage: AuthenticationStorage,
  ) {
    storage.registerSource({ refreshTokens: this });
  }

  async getRefreshToken(id: string): Promise<RefreshTokenRecord | undefined> {
    const token: IRefreshToken | null = await this.refreshTokenRepository.findById({ _id: id, options: { lean: true } });
    if (!token) return undefined;

    return {
      id: token._id,
      familyId: token.familyId,
      userId: token.userId,
      createdAt: token.createdAt,
      expiresAt: token.expiresAt,
      familyExpiresAt: token.familyExpiresAt,
      ...(token.usedAt && { usedAt: token.usedAt }),
      ...(token.claims && { claims: token.claims }),
    };
  }

  async saveRefreshToken({ id, ...record }: RefreshTokenRecord): Promise<void> {
    await this.refreshTokenRepository.create({ data: { _id: id, ...record } });
  }

  /** One conditional write, so only one of several concurrent calls succeeds. */
  async markRefreshTokenUsed(id: string, at: Date): Promise<boolean> {
    const { modifiedCount } = await this.refreshTokenRepository.updateOne({
      filter: { _id: id, usedAt: null },
      update: { $set: { usedAt: at } },
    });
    return modifiedCount === 1;
  }

  async revokeRefreshTokenFamily(familyId: string): Promise<void> {
    const token: IRefreshToken | null = await this.refreshTokenRepository.findOne({ filter: { familyId }, options: { lean: true } });
    await this.revoke(familyId, token?.familyExpiresAt ?? new Date(Date.now() + FAMILY_MAX_AGE_MS));
  }

  async isRefreshTokenFamilyRevoked(familyId: string): Promise<boolean> {
    return Boolean(await this.revocationRepository.findById({ _id: familyId, options: { lean: true } }));
  }

  async revokeUserRefreshTokens(userId: string): Promise<void> {
    const tokens: IRefreshToken[] = await this.refreshTokenRepository.find({
      filter: { userId },
      projection: { familyId: 1, familyExpiresAt: 1 },
      options: { lean: true },
    });
    const families = new Map(tokens.map((token) => [token.familyId, token.familyExpiresAt]));
    await Promise.all([...families].map(([familyId, familyExpiresAt]) => this.revoke(familyId, familyExpiresAt)));
  }

  private async revoke(familyId: string, familyExpiresAt: Date): Promise<void> {
    await this.revocationRepository.updateOne({
      filter: { _id: familyId },
      update: { $setOnInsert: { revokedAt: new Date(), familyExpiresAt } },
      options: { upsert: true },
    });
  }
}
