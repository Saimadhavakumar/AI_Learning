export interface CreateTrackDTO {
    title: string;
    description: string;
    durationInDays?: number;
}

export interface EnrollTrackDTO {
    userId: string;
    trackId: string;
}

export interface ProgressionDTO {
    userId: string;
    trackId: string;
    dayToUnlock: number;
}
