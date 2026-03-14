import imageCompression from 'browser-image-compression';

export async function compressBase64Image(base64String: string, maxSizeMB: number = 0.4): Promise<string> {
  try {
    // Convert base64 to file
    const response = await fetch(base64String);
    const blob = await response.blob();
    const file = new File([blob], "image.png", { type: "image/png" });

    const options = {
      maxSizeMB: maxSizeMB,
      maxWidthOrHeight: 1024,
      useWebWorker: true,
    };

    const compressedFile = await imageCompression(file, options);
    
    // Convert back to base64
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(compressedFile);
    });
  } catch (error) {
    console.error("Compression failed", error);
    return base64String; // Fallback to original if compression fails
  }
}
