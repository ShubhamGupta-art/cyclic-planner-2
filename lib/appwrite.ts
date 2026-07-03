import { Client, Databases, Query } from 'appwrite';
import { DayEntry, Reflection } from '@/types';

// Env variables (Create these in .env.local)
const PROJECT_ID = process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID || '';
const DATABASE_ID = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID || '';
const COLLECTION_ID = process.env.NEXT_PUBLIC_APPWRITE_COLLECTION_ID || '';
const REFLECTION_COLLECTION_ID = process.env.NEXT_PUBLIC_APPWRITE_REFLECTION_COLLECTION_ID || '';

// Initialize Client
export const client = new Client();

if (PROJECT_ID) {
    client
        .setEndpoint('https://cloud.appwrite.io/v1')
        .setProject(PROJECT_ID);
}

export const databases = new Databases(client);

// Database Service
export const db = {
    async saveEntry(entry: DayEntry, userId: string = 'user-1') {
        if (!PROJECT_ID) {
            console.warn("Appwrite Project ID missing. Setup .env.local");
            return;
        }

        try {
            // Check if entry exists for this date/user combo?
            // For MVP, we might rely on Document ID = "UserID-Date"? 
            // This makes upsert easier.
            const docId = `${userId}-${entry.date}`.replace(/[^a-zA-Z0-9._-]/g, '_'); // sanitize

            // Try update first (Appwrite doesn't have native upsert in one go usually unless we know ID)
            try {
                await databases.updateDocument(
                    DATABASE_ID,
                    COLLECTION_ID,
                    docId,
                    {
                        note: entry.note,
                        color: entry.color,
                        tags: entry.tags,
                        metrics: JSON.stringify(entry.metrics), // storing JSON as string if structured columns not preferred, or map to columns
                        updatedAt: new Date().toISOString()
                    }
                );
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
            } catch (e: any) {
                if (e.code === 404) {
                    // Create if not exists
                    await databases.createDocument(
                        DATABASE_ID,
                        COLLECTION_ID,
                        docId,
                        {
                            date: entry.date,
                            userId,
                            note: entry.note,
                            color: entry.color,
                            tags: entry.tags,
                            metrics: JSON.stringify(entry.metrics),
                            updatedAt: new Date().toISOString()
                        }
                    );
                } else {
                    throw e;
                }
            }
            return { success: true };
        } catch (error) {
            console.error("Appwrite save error:", error);
            return { success: false, error };
        }
    },

    async fetchEntries(userId: string = 'user-1') {
        if (!PROJECT_ID) return [];
        try {
            const response = await databases.listDocuments(
                DATABASE_ID,
                COLLECTION_ID,
                [Query.equal('userId', userId)]
            );

            // Transform back to DayEntry
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            return response.documents.map((doc: any) => ({
                date: doc.date,
                note: doc.note,
                color: doc.color,
                tags: doc.tags,
                metrics: doc.metrics ? JSON.parse(doc.metrics) : {},
                updatedAt: doc.updatedAt
            }));
        } catch (error) {
            console.error("Appwrite fetch error:", error);
            return [];
        }
    },

    async saveReflection(reflection: Reflection, userId: string = 'user-1') {
        if (!PROJECT_ID || !REFLECTION_COLLECTION_ID) {
            console.warn("Appwrite Project ID or Reflection Collection ID missing.");
            return;
        }

        try {
            const docId = `ref-${userId}-${reflection.referenceId}`.replace(/[^a-zA-Z0-9._-]/g, '_');

            try {
                await databases.updateDocument(
                    DATABASE_ID,
                    REFLECTION_COLLECTION_ID,
                    docId,
                    {
                        type: reflection.type,
                        referenceId: reflection.referenceId,
                        content: JSON.stringify(reflection.content),
                        updatedAt: new Date().toISOString()
                    }
                );
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
            } catch (e: any) {
                if (e.code === 404) {
                    await databases.createDocument(
                        DATABASE_ID,
                        REFLECTION_COLLECTION_ID,
                        docId,
                        {
                            type: reflection.type,
                            referenceId: reflection.referenceId,
                            userId,
                            content: JSON.stringify(reflection.content),
                            updatedAt: new Date().toISOString(),
                            createdAt: reflection.createdAt
                        }
                    );
                } else {
                    throw e;
                }
            }
            return { success: true };
        } catch (error) {
            console.error("Appwrite save reflection error:", error);
            return { success: false, error };
        }
    },

    async fetchReflections(userId: string = 'user-1') {
        if (!PROJECT_ID || !REFLECTION_COLLECTION_ID) return [];
        try {
            const response = await databases.listDocuments(
                DATABASE_ID,
                REFLECTION_COLLECTION_ID,
                [Query.equal('userId', userId)]
            );

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            return response.documents.map((doc: any) => ({
                id: doc.$id,
                type: doc.type,
                referenceId: doc.referenceId,
                content: doc.content ? JSON.parse(doc.content) : {},
                createdAt: doc.createdAt
            }));
        } catch (error) {
            console.error("Appwrite fetch reflections error:", error);
            return [];
        }
    }
};
