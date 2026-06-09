export type Role = 'platform_admin' | 'college_admin' | 'club_admin' | 'club_member' | 'student';

export interface UserProfile {
    uid: string;
    email: string;
    displayName: string;
    photoURL?: string;
    role: Role;
    homeCollegeId?: string; // Reference to the college they belong to
    bio?: string;
    phone?: string;
    branch?: string; // e.g., "CSE", "ECE"
    interests?: string[];
    onboardingCompleted?: boolean;
    clubId?: string; // Replaces clubName for stronger relation
    clubName?: string; // Can be kept for convenience, but clubId is source of truth
    designation?: string;
    rollNumber?: string;
    createdAt: number;
    // Denormalized meta details for profile display
    createdClubs?: { id: string, name: string, logoURL?: string }[];
    conductedEvents?: { id: string, title: string, posterURL?: string }[];
    registeredEvents?: { id: string, title: string, posterURL?: string, attended: boolean }[];
}

export interface College {
    id: string; // Generated ID instead of name
    name: string;
    domain?: string; // e.g., "college.edu"
    logoURL?: string;
    website?: string;
    createdAt: number;
}

export interface Club {
    id: string; // Firestore generated
    collegeId: string;
    name: string;
    description: string;
    logoURL?: string;
    adminIds: string[]; // Contains Club Admin UID and future co-admins
    clubAdminEmail?: string; // Assigned by College Admin
    clubAdminUid?: string; // Filled automatically when Club Admin registers
    socialMedia?: { instagram?: string; linkedin?: string; twitter?: string; website?: string };
    createdAt: number;
    approvalStatus?: 'ACTIVE' | 'PENDING';
    createdBy?: string; // College Admin UID
    members?: { email: string; role: string; description: string; uid?: string; status?: 'PENDING_SIGNUP' | 'PENDING_APPROVAL' | 'APPROVED' }[];
}

export type EventScope = 'COLLEGE_ONLY' | 'GLOBAL';
export type EventApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type EventLifecycleStatus = 'DRAFT' | 'UPCOMING' | 'ONGOING' | 'COMPLETED' | 'CANCELLED';

export interface EventUpdate {
    id: string;
    eventId: string;
    message: string;
    authorName: string;
    authorId: string;
    isAdminMessage?: boolean;
    createdAt: number;
}

export interface Event {
    id: string;
    clubId: string;
    collegeId: string;
    title: string;
    subject?: string;
    description: string;
    scope: EventScope;
    category?: 'WORKSHOP' | 'HACKATHON' | 'SEMINAR' | 'TECHNICAL' | 'CULTURAL' | 'SPORTS' | 'WEBINAR' | 'OTHER';
    startTime: number;
    endTime: number;
    venue: string;
    posterURL?: string;
    registrationFields?: RegistrationField[]; // Custom fields
    createdAt: number;
    createdBy?: string;
    approvalStatus: EventApprovalStatus;
    eventStatus: EventLifecycleStatus;
    registrationCount: number;
    attendeeCount: number;
    feedbackCount: number;
    averageRating: number;
    certificatesIssued?: boolean;
    attendeesExported?: boolean;
}

export interface Certificate {
    certificateId: string;
    eventId: string;
    eventTitle: string;
    generatedAt: number;
    certificateURL: string;
}

export interface RegistrationField {
    id: string;
    label: string;
    type: 'text' | 'number' | 'email' | 'select';
    required: boolean;
    options?: string[]; // For select type
}

export type RegistrationStatus = 'REGISTERED' | 'ATTENDED' | 'MISSED';

export interface Registration {
    id: string; // Document ID (usually Student UID)
    eventId: string;
    userId: string;
    userName: string;
    userEmail: string;
    userCollegeId?: string;
    userBranch?: string;
    userRollNumber?: string;
    status: RegistrationStatus;
    attended: boolean;
    attendedAt?: number | null;
    customData?: Record<string, any>; // Responses to registrationFields
    registeredAt: number;
}

export interface Feedback {
    id: string; // userId
    eventId: string;
    userId: string;
    userName: string;
    rating: number; // 1-5
    comment: string;
    createdAt: number;
}

export interface Notification {
    id: string;
    title: string;
    message: string;
    targetType: 'USER' | 'CLUB' | 'COLLEGE' | 'GLOBAL';
    targetId: string;
    createdBy: string;
    createdAt: number;
    isRead: boolean;
}
