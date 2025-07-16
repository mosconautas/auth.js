import { IConfiguration } from "@mosconautas/config";
import type { IJsonWebTokenVerifier } from "@mosconautas/crypto";
import { DomainException } from "@mosconautas/error";
import { Auth } from "../entities";
import type { IBearerTokenVerifier, ITokenCredentialsSetter } from "../token";

export class BearerToken implements IBearerTokenVerifier<Auth | null>, ITokenCredentialsSetter<BearerToken.Configuration> {
    constructor(
        private readonly _config: IConfiguration,
        private readonly _jsonWebTokenVerifier: IJsonWebTokenVerifier
    ) {}

    public async verify(token: string, secret?: string): Promise<Auth | null> {
        const secretOrSettings = secret || this._config.get("secret");
        if (!secretOrSettings) {
            throw new DomainException(
                "json-web-token-bearer-token/missing-secret",
                "Secret is required to verify the token"
            );
        }

        return await this._jsonWebTokenVerifier
            .verify({
                token: this._resolveToken(token),
                secret: secretOrSettings,
            })
            .then((payload) => {
                if (payload === null) {
                    return null;
                }

                return new Auth({
                    id: payload.sub,
                    name: payload.name,
                    email: payload.email,
                    phoneNumber: payload.phoneNumber,
                    permissions: payload.permissions,
                    picture: payload.pictureUrl,
                    claims: payload.claims,
                    roles: payload.roles,
                });
            })
            .catch(() => null);
    }

    public async setCredentials(credentials: Partial<BearerToken.Configuration>): Promise<BearerToken.Configuration> {
        if (credentials.secret) {
            this._config.set("secret", credentials.secret);
        }

        return {
            secret: this._config.get("secret")!,
        };
    }

    protected _resolveToken(token: string): string {
        if (token.startsWith("Bearer ")) {
            return token.split(" ")[1];
        }

        return token;
    }
}

export namespace BearerToken {
    export interface Configuration {
        secret: string
    }
}