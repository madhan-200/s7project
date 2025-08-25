import { v4 as uuidv4 } from 'uuid';

export const createFilePath = (file: File, bucket: string, userId: string): string => {
  const fileExtension = file.name.split('.').pop();
  const uniqueFileName = `${uuidv4()}.${fileExtension}`;
  return `${userId}/${bucket}/${uniqueFileName}`;
};

export const getConversationPartner = (thread: any, currentUserId: string) => {
    if (thread?.kind !== 'general' || thread.participants.length !== 2) {
      return null;
    }
    return thread.participants.find((p: any) => p.user_id !== currentUserId);
};
