import { supabaseDbClient } from '../config/supabase.js';

const knownMissingBucketErrors = ['The resource was not found', 'Bucket not found'];

export async function ensureStorageBucket(bucketName, isPublic = false) {
  const bucket = await supabaseDbClient.storage.getBucket(bucketName);

  if (!bucket.error) {
    return;
  }

  const isMissing = knownMissingBucketErrors.some((message) => bucket.error.message?.includes(message));

  if (!isMissing) {
    throw bucket.error;
  }

  const created = await supabaseDbClient.storage.createBucket(bucketName, {
    public: isPublic,
    fileSizeLimit: '10MB'
  });

  if (created.error && !created.error.message?.includes('already exists')) {
    throw created.error;
  }
}

export async function uploadFileAndGetPublicUrl({ bucketName, filePath, fileBuffer, contentType, upsert = true }) {
  const upload = await supabaseDbClient.storage.from(bucketName).upload(filePath, fileBuffer, {
    contentType,
    upsert
  });

  if (upload.error) {
    throw upload.error;
  }

  const publicUrl = supabaseDbClient.storage.from(bucketName).getPublicUrl(filePath).data.publicUrl;
  return publicUrl;
}
