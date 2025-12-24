import firestore from '@react-native-firebase/firestore';
import { UserType } from '../../types/users';

// Helper to get the users collection reference
const usersColl = firestore().collection('users');

/**
 * --- CREATE ---
 * Uses .set with {merge: true} to prevent accidental
 * overwriting of existing data (like points/followers).
 */
export async function CreateUser(user: UserType) {
  try {
    await usersColl.doc(user.id).set(user, { merge: true });
    return { success: true };
  } catch (error) {
    console.error('CreateUser Error:', error);
    return { success: false };
  }
}

/**
 * --- READ ---
 */
export async function getUserInfo(userId: string) {
  const userSnap = await usersColl.doc(userId).get();
  if (userSnap.exists()) {
    return userSnap.data() as UserType;
  }
}

/**
 * --- UPDATE ---
 */
export async function UpdateUser(userId: string, data: Partial<UserType>) {
  try {
    await usersColl.doc(userId).update(data);
  } catch (error) {
    console.error('UpdateUser Error:', error);
  }
}

/**
 * --- DELETE ---
 */
export async function DeleteUser(userId: string) {
  try {
    await usersColl.doc(userId).delete();
  } catch (error) {
    console.error('DeleteUser Error:', error);
  }
}

/**
 * --- GET POSTS ---
 * Fetches posts by an array of document IDs
 */
export async function getUserPosts(postIds: string[]) {
  if (postIds.length === 0) return [];

  try {
    const querySnapshot = await firestore()
      .collection('posts')
      .where(firestore.FieldPath.documentId(), 'in', postIds)
      .get();

    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));
  } catch (error) {
    console.error('getUserPosts Error:', error);
    return [];
  }
}

/**
 * --- SOCIAL: FOLLOW ---
 * We add the CURRENT user's ID into the TARGET user's 'following' array.
 */
export async function FollowUser(currentUserId: string, targetUserId: string) {
  const currentUserRef = usersColl.doc(currentUserId);
  const targetUserRef = usersColl.doc(targetUserId);

  try {
    await firestore().runTransaction(async transaction => {
      // 1. Update the person being followed (The Target)
      transaction.update(targetUserRef, {
        followersCounts: firestore.FieldValue.increment(1),
        following: firestore.FieldValue.arrayUnion(currentUserId), // Adding YOU to THEIR list
      });

      // 2. Update the person doing the following (You)
      transaction.update(currentUserRef, {
        followingCounts: firestore.FieldValue.increment(1),
      });
    });
    return { success: true };
  } catch (error) {
    console.error('FollowUser Transaction Error:', error);
    return { success: false };
  }
}

/**
 * --- SOCIAL: UNFOLLOW ---
 * We remove the CURRENT user's ID from the TARGET user's 'following' array.
 */
export async function UnfollowUser(
  currentUserId: string,
  targetUserId: string,
) {
  const currentUserRef = usersColl.doc(currentUserId);
  const targetUserRef = usersColl.doc(targetUserId);

  try {
    await firestore().runTransaction(async transaction => {
      // 1. Update the person being unfollowed (The Target)
      transaction.update(targetUserRef, {
        followersCounts: firestore.FieldValue.increment(-1),
        following: firestore.FieldValue.arrayRemove(currentUserId), // Removing YOU from THEIR list
      });

      // 2. Update the person doing the unfollowing (You)
      transaction.update(currentUserRef, {
        followingCounts: firestore.FieldValue.increment(-1),
      });
    });
    return { success: true };
  } catch (error) {
    console.error('UnfollowUser Transaction Error:', error);
    return { success: false };
  }
}
