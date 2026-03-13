import { supabase } from './supabase';

/**
 * Converts a Base64 string to a Blob
 */
const base64ToBlob = (base64: string, mimeType: string = 'image/png'): Blob => {
  const byteString = atob(base64.split(',')[1]);
  const ab = new ArrayBuffer(byteString.length);
  const ia = new Uint8Array(ab);

  for (let i = 0; i < byteString.length; i++) {
    ia[i] = byteString.charCodeAt(i);
  }
  return new Blob([ab], { type: mimeType });
};

/**
 * Uploads a generated image to Supabase Storage
 */
export const uploadGeneratedImage = async (
  base64Image: string,
  userId: string,
  styleId: string
): Promise<string | null> => {
  if (!supabase) return null;

  try {
    const timestamp = Date.now();
    const fileName = `${userId}/${styleId}_${timestamp}.png`;
    const blob = base64ToBlob(base64Image);

    const { error: uploadError } = await supabase.storage
      .from('generated-photos')
      .upload(fileName, blob, {
        contentType: 'image/png',
        upsert: false
      });

    if (uploadError) {
      console.error('Upload error:', uploadError);
      throw uploadError;
    }

    const { data } = supabase.storage
      .from('generated-photos')
      .getPublicUrl(fileName);

    return data.publicUrl;
  } catch (error) {
    console.error('Error uploading image:', error);
    return null;
  }
};

/**
 * Saves the metadata record to the database
 */
export const savePhotoRecord = async (
  userId: string,
  imageUrl: string,
  styleId: string,
  prompt: string,
  negativePrompt: string = '',
  parameters: any = {}
) => {
  if (!supabase) return null;

  const { data, error } = await supabase
    .from('generated_photos')
    .insert([
      {
        user_id: userId,
        styleid: styleId, // Note: Matches schema in prompt (styleid vs style_id)
        image_url: imageUrl,
        prompt: prompt,
        negative_prompt: negativePrompt,
        parameters: parameters,
        status: 'completed'
      }
    ])
    .select()
    .single();

  if (error) throw error;
  return data;
};