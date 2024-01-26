import { IConfiguration } from "@mosconautas/config";
import { DomainException } from "@mosconautas/error";
import type { IBasicAuth } from "../authorization";

export class BasicAuth implements IBasicAuth {
    constructor(private readonly _config: IConfiguration) {}

    public async verify(token: string, username?: string, password?: string): Promise<boolean> {
        if (!token.startsWith("Basic ")) {
            return false;
        }

        const [user, pass] = this._resolveToken(token);
        if (!user || !pass) {
            throw new DomainException(
                "basic-auth/missing-credentials-in-token",
                "Username or password are required in token"
            );
        }

        const userOrSettings = username ?? this._config.get("username");
        const passOrSettings = password ?? this._config.get("password");
        if (!userOrSettings || !passOrSettings) {
            throw new DomainException(
                "basic-auth/missing-credentials",
                "Username and password are required to verify the token"
            );
        }

        return user === userOrSettings && pass === passOrSettings;
    }

    protected _resolveToken(token: string): string[] {
        return Buffer.from(token.split(" ")[1], "base64").toString("ascii").split(":");
    }
}
