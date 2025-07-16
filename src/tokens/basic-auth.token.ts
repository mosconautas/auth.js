import { IConfiguration } from "@mosconautas/config";
import { DomainException } from "@mosconautas/error";
import { Auth } from "../entities";
import type { IBasicAuthTokenVerifier, ITokenCredentialsSetter } from "../token";

export class BasicAuthToken
    implements IBasicAuthTokenVerifier<Auth | null>, ITokenCredentialsSetter<BasicAuthToken.Configuration>
{
    constructor(private readonly _config: IConfiguration) {}

    public async verify(token: string, username?: string, password?: string): Promise<Auth | null> {
        const [user, pass] = this._resolveToken(token);
        if (!user || !pass) {
            throw new DomainException(
                "basic-auth/missing-credentials-in-token",
                "Username or password are required in token",
            );
        }

        const userOrSettings = username ?? this._config.get("username");
        const passOrSettings = password ?? this._config.get("password");
        if (!userOrSettings || !passOrSettings) {
            throw new DomainException(
                "basic-auth/missing-credentials",
                "Username and password are required to verify the token",
            );
        }

        if (user === userOrSettings && pass === passOrSettings) {
            return new Auth({
                name: user,
                password: pass,
            });
        }

        return null;
    }

    public async setCredentials(
        credentials: Partial<BasicAuthToken.Configuration>,
    ): Promise<BasicAuthToken.Configuration> {
        if (credentials.username) {
            this._config.set("username", credentials.username);
        }

        if (credentials.password) {
            this._config.set("password", credentials.password);
        }

        return {
            username: this._config.get("username")!,
            password: this._config.get("password")!,
        };
    }

    protected _resolveToken(token: string): string[] {
        return Buffer.from(token.startsWith("Basic ") ? token.split(" ")[1] : token, "base64")
            .toString("ascii")
            .split(":");
    }
}

export namespace BasicAuthToken {
    export interface Configuration {
        username: string;
        password: string;
    }
}
