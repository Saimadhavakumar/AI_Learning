export interface RegisterDTO {
    name: string;
    email: string;
    password: string;
    role?: 'STUDENT' | 'ADMIN';
    collegeId?: string;
}

export interface LoginDTO {
    email: string;
    password: string;
}

export interface AuthResponse {
    user: {
        id: string;
        name: string;
        email: string;
        role: string;
    };
    token: string;
}
