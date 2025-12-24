import firestore from '@react-native-firebase/firestore';

const chatColl = firestore().collection('chats');

export interface ChatMessage {
  text: string;
  user: { _id: string; name: string };
}

export const getRoomId = (id1: string, id2: string) => {
  if (!id1 || !id2) return '';
  // Force alphabetical sort to ensure both users always generate the same ID
  const sortedIds = [id1, id2].sort();
  return `${sortedIds[0]}_${sortedIds[1]}`;
};

export async function createChatRoom(
  myId: string,
  myName: string,
  otherId: string,
  otherName: string,
) {
  const roomId = getRoomId(myId, otherId);
  const roomRef = chatColl.doc(roomId);

  // Use set with merge to avoid 'document not found' errors
  await roomRef.set(
    {
      roomId,
      participants: [myId, otherId],
      participantNames: {
        [myId]: myName || 'User',
        [otherId]: otherName || 'User',
      },
      updatedAt: firestore.FieldValue.serverTimestamp(),
    },
    { merge: true },
  );

  return roomId;
}

export const sendMessage = async (roomId: string, message: ChatMessage) => {
  const { text, user } = message;

  // 1. Add to messages sub-collection
  await chatColl.doc(roomId).collection('messages').add({
    text,
    user,
    createdAt: firestore.FieldValue.serverTimestamp(),
  });

  // 2. Update parent room - USE SET MERGE instead of UPDATE
  await chatColl.doc(roomId).set(
    {
      lastMessage: text,
      updatedAt: firestore.FieldValue.serverTimestamp(),
    },
    { merge: true },
  );
};
