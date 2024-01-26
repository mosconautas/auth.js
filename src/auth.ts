export interface IToken<T = object> extends ITokenVerifier<T>, ITokenEncoder<T> {}

export interface ITokenVerifier<T = boolean> {
    verify(token: string): Promise<T>;
}

export interface ITokenEncoder<T = object> {
    encode(payload: T): Promise<{ accessToken: string; refreshToken: string }>;
}

export interface IBearerToken<T = boolean> extends ITokenVerifier<T> {
    verify(token: string): Promise<T>;
    verify(token: string, secret: string): Promise<T>;
}

export interface IBasicAuthToken<T = boolean> extends ITokenVerifier<T> {
    verify(token: string): Promise<T>;
    verify(token: string, username: string, password: string): Promise<T>;
}
