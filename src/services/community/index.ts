import firestore, {
  FirebaseFirestoreTypes,
} from '@react-native-firebase/firestore';
import { CommunityType } from '../../types/communtiy';

const communitiesColl = firestore().collection('communities');
const usersColl = firestore().collection('users');

/**
 * --- CREATE COMMUNITY ---
 */
export async function CreateCommunity(community: CommunityType) {
  try {
    const communityRef = communitiesColl.doc();
    const userRef = usersColl.doc(community.authorId);

    await firestore().runTransaction(async transaction => {
      transaction.set(communityRef, {
        ...community,
        id: communityRef.id,
      });

      transaction.update(userRef, {
        createdCommunity: firestore.FieldValue.arrayUnion(communityRef.id),
      });
    });

    return communityRef.id;
  } catch (error) {
    console.error('CreateCommunity Error:', error);
    throw error;
  }
}

/**
 * --- GET COMMUNITY INFO ---
 */
export async function getCommunityInfo(communityId: string) {
  try {
    const communitySnap = await communitiesColl.doc(communityId).get();
    if (communitySnap.exists()) {
      return communitySnap.data() as CommunityType;
    }
    return null;
  } catch (error) {
    console.error('getCommunityInfo Error:', error);
    return null;
  }
}

/**
 * --- UPDATE COMMUNITY ---
 */
export async function UpdateCommunity(
  communityId: string,
  data: Partial<CommunityType>,
) {
  try {
    await communitiesColl.doc(communityId).update(data);
    return { success: true };
  } catch (error) {
    console.error('UpdateCommunity Error:', error);
    return { success: false };
  }
}

/**
 * --- DELETE COMMUNITY ---
 */
export async function DeleteCommunity(communityId: string) {
  try {
    await communitiesColl.doc(communityId).delete();
    return { success: true };
  } catch (error) {
    console.error('DeleteCommunity Error:', error);
    return { success: false };
  }
}

/**
 * --- JOIN COMMUNITY ---
 */
export async function JoinCommunity(userId: string, communityId: string) {
  try {
    const userRef = usersColl.doc(userId);
    const communityRef = communitiesColl.doc(communityId);

    await firestore().runTransaction(async transaction => {
      transaction.update(communityRef, {
        members: firestore.FieldValue.arrayUnion(userId),
        communityJoinedCount: firestore.FieldValue.increment(1),
      });

      transaction.update(userRef, {
        communitys: firestore.FieldValue.arrayUnion(communityId),
      });
    });
    return { success: true };
  } catch (error) {
    console.error('JoinCommunity Error:', error);
    return { success: false };
  }
}

/**
 * --- LEAVE COMMUNITY ---
 */
export async function LeaveCommunity(userId: string, communityId: string) {
  try {
    const userRef = usersColl.doc(userId);
    const communityRef = communitiesColl.doc(communityId);

    await firestore().runTransaction(async transaction => {
      transaction.update(communityRef, {
        members: firestore.FieldValue.arrayRemove(userId),
        communityJoinedCount: firestore.FieldValue.increment(-1),
      });

      transaction.update(userRef, {
        communitys: firestore.FieldValue.arrayRemove(communityId),
      });
    });
    return { success: true };
  } catch (error) {
    console.error('LeaveCommunity Error:', error);
    return { success: false };
  }
}

/**
 * --- PAGINATED FETCH ---
 */
export async function getPaginatedCommunities(
  limitCount: number = 10,
  lastDoc: FirebaseFirestoreTypes.QueryDocumentSnapshot | null = null,
) {
  let query = communitiesColl.orderBy('name', 'asc').limit(limitCount);

  if (lastDoc) {
    query = query.startAfter(lastDoc);
  }

  const querySnapshot = await query.get();

  return {
    data: querySnapshot.docs.map(doc => doc.data() as CommunityType),
    lastVisible: querySnapshot.docs[querySnapshot.docs.length - 1] || null,
  };
}

/**
 * --- GET COMMUNITIES CREATED BY USER ---
 * Returns a list of communities where the authorId matches the userId
 */
export async function getCreatedCommunities(userId: string) {
  const querySnapshot = await communitiesColl
    .where('authorId', '==', userId)
    .get();

  return querySnapshot.docs.map(doc => doc.data() as CommunityType);
}
