import { Id } from "@mosconautas/crypto";

export class Auth<T extends object = object> {
    public readonly id: string;
    public readonly name: string | null;
    public readonly picture: URL | null;
    public readonly email: string | null;
    public readonly phoneNumber: string | null;
    public readonly password: string | null;
    public readonly permissions: Set<string>;
    public readonly roles: Set<string>;
    public readonly claims: T | null;

    public constructor(params?: Auth.Params<T>) {
        this.id = params?.id ?? Id.ulid();

        this.name = params?.name ?? null;
        this.picture = params?.picture ? new URL(params?.picture) : null;

        this.email = params?.email ?? null;
        this.phoneNumber = params?.phoneNumber ?? null;

        this.password = params?.password ?? null;
        this.permissions = new Set(params?.permissions);
        this.claims = params?.claims ?? null;
        this.roles = new Set(params?.roles);
    }
}

export namespace Auth {
    export interface Params<T extends object = object> {
        id?: string;
        name?: string | null;
        picture?: URL | string | null;
        email?: string | null;
        phoneNumber?: string | null;
        password?: string | null;
        permissions?: Iterable<string>;
        claims?: T | null;
        roles?: Iterable<string>;
    }
}
