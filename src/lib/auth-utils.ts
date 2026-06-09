import { Role } from '@/types';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, doc, updateDoc } from 'firebase/firestore';

/**
 * Returns the correct dashboard route based on user role.
 */
export const getDashboardRoute = (role?: Role | null): string => {
    switch (role) {
        case 'student':
            return '/home';
        case 'club_admin':
        case 'club_member':
            return '/home';
        case 'college_admin':
            return '/home';
        case 'platform_admin':
            return '/admin';
        default:
            return '/';
    }
};

/**
 * Checks if the given email corresponds to a pre-assigned Club Admin
 * and links the user's UID to that club.
 * 
 * @returns An object containing matched club ID and name if found.
 */
export const linkClubAdmin = async (uid: string, email: string): Promise<{ matchedClubId: string, matchedClubName: string }> => {
    let matchedClubId = '';
    let matchedClubName = '';

    if (!email || !uid) return { matchedClubId, matchedClubName };

    try {
        const clubsRef = collection(db, 'clubs');
        const clubsQuery = query(clubsRef, where('clubAdminEmail', '==', email.trim().toLowerCase()));
        const clubsSnap = await getDocs(clubsQuery);

        if (!clubsSnap.empty) {
            matchedClubId = clubsSnap.docs[0].id;
            matchedClubName = (clubsSnap.docs[0].data() as any).name || '';

            // Automatically link the club to this admin
            const clubRef = doc(db, 'clubs', matchedClubId);
            await updateDoc(clubRef, {
                clubAdminUid: uid
            });
            console.log(`Linked club admin ${email} to club ${matchedClubId}`);
        }
    } catch (error) {
        console.error('Failed to resolve club for club admin signup', error);
    }

    return { matchedClubId, matchedClubName };
};

/**
 * Checks if the given email corresponds to a pre-assigned Club Member
 * and links the user's UID to that club.
 * 
 * @returns An object containing matched club ID and name if found.
 */
export const linkClubMember = async (uid: string, email: string): Promise<{ matchedClubId: string, matchedClubName: string }> => {
    let matchedClubId = '';
    let matchedClubName = '';

    if (!email || !uid) return { matchedClubId, matchedClubName };

    try {
        const clubsRef = collection(db, 'clubs');
        // Firestore can't query inside array of objects easily, so fetch all and filter in memory for MVP
        const clubsSnap = await getDocs(clubsRef);

        for (const docSnap of clubsSnap.docs) {
            const data = docSnap.data();
            const members = data.members || [];

            const memberIndex = members.findIndex((m: any) => m.email?.trim().toLowerCase() === email.trim().toLowerCase());
            if (memberIndex !== -1) {
                matchedClubId = docSnap.id;
                matchedClubName = data.name || '';

                // Update the member's uid and status in the array
                members[memberIndex].uid = uid;
                members[memberIndex].status = 'PENDING_APPROVAL';

                const clubRef = doc(db, 'clubs', matchedClubId);
                await updateDoc(clubRef, { members });

                console.log(`Linked club member ${email} to club ${matchedClubId}`);
                break;
            }
        }
    } catch (error) {
        console.error('Failed to resolve club for club member signup', error);
    }

    return { matchedClubId, matchedClubName };
};
