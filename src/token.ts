export interface IToken<T = object> extends ITokenVerifier<T>, ITokenEncoder<T> {}

export interface ITokenGetter {
    getToken(): Promise<string | null>;
    getToken(refresh: boolean): Promise<string>;
}

export interface ITokenVerifier<T = boolean> {
    verify(accessToken: string): Promise<T>;
}

export interface ITokenUpdater<Credentials = any> {
    refresh(refreshToken: string): Promise<Credentials>;
}

export interface ITokenCredentialsSetter<Credentials = any> {
    setCredentials(credentials: Partial<Credentials>): Promise<Credentials>;
}

export interface ITokenEncoder<T = object> {
    encode(payload: T): Promise<{ accessToken: string; refreshToken: string }>;
}

export interface IBearerTokenVerifier<T = boolean> extends ITokenVerifier<T> {
    verify(token: string): Promise<T>;
    verify(token: string, secret: string): Promise<T>;
}

export interface IBasicAuthTokenVerifier<T = boolean> extends ITokenVerifier<T> {
    verify(token: string): Promise<T>;
    verify(token: string, username: string, password: string): Promise<T>;
}
