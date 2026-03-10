type NoMethods<T> = {
    [K in keyof T]: T[K] extends Function ? never : K; 
}[keyof T];

export type Props<T> = Pick<T, NoMethods<T>>;