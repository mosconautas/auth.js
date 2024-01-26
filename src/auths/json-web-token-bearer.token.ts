import { IConfiguration } from "@mosconautas/config";
import type { IJsonWebTokenVerifier } from "@mosconautas/crypto";
import { DomainException } from "@mosconautas/error";
import type { IBearerToken } from "../auth";
import { Auth } from "../entities";

export class JsonWebTokenBearerToken implements IBearerToken<Auth | null> {
    constructor(
        private readonly _config: IConfiguration,
        private readonly _jsonWebTokenVerifier: IJsonWebTokenVerifier
    ) {}

    public async verify(token: string, secret?: string): Promise<Auth | null> {
        if (!token.startsWith("Bearer ")) {
            return null;
        }

        const secretOrSettings = secret || this._config.get("secret");
        if (!secretOrSettings) {
            throw new DomainException(
                "json-web-token-bearer-token/missing-secret",
                "Secret is required to verify the token"
            );
        }

        return await this._jsonWebTokenVerifier
            .verify({
                token: token.split(" ")[1],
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
                    roles: payload.roles,
                });
            })
            .catch(() => null);
    }
}
